import { useEffect, useState } from 'react';
import api from '../api/axios';
import TaskCard from '../components/TaskCard';
import ColorDot from '../components/ColorDot';
import { dedupeEventsByTitle } from '../utils/tags';

const DEFAULT_COLOR = '#6366f1';

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [tags, setTags] = useState([]);
  const [filter, setFilter] = useState('all');
  const [form, setForm] = useState({
    title: '', description: '', due_date: '', priority: 'medium', event_id: '', color: DEFAULT_COLOR
  });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadTasks();
    loadTags();
  }, []);

  async function loadTasks() {
    const { data } = await api.get('/tasks');
    setTasks(data);
  }

  async function loadTags() {
    const { data } = await api.get('/events');
    setTags(dedupeEventsByTitle(data));
  }

  async function handleAddTask(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    await api.post('/tasks', {
      ...form,
      event_id: form.event_id || null,
      due_date: form.due_date || null
    });
    setForm({ title: '', description: '', due_date: '', priority: 'medium', event_id: '', color: DEFAULT_COLOR });
    setShowForm(false);
    loadTasks();
  }

  async function handleStatusChange(id, status) {
    await api.patch(`/tasks/${id}/status`, { status });
    loadTasks();
  }

  async function handleColorChange(id, color) {
    await api.patch(`/tasks/${id}/color`, { color });
    loadTasks();
  }

  async function handleDelete(id) {
    await api.delete(`/tasks/${id}`);
    loadTasks();
  }

  const filteredTasks = filter === 'all' ? tasks : tasks.filter((t) => t.status === filter);

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Tasks</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-indigo-700 transition"
        >
          {showForm ? 'Cancel' : '+ New Task'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAddTask} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-4 mb-6 space-y-3">
          <input
            type="text"
            placeholder="Task title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <textarea
            placeholder="Description (optional)"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            rows={2}
          />
          <div className="grid grid-cols-3 gap-3">
            <input
              type="date"
              value={form.due_date}
              onChange={(e) => setForm({ ...form, due_date: e.target.value })}
              className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <select
              value={form.event_id}
              onChange={(e) => setForm({ ...form, event_id: e.target.value })}
              className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">No class/work tag</option>
              {tags.map((t) => (
                <option key={t.id} value={t.id}>{t.title}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <ColorDot color={form.color} onChange={(c) => setForm({ ...form, color: c })} size="w-6 h-6" />
            <span className="text-xs text-slate-500 dark:text-slate-400">Task color (used if no tag, or to override it)</span>
          </div>
          <button
            type="submit"
            className="bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-indigo-700 transition"
          >
            Add Task
          </button>
        </form>
      )}

      <div className="flex gap-2 mb-4">
        {['all', 'pending', 'in_progress', 'completed'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`text-sm px-3 py-1.5 rounded-md font-medium transition ${
              filter === f
                ? 'bg-indigo-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {f.replace('_', ' ')}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filteredTasks.length === 0 && (
          <p className="text-sm text-slate-400 dark:text-slate-500 text-center py-8">No tasks here yet.</p>
        )}
        {filteredTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onStatusChange={handleStatusChange}
            onDelete={handleDelete}
            onColorChange={handleColorChange}
          />
        ))}
      </div>
    </div>
  );
}
