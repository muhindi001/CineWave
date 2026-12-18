export default function SkipIntro({ onSkip }) {
  return (
    <button
      onClick={onSkip}
      className="rounded-lg bg-white px-4 py-2 font-semibold text-black hover:bg-gray-200"
    >
      Skip Intro
    </button>
  );
}