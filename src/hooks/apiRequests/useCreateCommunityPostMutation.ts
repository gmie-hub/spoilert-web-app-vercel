"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import type { ApiErrorResponse } from "@spt/types/error";
import postMultipart, { type MultipartOptions } from "@spt/utils/postMultipart";

import type { AxiosError } from "axios";

interface CreatePostResponse {
  message: string;
  data: any;
}

interface CreatePostVariables extends MultipartOptions {
  payload: FormData;
}

export const useCreateCommunityPostMutation = () => {
  const queryClient = useQueryClient();

  const createPost = ({ payload, onProgress }: CreatePostVariables) =>
    postMultipart<CreatePostResponse>("/communities/posts", payload, { onProgress });

  const mutation = useMutation<CreatePostResponse, AxiosError<ApiErrorResponse>, CreatePostVariables>({
    mutationKey: ["create-community-post"],
    mutationFn: createPost,
  });

  // `onProgress` follows the attached files as they upload.
  const createPostHandler = async (payload: FormData, options: MultipartOptions = {}) => {
    try {
      const res = await mutation.mutateAsync({ payload, ...options });
      // Invalidate community posts so list refreshes
      try {
        queryClient.invalidateQueries({ queryKey: ["community-posts"] });
      } catch (err) {
        // Log and continue — query invalidation failure shouldn't block the flow
        // eslint-disable-next-line no-console
        console.warn("Failed to invalidate community queries", err);
      }

      toast.success(res?.message || "Post created");
      return res;
    } catch (error: any) {
      toast.error(
        error?.response?.data?.error || error?.response?.data?.message || error?.message || "Failed to create post",
      );
      throw error;
    }
  };

  return { createPostHandler, isLoading: mutation.isPending };
};

export default useCreateCommunityPostMutation;
