import type { ReactElement, ReactNode, SVGProps } from "react";

export type IconProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  /** Rendered width and height in px. */
  size?: number;
};

export type IconComponent = (props: IconProps) => ReactElement;

// 24px outline icons drawn on one grid with a 1.5 stroke, so they sit together
// the way the Spoylz-type icons do. They take their colour from the text colour
// of the element they are in (`currentColor`).
const createIcon = (paths: ReactNode): IconComponent =>
  function Icon({ size = 24, ...props }: IconProps) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        {...props}
      >
        {paths}
      </svg>
    );
  };

export const ClipboardIcon = createIcon(
  <>
    <rect x="8" y="2.5" width="8" height="3.5" rx="1.5" />
    <path d="M16 4.5h1.2c1.9 0 2.8 1 2.8 3v10.5c0 2.4-1.1 3.5-3.5 3.5h-9C5.1 21.5 4 20.4 4 18V7.5c0-2 .9-3 2.8-3H8" />
    <path d="M8.5 12h7M8.5 16h4.5" />
  </>,
);

export const BriefcaseIcon = createIcon(
  <>
    <path d="M8 21.5h8c3.7 0 4.4-1.5 4.6-3.3l.7-7.2c.2-2.2-.5-3.9-4.1-3.9H6.8C3.2 7.1 2.5 8.8 2.7 11l.7 7.2c.2 1.8.9 3.3 4.6 3.3Z" />
    <path d="M8 7.1v-.6C8 4.5 8 3 11.2 3h1.6C16 3 16 4.5 16 6.5v.6" />
    <path d="M13.5 13.2v1.1c0 1.2 0 1.7-1.5 1.7s-1.5-.5-1.5-1.7v-1.1c0-1.2 0-1.2 1.5-1.2s1.5 0 1.5 1.2Z" />
    <path d="M20.9 11.5a16 16 0 0 1-7.4 2.7M3.1 11.8a16 16 0 0 0 7.4 2.4" />
  </>,
);

export const CubeIcon = createIcon(
  <>
    <path d="M3.3 7.6 12 12.6l8.7-5M12 21.5v-8.9" />
    <path d="m9.9 2.7-5.3 3c-1.2.7-2.2 2.4-2.2 3.8v5c0 1.4 1 3.1 2.2 3.8l5.3 3c1.1.7 3 .7 4.2 0l5.3-3c1.2-.7 2.2-2.4 2.2-3.8v-5c0-1.4-1-3.1-2.2-3.8l-5.3-3c-1.2-.6-3-.6-4.2 0Z" />
  </>,
);

export const BookOpenIcon = createIcon(
  <>
    <path d="M22 16.74V4.67c0-1.2-.98-2.09-2.17-1.99h-.06c-2.1.18-5.29 1.25-7.07 2.37l-.17.11c-.29.18-.77.18-1.06 0l-.25-.15C9.44 3.9 6.26 2.84 4.16 2.67 2.97 2.57 2 3.47 2 4.66v12.08c0 .96.78 1.86 1.74 1.98l.29.04c2.17.29 5.52 1.39 7.44 2.44l.04.02c.27.15.7.15.97 0 1.92-1.06 5.28-2.17 7.46-2.46l.33-.04c.96-.12 1.74-1.02 1.74-1.98Z" />
    <path d="M12 5.49v15M7.75 8.49H5.5M8.5 11.49h-3" />
  </>,
);

export const DocumentIcon = createIcon(
  <>
    <path d="M21 8.5V16c0 4-2 6-6 6H9c-4 0-6-2-6-6V8c0-4 2-6 6-6h6c4 0 6 2 6 6.5Z" />
    <path d="M14.5 2v2.5c0 1.4 1.1 2.5 2.5 2.5h4" />
    <path d="M8 12.5h8M8 16.5h5" />
  </>,
);

export const GraduationCapIcon = createIcon(
  <>
    <path d="M12 4 2 9l10 5 10-5-10-5Z" />
    <path d="M6 11.6v4.3c0 1.4 2.7 3.1 6 3.1s6-1.7 6-3.1v-4.3" />
    <path d="M22 9v6" />
  </>,
);

