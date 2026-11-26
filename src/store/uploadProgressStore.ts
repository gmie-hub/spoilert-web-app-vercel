import { create } from "zustand";

import { toUploadPercent } from "@spt/utils/uploadProgress";

/**
 * - waiting: planned, its request hasn't started (or an earlier file in the
 *   same request is still being sent)
 * - uploading: bytes are going up right now
 * - processing: every byte is sent; the server hasn't answered yet
 * - done / failed: the server answered
 */
export type UploadFileStatus =
  | "waiting"
  | "uploading"
  | "processing"
  | "done"
  | "failed";

export interface UploadFileProgress {
  id: string;
  name: string;
  type: string;
  size: number;
  loaded: number;
  status: UploadFileStatus;
}

interface UploadProgressState {
  /** null while nothing is being tracked. */
  sessionId: number | null;
  files: UploadFileProgress[];
}

/**
 * Upload progress for a flow that sends its files over several requests (a
 * Spoylz: the cover with the spoil, then each module's lessons). A plain store
 * because the requests are made deep inside the mutation hooks, while the
 * progress is shown by the screen that started the flow.
 */
export const useUploadProgressStore = create<UploadProgressState>(() => ({
  sessionId: null,
  files: [],
}));

// The same File keeps the same row, whichever request carries it.
const fileIds = new WeakMap<File, string>();
let lastFileId = 0;
let lastSessionId = 0;

const getFileId = (file: File) => {
  let id = fileIds.get(file);

  if (!id) {
    lastFileId += 1;
    id = `upload-file-${lastFileId}`;
    fileIds.set(file, id);
  }

  return id;
};

const toRow = (file: File): UploadFileProgress => ({
  id: getFileId(file),
  name: file.name || "Untitled file",
  type: file.type,
  size: file.size,
  loaded: 0,
  status: "waiting",
});

/**
 * Starts tracking. `plannedFiles` are the files the flow is about to send, so
 * the overall percentage is out of the full total from the first byte instead
 * of jumping back each time a later request adds its files. A file that turns
 * up in a request without being planned is added then.
 */
export const startUploadSession = (plannedFiles: File[] = []) => {
  lastSessionId += 1;

  const seen = new Set<string>();
  const files = plannedFiles.map(toRow).filter((row) => {
    if (seen.has(row.id)) return false;
    seen.add(row.id);
    return true;
  });

  useUploadProgressStore.setState({ sessionId: lastSessionId, files });

  return lastSessionId;
};

export const endUploadSession = (sessionId: number) => {
  // A newer session has taken over; leave it alone.
  if (useUploadProgressStore.getState().sessionId !== sessionId) return;

  useUploadProgressStore.setState({ sessionId: null, files: [] });
};

const updateFiles = (
  sessionId: number,
  update: (row: UploadFileProgress) => UploadFileProgress,
) => {
  useUploadProgressStore.setState((state) =>
    state.sessionId === sessionId
      ? { files: state.files.map(update) }
      : state,
  );
};

export interface SessionUploadTracker {
  onProgress: (loaded: number, total: number) => void;
  settle: (succeeded: boolean) => void;
}

const idleTracker: SessionUploadTracker = {
  onProgress: () => {},
  settle: () => {},
};

/**
 * Follows one multipart request that carries `files`, in the order they sit in
 * the body. The request only reports bytes for the body as a whole, so those
 * bytes are handed to its files in order: the first fills up, then the next.
 * Nothing is tracked when no session is running.
 */
export const trackSessionUpload = (files: File[]): SessionUploadTracker => {
  const { sessionId } = useUploadProgressStore.getState();

  if (sessionId === null || files.length === 0) return idleTracker;

  const ids = files.map(getFileId);
  const fileBytes = files.reduce((sum, file) => sum + file.size, 0);

  // Each file starts again from 0, including one already sent earlier in this
  // session: those bytes really are going up a second time.
  useUploadProgressStore.setState((state) => {
    if (state.sessionId !== sessionId) return state;

    const known = new Set(state.files.map((row) => row.id));
    const added = files
      .filter((file, index) => !known.has(ids[index]))
      .filter((file, index, list) => list.indexOf(file) === index)
      .map(toRow);

    return {
      files: [...state.files, ...added].map((row) => {
        const index = ids.indexOf(row.id);
        if (index === -1) return row;

        return {
          ...row,
          loaded: 0,
          status: index === 0 ? "uploading" : "waiting",
        };
      }),
    };
  });

  const onProgress = (loaded: number, total: number) => {
    const fraction = total > 0 ? Math.min(1, Math.max(0, loaded / total)) : 0;
    // Most of a multipart body is its files, so its share of the body is a
    // close stand-in for how much of the files has gone.
    let remaining = fraction * fileBytes;
    const loadedById = new Map<string, number>();

    files.forEach((file, index) => {
      const sent = Math.min(file.size, remaining);
      remaining -= sent;
      loadedById.set(ids[index], sent);
    });

    // The first file that still has bytes to send is the one going up.
    const currentIndex =
      fraction >= 1
        ? -1
        : files.findIndex(
            (file, index) => (loadedById.get(ids[index]) ?? 0) < file.size,
          );

    updateFiles(sessionId, (row) => {
      const index = ids.indexOf(row.id);
      if (index === -1) return row;

      let status: UploadFileStatus = "waiting";
      if (currentIndex === -1 || index < currentIndex) status = "processing";
      else if (index === currentIndex) status = "uploading";

      return { ...row, loaded: loadedById.get(row.id) ?? 0, status };
    });
  };

  const settle = (succeeded: boolean) => {
    updateFiles(sessionId, (row) =>
      ids.includes(row.id)
        ? {
            ...row,
            loaded: succeeded ? row.size : row.loaded,
            status: succeeded ? "done" : "failed",
          }
        : row,
    );
  };

  return { onProgress, settle };
};

export interface UploadSummary {
  files: UploadFileProgress[];
  /** 0–100; see `toUploadPercent`. */
  percent: number;
  settledCount: number;
  failedCount: number;
  /** Every file has its answer from the server. */
  isSettled: boolean;
}

export const summarizeUploads = (
  files: UploadFileProgress[],
): UploadSummary => {
  const settled = files.filter(
    (row) => row.status === "done" || row.status === "failed",
  );
  const isSettled = files.length > 0 && settled.length === files.length;

  // A failed file is finished too, or the total could never be reached.
  const totalBytes = files.reduce((sum, row) => sum + row.size, 0);
  const finishedBytes = files.reduce(
    (sum, row) => sum + (row.status === "failed" ? row.size : row.loaded),
    0,
  );

  // Only empty files: count them instead of their (zero) bytes.
  const percent =
    totalBytes > 0
      ? toUploadPercent(finishedBytes, totalBytes, isSettled)
      : toUploadPercent(settled.length, files.length, isSettled);

  return {
    files,
    percent,
    settledCount: settled.length,
    failedCount: files.filter((row) => row.status === "failed").length,
    isSettled,
  };
};

const idleSummary: UploadSummary = {
  files: [],
  percent: 0,
  settledCount: 0,
  failedCount: 0,
  isSettled: false,
};

/** The running session's progress; `files` is empty when nothing is tracked. */
export const useUploadSummary = (): UploadSummary => {
  const files = useUploadProgressStore((state) => state.files);

  return files.length > 0 ? summarizeUploads(files) : idleSummary;
};
