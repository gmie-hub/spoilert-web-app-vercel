import type { ParticipantStatus } from "../types";

const STATUS: Record<ParticipantStatus, { label: string; tone: string }> = {
  completed: { label: "Completed", tone: "bg-green-light text-green" },
  "not-started": {
    label: "Not Started",
    tone: "bg-gray-faint text-gray-darkest",
  },
};

// How far someone has got, as the small tinted tag the tables use.
const ParticipantStatusPill = ({ status }: { status: ParticipantStatus }) => (
  <span
    className={`inline-block rounded-md px-2 py-0.5 leading-6 ${STATUS[status].tone}`}
  >
    {STATUS[status].label}
  </span>
);

export default ParticipantStatusPill;