export const CertificateIcon = createIcon(
  <>
    <circle cx="12" cy="9.2" r="6.2" />
    <circle cx="12" cy="9.2" r="2.4" />
    <path d="m8.4 14.3-1.6 7.2 5.2-2.7 5.2 2.7-1.6-7.2" />
  </>,
);

export const OverlapIcon = createIcon(
  <>
    <rect x="2.8" y="7.8" width="13" height="13.4" rx="3.2" />
    <path d="M8 4.6A3 3 0 0 1 11 2.8h6.2a3 3 0 0 1 3 3v8.4a3 3 0 0 1-2.4 2.9" />
  </>,
);

export const UsersIcon = createIcon(
  <>
    <path d="M9 11a3.6 3.6 0 1 0 0-7.2A3.6 3.6 0 0 0 9 11Z" />
    <path d="M2.5 20.2c0-3.2 2.9-5.7 6.5-5.7s6.5 2.5 6.5 5.7" />
    <path d="M16.2 4.2a3.4 3.4 0 0 1 0 6.6M18 14.8c2 .6 3.5 2.3 3.5 4.6" />
  </>,
);

export const TrackIcon = createIcon(
  <>
    <path d="M12 21.5a9.5 9.5 0 1 0 0-19 9.5 9.5 0 0 0 0 19Z" />
    <path d="m7.8 12.4 2.7 2.7 5.7-5.9" />
  </>,
);

export const SlidersIcon = createIcon(
  <>
    <path d="M3 7h9M17 7h4M3 17h4M12 17h9" />
    <circle cx="14.5" cy="7" r="2.5" />
    <circle cx="9.5" cy="17" r="2.5" />
  </>,
);

export const CalendarIcon = createIcon(
  <>
    <path d="M8 2v3M16 2v3M3.5 9.1h17" />
    <path d="M21 8.5V17c0 3-1.5 5-5 5H8c-3.5 0-5-2-5-5V8.5c0-3 1.5-5 5-5h8c3.5 0 5 2 5 5Z" />
    <path
      d="M15.7 13.7h.01M15.7 16.7h.01M12 13.7h.01M12 16.7h.01M8.3 13.7h.01M8.3 16.7h.01"
      strokeWidth={2}
    />
  </>,
);

export const ClockIcon = createIcon(
  <>
    <path d="M22 12c0 5.52-4.48 10-10 10S2 17.52 2 12 6.48 2 12 2s10 4.48 10 10Z" />
    <path d="m15.7 15.2-3.1-1.85c-.54-.32-.98-1.09-.98-1.72V7.5" />
  </>,
);

export const InfoIcon = createIcon(
  <>
    <path d="M22 12c0 5.52-4.48 10-10 10S2 17.52 2 12 6.48 2 12 2s10 4.48 10 10Z" />
    <path d="M12 8v5" />
    <path d="M12 16h.01" strokeWidth={2} />
  </>,
);

export const PlusCircleIcon = createIcon(
  <>
    <path d="M22 12c0 5.52-4.48 10-10 10S2 17.52 2 12 6.48 2 12 2s10 4.48 10 10Z" />
    <path d="M8 12h8M12 16V8" />
  </>,
);

export const TrashIcon = createIcon(
  <>
    <path d="M21 5.98c-3.33-.33-6.68-.5-10.02-.5-1.98 0-3.96.1-5.94.3L3 5.98" />
    <path d="m8.5 5.97.22-1.31C8.88 3.71 9 3 10.69 3h2.62c1.69 0 1.82.75 1.97 1.66l.22 1.31" />
    <path d="m18.85 9.14-.65 10.07C18.09 20.78 18 22 15.21 22H8.79C6 22 5.91 20.78 5.8 19.21L5.15 9.14" />
    <path d="M10.33 16.5h3.33M9.5 12.5h5" />
  </>,
);

export const CheckIcon = createIcon(<path d="m5 12.5 4.5 4.5L19 7.5" />);

export const ChevronDownIcon = createIcon(
  <path d="m19.92 8.95-6.52 6.52c-.77.77-2.03.77-2.8 0L4.08 8.95" />,
);

export const ChevronRightIcon = createIcon(
  <path d="m8.91 19.92 6.52-6.52c.77-.77.77-2.03 0-2.8L8.91 4.08" />,
);

export const CloseIcon = createIcon(<path d="M18 6 6 18M6 6l12 12" />);

