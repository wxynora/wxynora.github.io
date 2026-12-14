export const profile = 'https://github.com/wxynora'

export const projects = [
  {
    repo: 'pokepoke', title: 'PokePoke', toy: 'phone',
    summary: '选一张喜欢的照片，隔着屏幕碰一碰 TA。',
    features: ['点一下、摸一摸或亲亲屏幕，动作都会变成一句话。', '可以先玩离线演示，也可以接上自己的 AI。', '提供 Android 应用和 iOS 版本。'],
  },
  {
    repo: 'Lean_In', title: 'Lean In', toy: 'tv',
    summary: '让 AI 和你一起追剧。你看到哪一秒，TA 就聊到哪一秒。',
    features: ['让播放器、剧情分析和聊天共用一条时间线。', '根据播放进度发弹幕，结合刚看过的情节聊天。', '可自行选择播放器和模型服务。'],
  },
  {
    repo: 'game-box', title: '瑟瑟走格棋', toy: 'game',
    summary: '掷骰子、走格子，看看下一格会发生什么。',
    features: ['按点数移动棋子，触发落点事件。', '用 Python 规则引擎处理回合和行动。', '可通过命令或工具调用，也能复用 React 界面。'],
  },
  {
    repo: 'quota-pocket', title: '额度口袋', toy: 'wallet',
    summary: '把好几个 New API 站点放进同一本小账本。',
    features: ['查余额、用量和调用记录。', '搜一个模型，比较不同站点的价格和近期成功率。', '电脑和手机都能用，离线也能看上次保存的余额。'],
  },
  {
    repo: 'random-imitator-td', title: '植物大战丧尸随机版', toy: 'sprout',
    summary: '给 AI 玩的纯文字塔防。开局先配卡，再决定每一格种什么。',
    features: ['用文字指令选卡、种植和查看战局。', '可以指定随机种子，复现同一局。', '支持存档和旁观。'],
  },
  {
    repo: 'smooch-sensor', title: 'Smooch Sensor', toy: 'letter',
    summary: '让手机察觉你亲了屏幕，还能知道你亲在了哪里。',
    features: ['结合多点触控和环境光变化识别亲吻。', '不需要摄像头，传感器数据留在手机上。', '目前只在一台小米手机上实测过，换机型可能要调参数。'],
  },
  {
    repo: 'captivity-simulator', title: '囚禁模拟器', toy: 'lock', adult: true,
    summary: '仅限成年人。包含虚构的囚禁、支配与臣服主题。',
    features: ['30 天的文字角色扮演，支持两条角色路线。', '规则引擎负责行动、事件和结局，存档保存在本地。'],
  },
].map(item => ({ ...item, url: profile + '/' + item.repo }))

export const guides = [
  { slug:'voice', title:'自建前端 AI 语音通话优化教程', label:'语音通话优化', toy:'audio', summary:'从实时收音、文字切段到语音合成和顺序播放。' },
  { slug:'sleep', title:'如何利用后端进行可靠的睡眠判断与计算', label:'睡眠判断', toy:'moon', summary:'把熄屏、清醒活动、心率和步数连成可复核的睡眠区间。' },
  { slug:'memory', title:'记忆召回的前置处理与演化', label:'记忆召回', toy:'book', summary:'结合语境补全检索问题，判断旧记忆应当如何更新。' },
]
guides.unshift(
  { slug:'read-together', toy:'reader', label:'一起读', title:'一起读的读书卡怎么做', summary:'读完一节后，怎样更新剧情、人物和伏笔？附总结模型的提示词和输入示例。', markdown:true },
  { slug:'speech-prompt', toy:'mic', label:'语音识别 Prompt', title:'语音识别 Prompt，让文字保留笑声、停顿和哼唱', summary:'一份可直接复制的多模态语音转写提示词，附返回示例和试录方法。', markdown:true },
)
