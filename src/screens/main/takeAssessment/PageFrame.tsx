"use client";

import type { ReactNode } from "react";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import ArrowLeftIcon from "@spt/assets/icons/arrow-left.svg";
import Bone from "@spt/components/skeleton";
import { PUBLIC_ASSESSMENTS_PATH } from "@spt/screens/main/home/assessments/paths";

interface PageFrameProps {
  /** The assessment's title, for the last crumb; a placeholder shows while it is unknown. */
  crumb?: string;
  children: ReactNode;
}

// The page every assessment screen sits in: the width and side gutters of the
// other pages, and the Back link with its breadcrumb. The breadcrumb wraps onto
// a second line on a phone, and a long title is cut short rather than pushing
// the page wider.
const PageFrame = ({ crumb, children }: PageFrameProps) => {
  const router = useRouter();

  const goBack = () => {
    // Opened from a link with nothing behind it, so there is no page to go back to.
    if (window.history.length > 1) router.back();
    else router.push(PUBLIC_ASSESSMENTS_PATH);
  };

  return (
    <main className="mx-auto w-full max-w-[1440px] px-4 pb-16 pt-6 md:px-10 md:pt-8 xl:px-[100px]">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-gray-dark"
      >
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-2 font-medium text-blue"
        >
          <Image src={ArrowLeftIcon} alt="" width={20} height={20} />
          Back
        </button>

        <span aria-hidden="true" className="h-5 w-px bg-gray-lightest" />

        <Link href="/" className="underline underline-offset-2">
          Homepage
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={PUBLIC_ASSESSMENTS_PATH}
          className="underline underline-offset-2"
        >
          Assessment Spoylz
        </Link>
        <span aria-hidden="true">/</span>

        {crumb === undefined ? (
          <Bone className="h-4 w-32" tone="soft" />
        ) : (
          <span aria-current="page" className="max-w-full truncate">
            {crumb}
          </span>
        )}
      </nav>

      <div className="mt-6 sm:mt-8">{children}</div>
    </main>
  );
};

export default PageFrame;
