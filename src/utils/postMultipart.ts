import { trackSessionUpload } from "@spt/store/uploadProgressStore";
import api from "@spt/utils/apiClient";
import { getFormDataFiles, toUploadPercent } from "@spt/utils/uploadProgress";

export interface MultipartOptions {
  /** 0–100 as the body goes up; 100 only once the server has answered. */
  onProgress?: (percent: number) => void;
}

/**
 * POSTs a multipart body and reports how much of it has gone up — to
 * `onProgress`, and to the upload session a multi-request flow (publishing a
 * Spoylz) has running, if any.
 */
export const postMultipart = async <T>(
  url: string,
  formData: FormData,
  { onProgress }: MultipartOptions = {},
): Promise<T> => {
  const tracker = trackSessionUpload(getFormDataFiles(formData));

  try {
    const response = await api.post<T>(url, formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (event) => {
        const total = event.total ?? 0;

        tracker.onProgress(event.loaded, total);
        onProgress?.(toUploadPercent(event.loaded, total));
      },
    });

    tracker.settle(true);
    onProgress?.(100);

    return response.data;
  } catch (error) {
    tracker.settle(false);
    throw error;
  }
};

export default postMultipart;
