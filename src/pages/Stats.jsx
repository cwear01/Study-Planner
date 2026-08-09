import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import api from '../api/axios';
import { formatLocalDate } from '../utils/date';

export default function Stats() {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    api.get('/stats/summary').then(({ data }) => setSummary(data));
  }, []);

  if (!summary) return <div className="px-6 py-8 text-slate-400 dark:text-slate-500">Loading stats...</div>;

  const trendData = summary.last7Days.map((d) => ({
    date: formatLocalDate(d.session_date),
    minutes: d.minutes
  }));

  const tagData = summary.byTag.filter((t) => t.minutes > 0);

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-6">Stats</h1>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-5">
          <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-4">Last 7 days (minutes studied)</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="minutes" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-5">
          <h2 className="font-semibold text-slate-800 dark:text-slate-100 mb-4">Time by class/work</h2>
          {tagData.length === 0 ? (
            <p className="text-sm text-slate-400 dark:text-slate-500 text-center py-16">No session data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={tagData} dataKey="minutes" nameKey="name" outerRadius={90} label>
                  {tagData.map((t, i) => (
                    <Cell key={i} fill={t.color || '#6366f1'} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mt-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-5 text-center">
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{summary.taskCounts.pending || 0}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Pending tasks</p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-5 text-center">
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{summary.taskCounts.in_progress || 0}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">In progress</p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-5 text-center">
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{summary.taskCounts.completed || 0}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Completed</p>
        </div>
      </div>
    </div>
  );
}
