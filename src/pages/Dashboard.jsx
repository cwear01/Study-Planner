import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { formatLocalDate, todayLocalISO } from '../utils/date';

const TYPE_COLORS = { class: '#3b82f6', work: '#f59e0b', other: '#8b5cf6' };

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState(null);
  const [todayEvents, setTodayEvents] = useState([]);

  useEffect(() => {
    loadUpcoming();
    loadSummary();
    loadTodayEvents();
  }, []);

  async function loadUpcoming() {
    const today = todayLocalISO();
    const { data } = await api.get('/tasks', { params: { status: 'pending' } });
    setTasks(data.filter((t) => !t.due_date || t.due_date >= today).slice(0, 5));
  }

  async function loadSummary() {
    const { data } = await api.get('/stats/summary');
    setSummary(data);
  }

  async function loadTodayEvents() {
    const { data } = await api.get('/events');
    const now = new Date();
    const dow = now.getDay();
    const iso = todayLocalISO();
    const matches = data.filter((ev) => {
      if (ev.recurring) {
        if (ev.day_of_week !== dow) return false;
        if (ev.start_date && iso < ev.start_date.slice(0, 10)) return false;
        if (ev.end_date && iso > ev.end_date.slice(0, 10)) return false;
        return true;
      }
      return ev.event_date && ev.event_date.slice(0, 10) === iso;
    });
    matches.sort((a, b) => (a.start_time || '').localeCompare(b.start_time || ''));
    setTodayEvents(matches);
  }

  const totalHours = summary ? (summary.totals.total_minutes / 60).toFixed(1) : '0';

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-6">Dashboard</h1>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-5">
          <p className="text-sm text-slate-500 dark:text-slate-400">Total study time</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{totalHours}h</p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-5">
          <p className="text-sm text-slate-500 dark:text-slate-400">Sessions logged</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{summary?.totals.total_sessions ?? 0}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-5">
          <p className="text-sm text-slate-500 dark:text-slate-400">Tasks completed</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{summary?.taskCounts.completed ?? 0}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-slate-800 dark:text-slate-100">Upcoming tasks</h2>
            <Link to="/tasks" className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline">View all</Link>
          </div>
          <div className="space-y-2">
            {tasks.length === 0 && (
              <p className="text-sm text-slate-400 dark:text-slate-500 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-4">
                No upcoming tasks. Nice and clear!
              </p>
            )}
            {tasks.map((t) => (
              <div key={t.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-3 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-800 dark:text-slate-100">{t.title}</span>
                <span className="text-xs text-slate-400 dark:text-slate-500">
                  {t.due_date ? formatLocalDate(t.due_date) : 'No due date'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-slate-800 dark:text-slate-100">Today</h2>
            <Link to="/calendar" className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline">Calendar</Link>
          </div>
          <div className="space-y-1.5">
            {todayEvents.length === 0 && (
              <p className="text-sm text-slate-400 dark:text-slate-500 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-4">
                Nothing scheduled today.
              </p>
            )}
            {todayEvents.map((ev) => (
              <div key={ev.id} className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-3 py-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: ev.color || TYPE_COLORS[ev.type] }} />
                <div className="min-w-0">
                  <p className="text-sm text-slate-700 dark:text-slate-200 truncate">{ev.title}</p>
                  {(ev.start_time || ev.location) && (
                    <p className="text-xs text-slate-400 dark:text-slate-500">
                      {ev.start_time && ev.start_time.slice(0, 5)}
                      {ev.start_time && ev.location && ' · '}
                      {ev.location}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
