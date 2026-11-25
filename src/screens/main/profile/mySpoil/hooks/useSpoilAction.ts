"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import type { ApiErrorResponse } from "@spt/types/error";
import api from "@spt/utils/apiClient";

import { MY_SPOILS_QUERY_KEY } from "./useMySpoils";

import type { MySpoilAction } from "../../types";
import type { AxiosError } from "axios";

// The mobile app's JSON bodies for POST /spoils/{id}. `_method: patch` is
// Laravel method spoofing.
const ACTION_BODIES: Record<MySpoilAction, Record<string, number>> = {
  // Draft -> pending review.
  publish: { is_active: 1, is_draft: 0, status: 0 },
  // Unpublished -> published.
  republish: { is_active: 1, status: 1 },
  // Pending review -> draft.
  withdraw: { is_active: 0, is_draft: 1 },
  // Published -> unpublished.
  unpublish: { is_active: 0, status: 0 },
};

// Republishing confirms with its own success modal rather than a toast.
const SUCCESS_MESSAGES: Partial<Record<MySpoilAction, string>> = {
  publish: "Spoylz submitted for review",
  withdraw: "Spoylz withdrawn from review",
  unpublish: "Spoylz unpublished successfully",
};

const FAILURE_MESSAGES: Record<MySpoilAction, string> = {
  publish: "Failed to publish Spoylz",
  republish: "Failed to republish Spoylz",
  withdraw: "Failed to withdraw Spoylz",
  unpublish: "Failed to unpublish Spoylz",
};

interface SpoilActionVariables {
  id: number | string;
  action: MySpoilAction;
}

export const useSpoilAction = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation<
    unknown,
    AxiosError<ApiErrorResponse>,
    SpoilActionVariables
  >({
    mutationKey: ["spoil-status-action"],
    mutationFn: async ({ id, action }) =>
      (await api.post(`/spoils/${id}`, { _method: "patch", ...ACTION_BODIES[action] }))
        .data,
    onSuccess: async (_, { action }) => {
      const message = SUCCESS_MESSAGES[action];

      if (message) toast.success(message);

      // Reload all three My Spoylz tabs: the shown one (awaited, so the list
      // is current when the modal closes) and the ones not on screen.
      void queryClient.refetchQueries({ queryKey: MY_SPOILS_QUERY_KEY, type: "inactive" });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["all-spoils"] }),
        queryClient.invalidateQueries({ queryKey: ["spoil-details"] }),
      ]);
    },
    onError: (error, { action }) => {
      toast.error(
        error?.response?.data?.error ||
          error?.response?.data?.message ||
          error?.message ||
          FAILURE_MESSAGES[action],
      );
    },
  });

  return {
    runSpoilAction: mutation.mutateAsync,
    isRunning: mutation.isPending,
  };
};

export default useSpoilAction;
