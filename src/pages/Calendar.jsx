import { useEffect, useState } from 'react';
import api from '../api/axios';
import { parseLocalDate } from '../utils/date';
import ColorDot from '../components/ColorDot';
import DetailModal from '../components/DetailModal';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const TYPE_ICONS = { class: '📚', work: '💼', other: '📌' };

const TYPE_COLORS = {
  class: '#3b82f6',
  work: '#f59e0b',
  other: '#8b5cf6'
};

const VISIBLE_LIMIT = 3;

function getMonthGrid(year, month) {
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  return cells;
}

function formatTimeShort(t) {
  if (!t) return '';
  const [h, m] = t.split(':');
  const hour = Number(h);
  const period = hour >= 12 ? 'p' : 'a';
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return m === '00' ? `${displayHour}${period}` : `${displayHour}:${m}${period}`;
}

export default function Calendar() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [tasks, setTasks] = useState([]);
  const [events, setEvents] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [expandedDay, setExpandedDay] = useState(null);
  const [detailItem, setDetailItem] = useState(null);
  const [form, setForm] = useState({
    title: '', type: 'class', recurring: true, days_of_week: [1],
    event_date: '', start_date: '', end_date: '',
    start_time: '', end_time: '', location: '', color: TYPE_COLORS.class
  });

  useEffect(() => {
    loadTasks();
    loadEvents();
  }, [year, month]);

  async function loadTasks() {
    const from = new Date(year, month, 1).toISOString().slice(0, 10);
    const to = new Date(year, month + 1, 0).toISOString().slice(0, 10);
    const { data } = await api.get('/tasks', { params: { from, to } });
    setTasks(data);
  }

  async function loadEvents() {
    const { data } = await api.get('/events');
    setEvents(data);
  }

  async function handleAddEvent(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (form.recurring && form.days_of_week.length === 0) return;

    const basePayload = {
      title: form.title,
      type: form.type,
      recurring: form.recurring,
      start_time: form.start_time || null,
      end_time: form.end_time || null,
      location: form.location || null,
      color: form.color
    };

    if (form.recurring) {
      await Promise.all(
        form.days_of_week.map((dow) =>
          api.post('/events', {
            ...basePayload,
            day_of_week: dow,
            event_date: null,
            start_date: form.start_date || null,
            end_date: form.end_date || null
          })
        )
      );
    } else {
      await api.post('/events', {
        ...basePayload,
        day_of_week: null,
        event_date: form.event_date,
        start_date: null,
        end_date: null
      });
    }

    setForm({
      title: '', type: 'class', recurring: true, days_of_week: [1],
      event_date: '', start_date: '', end_date: '',
      start_time: '', end_time: '', location: '', color: TYPE_COLORS.class
    });
    setShowForm(false);
    loadEvents();
  }

  function toggleDay(dow) {
    setForm((prev) => {
      const exists = prev.days_of_week.includes(dow);
      const days_of_week = exists
        ? prev.days_of_week.filter((d) => d !== dow)
        : [...prev.days_of_week, dow].sort();
      return { ...prev, days_of_week };
    });
  }

  function handleTypeChange(type) {
    setForm((prev) => ({ ...prev, type, color: TYPE_COLORS[type] }));
  }

  async function handleDeleteItem(item) {
    if (item.kind === 'event') {
      await api.delete(`/events/${item.data.id}`);
      loadEvents();
    } else {
      await api.delete(`/tasks/${item.data.id}`);
      loadTasks();
    }
  }

  async function handleColorChangeItem(item, color) {
    if (item.kind === 'event') {
      await api.patch(`/events/${item.data.id}/color`, { color });
      loadEvents();
    } else {
      await api.patch(`/tasks/${item.data.id}/color`, { color });
      loadTasks();
    }
    setDetailItem((prev) => prev && { ...prev, data: { ...prev.data, color } });
  }

  function changeMonth(delta) {
    let newMonth = month + delta;
    let newYear = year;
    if (newMonth < 0) { newMonth = 11; newYear -= 1; }
    if (newMonth > 11) { newMonth = 0; newYear += 1; }
    setMonth(newMonth);
    setYear(newYear);
    setExpandedDay(null);
  }

  const tasksByDate = {};
  tasks.forEach((t) => {
    if (!t.due_date) return;
    const day = parseLocalDate(t.due_date).getDate();
    tasksByDate[day] = tasksByDate[day] || [];
    tasksByDate[day].push(t);
  });

  function getEventsForDay(day) {
    const dow = new Date(year, month, day).getDay();
    const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

    return events.filter((ev) => {
      if (ev.recurring) {
        if (ev.day_of_week !== dow) return false;
        if (ev.start_date && iso < ev.start_date.slice(0, 10)) return false;
        if (ev.end_date && iso > ev.end_date.slice(0, 10)) return false;
        return true;
      }
      return ev.event_date && ev.event_date.slice(0, 10) === iso;
    }).sort((a, b) => (a.start_time || '99:99').localeCompare(b.start_time || '99:99'));
  }

  const cells = getMonthGrid(year, month);
  const monthName = new Date(year, month).toLocaleString('default', { month: 'long' });
  const isToday = (d) => d === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{monthName} {year}</h1>
        <div className="flex gap-2">
          <button onClick={() => changeMonth(-1)} className="px-3 py-1.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800">
            ‹ Prev
          </button>
          <button onClick={() => changeMonth(1)} className="px-3 py-1.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800">
            Next ›
          </button>
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-3 py-1.5 rounded-md bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
          >
            {showForm ? 'Cancel' : '+ Add Class/Work'}
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleAddEvent} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-4 mb-6 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Title (e.g. Chemistry 101, Retail shift)"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <select
              value={form.type}
              onChange={(e) => handleTypeChange(e.target.value)}
              className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="class">Class</option>
              <option value="work">Work</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <ColorDot color={form.color} onChange={(c) => setForm({ ...form, color: c })} size="w-6 h-6" />
            <span className="text-xs text-slate-500 dark:text-slate-400">Color (defaults by type, click to customize)</span>
          </div>

          <div className="flex gap-4 text-sm text-slate-700 dark:text-slate-200">
            <label className="flex items-center gap-2">
              <input type="radio" checked={form.recurring} onChange={() => setForm({ ...form, recurring: true })} />
              Repeats weekly
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" checked={!form.recurring} onChange={() => setForm({ ...form, recurring: false })} />
              One-time
            </label>
          </div>

          {form.recurring ? (
            <>
              <div>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Repeats on</p>
                <div className="flex gap-1.5 flex-wrap">
                  {DAY_NAMES.map((name, i) => (
                    <button
                      type="button"
                      key={i}
                      onClick={() => toggleDay(i)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-medium border transition ${
                        form.days_of_week.includes(i)
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700'
                      }`}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Date range (optional — e.g. a semester, so it doesn't repeat forever)
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">Starts</label>
                    <input
                      type="date"
                      value={form.start_date}
                      onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                      className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">Ends</label>
                    <input
                      type="date"
                      value={form.end_date}
                      onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                      className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>
            </>
          ) : (
            <input
              type="date"
              required={!form.recurring}
              value={form.event_date}
              onChange={(e) => setForm({ ...form, event_date: e.target.value })}
              className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          )}

          <div className="grid grid-cols-3 gap-3">
            <input
              type="time"
              value={form.start_time}
              onChange={(e) => setForm({ ...form, start_time: e.target.value })}
              className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <input
              type="time"
              value={form.end_time}
              onChange={(e) => setForm({ ...form, end_time: e.target.value })}
              className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <input
              type="text"
              placeholder="Location (optional)"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <button
            type="submit"
            className="bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-indigo-700 transition"
          >
            Save
          </button>
        </form>
      )}

      <div className="grid grid-cols-7 gap-2 mb-2">
        {DAY_NAMES.map((d) => (
          <div key={d} className="text-xs font-semibold text-slate-400 dark:text-slate-500 text-center">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {cells.map((day, i) => {
          const dayEvents = day ? getEventsForDay(day) : [];
          const dayTasks = day ? (tasksByDate[day] || []) : [];
          const allItems = [
            ...dayEvents.map((ev) => ({ kind: 'event', data: ev })),
            ...dayTasks.map((t) => ({ kind: 'task', data: t }))
          ];
          const isExpanded = expandedDay === day;
          const visibleItems = isExpanded ? allItems : allItems.slice(0, VISIBLE_LIMIT);
          const hiddenCount = allItems.length - visibleItems.length;

          return (
            <div
              key={i}
              className={`min-h-[110px] rounded-lg border p-2 text-xs ${
                day ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700' : 'bg-transparent border-transparent'
              } ${isToday(day) ? 'ring-2 ring-indigo-500' : ''}`}
            >
              {day && (
                <>
                  <p className="font-medium text-slate-600 dark:text-slate-300 mb-1">{day}</p>
                  <div className="space-y-1">
                    {visibleItems.map((item) => {
                      const ev = item.kind === 'event' ? item.data : null;
                      const t = item.kind === 'task' ? item.data : null;
                      const color = ev ? (ev.color || TYPE_COLORS[ev.type]) : (t.color || t.event_color || '#64748b');
                      const label = ev
                        ? `${ev.start_time ? formatTimeShort(ev.start_time) + ' ' : ''}${ev.title}`
                        : t.title;

                      return (
                        <button
                          key={`${item.kind}-${item.data.id}`}
                          onClick={() => setDetailItem(item)}
                          className={`w-full text-left truncate px-1.5 py-0.5 rounded text-white text-[10px] hover:brightness-90 transition ${
                            item.kind === 'task' ? 'border border-dashed border-white/40' : ''
                          }`}
                          style={{ backgroundColor: color }}
                        >
                          {item.kind === 'event' && <span className="mr-0.5">{TYPE_ICONS[ev.type]}</span>}
                          {label}
                        </button>
                      );
                    })}
                    {hiddenCount > 0 && (
                      <button
                        onClick={() => setExpandedDay(day)}
                        className="w-full text-left px-1.5 py-0.5 rounded text-[10px] text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 font-medium"
                      >
                        +{hiddenCount} more
                      </button>
                    )}
                    {isExpanded && allItems.length > VISIBLE_LIMIT && (
                      <button
                        onClick={() => setExpandedDay(null)}
                        className="w-full text-left px-1.5 py-0.5 rounded text-[10px] text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300"
                      >
                        Show less
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex gap-4 mt-4 text-xs text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1.5">{TYPE_ICONS.class} Class</span>
        <span className="flex items-center gap-1.5">{TYPE_ICONS.work} Work</span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full inline-block border border-dashed border-slate-400" style={{ backgroundColor: '#64748b' }} /> Task (due date)
        </span>
        <span className="text-slate-400 dark:text-slate-500">· Click any item for details</span>
      </div>

      <DetailModal
        item={detailItem}
        onClose={() => setDetailItem(null)}
        onColorChange={handleColorChangeItem}
        onDelete={handleDeleteItem}
      />
    </div>
  );
}
