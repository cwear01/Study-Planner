import ColorDot from './ColorDot';

const TYPE_ICONS = { class: '📚', work: '💼', other: '📌' };
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function formatTime(t) {
  if (!t) return null;
  const [h, m] = t.split(':');
  const hour = Number(h);
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${m} ${period}`;
}

function formatDateReadable(dateStr) {
  if (!dateStr) return null;
  const [y, m, d] = dateStr.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('default', { month: 'long', day: 'numeric', year: 'numeric' });
}

export default function DetailModal({ item, onClose, onColorChange, onDelete }) {
  if (!item) return null;
  const isEvent = item.kind === 'event';
  const data = item.data;

  const timeRange = isEvent && (data.start_time || data.end_time)
    ? [formatTime(data.start_time), formatTime(data.end_time)].filter(Boolean).join(' – ')
    : null;

  return (
    <div
      className="fixed inset-0 bg-black/40 dark:bg-black/60 z-50 flex items-center justify-center px-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl w-full max-w-sm p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2 min-w-0">
            <ColorDot
              color={data.color || (isEvent ? '#6366f1' : '#64748b')}
              onChange={(c) => onColorChange(item, c)}
              size="w-6 h-6"
            />
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100 truncate">
              {isEvent && TYPE_ICONS[data.type]} {data.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 text-xl leading-none shrink-0"
          >
            ×
          </button>
        </div>

        <div className="space-y-2.5 text-sm">
          {isEvent && (
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500 w-20 shrink-0">Type</span>
              <span className="capitalize">{data.type}</span>
            </div>
          )}

          {isEvent && timeRange && (
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500 w-20 shrink-0">Time</span>
              <span>{timeRange}</span>
            </div>
          )}

          {isEvent && data.location && (
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500 w-20 shrink-0">Location</span>
              <span>{data.location}</span>
            </div>
          )}

          {isEvent && data.recurring && (
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500 w-20 shrink-0">Repeats</span>
              <span>
                Every {DAY_NAMES[data.day_of_week]}
                {(data.start_date || data.end_date) && (
                  <span className="block text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                    {data.start_date ? formatDateReadable(data.start_date) : 'No start'} – {data.end_date ? formatDateReadable(data.end_date) : 'ongoing'}
                  </span>
                )}
              </span>
            </div>
          )}

          {isEvent && !data.recurring && data.event_date && (
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500 w-20 shrink-0">Date</span>
              <span>{formatDateReadable(data.event_date)}</span>
            </div>
          )}

          {!isEvent && (
            <>
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500 w-20 shrink-0">Priority</span>
                <span className="capitalize">{data.priority}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500 w-20 shrink-0">Status</span>
                <span className="capitalize">{data.status?.replace('_', ' ')}</span>
              </div>
              {data.due_date && (
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <span className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500 w-20 shrink-0">Due</span>
                  <span>{formatDateReadable(data.due_date)}</span>
                </div>
              )}
              {data.event_title && (
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <span className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500 w-20 shrink-0">Tag</span>
                  <span>{data.event_title}</span>
                </div>
              )}
              {data.description && (
                <div className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                  <span className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500 w-20 shrink-0 pt-0.5">Notes</span>
                  <span>{data.description}</span>
                </div>
              )}
            </>
          )}
        </div>

        <button
          onClick={() => { onDelete(item); onClose(); }}
          className="mt-5 w-full text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-md py-2 transition"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
