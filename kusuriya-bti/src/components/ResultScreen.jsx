import { useState } from 'react';
import { dimensionMeta, dimensionOrder, DIM_EXPLANATIONS } from '../data/dimensions.js';
import { TYPE_IMAGES } from '../data/types.js';
import { brandingOf } from '../data/branding.js';

const DOTS = { L: 1, M: 2, H: 3 };

export default function ResultScreen({ result, onRestart, onHome }) {
  const { type, typeCode, hidden, fallback, similarity, ranked, vector } = result;
  const brand = brandingOf(typeCode);
  const [imgOk, setImgOk] = useState(false);
  const [copied, setCopied] = useState(false);

  const groups = [];
  dimensionOrder.forEach((d) => {
    const model = dimensionMeta[d].model;
    let g = groups.find((x) => x.model === model);
    if (!g) {
      g = { model, dims: [] };
      groups.push(g);
    }
    g.dims.push(d);
  });

  const others = ranked.filter((r) => r.code !== typeCode).slice(0, 3);
  const shareText = `我是 ${type.code}·${type.cn}｜${type.intro}\n#药屋少女的呢喃 #YBTI #人格测试`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = shareText;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (err) { /* 忽略 */ }
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="app" style={{ '--accent': brand.color }}>
      <section className="card">
        <div className="hero">
          <div className="avatar">
            <span className="avatar-emoji">{brand.emoji}</span>
            <img
              src={TYPE_IMAGES[typeCode]}
              alt={type.cn}
              onLoad={() => setImgOk(true)}
              onError={() => setImgOk(false)}
              style={{ display: imgOk ? 'block' : 'none' }}
            />
          </div>
          <div className="hero-name">{type.cn}</div>
          <div className="code-badge">
            {type.code}
            {hidden ? ' · 隐藏款' : ''}
            {fallback ? ' · 兜底' : ''}
          </div>
        </div>

        <p className="tagline">{type.intro}</p>

        <div className="section">
          <h3>你这个人</h3>
          <p>{type.desc}</p>
        </div>

        <div className="section">
          <h3>十五维画像</h3>
          {groups.map((g) => (
            <div className="model-block" key={g.model}>
              <div className="model-title">{g.model}</div>
              {g.dims.map((d) => {
                const idx = dimensionOrder.indexOf(d);
                const level = vector[idx];
                return (
                  <div className="dim-row" key={d}>
                    <div className="dim-main">
                      <span className="dim-name">{dimensionMeta[d].name}</span>
                      <span className="dots">
                        {['L', 'M', 'H'].map((lv) => (
                          <i key={lv} className={DOTS[lv] <= DOTS[level] ? 'dot on' : 'dot'} />
                        ))}
                      </span>
                    </div>
                    <div className="dim-desc">{DIM_EXPLANATIONS[d][level]}</div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div className="section">
          <h3>匹配度</h3>
          <div className="sim">
            <div className="row">
              <div className="top">
                <span>{type.cn}（你）</span>
                <span>{Math.round(similarity * 100)}%</span>
              </div>
              <div className="bar"><i style={{ width: `${similarity * 100}%` }} /></div>
            </div>
            {others.map((o) => (
              <div className="row" key={o.code}>
                <div className="top">
                  <span>{o.card.cn}</span>
                  <span>{Math.round(o.similarity * 100)}%</span>
                </div>
                <div className="bar"><i style={{ width: `${o.similarity * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </div>

        <div className="section">
          <h3>分享文案</h3>
          <div className="share">{shareText}</div>
        </div>

        <div className="actions">
          <button className="btn btn-primary" onClick={copy}>
            {copied ? '已复制 ✓' : '复制分享文案'}
          </button>
          <div className="row2">
            <button className="btn btn-soft" onClick={onRestart}>再测一次</button>
            <button className="btn btn-soft" onClick={onHome}>回到首页</button>
          </div>
        </div>

        <p className="disclaimer">
          同人二创趣味测试，非官方授权，仅供娱乐与分享。角色版权归原作者及版权方所有。
        </p>
      </section>
    </div>
  );
}
