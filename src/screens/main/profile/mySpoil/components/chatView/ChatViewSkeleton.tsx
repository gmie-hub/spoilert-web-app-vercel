"use client";

import Bone from "@spt/components/skeleton";

import { ChatPanelSkeleton } from "./ChatPanelSkeleton";

// Mirrors ChatView (../ChatView.tsx): the breadcrumb bar and the chat card.
export function ChatViewSkeleton() {
  return (
    <div
      className="min-h-screen w-full bg-white"
      role="status"
      aria-busy="true"
      aria-label="Loading chat"
    >
      <div className="md:px-25">
        {/* Breadcrumb: Back | My Spoylz / Enrolled Learners / Learner's Progress / Chat */}
        <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 border-b border-[#F1F4F7] bg-white px-4 py-3">
          <Bone className="h-5 w-14" />
          <span className="text-[#C4C4C4]">|</span>
          <nav className="flex flex-wrap items-center gap-1 text-sm text-[#C4C4C4]">
            <Bone className="h-4 w-16" tone="soft" />
            <span>/</span>
            <Bone className="h-4 w-28" tone="soft" />
            <span>/</span>
            <Bone className="h-4 w-28" tone="soft" />
            <span>/</span>
            <Bone className="h-4 w-10" />
          </nav>
        </div>

        {/* Chat card */}
        <div className="px-4 py-6 sm:px-6">
          <div className="flex h-[calc(100svh-160px)] min-h-[460px] w-full flex-col overflow-hidden rounded-2xl border border-[#E9EEF2] bg-white">
            <ChatPanelSkeleton />
          </div>
        </div>
      </div>
    </div>
  );
}
