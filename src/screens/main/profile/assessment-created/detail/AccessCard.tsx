import {
  ACCESS_OPTIONS,
  type AssessmentAccess,
} from "@spt/screens/main/assessmentPortal/content";

import SectionCard from "./SectionCard";

interface AccessCardProps {
  access: AssessmentAccess;
  /** Called with the other choice; the one already chosen does nothing. */
  onSelect: (access: AssessmentAccess) => void;
}

// Who can take the assessment. Picking the other choice is a decision to
// confirm, so this only reports it and leaves the asking to the page.
const AccessCard = ({ access, onSelect }: AccessCardProps) => (
  <SectionCard title="Access" className="h-full">
    <div role="radiogroup" aria-label="Access" className="flex flex-col gap-4">
      {ACCESS_OPTIONS.map((option) => {
        const selected = option.value === access;

        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => {
              if (!selected) onSelect(option.value);
            }}
            className={`flex items-start gap-3 rounded-xl border border-gray-lightest bg-[#FBFBFB] px-4 py-3 text-left transition-colors ${
              selected ? "cursor-default" : "hover:border-gray-light"
            }`}
          >
            <span
              aria-hidden="true"
              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                selected ? "border-blue" : "border-gray-light"
              }`}
            >
              {selected && <span className="h-3 w-3 rounded-full bg-blue" />}
            </span>

            <span>
              <span className="block text-base font-semibold leading-6 text-black">
                {option.title}
              </span>
              <span className="mt-0.5 block text-sm leading-5 text-gray">
                {option.description}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  </SectionCard>
);

export default AccessCard;
