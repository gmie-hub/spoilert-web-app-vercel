"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";

import { useRouter } from "next/navigation";

import NoData from "@spt/components/noData";
import { useAuthStore } from "@spt/store/authStore";
import type { SpoilDatum } from "@spt/utils/spoils";

import { mySpoilsTabOptions } from "../profileData";

import MySpoilsCard from "./components/mySpoilsCard";
import MySpoilsListSkeleton from "./components/MySpoilsListSkeleton";
import MySpoilsNotice from "./components/MySpoilsNotice";
import MySpoilsSearchBar from "./components/mySpoilsSearchBar";
import RepublishSuccessModal from "./components/RepublishSuccessModal";
import SpoilActionModal from "./components/SpoilActionModal";
import { matchesSpoilSearch } from "./helpers";
import useMySpoils from "./hooks/useMySpoils";
import useSpoilAction from "./hooks/useSpoilAction";

import type { MySpoilAction, MySpoilTabId, MySpoilTabOption } from "../types";

interface MySpoilsSectionProps {
  initialTab?: MySpoilTabId;
  tabs?: MySpoilTabOption[];
}

interface PendingAction {
  spoil: SpoilDatum;
  action: MySpoilAction;
}

const MySpoilsSection = ({
  initialTab = "published",
  tabs = mySpoilsTabOptions,
}: MySpoilsSectionProps) => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<MySpoilTabId>(initialTab);
  const [searchValue, setSearchValue] = useState("");
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [isRepublishSuccessOpen, setIsRepublishSuccessOpen] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const user = useAuthStore((state) => state.user);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const deferredSearchValue = useDeferredValue(searchValue);
  const normalizedSearch = deferredSearchValue.trim().toLowerCase();

  // tutor_id is the signed-in user's id; until it is known nothing is requested.
  const tutorId = hasHydrated ? (user?.id ?? null) : null;
  const {
    spoils,
    isLoading,
    isError,
    errorMessage,
    missingLabels,
    loadMoreFailed,
    retry,
    isRetrying,
    hasNextPage,
    isFetchingNextPage,
    loadMore,
  } = useMySpoils(activeTab, tutorId);
  const { runSpoilAction, isRunning } = useSpoilAction();

  // Published renders compact cards (2-up, 3-up on very wide screens); drafts &
  // unpublished render large hero cards whose fixed-size action buttons overflow
  // when squeezed into a half-column, so they keep the full width on every size.
  const resultsLayoutClass =
    activeTab === "published"
      ? "grid-cols-1 md:grid-cols-2 2xl:grid-cols-3"
      : "grid-cols-1";

  // Like the mobile app, search only looks through the spoils already loaded.
  const filteredSpoils = useMemo(
    () =>
      normalizedSearch
        ? spoils.filter((spoil) => matchesSpoilSearch(spoil, normalizedSearch))
        : spoils,
    [normalizedSearch, spoils],
  );

  // Infinite scroll: load the next page as the end of the list comes into view.
  // Paused while searching; the "Load more" button still works then.
  const shouldAutoLoad = hasNextPage && !normalizedSearch;

  useEffect(() => {
    const sentinel = sentinelRef.current;

    if (!shouldAutoLoad || !sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadMore();
      },
      { rootMargin: "300px" },
    );

    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [shouldAutoLoad, loadMore]);

  const handleConfirmAction = async () => {
    if (!pendingAction) return;

    const { spoil, action } = pendingAction;

    try {
      await runSpoilAction({ id: spoil.id, action });
      setPendingAction(null);
      if (action === "republish") setIsRepublishSuccessOpen(true);
    } catch {
      // the hook shows the error and the modal stays open
    }
  };

  const handleCloseActionModal = () => {
    if (!isRunning) setPendingAction(null);
  };

  const isWaitingForList = !hasHydrated || isLoading;

  return (
    <div>
      <h2 className="text-lg font-semibold text-black">My Spoylz</h2>

      <div className="mt-5 border-b border-[#E9EEF2]">
        <div className="flex gap-3 overflow-x-auto scrollbar-hide">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`cursor-pointer relative min-w-[140px] pb-3 text-sm font-medium transition ${
                  isActive
                    ? "text-[#0B5368]"
                    : "text-[#8A98A3] hover:text-[#20262D]"
                }`}
              >
                {tab.label}
                <span
                  className={`absolute inset-x-0 bottom-[-1px] h-0.5 rounded-full transition ${
                    isActive ? "bg-[#0B5368]" : "bg-transparent"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      <MySpoilsSearchBar value={searchValue} onChange={setSearchValue} />

      <div className="mt-5 min-h-[420px]">
        {/* One of the Published tab's two requests failed: say the list is partial. */}
        {!isWaitingForList && !isError && missingLabels.length > 0 ? (
          <MySpoilsNotice
            className="mb-5"
            message={`We couldn't load your ${missingLabels.join(" or ")}, so this list may be incomplete.`}
            onRetry={retry}
            isRetrying={isRetrying}
          />
        ) : null}

        {isWaitingForList ? (
          <MySpoilsListSkeleton
            activeTab={activeTab}
            layoutClass={resultsLayoutClass}
          />
        ) : isError ? (
          <MySpoilsNotice
            tone="error"
            message={errorMessage}
            onRetry={retry}
            isRetrying={isRetrying}
          />
        ) : filteredSpoils.length > 0 ? (
          <div className={`grid gap-5 ${resultsLayoutClass}`}>
            {filteredSpoils.map((spoil) => (
              <MySpoilsCard
                key={spoil.id}
                spoil={spoil}
                activeTab={activeTab}
                onAction={(target, action) => setPendingAction({ spoil: target, action })}
                onCardClick={(target) => router.push(`/profile/my-spoils/${target.id}`)}
              />
            ))}
          </div>
        ) : normalizedSearch ? (
          <div className="flex min-h-[420px] items-center justify-center px-4 py-10 text-center">
            <NoData
              heading="No Spoylz Found"
              description="Try a different search term to find the spoil you are looking for."
            />
          </div>
        ) : (
          <div className="flex min-h-[420px] items-center justify-center px-4 py-10 text-center">
            <NoData
              heading="You Haven't Created Any Spoil Yet"
              description="Start your journey as a tutor by creating your first Spoil."
            >
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => router.push("/create-spoils")}
                  className="mt-2 inline-flex w-full items-center justify-center rounded-[12px] bg-[#0B5368] px-6 py-3 text-sm font-semibold text-white shadow-[0_14px_32px_rgba(11,83,104,0.18)] transition hover:bg-[#09485A]"
                >
                  Create Spoylz
                </button>
              </div>
            </NoData>
          </div>
        )}

        {isWaitingForList || isError ? null : isFetchingNextPage ? (
          <MySpoilsListSkeleton
            activeTab={activeTab}
            layoutClass={resultsLayoutClass}
            count={activeTab === "published" ? 2 : 1}
            label="Loading more Spoylz"
            className="mt-5"
          />
        ) : loadMoreFailed ? (
          <MySpoilsNotice
            className="mt-5"
            tone="error"
            message="We couldn't load more Spoylz."
            onRetry={retry}
            isRetrying={isRetrying}
          />
        ) : hasNextPage ? (
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={loadMore}
              className="inline-flex cursor-pointer items-center justify-center rounded-[12px] border border-[#D6DDE3] bg-white px-6 py-3 text-sm font-semibold text-[#0B5368] transition hover:border-[#B9C8D3] hover:bg-[#F8FBFD]"
            >
              Load more
            </button>
          </div>
        ) : null}

        {/* Always mounted, so the scroll observer never watches a stale node. */}
        <div ref={sentinelRef} aria-hidden="true" />
      </div>

      <SpoilActionModal
        action={pendingAction?.action ?? null}
        onClose={handleCloseActionModal}
        onConfirm={handleConfirmAction}
        isLoading={isRunning}
      />

      <RepublishSuccessModal
        open={isRepublishSuccessOpen}
        onClose={() => setIsRepublishSuccessOpen(false)}
      />
    </div>
  );
};

export default MySpoilsSection;
