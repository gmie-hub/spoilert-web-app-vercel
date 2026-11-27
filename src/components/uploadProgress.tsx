"use client";

import type { FC } from "react";

export type UploadProgressTone = "default" | "success" | "error";

const fillTone: Record<UploadProgressTone, string> = {
  default: "bg-blue",
  success: "bg-green",
  error: "bg-red",
};

interface UploadProgressTrackProps {
  /** 0–100. */
  percent: number;
  /** What is uploading; read out together with the percentage. */
  label: string;
  tone?: UploadProgressTone;
  /** Every byte is sent and the server is still working on it. */
  isProcessing?: boolean;
  size?: "sm" | "md";
  className?: string;
}

/** The bar on its own, for rows that lay out their own text. */
export const UploadProgressTrack: FC<UploadProgressTrackProps> = ({
  percent,
  label,
  tone = "default",
  isProcessing = false,
  size = "sm",
  className = "",
}) => {
  const value = Math.min(100, Math.max(0, Math.round(percent)));

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      aria-valuetext={isProcessing ? `${value}%, processing` : `${value}%`}
      className={`w-full overflow-hidden rounded-full bg-blue-lightest ${
        size === "md" ? "h-2.5" : "h-1.5"
      } ${className}`}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-300 ease-out ${fillTone[tone]} ${
          isProcessing ? "animate-pulse" : ""
        }`}
        style={{ width: `${value}%` }}
      />
    </div>
  );
};

interface UploadProgressProps extends UploadProgressTrackProps {
  /** Shown on the left of the percentage; defaults to `label`. */
  caption?: string;
}

/** A caption and its percentage above the bar. */
const UploadProgress: FC<UploadProgressProps> = ({
  caption,
  className = "",
  ...trackProps
}) => {
  const value = Math.min(100, Math.max(0, Math.round(trackProps.percent)));

  return (
    <div className={`flex w-full flex-col gap-1.5 ${className}`}>
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="min-w-0 truncate text-gray">
          {caption ?? trackProps.label}
        </span>
        {/* Fixed-width digits, so the text doesn't shuffle as it counts up. */}
        <span
          aria-hidden
          className={`shrink-0 font-semibold tabular-nums ${
            trackProps.tone === "error" ? "text-red" : "text-blue"
          }`}
        >
          {value}%
        </span>
      </div>
      <UploadProgressTrack {...trackProps} />
    </div>
  );
};

export default UploadProgress;
