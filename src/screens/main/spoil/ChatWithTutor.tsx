"use client";

import { useEffect, useRef, useState } from "react";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiArrowLeft, FiMoreVertical, FiUser } from "react-icons/fi";

import ArrowRightIcon from "@spt/assets/icons/arrow-right.svg";
// import CommunityIcon from "@spt/assets/icons/community.svg";
import Button from "@spt/components/button";
import SuccessState from "@spt/components/successState";
import useGetSpoilDetailsQuery from "@spt/hooks/apiRequests/useGetSpoilDetailsQuery";
import useReportMutation from "@spt/hooks/apiRequests/useReportMutation";
import useChatConversation from "@spt/hooks/chat/useChatConversation";
import useChatUser, { useChatParticipant } from "@spt/hooks/chat/useChatUser";
import {
  ChatFooterNotice,
  ChatPanel,
} from "@spt/screens/main/profile/mySpoil/components/chatView/ChatPanel";

import ChatWithTutorSkeleton from "./chatWithTutor/ChatWithTutorSkeleton";
import { ClearChatModal } from "./chatWithTutor/ClearChatModal";
import {
  CHAT_PANEL_CLASS,
  COLUMNS_CLASS,
  INNER_CLASS,
  PAGE_CLASS,
  PROFILE_OVERLAY_CLOSED_CLASS,
  PROFILE_OVERLAY_OPEN_CLASS,
  TOP_BAR_CLASS,
} from "./chatWithTutor/layout";
import { ReportConfirmModal, ReportReasonModal } from "./chatWithTutor/ReportModals";
import { TutorProfile } from "./chatWithTutor/TutorProfile";

import type { RelatedSpoilItem } from "./chatWithTutor/RelatedSpoilCard";
import type { ReportStep } from "./chatWithTutor/ReportModals";

type ClearChatStep = "confirm" | "success" | null;

interface Props {
  spoilId: number;
}

