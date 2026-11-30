import { useEffect } from 'react';
import { dimensionMeta } from '../data/dimensions.js';

export default function TestScreen({ question, index, total, onAnswer, onBack }) {
  const meta = dimensionMeta[question.dim];
  const isSpecial = question.dim === 'SPECIAL';
  const progress = Math.round((index / total) * 100);

  useEffect(() => {
    const onKey = (e) => {
      const n = Number(e.key);
      if (Number.isInteger(n) && n >= 1 && n <= question.options.length) {
        onAnswer(question.options[n - 1].value);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [question, onAnswer]);

  return (
    <div className="app">
      <section className="card">
        <div className="progress">
          <div className="progress-bar" style={{ width: `${progress}%` }} />
        </div>
        <div className="progress-text">
          <span>
            第 {index + 1} / {total} 题
          </span>
          <span className="dim-tag">
            {isSpecial ? '特别问题' : `${meta.model} · ${meta.name}`}
          </span>
        </div>

        <h2 className="q-title">{question.text}</h2>

        <div className="options">
          {question.options.map((o, i) => (
            <button key={o.label} className="option" onClick={() => onAnswer(o.value)}>
              <span className="idx">{'ABC'[i]}</span>
              <span className="txt">{o.label}</span>
            </button>
          ))}
        </div>

        <div className="q-nav">
          {index > 0 ? (
            <button className="btn-ghost" onClick={onBack}>
              ← 上一题
            </button>
          ) : (
            <span />
          )}
          <span className="hint">键盘 1-{question.options.length} 也可以选</span>
        </div>
      </section>
    </div>
  );
}
