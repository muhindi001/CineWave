export default function QualitySelector({
  levels,
  selectedLevel,
  onChange,
}) {
  return (
    <select
      value={selectedLevel}
      onChange={(e) => onChange(Number(e.target.value))}
      className="rounded bg-gray-800 px-3 py-2 text-white"
      aria-label="Video quality"
    >
      <option value={-1}>Auto</option>

      {levels.map((level, index) => (
        <option key={index} value={index}>
          {level.height}p
        </option>
      ))}
    </select>
  );
}