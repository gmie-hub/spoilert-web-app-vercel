"use client";

import { useRouter } from "next/navigation";

import Button from "@spt/components/button";

import BackLink from "./BackLink";
import { PORTAL_FEATURES, type PortalFeature } from "./content";
import { ClipboardIcon } from "./icons";
import UnfinishedAssessmentBanner from "./UnfinishedAssessmentBanner";
import { useStartNewAssessment } from "./useStartNewAssessment";

const FeatureCard = ({ title, description, icon: Icon }: PortalFeature) => (
  <article className="flex gap-3.5 rounded-xl border border-gray-lightest bg-white p-6 shadow-[0_4px_16px_rgba(0,0,0,0.07)]">
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-lightest text-blue">
      <Icon size={20} />
    </span>

    <div>
      <h3 className="text-lg font-semibold leading-6 text-black">{title}</h3>
      <p className="mt-1.5 text-base leading-6 text-gray">{description}</p>
    </div>
  </article>
);

const AssessmentPortal = () => {
  const router = useRouter();
  const { start: startNewAssessment, confirmModal } = useStartNewAssessment();

  const gridFeatures = PORTAL_FEATURES.filter((feature) => !feature.wide);
  const wideFeatures = PORTAL_FEATURES.filter((feature) => feature.wide);

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pb-16 pt-4 md:px-10 xl:px-[100px]">
      <BackLink onClick={() => router.push("/create-spoils")} />

      <section className="relative mt-4 overflow-hidden rounded-xl bg-blue p-6 text-white md:min-h-[148px] md:pr-44">
        <h1 className="text-2xl font-semibold">Welcome to the Assessment Portal</h1>
        <p className="mt-2 text-base text-white/85">
          Create, manage and evaluate assessments for institutions and growing
          organizations.
        </p>

        {/* Decorative rings and icon tile — wide screens only, where there is
            room beside the text. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -top-20 hidden h-[274px] w-[274px] rounded-full border border-white/10 md:block"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-7 right-[22px] hidden h-[168px] w-[168px] rounded-full border border-white/10 md:block"
        />
        <span
          aria-hidden="true"
          className="absolute right-[79px] top-1/2 hidden h-[62px] w-[62px] -translate-y-1/2 items-center justify-center rounded-xl bg-white/10 text-blue-lightest md:flex"
        >
          <ClipboardIcon size={32} />
        </span>
      </section>

      <h2 className="mt-6 text-xl font-semibold text-black">What You Can Do</h2>

      {/* Cards in the grid share one height, so a longer description in one
          doesn't leave its neighbours looking different. */}
      <div className="mt-3.5 grid grid-cols-1 gap-3 md:auto-rows-fr md:grid-cols-2">
        {gridFeatures.map((feature) => (
          <FeatureCard key={feature.title} {...feature} />
        ))}
      </div>

      {wideFeatures.length > 0 && (
        <div className="mt-3 flex flex-col gap-3">
          {wideFeatures.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </div>
      )}

      <UnfinishedAssessmentBanner className="mt-10" />

      {/* A new assessment starts from an empty draft (asking first while one
          is unfinished). */}
      <Button className="mt-10 w-full" onClick={startNewAssessment}>
        Create an Assessment
      </Button>

      {confirmModal}
    </div>
  );
};

export default AssessmentPortal;
