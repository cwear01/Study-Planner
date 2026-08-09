import { useState, useEffect, useRef } from 'react';

export default function Timer({ onLogSession }) {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  function formatTime(totalSeconds) {
    const h = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  }

  function handleReset() {
    setRunning(false);
    setSeconds(0);
  }

  function handleSave() {
    const minutes = Math.round(seconds / 60);
    if (minutes < 1) return;
    onLogSession(minutes);
    handleReset();
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-6 text-center">
      <p className="text-4xl font-mono font-bold text-slate-800 dark:text-slate-100 mb-4">{formatTime(seconds)}</p>
      <div className="flex justify-center gap-2">
        <button
          onClick={() => setRunning(!running)}
          className={`px-4 py-2 rounded-md text-sm font-medium transition ${
            running ? 'bg-amber-500 text-white hover:bg-amber-600' : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}
        >
          {running ? 'Pause' : 'Start'}
        </button>
        <button
          onClick={handleReset}
          className="px-4 py-2 rounded-md text-sm font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
        >
          Reset
        </button>
        <button
          onClick={handleSave}
          disabled={seconds < 60}
          className="px-4 py-2 rounded-md text-sm font-medium bg-emerald-600 text-white hover:bg-emerald-700 transition disabled:opacity-40"
        >
          Save Session
        </button>
      </div>
    </div>
  );
}
