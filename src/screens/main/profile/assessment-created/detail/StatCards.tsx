import {
  CheckIcon,
  type IconComponent,
  MinusCircleIcon,
  PercentCircleIcon,
  UsersIcon,
} from "@spt/screens/main/assessmentPortal/icons";

import type { AssessmentStats } from "../types";

interface StatCardProps {
  label: string;
  value: string;
  icon: IconComponent;
  /** Tints the card and its icon tile. */
  card: string;
  tile: string;
}

const StatCard = ({ label, value, icon: Icon, card, tile }: StatCardProps) => (
  <div className={`rounded-xl border px-6 py-3 ${card}`}>
    <span
      className={`flex h-10 w-10 items-center justify-center rounded-lg text-white ${tile}`}
    >
      <Icon size={20} />
    </span>

    <p className="mt-3 text-base leading-6 text-gray">{label}</p>
    <p className="mt-1 text-[28px] font-semibold leading-9 text-black">
      {value}
    </p>
  </div>
);

// The four counts at the top of an assessment's page.
const StatCards = ({ stats }: { stats: AssessmentStats }) => (
  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
    <StatCard
      label="Total Participants"
      value={String(stats.totalParticipants)}
      icon={UsersIcon}
      card="border-[#F2CFEC] bg-[#FBEFF9]"
      tile="bg-[#E66AD2]"
    />
    <StatCard
      label="Average Score"
      value={stats.averageScore === null ? "—" : `${stats.averageScore}%`}
      icon={PercentCircleIcon}
      card="border-[#BFE4F5] bg-[#E0F4FC]"
      tile="bg-blue-dark"
    />
    <StatCard
      label="Completed"
      value={String(stats.completed)}
      icon={CheckIcon}
      card="border-[#BDEFCB] bg-green-light"
      tile="bg-green"
    />
    <StatCard
      label="Not Started"
      value={String(stats.notStarted)}
      icon={MinusCircleIcon}
      card="border-[#D6D6D6] bg-[#EFEFEF]"
      tile="bg-gray-darkest"
    />
  </div>
);

export default StatCards;
