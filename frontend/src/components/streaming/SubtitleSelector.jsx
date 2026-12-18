export default function SubtitleSelector({
  subtitles,
  selectedSubtitle,
  onChange,
}) {
  return (
    <select
      value={selectedSubtitle}
      onChange={(e) => onChange(e.target.value)}
      className="rounded bg-gray-800 px-3 py-2 text-white"
      aria-label="Subtitles"
    >
      <option value="">Subtitles Off</option>

      {subtitles.map((subtitle) => (
        <option key={subtitle.id} value={String(subtitle.id)}>
          {subtitle.label}
        </option>
      ))}
    </select>
  );
}