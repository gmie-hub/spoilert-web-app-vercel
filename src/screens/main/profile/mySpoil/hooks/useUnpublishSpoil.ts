"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import type { ApiErrorResponse } from "@spt/types/error";
import api from "@spt/utils/apiClient";

import type { AxiosError } from "axios";

interface UnpublishSpoilResponse {
  message: string;
  data: any;
}

// Unpublishing moves a spoil from status 1 (published) back to status 0, which
// is what the "Unpublished" tab lists. `is_active` is left alone: that flag is
// the institution/admin disable switch, not the tutor's publish state.
export const useUnpublishSpoil = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation<
    UnpublishSpoilResponse,
    AxiosError<ApiErrorResponse>,
    number | string
  >({
    mutationKey: ["unpublish-spoil"],
    mutationFn: async (id) => {
      const formData = new FormData();

      formData.append("_method", "patch");
      formData.append("status", "0");

      return (
        await api.post(`/spoils/${id}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        })
      ).data;
    },
    onSuccess: async (_, id) => {
      toast.success("Spoylz unpublished successfully");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["all-spoils"] }),
        queryClient.invalidateQueries({ queryKey: ["spoil-details", String(id)] }),
        queryClient.invalidateQueries({ queryKey: ["spoil-details", Number(id)] }),
      ]);
    },
    onError: (error) => {
      toast.error(
        error?.response?.data?.error ||
          error?.response?.data?.message ||
          error?.message ||
          "Failed to unpublish Spoylz",
      );
    },
  });

  return {
    unpublishSpoil: mutation.mutateAsync,
    isUnpublishing: mutation.isPending,
  };
};

export default useUnpublishSpoil;