export const FileUploadIcon = createIcon(
  <>
    <path d="M21 8.5V16c0 4-2 6-6 6H9c-4 0-6-2-6-6V8c0-4 2-6 6-6h6c4 0 6 2 6 6.5Z" />
    <path d="M14.5 2v2.5c0 1.4 1.1 2.5 2.5 2.5h4" />
    <path d="M12 17.5v-6m0 0-2.2 2.2M12 11.5l2.2 2.2" />
  </>,
);

export const CopyIcon = createIcon(
  <>
    <path d="M16 12.9v4.2c0 3.5-1.4 4.9-4.9 4.9H6.9C3.4 22 2 20.6 2 17.1v-4.2C2 9.4 3.4 8 6.9 8h4.2c3.5 0 4.9 1.4 4.9 4.9Z" />
    <path d="M22 6.9v4.2c0 3.5-1.4 4.9-4.9 4.9H16v-3.1C16 9.4 14.6 8 11.1 8H8V6.9C8 3.4 9.4 2 12.9 2h4.2C20.6 2 22 3.4 22 6.9Z" />
  </>,
);

export const DownloadIcon = createIcon(
  <>
    <path d="M12 3.5v12m0 0-4-4m4 4 4-4" />
    <path d="M4 13.5v3c0 2.5 1.5 4 4 4h8c2.5 0 4-1.5 4-4v-3" />
  </>,
);

export const PercentCircleIcon = createIcon(
  <>
    <path d="M22 12c0 5.52-4.48 10-10 10S2 17.52 2 12 6.48 2 12 2s10 4.48 10 10Z" />
    <path d="m8.5 15.5 7-7" />
    <path d="M8.8 9.2h.01M15.2 14.8h.01" strokeWidth={2.4} />
  </>,
);

export const MinusCircleIcon = createIcon(
  <>
    <path d="M22 12c0 5.52-4.48 10-10 10S2 17.52 2 12 6.48 2 12 2s10 4.48 10 10Z" />
    <path d="M8 12h8" />
  </>,
);

export const EyeIcon = createIcon(
  <>
    <path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
    <circle cx="12" cy="12" r="3" />
  </>,
);

export const UndoIcon = createIcon(
  <>
    <path d="m8.5 4.5-4.5 4.5 4.5 4.5" />
    <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H10" />
  </>,
);

// A circular arrow: another go.
export const RetryIcon = createIcon(
  <>
    <path d="M20.5 4.5v5h-5" />
    <path d="M19.4 14.5A8 8 0 1 1 17.7 6.3l2.8 3.2" />
  </>,
);

export const LinkIcon = createIcon(
  <>
    <path d="M10.5 13.5a4 4 0 0 0 5.66 0l3.2-3.2a4 4 0 0 0-5.66-5.66l-1.1 1.1" />
    <path d="M13.5 10.5a4 4 0 0 0-5.66 0l-3.2 3.2a4 4 0 0 0 5.66 5.66l1.1-1.1" />
  </>,
);

export const RocketIcon = createIcon(
  <>
    <path d="M12 2.5c3.6 2.2 5.5 5.6 5.5 9.5v3.5h-11V12c0-3.9 1.9-7.3 5.5-9.5Z" />
    <circle cx="12" cy="9.5" r="1.7" />
    <path d="m6.5 14-2.5 2.8V20l3.5-1.6M17.5 14l2.5 2.8V20l-3.5-1.6M12 18.5v3" />
  </>,
);

export const PlusIcon = createIcon(<path d="M5 12h14M12 19V5" />);

export const PencilIcon = createIcon(
  <>
    <path d="m16.04 3.02-7.88 7.88c-.3.3-.6.9-.66 1.33l-.43 3.01c-.16 1.09.61 1.85 1.7 1.7l3.01-.43c.42-.06 1.02-.36 1.33-.66l7.88-7.88c1.36-1.36 2-2.94 0-4.94-2-2-3.58-1.36-4.94 0Z" />
    <path d="M14.91 4.15a7.14 7.14 0 0 0 4.94 4.94M3 22h18" />
  </>,
);

export const ExportIcon = createIcon(
  <>
    <path d="M12 15.5V3.5m0 0-4 4m4-4 4 4" />
    <path d="M4 13.5v3c0 2.5 1.5 4 4 4h8c2.5 0 4-1.5 4-4v-3" />
  </>,
);
