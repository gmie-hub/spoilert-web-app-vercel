"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import { useAuthStore } from "@spt/store/authStore";
import { ApiErrorResponse } from "@spt/types/error";
import api from "@spt/utils/apiClient";
import { takePostAuthRedirect } from "@spt/utils/postAuthRedirect";

import type { AxiosError } from "axios";
import type { FormikValues } from "formik";


interface Payload {
  email: string;
  password: string;
}

interface LoginResponse {
  message: string;
  data: {
    token: string;
    user: any;
  };
}

const BLOCKED_ROLES = ["admin", "super-admin"];

interface LoginOptions {
  /**
   * Stay on the current page after logging in instead of going home — used by
   * the login modal, which opens over whatever the user was doing. Institution
   * accounts still go to their dashboard, as they have no learner pages.
   */
  stayOnPage?: boolean;
  /** Runs once the session has been saved. */
  onSuccess?: () => void;
}

export const useLoginMutation = ({
  stayOnPage = false,
  onSuccess,
}: LoginOptions = {}) => {
    const router = useRouter();
  
  const login = async (payload: Payload): Promise<LoginResponse> => {
    return (await api.post("/auth/login", payload)).data;
  };

  const mutation = useMutation<LoginResponse, AxiosError<ApiErrorResponse>, Payload>({
    mutationKey: ["login"],
    mutationFn: login,
  });

  const loginHandler = async (values: FormikValues, { setSubmitting }: any) => {
    const payload: Payload = {
      email: values.email,
      password: values.password,
    };

    try {
      const response = await mutation.mutateAsync(payload);

      // Store token in localStorage (or cookies)
      // localStorage.setItem("token", response.data.token);
      if (response.data) {
        const { token, user } = response.data;

        if (BLOCKED_ROLES.includes(String(user?.role).toLowerCase())) {
          toast.error("Admins can't log in here");
          return;
        }

        useAuthStore.getState().setAuth({ user, token }); // save to Zustand
        onSuccess?.();
      }
      toast.success("Logged in successfully 🎉");

      // Redirect after login — institutions go to their dashboard, everyone else
      // back to where they were headed (an assessment link), or home
      const role = String(response.data?.user?.role).toLowerCase();
      if (role === "institution") {
        takePostAuthRedirect();
        router.push("/institution/dashboard");
        return;
      }
      if (stayOnPage) return;
      router.push(takePostAuthRedirect() ?? "/");
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.error ||
        error?.response?.data?.message ||
        error?.message ||
        "Login failed";

      toast.error(errorMessage);

      // Account isn't verified yet — the backend re-sends an OTP and asks the
      // user to verify. Send them to the email-verification screen (it reads
      // `userEmail` from localStorage, same as the signup flow).
      if (
        typeof errorMessage === "string" &&
        errorMessage.toLowerCase().includes("verify your email")
      ) {
        try {
          localStorage.setItem("userEmail", values.email);
        } catch {
          // ignore storage errors
        }
        router.push("/auth/email-verification");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return {
    isLoading: mutation.isPending,
    loginHandler,
  };
};
