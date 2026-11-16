"use client";

import Bone, { BoneLine } from "@spt/components/skeleton";

import { ChatPanelSkeleton } from "../../profile/mySpoil/components/chatView/ChatPanelSkeleton";
import { BreadcrumbsSkeleton } from "../preSpoilQuiz/components/BreadcrumbsSkeleton";

import {
  CHAT_PANEL_CLASS,
  COLUMNS_CLASS,
  INNER_CLASS,
  PAGE_CLASS,
  PROFILE_WIDTH_CLASS,
  TOP_BAR_CLASS,
} from "./layout";

const BIO_LINES = ["w-full", "w-full", "w-2/3"];
const RELATED_CARDS = [0, 1, 2, 3];

// Mirrors the RelatedSpoilCard in TutorProfile.
const RelatedCardSkeleton = () => (
  <div className="overflow-hidden rounded-xl border border-[#F0F0F0] bg-white">
    <Bone className="aspect-[4/3] w-full" tone="soft" rounded="rounded-none" />
    <div className="p-2.5">
      {/* Title reserves two lines, like the other cards */}
      <BoneLine line="h-[16.5px]" bar="h-3" width="w-full" tone="base" />
      <BoneLine line="h-[16.5px]" bar="h-3" width="w-2/3" tone="base" className="mb-1" />
      <BoneLine line="h-4" bar="h-3" width="w-12" className="mb-1.5" />
      <Bone className="mb-1.5 h-[19px] w-16" tone="soft" rounded="rounded-md" />
      <BoneLine line="h-[15px]" bar="h-2.5" width="w-20" />
      <BoneLine line="h-[15px]" bar="h-2.5" width="w-24" className="mt-1.5" />
    </div>
  </div>
);

// Mirrors ChatWithTutor (../ChatWithTutor.tsx): top bar, the chat panel and
// the tutor profile column, in the same order and at the same sizes.
const ChatWithTutorSkeleton = () => (
  <section
    className={PAGE_CLASS}
    role="status"
    aria-busy="true"
    aria-label="Loading chat"
  >
    <div className={INNER_CLASS}>
      {/* Top bar */}
      <div className={TOP_BAR_CLASS}>
        <BreadcrumbsSkeleton />
        <Bone className="h-9 w-[110px] shrink-0 sm:h-12 sm:w-[170px]" rounded="rounded-[12px]" />
      </div>

      <div className={COLUMNS_CLASS}>
        {/* Chat panel */}
        <div className={CHAT_PANEL_CLASS}>
          <ChatPanelSkeleton withMenu />
        </div>

        {/* Tutor profile — on phones it opens over the chat, so it isn't part of the first screen */}
        <div className={`${PROFILE_WIDTH_CLASS} max-lg:hidden`}>
          {/* Avatar + stats */}
          <div className="flex flex-col items-center border-b border-[#F1F4F7] pb-5 text-center">
            <Bone className="mb-3 h-20 w-20 shrink-0" rounded="rounded-full" />
            <BoneLine line="h-6" bar="h-4" width="w-40" tone="base" className="justify-center" />
            <BoneLine line="h-5" bar="h-3.5" width="w-48" className="mt-1 justify-center" />
            <BoneLine line="h-5" bar="h-3.5" width="w-56" className="mt-0.5 justify-center" />
            <BoneLine line="h-5" bar="h-3.5" width="w-24" className="mt-0.5 justify-center" />

            <div className="mt-4 flex w-full max-w-xs items-center gap-3">
              <Bone className="h-[42px] flex-1" rounded="rounded-xl" />
              <Bone className="h-[42px] flex-1" rounded="rounded-xl" />
            </div>
          </div>

          {/* Bio */}
          <div className="border-b border-[#F1F4F7] py-5">
            <p className="mb-2 text-sm font-semibold text-[#20262D]">Bio</p>
            {BIO_LINES.map((width, index) => (
              <BoneLine key={index} line="h-[22.75px]" bar="h-3.5" width={width} />
            ))}
          </div>

          {/* Spoils created */}
          <div className="pt-5">
            <p className="mb-4 text-sm font-semibold text-[#20262D]">
              Spoils Created
            </p>
            <div className="grid grid-cols-2 gap-3">
              {RELATED_CARDS.map((card) => (
                <RelatedCardSkeleton key={card} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default ChatWithTutorSkeleton;
