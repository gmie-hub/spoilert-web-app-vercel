"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";

import EmojiPicker, { type EmojiClickData, Theme } from "emoji-picker-react";
import { FiCheck, FiMic, FiPaperclip, FiSend, FiSmile, FiSquare } from "react-icons/fi";
import { LuAudioLines } from "react-icons/lu";

import { AttachmentMenu } from "./AttachmentMenu";
import { RecordingBar } from "./RecordingBar";
import useSpeechToText from "./useSpeechToText";

interface Props {
  inputText: string;
  onInputChange: (text: string) => void;
  onSendText: () => void;
  isRecording: boolean;
  recordingDuration: number;
  recordingCancelled: boolean;
  slideOffset: number;
  onCancelRecording: () => void;
  onMicStart: (clientX: number) => void;
  onSendFile: (file: File, picked: "media" | "document") => void;
  /** While the chat is still opening, or can't be used. */
  disabled?: boolean;
  /** Shown above the input, e.g. the message being replied to or edited. */
  banner?: React.ReactNode;
  /** Editing a sent message: no attachments or voice notes, Enter saves. */
  editing?: boolean;
  /** Esc in the input, e.g. to cancel a reply or edit. */
  onEscape?: () => void;
  /** Focuses the input whenever this changes to a new value. */
  focusKey?: string | null;
}

