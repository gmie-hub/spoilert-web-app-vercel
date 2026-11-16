"use client";

import Image from "next/image";
import { FiChevronRight } from "react-icons/fi";

import HeroFallback from "@spt/assets/icons/heroimage1.svg";
import Bone, { BoneLine } from "@spt/components/skeleton";
import UnreadBadge from "@spt/components/unreadBadge";

interface Props {
  title: string;
  coverImageUrl?: string | null;
  subtitle: string;
  unread: number;
  onClick: () => void;
}

/** One Spoylz in "Spoylz Chats", with its unread count. */
export function SpoilChatRow({ title, coverImageUrl, subtitle, unread, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-4 py-4 hover:bg-gray-50 transition-colors text-left border-b border-[#F1F4F7] last:border-0 cursor-pointer"
    >
      <div className="relative w-[60px] h-[60px] rounded-xl overflow-hidden shrink-0 bg-gray-200">
        <Image
          src={coverImageUrl || HeroFallback}
          alt={title}
          fill
          unoptimized={Boolean(coverImageUrl)}
          className="object-cover"
        />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-[#20262D] line-clamp-2">{title}</p>
        <p className={`text-xs mt-1 truncate ${unread > 0 ? "text-[#0B5368] font-medium" : "text-[#8A98A3]"}`}>
          {subtitle}
        </p>
      </div>

      <UnreadBadge count={unread} />
      <FiChevronRight size={18} className="text-[#C4C4C4] shrink-0" />
    </button>
  );
}

/** Same shell as SpoilChatRow: cover, title + subtitle lines, chevron. */
export function SpoilChatRowSkeleton() {
  return (
    <div className="flex items-center gap-4 py-4 border-b border-[#F1F4F7] last:border-0">
      <Bone className="w-[60px] h-[60px] shrink-0" rounded="rounded-xl" />

      <div className="flex-1 min-w-0">
        {/* Title (text-sm) */}
        <BoneLine line="h-5" bar="h-3.5" width="w-2/3" tone="base" />
        {/* Subtitle (text-xs, mt-1) */}
        <BoneLine line="h-4" bar="h-3" width="w-1/3" className="mt-1" />
      </div>

      <Bone className="h-[18px] w-[18px] shrink-0" tone="soft" />
    </div>
  );
}
