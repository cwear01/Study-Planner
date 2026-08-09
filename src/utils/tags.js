export function dedupeEventsByTitle(events) {
  const seen = new Map();
  for (const ev of events) {
    if (!seen.has(ev.title)) {
      seen.set(ev.title, ev);
    }
  }
  return Array.from(seen.values());
}