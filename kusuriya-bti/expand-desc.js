/**
 * 把每个类型的 desc 扩写到 200 字以上（符合 xbti 数据契约 200-400 字）
 * 用法: node expand-desc.js   （只追加句子，不覆盖已有内容）
 */
const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'src', 'data', 'types.js');
let text = fs.readFileSync(file, 'utf8');

const EXTRA = {
  MAOMAO: '顺带一提，你对「这个不能碰」的反应通常是先碰一下再说：别人劝你小心，你会认真点头，然后继续研究。毕竟在你看来，不知道成分的东西，比已知的毒更危险。',
  JINSHI: '更麻烦的是，你连「我没事」都说得让人心疼，于是没人敢再问第二句。你真正的软肋其实很简单：有人不需要你的安排，也愿意留下。',
  GYOKU: '你还有个习惯：永远把最难的活分给最靠谱的人，然后记住他熬了几个通宵。所以跟着你的人，怨气很少。',
  ADUO: '你也有软的时候，只是你软的方式是替别人挡在前面。别人说你别冲动，你会说「我知道，但我先去了」。',
  LIHUA: '你很少主动要什么，但记性极好：谁在你落难时伸过手，你都记着；谁在你背后踩过一脚，你也记着，只是不说。',
  LISHU: '你其实很会看人，只是看懂了也不敢用，怕用错。等你哪天真的把「我不愿意」说出口，全场会安静三秒。',
  LANLAN: '你是那种会被全后宫记住的人，因为你说过的话，总有人替你圆回来。而你也确实值得被圆回来。',
  GAOSHU: '你从不抢镜，但每次出事，大家下意识找的第一个人都是你。这大概就是「靠谱」最贵的成本。',
  RAKAN: '你的字典里没有「适可而止」，只有「再来一次」。也正因为这样，别人不敢跟你赌，也不敢跟你站一边。',
  LUOMEN: '你相信人不会无缘无故变坏，多半是病了，或者饿了。这句话你说了几十年，后宫里居然还挺管用。',
  TASTER: '你从不多说一句，但关键时刻，你的一句话能救一个人。代价是，你知道的秘密，比你想知道的还多。',
  APPREN: '你不怕被说笨，只怕没人教你；只要有人愿意教，你能连熬三个通宵。你的运气，通常就藏在这股笨劲里。',
  SLEUTH: '你不是不信人，你只是先信证据，再信人。所以你从不生气，你只在心里默默更新那张关系图。',
  PHYSIC: '你也有温柔的时候，那种温柔藏在「药有点苦，忍一下」里，以及你转身时替病人掖好的被角。',
  MERCH: '你有个原则：不骗信任你的人，因为那是最贵的本钱。至于不太信任你的人，你只会把价开高一点。',
  MIKADO: '顺便说一句，你的「不知道」有时候是真的不知道。而这一点，恰好是所有人最拿你没办法的地方。',
  NEWBIE: '别急，这个类型的人后来都挺能打的。你现在缺的不是天赋，是一个让你非赢不可的理由。',
};

let changed = 0;
Object.entries(EXTRA).forEach(([code, extra]) => {
  const re = new RegExp(`(code: '${code}'[\\s\\S]*?desc: ')([\\s\\S]*?)(',)`);
  if (!re.test(text)) return console.error('未匹配:', code);
  text = text.replace(re, (m, p1, p2, p3) => {
    if (p2.includes(extra)) return m;
    return p1 + p2 + extra + p3;
  });
  changed += 1;
});

const EXTRA2 = {
  GYOKU: '你不急，但事情最后总按你的节奏发生，这点最让人服气。',
  ADUO: '被你护过的人，往往会记很久，也愿意替你挡回来。',
  LIHUA: '你不需要别人懂，但你会记得谁试过。',
  LISHU: '你比谁都清楚，自己有多想被看见。',
  LANLAN: '好在你的好运，通常也来自这张嘴。',
  GAOSHU: '你不是没有情绪，是把情绪换成了行动。',
  RAKAN: '你只在意结果，至于过程有多难看，无所谓。',
  LUOMEN: '你治过的人，比你说过的话多得多。',
  TASTER: '你和谁都能聊两句，但底牌永远只亮给一个人，而且那个人通常不知道。',
  APPREN: '你最大的优点是敢问，最大的缺点是问得太快，还不看场合。',
  SLEUTH: '你很少评价别人，因为你清楚评价会被转述。你知道得越多，越不爱说话。',
  PHYSIC: '你救人从不问值不值得，只问来不来得及，剩下的交给别人去吵。',
  MERCH: '你把人情当账本记，但从不赖账，也不允许别人赖，这点很讲武德。',
  MIKADO: '你的稳定，是别人加班换来的，而你是真的不知道，也不打算知道。',
  NEWBIE: '你现在的每一次犹豫，都在帮你排除一条不想要的路，慢一点没关系。',
};

Object.entries(EXTRA2).forEach(([code, extra]) => {
  const re = new RegExp(`(code: '${code}'[\\s\\S]*?desc: ')([\\s\\S]*?)(',)`);
  if (!re.test(text)) return console.error('未匹配(2):', code);
  text = text.replace(re, (m, p1, p2, p3) => (p2.includes(extra) ? m : p1 + p2 + extra + p3));
  changed += 1;
});

const EXTRA3 = {
  HONGNIANG: '你很少说软话，但你会把事情做到让人安心的程度。',
  ZICUI: '你不吵，但你一直都在。',
  LOULAN: '所以你身边的人不多，但每一个都很稳。',
  YAOER: '你最大的本钱，是别人愿意主动跟你说真话。',
  MOTHER: '你也值得被人这样对待，真的，不用总当那个撑住的人。',
};

Object.entries(EXTRA3).forEach(([code, extra]) => {
  const re = new RegExp(`(code: '${code}'[\\s\\S]*?desc: ')([\\s\\S]*?)(',)`);
  if (!re.test(text)) return console.error('未匹配(3):', code);
  text = text.replace(re, (m, p1, p2, p3) => (p2.includes(extra) ? m : p1 + p2 + extra + p3));
  changed += 1;
});

const EXTRA4 = {
  LOULAN: '这也挺好。',
  YAOER: '这话很值钱。',
  MOTHER: '这一次，先照顾自己。',
};

Object.entries(EXTRA4).forEach(([code, extra]) => {
  const re = new RegExp(`(code: '${code}'[\\s\\S]*?desc: ')([\\s\\S]*?)(',)`);
  if (!re.test(text)) return console.error('未匹配(4):', code);
  text = text.replace(re, (m, p1, p2, p3) => (p2.includes(extra) ? m : p1 + p2 + extra + p3));
  changed += 1;
});

fs.writeFileSync(file, text, 'utf8');
console.log(`已扩写 ${changed} 个类型的 desc`);