export default function ChatWithTutor({ spoilId }: Props) {
  const router = useRouter();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  // Phones and tablets show the chat full screen; the tutor's profile opens over it.
  const [profileOpen, setProfileOpen] = useState(false);

  const [reportStep, setReportStep] = useState<ReportStep>(null);
  const [selectedReason, setSelectedReason] = useState("");
  const [reportDesc, setReportDesc] = useState("");
  const [clearChatStep, setClearChatStep] = useState<ClearChatStep>(null);
  const [isClearing, setIsClearing] = useState(false);

  const { data: spoil, isLoading, refetch } = useGetSpoilDetailsQuery(spoilId);
  const { reportHandler, isLoading: isReporting } = useReportMutation();

  // The same 1-on-1 conversation the tutor sees under Messages, on web or mobile.
  const { me } = useChatUser();
  const tutorParticipant = useChatParticipant(spoil?.tutor);
  const chat = useChatConversation(me, tutorParticipant);

  const confirmClearChat = async () => {
    setIsClearing(true);
    const cleared = await chat.clearChat();
    setIsClearing(false);
    setClearChatStep(cleared ? "success" : null);
  };

  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [menuOpen]);

  const closeReport = () => { setReportStep(null); setSelectedReason(""); setReportDesc(""); };
  const openReport = () => { setMenuOpen(false); setReportStep("reason"); };

  // With the profile open over the chat, "Back" closes it instead of leaving the page.
  const handleBack = () => {
    const isLaptop = window.matchMedia("(min-width: 1024px)").matches;
    if (profileOpen && !isLaptop) setProfileOpen(false);
    else router.back();
  };

  if (isLoading) return <ChatWithTutorSkeleton />;
  if (!spoil) return null;

  const tutor = spoil?.tutor;
  const tutorName = `${tutor?.first_name} ${tutor?.last_name}`.trim();
  const tutorAvatar = tutor?.avatar ?? null;
  const tutorInitial = tutorName[0] ?? "T";
  const expertiseList = tutor?.profile?.expertise ?? [];
  const expertise = expertiseList.length > 0 ? expertiseList.join(", ") : null;
  const relatedSpoils: RelatedSpoilItem[] = spoil.related_spoils ?? [];

  let footerNotice = null;
  if (!me) {
    footerNotice = <ChatFooterNotice>Sign in to message this tutor.</ChatFooterNotice>;
  } else if (chat.isSelf) {
    footerNotice = (
      <ChatFooterNotice>
        This is your own Spoylz. Your learners&apos; messages are in{" "}
        <Link href={`/messages/${spoilId}`} className="font-semibold text-[#0B5368] underline">
          Messages
        </Link>
        .
      </ChatFooterNotice>
    );
  }

  return (
    <section className={PAGE_CLASS}>
      <div className={INNER_CLASS}>

        {/* Top bar. On phones only "Back" and the current page are shown, so it stays on one line. */}
        <div className={TOP_BAR_CLASS}>
          <div className="flex min-w-0 items-center gap-2 text-sm text-[#5F6368]">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 font-medium text-[#0C4A5C]"
            >
              <FiArrowLeft size={17} /> Back
            </button>
            <span className="h-5 w-px shrink-0 bg-[#D9D9D9]" />
            <Link href="/" className="hidden shrink-0 underline underline-offset-2 md:inline">Homepage</Link>
            <span className="hidden md:inline">/</span>
            <Link
              href={`/spoil/${spoilId}/start`}
              className="hidden shrink-0 underline underline-offset-2 sm:inline"
            >
              Spoil Content
            </Link>
            <span className="hidden sm:inline">/</span>
            <span className="truncate font-medium text-[#20262D] lg:hidden">
              {profileOpen ? "Tutor Profile" : "Chat With Tutor"}
            </span>
            <span className="hidden truncate text-[#20262D] lg:inline">Chat With Tutor</span>
          </div>
          <Button
            variant="darkBlue"
            className="shrink-0 gap-2 rounded-[12px] px-3.5 py-2 text-sm whitespace-nowrap sm:px-5 sm:py-3 lg:rounded-[14px]"
            iconRight={<Image src={ArrowRightIcon} alt="" width={16} height={16} />}
            onClick={() => router.push("/community")}
          >
            <span className="sm:hidden">Community</span>
            <span className="hidden sm:inline">View Community</span>
          </Button>
        </div>

        {/* The chat first (so phones open straight onto it), the tutor's profile beside or below it */}
        <div className={COLUMNS_CLASS}>

          {/* Chat panel — sized to the screen so the thread scrolls and the composer stays in view */}
          <div className={CHAT_PANEL_CLASS}>
            {tutorParticipant && (
              <ChatPanel
                key={tutorParticipant.id}
                chat={chat}
                other={tutorParticipant}
                footerNotice={footerNotice}
                headerActions={
              <div className="relative shrink-0" ref={menuRef}>
                <button
                  type="button"
                  aria-label="Chat options"
                  aria-expanded={menuOpen}
                  onClick={() => setMenuOpen((o) => !o)}
                  className="cursor-pointer p-2 rounded-full hover:bg-[#F5F6F8] transition-colors text-[#8A98A3] hover:text-[#20262D]"
                >
                  <FiMoreVertical size={18} />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-[#F1F4F7] overflow-hidden z-20">
                    {/* The profile sits beside the chat on laptops; elsewhere it opens over it. */}
                    <button
                      type="button"
                      onClick={() => { setMenuOpen(false); setProfileOpen(true); }}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[#20262D] hover:bg-[#F8FAFB] transition-colors border-b border-[#F1F4F7] lg:hidden"
                    >
                      <span className="text-[#8A98A3]">
                        <FiUser size={16} />
                      </span>
                      Tutor Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => { setMenuOpen(false); setClearChatStep("confirm"); }}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[#20262D] hover:bg-[#F8FAFB] transition-colors"
                    >
                      <span className="text-[#8A98A3]">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6l-1 14H6L5 6" />
                          <path d="M10 11v6M14 11v6" />
                          <path d="M9 6V4h6v2" />
                        </svg>
                      </span>
                      Clear Chat
                    </button>
                    <button
                      type="button"
                      onClick={openReport}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-50 transition-colors border-t border-[#F1F4F7]"
                    >
                      <span>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
                          <line x1="4" y1="22" x2="4" y2="15" />
                        </svg>
                      </span>
                      Report
                    </button>
                  </div>
                )}
              </div>
                }
              />
            )}
          </div>

          {/* Tutor profile */}
          <div className={profileOpen ? PROFILE_OVERLAY_OPEN_CLASS : PROFILE_OVERLAY_CLOSED_CLASS}>
            <TutorProfile
              tutorId={tutor.id}
              tutorName={tutorName}
              tutorAvatar={tutorAvatar}
              tutorInitial={tutorInitial}
              spoilsCreated={tutor.total_spoils_created ?? null}
              expertise={expertise}
              followersCount={tutor.followers_count ?? null}
              isFollowing={tutor.is_following ?? false}
              isReported={tutor.is_reported ?? false}
              description={tutor?.profile?.bio ?? null}
              relatedSpoils={relatedSpoils}
              onReport={openReport}
              onFollowSuccess={refetch}
            />
          </div>
        </div>
      </div>

      {/* ── Clear chat modals ── */}
      {clearChatStep === "confirm" && (
        <ClearChatModal
          onClose={() => setClearChatStep(null)}
          onConfirm={() => void confirmClearChat()}
          isLoading={isClearing}
        />
      )}
      {clearChatStep === "success" && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          onClick={() => setClearChatStep(null)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-[420px] p-8 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <SuccessState
              title="Chat Cleared!"
              description="Your conversation has been cleared successfully."
              buttonLabel="Done"
              onButtonClick={() => setClearChatStep(null)}
            />
          </div>
        </div>
      )}

      {/* ── Report modals ── */}
      {reportStep === "reason" && (
        <ReportReasonModal
          selectedReason={selectedReason}
          description={reportDesc}
          onSelectReason={setSelectedReason}
          onDescriptionChange={setReportDesc}
          onClose={closeReport}
          onSubmit={() => { if (selectedReason) setReportStep("confirm"); }}
        />
      )}
      {reportStep === "confirm" && (
        <ReportConfirmModal
          onClose={closeReport}
          onBack={() => setReportStep("reason")}
          isLoading={isReporting}
          onConfirm={async () => {
            const res = await reportHandler({
              id: tutor.id,
              type: "tutor",
              reason: selectedReason,
              description: reportDesc,
            });
            if (res) {
              setReportStep("success");
              // re-pull /spoils/{id} so tutor.is_reported reflects the report.
              await refetch();
            }
          }}
        />
      )}
      {reportStep === "success" && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          onClick={closeReport}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-[420px] p-8 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <SuccessState
              title="Report Submitted!"
              description="Your report has been submitted successfully and will be reviewed by our team."
              buttonLabel="Done"
              onButtonClick={closeReport}
            />
          </div>
        </div>
      )}
    </section>
  );
}
