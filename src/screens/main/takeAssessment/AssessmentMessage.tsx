"use client";

import { useRouter } from "next/navigation";

import Button from "@spt/components/button";
import NoData from "@spt/components/noData";

interface AssessmentMessageProps {
  heading: string;
  description: string;
  /** Read out straight away, for a failed request. */
  isError?: boolean;
}

// Stands in for the page when there is nothing to take: the assessment isn't
// there, isn't open to this learner, or couldn't be loaded.
const AssessmentMessage = ({
  heading,
  description,
  isError = false,
}: AssessmentMessageProps) => {
  const router = useRouter();

  return (
    <div
      role={isError ? "alert" : undefined}
      className="mx-auto w-full max-w-[717px] rounded-2xl bg-white px-5 py-10 shadow-[0_4px_24px_rgba(0,0,0,0.06)] sm:px-10 sm:py-14"
    >
      <NoData heading={heading} description={description}>
        <Button
          variant="darkBlue"
          className="mx-auto w-full max-w-[320px]"
          onClick={() => router.push("/")}
        >
          Back to Home
        </Button>
      </NoData>
    </div>
  );
};

export default AssessmentMessage;
