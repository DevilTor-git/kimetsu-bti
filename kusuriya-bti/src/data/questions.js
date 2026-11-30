// 药屋少女的呢喃 · 30 道主题目（每维 2 题）+ 2 道隐藏款触发题
// 选项 value：1 = 该维度偏低，2 = 中等，3 = 偏高

export const questions = [
  {
    id: 'q1', dim: 'D1',
    text: '药房里有人提起一种你从没听过的毒。',
    options: [
      { label: '记住名字就够了，反正也轮不到我碰', value: 1 },
      { label: '回去翻翻书，看看是哪一类', value: 2 },
      { label: '成分、剂量、解法，不弄清今晚别睡', value: 3 },
    ],
  },
  {
    id: 'q2', dim: 'D1',
    text: '饭桌上有人聊起一个冷门行当。',
    options: [
      { label: '听过就忘，跟我没关系', value: 1 },
      { label: '追问两句，长长见识', value: 2 },
      { label: '回去能查三个时辰，顺便做笔记', value: 3 },
    ],
  },
  {
    id: 'q3', dim: 'D2',
    text: '老医官和市井药贩的说法完全相反。',
    options: [
      { label: '听老医官的，他穿得比较像懂的人', value: 1 },
      { label: '两边都听，谁更可信信谁', value: 2 },
      { label: '找机会自己验一遍，谁错谁尴尬', value: 3 },
    ],
  },
  {
    id: 'q4', dim: 'D2',
    text: '一张新药方写得天花乱坠。',
    options: [
      { label: '别人说好就是好', value: 1 },
      { label: '先看看上面到底写了什么', value: 2 },
      { label: '先抓一副，自己试', value: 3 },
    ],
  },
  {
    id: 'q5', dim: 'D3',
    text: '桌上有一杯来历不明的酒。',
    options: [
      { label: '一口不碰，命只有一条', value: 1 },
      { label: '先闻一闻，再决定', value: 2 },
      { label: '小口尝一下，反正我会配解药', value: 3 },
    ],
  },
  {
    id: 'q6', dim: 'D3',
    text: '要做一件可能惹祸的事，但它值得。',
    options: [
      { label: '那就不做', value: 1 },
      { label: '先把后果算清楚', value: 2 },
      { label: '做了再说，出事我担', value: 3 },
    ],
  },
  {
    id: 'q7', dim: 'D4',
    text: '有人笑着对你说「没事」。',
    options: [
      { label: '那就没事', value: 1 },
      { label: '总觉得哪里不太对', value: 2 },
      { label: '他袖口的手在抖，肯定有事', value: 3 },
    ],
  },
  {
    id: 'q8', dim: 'D4',
    text: '新来的同僚对你格外客气。',
    options: [
      { label: '这人真不错', value: 1 },
      { label: '客气得有点过头', value: 2 },
      { label: '他有求于我，或者在防着我', value: 3 },
    ],
  },
  {
    id: 'q9', dim: 'D5',
    text: '一个不太熟的人被冤枉了。',
    options: [
      { label: '跟我没关系', value: 1 },
      { label: '心里不舒服，但不出头', value: 2 },
      { label: '我会想办法帮他翻案', value: 3 },
    ],
  },
  {
    id: 'q10', dim: 'D5',
    text: '同僚熬夜做出来的东西被一句话否了。',
    options: [
      { label: '那是他的事', value: 1 },
      { label: '递杯热水，说句辛苦了', value: 2 },
      { label: '陪他改到天亮', value: 3 },
    ],
  },
  {
    id: 'q11', dim: 'D6',
    text: '宫里摆宴，人挤人，香粉味能熏倒人。',
    options: [
      { label: '找个角落待着，等散场', value: 1 },
      { label: '打个招呼就撤', value: 2 },
      { label: '人越多我越精神', value: 3 },
    ],
  },
  {
    id: 'q12', dim: 'D6',
    text: '连续三天有人来找你闲聊。',
    options: [
      { label: '我想静静', value: 1 },
      { label: '看是谁来', value: 2 },
      { label: '正好，我也想聊', value: 3 },
    ],
  },
  {
    id: 'q13', dim: 'D7',
    text: '你发现有人在背后搞小动作。',
    options: [
      { label: '装没看见', value: 1 },
      { label: '先观察他下一步', value: 2 },
      { label: '当场把局拆了', value: 3 },
    ],
  },
  {
    id: 'q14', dim: 'D7',
    text: '一件麻烦事摆在所有人面前，没人管。',
    options: [
      { label: '等别人管', value: 1 },
      { label: '看会不会烧到我', value: 2 },
      { label: '我来，越快越好', value: 3 },
    ],
  },
  {
    id: 'q15', dim: 'D8',
    text: '宫规不许去的地方，你正好需要进去。',
    options: [
      { label: '那就不去', value: 1 },
      { label: '找人通融一下', value: 2 },
      { label: '翻墙进去，别留痕', value: 3 },
    ],
  },
  {
    id: 'q16', dim: 'D8',
    text: '流程要走七天，但你三天就要结果。',
    options: [
      { label: '老实等', value: 1 },
      { label: '催一催', value: 2 },
      { label: '绕过流程，出了事我扛', value: 3 },
    ],
  },
  {
    id: 'q17', dim: 'D9',
    text: '你很讨厌一个人，而他正坐在你对面。',
    options: [
      { label: '脸色已经说明一切', value: 1 },
      { label: '尽量少说话', value: 2 },
      { label: '笑得比平时还甜', value: 3 },
    ],
  },
  {
    id: 'q18', dim: 'D9',
    text: '你被当众夸了，但这夸奖你并不想要。',
    options: [
      { label: '直接说「不用」', value: 1 },
      { label: '含糊过去', value: 2 },
      { label: '顺着夸，把话引到别处', value: 3 },
    ],
  },
  {
    id: 'q19', dim: 'D10',
    text: '同僚做错了事，还当众嘴硬。',
    options: [
      { label: '委婉提醒', value: 1 },
      { label: '私下说', value: 2 },
      { label: '当众指出，错就是错', value: 3 },
    ],
  },
  {
    id: 'q20', dim: 'D10',
    text: '有人问你「我是不是很没用」。',
    options: [
      { label: '赶紧安慰', value: 1 },
      { label: '说点场面话', value: 2 },
      { label: '是有点，但可以改', value: 3 },
    ],
  },
  {
    id: 'q21', dim: 'D11',
    text: '你被冤枉了，而且还是当着很多人的面。',
    options: [
      { label: '面无表情，回家再说', value: 1 },
      { label: '声音会发抖', value: 2 },
      { label: '当场就炸，炸完就忘', value: 3 },
    ],
  },
  {
    id: 'q22', dim: 'D11',
    text: '你收到一份很喜欢、但没表现出来的礼物。',
    options: [
      { label: '淡淡说句谢谢', value: 1 },
      { label: '嘴角压不住', value: 2 },
      { label: '高兴得原地转圈', value: 3 },
    ],
  },
  {
    id: 'q23', dim: 'D12',
    text: '气氛突然很尴尬，所有人都低着头。',
    options: [
      { label: '我更尴尬，只想走', value: 1 },
      { label: '说句不痛不痒的话', value: 2 },
      { label: '一句话把全场逗笑', value: 3 },
    ],
  },
  {
    id: 'q24', dim: 'D12',
    text: '有人当众阴阳你。',
    options: [
      { label: '装没听懂', value: 1 },
      { label: '冷冷回一句', value: 2 },
      { label: '用更阴阳的话回敬，全场鼓掌', value: 3 },
    ],
  },
  {
    id: 'q25', dim: 'D13',
    text: '有个往上爬的机会，但要踩别人一脚。',
    options: [
      { label: '不要', value: 1 },
      { label: '看那个人是谁', value: 2 },
      { label: '机会不等人', value: 3 },
    ],
  },
  {
    id: 'q26', dim: 'D13',
    text: '你被安排做一辈子的小药童。',
    options: [
      { label: '挺好，安稳', value: 1 },
      { label: '有点不甘心', value: 2 },
      { label: '不行，我得往上走', value: 3 },
    ],
  },
  {
    id: 'q27', dim: 'D14',
    text: '一个赌局，赢面五五开。',
    options: [
      { label: '不赌，稳一点', value: 1 },
      { label: '小玩一把', value: 2 },
      { label: '全押，赢了再说', value: 3 },
    ],
  },
  {
    id: 'q28', dim: 'D14',
    text: '一条捷径有风险，一条大路很慢。',
    options: [
      { label: '走大路', value: 1 },
      { label: '看时间够不够', value: 2 },
      { label: '走捷径', value: 3 },
    ],
  },
  {
    id: 'q29', dim: 'D15',
    text: '忙了一整天，晚上你想怎么过？',
    options: [
      { label: '找人吃饭聊天', value: 1 },
      { label: '都行，看心情', value: 2 },
      { label: '一个人在药房待到半夜', value: 3 },
    ],
  },
  {
    id: 'q30', dim: 'D15',
    text: '你要做一件很难的事。',
    options: [
      { label: '拉上人一起', value: 1 },
      { label: '看情况', value: 2 },
      { label: '一个人更快', value: 3 },
    ],
  },
];

