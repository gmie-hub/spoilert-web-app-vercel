"use client";

import Bone, { BoneLine } from "@spt/components/skeleton";

import { primaryTabs, tutorTabs } from "../communityPageTypes";

import type { PrimaryTab } from "../communityPageTypes";

const EXPLORE_CARDS = [0, 1, 2, 3];
const MEMBER_CARDS = [0, 1, 2, 3];

// Mirrors CommunityCard: avatar, name, three-line description (it reserves 72px),
// then Join (explore) or the member avatar stack (member).
const CommunityCardSkeleton = ({ variant }: { variant: "explore" | "member" }) => (
  <div className="flex h-full w-full flex-col rounded-[20px] bg-white p-6 shadow-[0_12px_40px_rgba(11,83,104,0.08)]">
    <Bone className="mx-auto h-12 w-12" rounded="rounded-full" />

    <BoneLine line="h-6" bar="h-4" width="w-32" tone="base" className="mt-5 justify-center" />

    <div className="mt-3 min-h-[72px]">
      <BoneLine line="h-6" bar="h-3.5" width="w-full" className="justify-center" />
      <BoneLine line="h-6" bar="h-3.5" width="w-full" className="justify-center" />
      <BoneLine line="h-6" bar="h-3.5" width="w-2/3" className="justify-center" />
    </div>

    {variant === "explore" ? (
      <div className="mt-1">
        <Bone className="h-11 w-full" rounded="rounded-xl" />
      </div>
    ) : (
      <div className="flex items-center justify-center pt-2">
        <div className="flex items-center">
          {[0, 1, 2].map((index) => (
            <Bone
              key={index}
              className={`h-8 w-8 border-2 border-white ${index > 0 ? "-ml-2" : ""}`}
              tone={index === 0 ? "base" : "soft"}
              rounded="rounded-full"
            />
          ))}
        </div>
      </div>
    )}
  </div>
);

// The card grid on its own, with the same columns and gaps the real list uses.
export const CommunityCardsSkeleton = ({
  variant,
}: {
  variant: "explore" | "member";
}) => (
  <div
    className={`grid sm:grid-cols-2 xl:grid-cols-4 ${variant === "explore" ? "gap-10" : "gap-6"}`}
    role="status"
    aria-busy="true"
    aria-label="Loading communities"
  >
    {(variant === "explore" ? EXPLORE_CARDS : MEMBER_CARDS).map((card) => (
      <CommunityCardSkeleton key={card} variant={variant} />
    ))}
  </div>
);

// CommunitySearchBar: outer row (px-4 py-3) around a 50px input pill.
const SearchBarSkeleton = () => (
  <div className="max-w-[520px]">
    <Bone className="h-[76px] w-full" tone="soft" rounded="rounded-[18px]" />
  </div>
);

// Mirrors the Community page (index.tsx → CommunityPageView) while its list loads:
// real title and tab labels, then the banner / search / card grid for that tab.
export const CommunityPageSkeleton = ({
  activePrimaryTab,
}: {
  activePrimaryTab: PrimaryTab;
}) => {
  const isExplore = activePrimaryTab === "explore";

  return (
    <section className="min-h-screen bg-[#FCFEFF] px-4 py-8 sm:px-6 lg:px-[74px] xl:px-[80px]">
      <div className="mx-auto max-w-[1400px]">
        <h1 className="text-[24px] font-semibold tracking-[-0.03em] text-[#20262D] md:text-[32px]">
          Community
        </h1>

        <div className="mt-6">
          <div className="flex w-full gap-12 border-b border-[#E8EDF0]">
            {primaryTabs.map((tab) => (
              <span
                key={tab.value}
                className={`border-b-2 px-2 py-1 text-lg font-medium ${
                  tab.value === activePrimaryTab
                    ? "border-[#0B5368] text-[#0B5368]"
                    : "border-transparent text-[#66727D]"
                }`}
              >
                {tab.label}
              </span>
            ))}
          </div>

          {!isExplore ? (
            <div className="mt-4">
              <div className="inline-flex rounded-xl bg-[#DDF1F8] p-2">
                {tutorTabs.map((tab, index) => (
                  <span
                    key={tab.value}
                    className={`min-w-[140px] rounded-lg px-4 py-3 text-center text-sm font-medium ${
                      index === 0
                        ? "bg-[#0B5368] text-white shadow-sm"
                        : "text-[#5A6772]"
                    }`}
                  >
                    {tab.label}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="mt-8">
          <div className="space-y-6">
            {isExplore ? (
              <div className="flex items-start gap-2 rounded-xl border border-[#B8E3F8] bg-[#EAF7FF] px-4 py-2 text-sm text-black">
                <Bone className="h-5 w-5 shrink-0" tone="tint" rounded="rounded-full" />
                <p>
                  Locked communities are exclusive to learners enrolled in their
                  associated Spoylz. Enroll to gain access.
                </p>
              </div>
            ) : null}

            <SearchBarSkeleton />

            <CommunityCardsSkeleton variant={isExplore ? "explore" : "member"} />
          </div>
        </div>
      </div>
    </section>
  );
};
