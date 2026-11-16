import type { ReactNode } from "react";

interface SectionCardProps {
  title: string;
  /** Sits opposite the title, e.g. a "See All" link. */
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}

// The white panels the assessment's page is made of.
const SectionCard = ({
  title,
  action,
  className = "",
  children,
}: SectionCardProps) => (
  <section
    className={`rounded-xl bg-white p-4 shadow-[0_4px_24px_rgba(0,0,0,0.05)] ${className}`}
  >
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-lg font-semibold leading-7 text-black">{title}</h2>
      {action}
    </div>

    <div className="mt-3">{children}</div>
  </section>
);

export default SectionCard;
