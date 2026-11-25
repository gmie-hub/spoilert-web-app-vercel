"use client";

import { type FC } from "react";

import Image from "next/image";
import { FiEye } from "react-icons/fi";

import type { SpoilDatum } from "@spt/utils/spoils";

import {
  formatSpoilPrice,
  getSpoilMeta,
  isSpoilDraft,
  isSpoilExpired,
} from "../helpers";

import { SPOIL_ACTION_UI } from "./spoilActionUi";

import type { MySpoilAction } from "../../types";

interface UnpublishedSpoilCardProps {
  spoil: SpoilDatum;
  onAction: (spoil: SpoilDatum, action: MySpoilAction) => void;
  onCardClick: (spoil: SpoilDatum) => void;
}

const UnpublishedSpoilCard: FC<UnpublishedSpoilCardProps> = ({
  spoil,
  onAction,
  onCardClick,
}) => {
  const meta = getSpoilMeta(spoil);
  const priceLabel = formatSpoilPrice(spoil);
  const isExpired = isSpoilExpired(spoil.expires_at);
  // The Unpublished tab offers Republish; a draft goes back through review.
  const action: MySpoilAction = isSpoilDraft(spoil) ? "publish" : "republish";
  const { Icon: ActionIcon } = SPOIL_ACTION_UI[action];

  return (
    <article className="rounded-[24px] border border-[#F4EEE5] bg-white p-6 shadow-[0_18px_44px_rgba(196,167,119,0.12)] transition hover:shadow-[0_22px_48px_rgba(196,167,119,0.18)] sm:p-7">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() => onCardClick(spoil)}
          className="relative block h-[162px] w-full shrink-0 overflow-hidden rounded-[20px] bg-[#E8EEF2] sm:w-[160px] cursor-pointer"
        >
          <Image
            src={spoil.cover_image_url}
            alt={spoil.title}
            fill
            className="object-cover"
          />
        </button>

        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onCardClick(spoil)}
            className="block text-left w-full"
          >
            <h3 className="line-clamp-2 text-[20px] font-medium leading-[1.35] text-[#2B2F38] hover:text-[#0B5368] transition-colors sm:text-[22px]">
              {spoil.title}
            </h3>
          </button>

          <p className="mt-2 text-[18px] font-semibold text-[#20262D] sm:text-[20px]">
            {priceLabel}
          </p>

          <div className="mt-4 flex flex-wrap gap-3">
            <span className="inline-flex min-h-11 items-center rounded-[14px] bg-[#EAF7FF] px-4 py-2 text-sm font-medium text-[#0B5368]">
              {meta.category}
            </span>
            {isExpired ? (
              <span className="inline-flex min-h-11 items-center rounded-[14px] bg-[#FFF1F3] px-4 py-2 text-sm font-medium text-[#F04438]">
                Expired
              </span>
            ) : null}
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-nowrap">
            <button
              type="button"
              onClick={() => onAction(spoil, action)}
              className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-[14px] bg-[#0B5368] px-5 text-base font-semibold text-white transition hover:bg-[#09485A] sm:w-auto sm:min-w-[132px]"
            >
              <ActionIcon className="text-[18px]" />
              <span>{action === "publish" ? "Publish" : "Republish"}</span>
            </button>

            <button
              type="button"
              onClick={() => onCardClick(spoil)}
              className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-[14px] border border-[#D6DDE3] bg-white px-5 text-base font-semibold text-[#0B5368] transition hover:bg-[#F8FBFD] sm:w-auto sm:min-w-[120px]"
            >
              <FiEye className="text-[18px]" />
              <span>View</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export default UnpublishedSpoilCard;
