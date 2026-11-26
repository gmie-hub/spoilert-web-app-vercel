/**
 * Upload percent as the UI shows it: a whole number that never reads 100 until
 * the upload is confirmed. Every byte can be sent while the server is still
 * storing the file, and a bare "100%" sitting there looks stuck.
 */
export const toUploadPercent = (
  loaded: number,
  total: number,
  isSettled = false,
) => {
  if (isSettled) return 100;
  if (!(total > 0)) return 0;

  return Math.min(99, Math.max(0, Math.floor((loaded / total) * 100)));
};

/** Every file in a multipart body, in the order they are sent. */
export const getFormDataFiles = (formData: FormData) =>
  Array.from(formData.values()).filter(
    (value): value is File => value instanceof File,
  );
