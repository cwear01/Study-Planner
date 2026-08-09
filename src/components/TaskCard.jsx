import { formatLocalDate } from '../utils/date';
import ColorDot from './ColorDot';

const priorityColors = {
  high: 'bg-red-100 dark:bg-red-500/15 text-red-700 dark:text-red-400',
  medium: 'bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400',
  low: 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
};

const statusOptions = ['pending', 'in_progress', 'completed'];
const DEFAULT_COLOR = '#64748b';

export default function TaskCard({ task, onStatusChange, onDelete, onColorChange }) {
  const swatchColor = task.color || task.event_color || DEFAULT_COLOR;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-4 flex items-start justify-between gap-3">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <ColorDot color={swatchColor} onChange={(c) => onColorChange(task.id, c)} />
          <h3 className={`font-medium text-slate-800 dark:text-slate-100 ${task.status === 'completed' ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
            {task.title}
          </h3>
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityColors[task.priority]}`}>
            {task.priority}
          </span>
          {task.event_title && (
            <span
              className="text-xs px-2 py-0.5 rounded-full font-medium text-white"
              style={{ backgroundColor: task.event_color || '#6366f1' }}
            >
              {task.event_title}
            </span>
          )}
        </div>
        {task.description && (
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{task.description}</p>
        )}
        {task.due_date && (
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            Due {formatLocalDate(task.due_date)}
          </p>
        )}
      </div>
      <div className="flex flex-col items-end gap-2">
        <select
          value={task.status}
          onChange={(e) => onStatusChange(task.id, e.target.value)}
          className="text-xs border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {statusOptions.map((s) => (
            <option key={s} value={s}>{s.replace('_', ' ')}</option>
          ))}
        </select>
        <button
          onClick={() => onDelete(task.id)}
          className="text-xs text-slate-400 dark:text-slate-500 hover:text-red-600 dark:hover:text-red-400 transition"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
