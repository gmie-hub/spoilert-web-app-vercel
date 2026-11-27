"use client";

import { type FC, useEffect } from "react";

import {
  FiAlertCircle,
  FiCheckCircle,
  FiFile,
  FiFileText,
  FiImage,
  FiVideo,
} from "react-icons/fi";

import Modal from "@spt/components/modal";
import { UploadProgressTrack } from "@spt/components/uploadProgress";
import type {
  UploadFileProgress,
  UploadSummary,
} from "@spt/store/uploadProgressStore";
import { formatFileSize } from "@spt/utils/chat/format";
import { toUploadPercent } from "@spt/utils/uploadProgress";

interface SpoilUploadProgressModalProps {
  /** The flow is running; the modal shows only while it has files to send. */
  open: boolean;
  title: string;
  summary: UploadSummary;
}

const getFileIcon = ({ type }: UploadFileProgress) => {
  if (type.startsWith("image/")) return FiImage;
  if (type.startsWith("video/")) return FiVideo;
  if (type === "application/pdf" || type.startsWith("text/")) return FiFileText;
  return FiFile;
};

const describeFile = (file: UploadFileProgress) => {
  const size = formatFileSize(file.size);

  switch (file.status) {
    case "uploading":
      return `${formatFileSize(file.loaded)} of ${size}`;
    case "processing":
      return `${size} · Processing…`;
    case "done":
      return `${size} · Uploaded`;
    case "failed":
      return `${size} · Upload failed`;
    default:
      return `${size} · Waiting`;
  }
};

const FileRow: FC<{ file: UploadFileProgress }> = ({ file }) => {
  const Icon = getFileIcon(file);
  const isDone = file.status === "done";
  const isFailed = file.status === "failed";
  const percent = toUploadPercent(file.loaded, file.size, isDone);

  return (
    <li className="flex items-start gap-3 py-3">
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
          isFailed ? "bg-[#FEF6F6] text-red" : "bg-blue-lightest text-blue"
        }`}
      >
        <Icon size={18} aria-hidden />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3">
          <p
            className="min-w-0 truncate text-sm font-medium text-black"
            title={file.name}
          >
            {file.name}
          </p>

          {isFailed ? (
            <FiAlertCircle
              className="shrink-0 text-red"
              size={16}
              role="img"
              aria-label="Upload failed"
            />
          ) : (
            <span
              className={`flex shrink-0 items-center gap-1 text-xs font-semibold tabular-nums ${
                isDone ? "text-[#065F46]" : "text-blue"
              }`}
            >
              {isDone && <FiCheckCircle size={14} aria-hidden />}
              {percent}%
            </span>
          )}
        </div>

        <p
          className={`mt-0.5 text-xs tabular-nums ${
            isFailed ? "text-red" : "text-gray-dark"
          }`}
        >
          {describeFile(file)}
        </p>

        <UploadProgressTrack
          className="mt-2"
          percent={percent}
          label={`${file.name} upload`}
          tone={isFailed ? "error" : isDone ? "success" : "default"}
          isProcessing={file.status === "processing"}
        />
      </div>
    </li>
  );
};

/**
 * Shown while a Spoylz is being published, saved as a draft, scheduled or
 * updated: the overall percentage plus every file with its own. It can't be
 * dismissed — closing it would not stop the upload — and it warns before the
 * tab is closed, which would.
 */
const SpoilUploadProgressModal: FC<SpoilUploadProgressModalProps> = ({
  open,
  title,
  summary,
}) => {
  const { files, percent, settledCount, failedCount, isSettled } = summary;
  const isVisible = open && files.length > 0;
  const uploadedCount = settledCount - failedCount;

  useEffect(() => {
    if (!isVisible) return;

    const warnBeforeLeaving = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      // Older browsers only show the prompt when this is set.
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", warnBeforeLeaving);
    return () => window.removeEventListener("beforeunload", warnBeforeLeaving);
  }, [isVisible]);

  // Modules, quizzes and the certificate still save after the last file.
  let status = "Uploading your files…";
  if (isSettled) {
    status =
      failedCount > 0
        ? `${failedCount} ${failedCount === 1 ? "file" : "files"} failed — finishing up…`
        : "All files uploaded — finishing up…";
  }

  return (
    <Modal
      open={isVisible}
      onClose={() => {}}
      showCloseButton={false}
      title={title}
      description="Please keep this page open until the upload finishes."
    >
      <div className="rounded-[14px] bg-blue-cool p-4">
        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p
              className={`text-sm font-semibold ${
                isSettled && failedCount > 0 ? "text-red" : "text-black"
              }`}
            >
              {status}
            </p>
            <p className="mt-0.5 text-xs text-gray-dark">
              {uploadedCount} of {files.length}{" "}
              {files.length === 1 ? "file" : "files"} uploaded
            </p>
          </div>

          <span className="shrink-0 text-2xl font-bold leading-none tabular-nums text-blue">
            {percent}%
          </span>
        </div>

        <UploadProgressTrack
          className="mt-3"
          size="md"
          percent={percent}
          label="Overall upload progress"
          isProcessing={isSettled}
        />
      </div>

      <ul className="max-h-[min(18rem,40svh)] divide-y divide-gray-lighter overflow-y-auto pr-1">
        {files.map((file) => (
          <FileRow key={file.id} file={file} />
        ))}
      </ul>
    </Modal>
  );
};

export default SpoilUploadProgressModal;