export function ChatInputBar({
  inputText,
  onInputChange,
  onSendText,
  isRecording,
  recordingDuration,
  recordingCancelled,
  slideOffset,
  onCancelRecording,
  onMicStart,
  onSendFile,
  disabled = false,
  banner,
  editing = false,
  onEscape,
  focusKey,
}: Props) {
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const emojiPickerRef = useRef<HTMLDivElement>(null);
  const emojiButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (focusKey) inputRef.current?.focus();
  }, [focusKey]);

  // Voice typing ("transcribe"): what's said is written into the box as it goes.
  const inputTextRef = useRef(inputText);
  useEffect(() => {
    inputTextRef.current = inputText;
  }, [inputText]);
  const getInputText = useCallback(() => inputTextRef.current, []);
  const {
    isSupported: canTranscribe,
    isListening,
    toggle: toggleTranscribe,
    stop: stopTranscribing,
  } = useSpeechToText({ getText: getInputText, onText: onInputChange });

  // The chat can close under it (e.g. it's disabled); never keep listening then.
  useEffect(() => {
    if (disabled || isRecording) stopTranscribing(true);
  }, [disabled, isRecording, stopTranscribing]);

  /** Typed or picked text takes over from what was being dictated. */
  const changeText = (text: string) => {
    stopTranscribing(true);
    onInputChange(text);
  };

  const sendText = () => {
    stopTranscribing(true);
    onSendText();
  };

  useEffect(() => {
    if (!showAttachMenu) return;
    const close = () => setShowAttachMenu(false);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [showAttachMenu]);

  useEffect(() => {
    if (!showEmojiPicker) return;
    const close = (e: MouseEvent) => {
      if (
        emojiPickerRef.current?.contains(e.target as Node) ||
        emojiButtonRef.current?.contains(e.target as Node)
      ) return;
      setShowEmojiPicker(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [showEmojiPicker]);

  const handleEmojiClick = (emojiData: EmojiClickData) => {
    const input = inputRef.current;
    if (!input) {
      changeText(inputText + emojiData.emoji);
      return;
    }
    const start = input.selectionStart ?? inputText.length;
    const end = input.selectionEnd ?? inputText.length;
    const next = inputText.slice(0, start) + emojiData.emoji + inputText.slice(end);
    changeText(next);
    // restore cursor after the inserted emoji
    requestAnimationFrame(() => {
      const pos = start + emojiData.emoji.length;
      input.setSelectionRange(pos, pos);
      input.focus();
    });
  };

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    picked: "media" | "document",
  ) => {
    Array.from(e.target.files ?? []).forEach((file) => onSendFile(file, picked));
    e.target.value = "";
    setShowAttachMenu(false);
  };

  return (
    <div
      className={`px-3 py-2.5 sm:px-4 sm:py-3 border-t border-[#E9EEF2] shrink-0 relative ${disabled ? "opacity-60 pointer-events-none" : ""}`}
      aria-disabled={disabled}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.ppt,.pptx,.zip"
        className="hidden"
        onChange={(e) => handleFileChange(e, "document")}
      />
      <input
        ref={imageInputRef}
        type="file"
        multiple
        accept="image/*,video/*"
        className="hidden"
        onChange={(e) => handleFileChange(e, "media")}
      />

      {showAttachMenu && (
        <AttachmentMenu
          onImageClick={() => imageInputRef.current?.click()}
          onDocumentClick={() => fileInputRef.current?.click()}
        />
      )}

      {/* Emoji picker */}
      {showEmojiPicker && (
        <div
          ref={emojiPickerRef}
          className="absolute bottom-full mb-2 left-0 z-30"
        >
          <EmojiPicker
            onEmojiClick={handleEmojiClick}
            theme={Theme.LIGHT}
            lazyLoadEmojis
            height={380}
            // Never wider than a small phone screen.
            width="min(300px, calc(100vw - 24px))"
          />
        </div>
      )}

      {banner}

      {isRecording ? (
        <RecordingBar
          duration={recordingDuration}
          cancelled={recordingCancelled}
          slideOffset={slideOffset}
          onCancel={onCancelRecording}
        />
      ) : (
        <div
          className={`flex items-center gap-1.5 sm:gap-2 bg-[#F5F6F8] rounded-xl px-2.5 py-2 sm:px-3 sm:py-2.5 ring-2 transition-shadow ${
            isListening ? "ring-red-500/30" : "ring-transparent"
          }`}
        >
          <button
            ref={emojiButtonRef}
            type="button"
            aria-label="Add an emoji"
            onClick={() => setShowEmojiPicker((prev) => !prev)}
            className={`inline-flex shrink-0 transition-colors ${showEmojiPicker ? "text-[#0B5368]" : "text-[#8A98A3] hover:text-[#20262D]"}`}
          >
            <FiSmile size={20} />
          </button>

          {/* 16px on phones: anything smaller makes iOS zoom the page when the box is focused. */}
          <input
            ref={inputRef}
            type="text"
            placeholder={isListening ? "Listening… start speaking" : "Send a message..."}
            aria-label="Message"
            value={inputText}
            disabled={disabled}
            onChange={(e) => changeText(e.target.value)}
            onKeyDown={(e) => {
              // Not while an IME is composing, or Enter would send half a word.
              if (e.key === "Enter" && !e.nativeEvent.isComposing) sendText();
              if (e.key === "Escape") {
                stopTranscribing(true);
                onEscape?.();
              }
            }}
            className="flex-1 min-w-0 text-base sm:text-sm outline-none bg-transparent placeholder:text-[#8A98A3] text-[#20262D]"
          />

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {!editing && (
              <button
                type="button"
                aria-label="Attach a file"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowAttachMenu((prev) => !prev);
                }}
                className={`transition-colors ${showAttachMenu ? "text-[#0B5368]" : "text-[#8A98A3] hover:text-[#20262D]"}`}
              >
                <FiPaperclip size={18} />
              </button>
            )}

            {/* Transcribe: speak and the words are typed into the box. */}
            {canTranscribe && (
              <button
                type="button"
                onClick={toggleTranscribe}
                aria-label={isListening ? "Stop voice typing" : "Voice typing: speak to write your message"}
                aria-pressed={isListening}
                title={isListening ? "Stop voice typing" : "Voice typing"}
                className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer ${
                  isListening
                    ? "bg-red-500 text-white animate-pulse"
                    : "text-[#8A98A3] hover:bg-[#E9EEF2] hover:text-[#20262D]"
                }`}
              >
                {isListening ? <FiSquare size={11} fill="currentColor" /> : <LuAudioLines size={18} />}
              </button>
            )}

            {inputText.trim() || editing ? (
              <button
                type="button"
                onClick={sendText}
                disabled={!inputText.trim()}
                aria-label={editing ? "Save changes" : "Send message"}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#0B5368] flex items-center justify-center text-white hover:bg-[#0a4a5a] transition-colors shrink-0 disabled:opacity-50"
              >
                {editing ? <FiCheck size={15} /> : <FiSend size={13} />}
              </button>
            ) : (
              <button
                type="button"
                aria-label="Hold to record a voice note"
                onMouseDown={(e) => {
                  e.preventDefault();
                  stopTranscribing(true);
                  onMicStart(e.clientX);
                }}
                onTouchStart={(e) => {
                  stopTranscribing(true);
                  onMicStart(e.touches[0].clientX);
                }}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#0B5368] flex items-center justify-center text-white hover:bg-[#0a4a5a] transition-colors select-none shrink-0"
              >
                <FiMic size={13} />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
