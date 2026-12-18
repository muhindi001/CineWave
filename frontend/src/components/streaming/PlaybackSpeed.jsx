const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];

export default function PlaybackSpeed({ value, onChange }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="rounded bg-gray-800 px-3 py-2 text-white"
      aria-label="Playback speed"
    >
      {speeds.map((speed) => (
        <option key={speed} value={speed}>
          {speed}x
        </option>
      ))}
    </select>
  );
}