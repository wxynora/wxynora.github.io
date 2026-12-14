# 长期对话记忆中的两个处理机制

召回前置 Query 处理 · 召回后的动态记忆演化

| 本文只说明两个机制：一是召回前如何把依赖上下文的当前消息整理成可检索语义；二是召回到相关旧记忆后，如何判断本轮信息应当新建、合并还是跳过，并在合并时处理记忆的补充、纠正与状态变化。文中的代码片段用于表达数据结构与处理流程，不代表完整实现源码。 |
| --- |

## 一、召回前置 Query 处理

连续对话里的当前消息并不总是一个完整的检索表达。它可能省略对象、承接上一轮焦点，也可能只用“这个”“后来呢”“不对，我说的是前面那个”继续推进。因此，召回之前先做一次 Query Resolution：先确定这一轮实际在谈什么，再把结果交给后续召回。

### 1. 输入：话题状态 + 近期对话 + 当前消息

前置处理同时读取上一轮留下的话题状态、当前消息之前的近期对话，以及当前消息本身。话题状态只承担连续语义的维持，不承担长期记忆职责。

```
topic_state = {
    "active_topic": "...",
    "current_focus": "...",
    "anchors": ["...", "..."]
}

resolver_input = {
    "previous_topic_state": topic_state,
    "recent_dialogue": previous_four_rounds,
    "current_message": current_message
}
```

active_topic 用来概括当前持续讨论的主题；current_focus 只描述本轮正在推进、追问或纠正的具体焦点；anchors 则保存能够稳定指向当前话题的人名、项目名、机制名或核心概念。

### 2. 处理约束：旧上下文只能补全，不能覆盖当前消息

- 当前消息具有最高优先级。已经明确出现的新对象、新动作、新问题或新状态，不能被旧话题重新解释回去。

- 当前消息明确换题时，同步更新话题状态；只有在简短承接、指代、省略或纠正时，才从最近且直接相关的上下文补全缺失信息。

- anchors 必须有已有语境依据，只保留已经在话题状态、近期对话或当前消息中出现的实体与概念，不能为了让 Query 更完整而补入未确认信息。

- 生成的 Query 只描述要检索的事实、事件、状态、判断或修正关系，不写成回复策略，也不补写对话里没有确认的原因、意图、偏好或结果。

### 3. 输出：更新后的 Topic State 与一组检索 Query

Resolver 的输出包含更新后的 Topic State 和一个 queries 数组。第一条 Query 是消歧后的主查询，其余 Query 只围绕同一个讨论主题提供少量补充召回角度。

```
resolver_output = {
    "topic_state": {
        "active_topic": "...",
        "current_focus": "...",
        "anchors": ["..."]
    },
    "queries": [
        "消歧后的主查询",
        "补充召回角度 1",
        "补充召回角度 2"
    ]
}
```

例如，前文已经明确讨论某个模型的漫画识别能力，本轮只问“那轻量版呢？”。前置处理会把前文已经确认的任务对象保留下来，再把“轻量版”作为本轮焦点，使后续召回拿到的是完整的讨论语义，而不是孤立的承接句。

## 二、召回后的动态记忆演化

召回阶段得到的相关旧记忆，不只用于当前回复。系统会保留这一轮已经找到的候选记忆标识，在对话结束后的记忆处理阶段重新读取这些候选的最新正文，再与当前轮内容一起判断记忆是否需要变化。

```
candidate_ids = recall_result.candidate_ids
candidates = load_latest_memory(candidate_ids)

for item in split_current_round_into_items():
    decision = evolve(item, candidates, topic_state)
```

这样，记忆演化处理的是这一轮已经被判定为相关的旧记忆候选，同时又以执行时的最新正文为准，避免直接依赖召回当时的旧快照。

### 1. 每个独立事项分别得到 new / merge / skip

```
decision = {
    "action": "new | merge | skip",
    "content": "...",
    "fused_with_id": "M03",       # 仅 merge 时存在
    "merge_reason": "..."         # 仅 merge 时存在
}
```

new：当前出现了具有独立记忆价值的新事项，现有候选中没有可以被更新的同一事项。

