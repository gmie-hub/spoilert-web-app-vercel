interface UnreadBadgeProps {
  /** Renders nothing when there is nothing unread. */
  count: number;
  /**
   * Adds a white ring so the badge stays crisp where it overlaps another
   * element, e.g. the corner of a button or an icon.
   */
  ring?: boolean;
  className?: string;
}

/** Past this many, the badge says "99+" so it never outgrows its spot. */
const MAX_COUNT = 99;

/**
 * The red circle that shows how many messages are unread. One digit is a true
 * circle; two or three digits stretch it into a pill that keeps its height.
 */
export default function UnreadBadge({ count, ring = false, className = "" }: UnreadBadgeProps) {
  if (!Number.isFinite(count) || count <= 0) return null;

  const label = `${count} unread message${count === 1 ? "" : "s"}`;

  return (
    <span
      title={label}
      className={`inline-flex h-5 min-w-5 shrink-0 select-none items-center justify-center rounded-full bg-red-500 px-1.5 text-[11px] font-bold leading-none tabular-nums text-white ${
        ring ? "ring-2 ring-white" : ""
      } ${className}`}
    >
      <span aria-hidden="true">{count > MAX_COUNT ? `${MAX_COUNT}+` : count}</span>
      <span className="sr-only">{label}</span>
    </span>
  );
}
