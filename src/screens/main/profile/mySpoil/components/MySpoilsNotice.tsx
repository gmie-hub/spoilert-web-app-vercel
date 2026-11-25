"use client";

import { type FC } from "react";

interface MySpoilsNoticeProps {
  message: string;
  onRetry: () => void;
  isRetrying?: boolean;
  /** "error": nothing could load. "warning": what is shown is incomplete. */
  tone?: "error" | "warning";
  className?: string;
}

/** A load failure in the My Spoylz list, with a way to try again. */
const MySpoilsNotice: FC<MySpoilsNoticeProps> = ({
  message,
  onRetry,
  isRetrying = false,
  tone = "warning",
  className = "",
}) => (
  <div
    role={tone === "error" ? "alert" : "status"}
    className={`flex flex-col gap-3 rounded-2xl border p-4 text-sm sm:flex-row sm:items-center sm:justify-between ${
      tone === "error"
        ? "border-red-100 bg-red-50 text-red-700"
        : "border-[#FCE7B2] bg-[#FFF8E1] text-[#92400E]"
    } ${className}`}
  >
    <p>{message}</p>
    <button
      type="button"
      onClick={onRetry}
      disabled={isRetrying}
      className="shrink-0 cursor-pointer self-start rounded-[10px] border border-current px-4 py-2 font-semibold transition hover:bg-white/60 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
    >
      {isRetrying ? "Retrying..." : "Retry"}
    </button>
  </div>
);

export default MySpoilsNotice;
