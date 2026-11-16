"use client";

import { type ReactNode, useEffect, useId, useRef } from "react";

import { createPortal } from "react-dom";

import { CloseIcon } from "./icons";

interface PortalModalProps {
  title: string;
  /** A line of explanation under the title. */
  description?: string;
  /**
   * For dialogs that draw their own heading and close with a button of their
   * own: the title is then only read out to screen readers, and there is no X.
   */
  hideHeader?: boolean;
  /** With `hideHeader`: still puts an X in the top corner of the dialog. */
  showCloseButton?: boolean;
  onClose: () => void;
  children: ReactNode;
}

// The portal's own dialog: as wide as the form card behind it, with a fixed
// header and a body that scrolls when a long form doesn't fit the window.
// Render it only while it should be open. It is shown above the site header
// (z-50), and it closes on the X or Escape but not on a click outside, so a
// half-written question isn't lost by a stray click.
const PortalModal = ({
  title,
  description,
  hideHeader = false,
  showCloseButton = false,
  onClose,
  children,
}: PortalModalProps) => {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  // Keep the page behind from scrolling, and hand focus to the dialog, then
  // back to whatever opened it.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    panelRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      opener?.focus?.();
    };
  }, []);

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/30 p-4"
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative flex max-h-full w-full max-w-[619px] flex-col rounded-2xl bg-white p-6 shadow-2xl outline-none sm:p-10"
      >
        {hideHeader ? (
          <>
            <h2 id={titleId} className="sr-only">
              {title}
            </h2>

            {showCloseButton && (
              <button
                type="button"
                aria-label="Close"
                onClick={onClose}
                className="absolute right-6 top-6 z-10 text-black transition-opacity hover:opacity-70 sm:right-10 sm:top-10"
              >
                <CloseIcon size={24} />
              </button>
            )}
          </>
        ) : (
          <div className="shrink-0">
            <div className="flex items-center justify-between gap-4">
              <h2
                id={titleId}
                className="text-xl font-semibold leading-7 text-black"
              >
                {title}
              </h2>

              <button
                type="button"
                aria-label="Close"
                onClick={onClose}
                className="shrink-0 text-black transition-opacity hover:opacity-70"
              >
                <CloseIcon size={24} />
              </button>
            </div>

            {description && (
              <p className="mt-2 text-sm leading-normal text-gray">
                {description}
              </p>
            )}
          </div>
        )}

        {/* The negative margin and matching padding give buttons room to grow
            on hover without being clipped by the scrolling body. */}
        <div
          className={`-mx-4 -mb-1 min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 pb-1 ${
            hideHeader ? "" : "mt-6"
          }`}
        >
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default PortalModal;
