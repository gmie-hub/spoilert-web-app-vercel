interface NavigatorProps {
  /** Whether each question, in order, has an answer. */
  answered: boolean[];
  /** 0-based index of the question on screen. */
  current: number;
  onSelect: (index: number) => void;
}

const LEGEND = [
  { label: "Answered", swatch: "border-blue bg-white" },
  { label: "Current Question", swatch: "border-blue bg-blue" },
  { label: "Unanswered", swatch: "border-transparent bg-gray-lightest" },
];

// A button per question, to jump to any of them. Beside the question on a wide
// screen, four to a row; under it on a phone or tablet, where more fit in a row.
const Navigator = ({ answered, current, onSelect }: NavigatorProps) => {
  const savedCount = answered.filter(Boolean).length;

  return (
    <aside
      aria-label="Question Navigator"
      className="min-w-0 rounded-2xl bg-white p-5 shadow-[0_4px_24px_rgba(0,0,0,0.06)] sm:p-6"
    >
      <h2 className="text-lg font-semibold text-black">Question Navigator</h2>

      <p className="mt-3 text-sm text-gray">
        {savedCount} {savedCount === 1 ? "answer" : "answers"} saved ·{" "}
        {answered.length - savedCount} unanswered
      </p>

      <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-4">
        {answered.map((isAnswered, index) => {
          const isCurrent = index === current;

          return (
            <button
              key={index}
              type="button"
              onClick={() => onSelect(index)}
              aria-label={`Question ${index + 1}, ${
                isAnswered ? "answered" : "unanswered"
              }`}
              aria-current={isCurrent ? "step" : undefined}
              className={`h-11 rounded-lg border text-sm font-semibold transition-colors ${
                isCurrent
                  ? "border-blue bg-blue text-white"
                  : isAnswered
                    ? "border-blue bg-white text-blue hover:bg-blue-cool"
                    : "border-transparent bg-gray-lightest text-gray-darker hover:bg-gray-lighter"
              }`}
            >
              {index + 1}
            </button>
          );
        })}
      </div>

      <ul className="mt-5 flex flex-col gap-2 text-xs text-gray-darker">
        {LEGEND.map((item) => (
          <li key={item.label} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`h-4 w-4 shrink-0 rounded border ${item.swatch}`}
            />
            {item.label}
          </li>
        ))}
      </ul>
    </aside>
  );
};

export default Navigator;
