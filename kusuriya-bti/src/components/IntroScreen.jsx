import { questions, specialQuestions } from '../data/questions.js';

const TOTAL = questions.length + specialQuestions.length;

export default function IntroScreen({ onStart }) {
  return (
    <div className="app">
      <section className="card intro">
        <span className="kicker">药屋少女的呢喃 · YBTI</span>
        <div className="intro-emoji">🧪</div>
        <h1>测测你是后宫里哪个人</h1>
        <p className="sub">15 维模型 · 16 种人格 · 1 个隐藏款</p>
        <p className="lede">
          {TOTAL} 道题，约 3 分钟。别装了，你闻到怪味的时候，眼睛是亮的。
        </p>
        <div className="chips">
          <span className="chip">#药屋少女的呢喃</span>
          <span className="chip">#人格测试</span>
          <span className="chip">#你是哪位</span>
        </div>
        <button className="btn btn-primary" onClick={onStart}>
          开始测（试毒版）
        </button>
        <p className="footnote">同人二创 · 仅供娱乐 · 不涉及关键剧情剧透</p>
      </section>
    </div>
  );
}
