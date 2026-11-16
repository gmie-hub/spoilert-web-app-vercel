import type { IconComponent } from "@spt/screens/main/assessmentPortal/icons";

import SectionCard from "./SectionCard";

export interface QuickAction {
  label: string;
  icon: IconComponent;
  onClick: () => void;
}

const ActionTile = ({ label, icon: Icon, onClick }: QuickAction) => (
  <button
    type="button"
    onClick={onClick}
    className="flex h-[99px] flex-col items-center justify-center gap-2 rounded-xl border border-gray-lightest bg-[#FBFBFB] text-base font-medium text-blue transition-colors hover:border-blue-light hover:bg-blue-cool"
  >
    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-lightest">
      <Icon size={20} />
    </span>
    {label}
  </button>
);

// The tiles share the row equally: two are set wider apart than three.
const QuickActions = ({ actions }: { actions: QuickAction[] }) => (
  <SectionCard title="Quick Actions">
    <div
      className={`grid grid-cols-1 ${
        actions.length >= 3 ? "gap-4 sm:grid-cols-3" : "gap-6 sm:grid-cols-2"
      }`}
    >
      {actions.map((action) => (
        <ActionTile key={action.label} {...action} />
      ))}
    </div>
  </SectionCard>
);

export default QuickActions;
