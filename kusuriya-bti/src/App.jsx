import { useEffect, useState } from 'react';
import IntroScreen from './components/IntroScreen.jsx';
import TestScreen from './components/TestScreen.jsx';
import ResultScreen from './components/ResultScreen.jsx';
import { ALL_QUESTIONS, scoreOf } from './logic/scoring.js';

export default function App() {
  const [screen, setScreen] = useState('intro');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen, index]);

  const start = () => {
    setAnswers({});
    setIndex(0);
    setResult(null);
    setScreen('test');
  };

  const handleAnswer = (value) => {
    const q = ALL_QUESTIONS[index];
    const next = { ...answers, [q.id]: value };
    setAnswers(next);
    if (index < ALL_QUESTIONS.length - 1) {
      setIndex(index + 1);
      return;
    }
    setResult(scoreOf(next));
    setScreen('result');
  };

  const handleBack = () => setIndex((i) => Math.max(0, i - 1));

  if (screen === 'test') {
    return (
      <TestScreen
        question={ALL_QUESTIONS[index]}
        index={index}
        total={ALL_QUESTIONS.length}
        onAnswer={handleAnswer}
        onBack={handleBack}
      />
    );
  }

  if (screen === 'result' && result) {
    return (
      <ResultScreen
        result={result}
        onRestart={start}
        onHome={() => setScreen('intro')}
      />
    );
  }

  return <IntroScreen onStart={start} />;
}