merge：当前信息正在补充、纠正或推进一条已经存在的具体记忆。

skip：当前内容没有形成新的记忆增量，或只是已有内容的无意义重复。

### 2. merge 的门槛：必须确认是同一个具体事项

merge 不是一个“内容相似就合并”的动作。新旧内容必须分别核对主体、对象、关系或行为，以及具体事项本身。只有这些维度能够对应起来，当前信息才有资格更新已有记忆。

```
same_item = (
    same_subject
    and same_object
    and same_relation_or_action
    and same_concrete_matter
)

if not same_item:
    merge_allowed = False
```

同一个关键词、相近的话题标签、相似的行为描述，都不能单独构成 merge 依据。如果明确是不同日期发生的两次独立事件，即使人物和行为相同，也不按普通 merge 处理。只有多个独立事件已经足以支持一个稳定模式时，才进入稳定模式归纳。

### 3. merge 需要标明“这条记忆为什么发生变化”

| merge_reason | 含义 |
| --- | --- |
| consolidate | 同一事项的重复、补充或延续；旧内容仍然成立，新信息继续融合进去。 |
| correction | 旧记忆中的事实或判断本来就是错的，本轮明确进行了纠正。 |
| invalidate | 旧信息已经明确失效，不能继续作为当前有效事实。 |
| supersede | 出现了新的明确结论，新结论取代此前结论，同时保留必要的变化关系。 |
| temporal_update | 旧状态过去成立，但后来完成、结束或进入了下一阶段。 |
| habit_generalization | 多个独立事件已经提供足够证据，可以归纳出稳定习惯、偏好、经验或边界。 |

其中 correction 和 temporal_update 必须区分：前者表示旧记忆从一开始就记错了；后者表示旧状态过去确实成立，只是后来发生了变化。habit_generalization 也不是把两次相似事件直接揉成一条，而是在已有多个独立证据时，才允许把共性抽象出来。

### 4. merge 输出是一条完整迭代版，而不是给旧正文追加一句

一次 merge 完成后，新的记忆正文会作为该条记忆的完整版本保存。因此，生成新版时必须以旧记忆为底稿：旧内容中没有被明确否定、纠正或废止的事实、感受和关键细节继续保留；重复表述可以去重，但不能为了压短正文而删除仍然有效的信息。

```
new_version = rewrite(
    base = old_memory,
    delta = current_item,
    reason = merge_reason
)

save(new_version)   # 新版本独立成立，不依赖旧正文拼接
```

发生冲突时也不做无痕覆盖。若被纠正的是过去的主观理解，更新后的记忆会把它放回“当时的理解或误解”这一位置；当时真实发生的经历和感受仍然保留，再与当前澄清后的理解一起形成新的完整记忆。

### 5. 高风险 merge 先形成待确认候选

部分 merge 的抽象程度更高，因此不会立即替换正式记忆。例如稳定模式归纳会先进入待确认状态；待确认期间，正式正文保持原样，同时该条记忆被锁定，避免新的 merge 候选继续覆盖同一个尚未确认的版本。

```
if decision.requires_review:
    memory.pending_merge = proposed_version
    memory.merge_locked = True
else:
    memory.content = proposed_version
```

审核结果只作为该候选记忆自己的局部反馈。以后同一条候选再次参与判断时，可以携带最近一次 approved、edited 或 rejected 结果作为参考；它不等同于全局学习，也不意味着模型被重新训练。

## 三、两段机制如何衔接

```
上一轮 Topic State
        +
近期对话
        +
当前消息
        ↓
Query Resolution
        ↓
更新后的 Topic State + queries[]
        ↓
记忆召回
        ↓
相关旧记忆候选
        ↓
重新读取候选最新正文
        ↓
逐事项 new / merge / skip
        ↓
同一事项校验
        ↓
typed merge
        ↓
直接应用 / 待确认
```

前置 Query 处理负责把连续对话中的省略、指代和焦点变化整理成可检索语义；召回后的动态层负责判断当前信息是否构成新的记忆，以及既有记忆应当如何被补充、纠正或推进。两段机制通过同一轮召回得到的候选上下文衔接起来。
