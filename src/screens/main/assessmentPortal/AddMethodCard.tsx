import { ChevronRightIcon, type IconComponent } from "./icons";

interface AddMethodCardProps {
  icon: IconComponent;
  title: string;
  description: string;
  onClick: () => void;
}

// One way of adding participants, as a card that opens the matching dialog.
const AddMethodCard = ({
  icon: Icon,
  title,
  description,
  onClick,
}: AddMethodCardProps) => (
  <button
    type="button"
    onClick={onClick}
    className="flex w-full items-start gap-3 rounded-xl border border-gray-lightest bg-[#FBFBFB] p-3 text-left transition-colors hover:border-blue-light"
  >
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-lightest text-blue">
      <Icon size={20} />
    </span>

    <span className="flex min-w-0 flex-1 flex-col gap-1">
      <span className="text-base font-medium leading-6 text-black">{title}</span>
      <span className="text-sm leading-normal text-gray">{description}</span>
    </span>

    <ChevronRightIcon
      size={20}
      className="shrink-0 self-center text-gray-darkest"
    />
  </button>
);

export default AddMethodCard;
