export default function ColorDot({ color, onChange, size = 'w-5 h-5' }) {
  return (
    <label className={`relative inline-block ${size} rounded-full cursor-pointer ring-1 ring-black/10 dark:ring-white/20 shrink-0`} style={{ backgroundColor: color }}>
      <input
        type="color"
        value={color}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        title="Change color"
      />
    </label>
  );
}