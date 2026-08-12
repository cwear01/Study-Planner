import { useEffect, useState } from 'react';
import api from '../api/axios';
import { formatLocalDate } from '../utils/date';
import { dedupeEventsByTitle } from '../utils/tags';

export default function StudySessions() {
  const [sessions, setSessions] = useState([]);
  const [tags, setTags] = useState([]);
  const [selectedTag, setSelectedTag] = useState('');
  const [manualForm, setManualForm] = useState({ duration_minutes: '', session_date: '', notes: '' });

  useEffect(() => {
    loadSessions();
    loadTags();
  }, []);

  async function loadSessions() {
    const { data } = await api.get('/sessions');
    setSessions(data);
  }

  async function loadTags() {
    const { data } = await api.get('/events');
    setTags(dedupeEventsByTitle(data));
  }

  async function handleManualAdd(e) {
    e.preventDefault();
    if (!manualForm.duration_minutes || !manualForm.session_date) return;
    await api.post('/sessions', {
      event_id: selectedTag || null,
      duration_minutes: Number(manualForm.duration_minutes),
      session_date: manualForm.session_date,
      notes: manualForm.notes
    });
    setManualForm({ duration_minutes: '', session_date: '', notes: '' });
    loadSessions();
  }

  async function handleDelete(id) {
    await api.delete(`/sessions/${id}`);
    loadSessions();
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-6">Study Sessions</h1>

      <form onSubmit={handleManualAdd} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-4 mb-6 space-y-3">
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Minutes</label>
            <input
              type="number"
              min="1"
              required
              value={manualForm.duration_minutes}
              onChange={(e) => setManualForm({ ...manualForm, duration_minutes: e.target.value })}
              className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Date</label>
            <input
              type="date"
              required
              value={manualForm.session_date}
              onChange={(e) => setManualForm({ ...manualForm, session_date: e.target.value })}
              className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Class/Work tag</label>
            <select
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">No tag</option>
              {tags.map((t) => (
                <option key={t.id} value={t.id}>{t.title}</option>
              ))}
            </select>
          </div>
        </div>
        <input
          type="text"
          placeholder="Notes (optional)"
          value={manualForm.notes}
          onChange={(e) => setManualForm({ ...manualForm, notes: e.target.value })}
          className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="submit"
          className="bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-indigo-700 transition"
        >
          Log Session
        </button>
      </form>

      <div className="space-y-2">
        {sessions.length === 0 && (
          <p className="text-sm text-slate-400 dark:text-slate-500 text-center py-8">No sessions logged yet.</p>
        )}
        {sessions.map((s) => (
          <div key={s.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                {s.duration_minutes} min
                {s.event_title && (
                  <span
                    className="ml-2 text-xs px-2 py-0.5 rounded-full text-white"
                    style={{ backgroundColor: s.event_color || '#6366f1' }}
                  >
                    {s.event_title}
                  </span>
                )}
              </p>
              <p className="text-xs text-slate-400 dark:text-slate-500">{formatLocalDate(s.session_date)}</p>
            </div>
            <button
              onClick={() => handleDelete(s.id)}
              className="text-xs text-slate-400 dark:text-slate-500 hover:text-red-600 dark:hover:text-red-400 transition"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