// 隐藏款触发题：不参与 15 维计分，只用来判断是否解锁隐藏人格
export const specialQuestions = [
  {
    id: 'special_q1', dim: 'SPECIAL',
    text: '皇帝忽然问你：这件事，你怎么看？',
    options: [
      { label: '认真给出方案，连风险一起说清', value: 1 },
      { label: '先看看别人怎么说，我再补两句', value: 2 },
      { label: '陛下圣明，您定就好', value: 3 },
    ],
  },
  {
    id: 'special_q2', dim: 'SPECIAL',
    text: '有人把一件不是你干的活，功劳推到你头上。',
    options: [
      { label: '收下并道谢，反正也没人反驳', value: 1 },
      { label: '分一半功劳给真正干活的人', value: 2 },
      { label: '这活本来就不是我干的，你们自己分', value: 3 },
    ],
  },
];

export const SPECIAL_TRIGGER_QUESTION_ID = 'special_q1';

export const HIDDEN_UNLOCK_RULE = {
  typeCode: 'MIKADO',
  questionIds: ['special_q1', 'special_q2'],
  requiredValues: { special_q1: 3, special_q2: 3 },
  alsoRequires: { D15: 'H' },
  description: '两道触发题都选第 3 个选项（躺平/交出去），且 D15 独处依赖为 H 时，判定为隐藏人格「皇帝陛下」。',
  note: '三重条件叠加后随机命中率约 3.7%，符合隐藏款稀有度。',
};
