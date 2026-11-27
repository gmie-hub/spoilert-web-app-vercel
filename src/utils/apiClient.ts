import axios, { AxiosInstance, InternalAxiosRequestConfig } from "axios";

import { AUTH_STORAGE_KEY, useAuthStore } from "@spt/store/authStore";
import { useLoginModalStore } from "@spt/store/loginModalStore";
import { isAuthRequiredBody, isPublicAuthPath } from "@spt/utils/authRequired";

declare module "axios" {
  interface AxiosRequestConfig {
    /**
     * For a call a signed-out visitor makes too (the home page's public
     * lists): if the API still answers "please login", the call just fails
     * instead of opening the login modal on someone who only came to browse.
     */
    skipLoginPrompt?: boolean;
    /**
     * Sent where a login's token goes, `Authorization: Bearer …`, but only
     * when no one is logged in: the token a shared assessment link brings
     * (`?token=`). A logged-in user's own token still goes instead.
     */
    guestToken?: string | null;
  }
}

export const api: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  env: {
    // The FormData class to be used to automatically serialize the payload into a FormData object
    FormData: globalThis?.FormData,
  },
});


api.interceptors.request.use(
  function (config) {
    let token = "";

    if (typeof window !== "undefined") {
      if (typeof (config?.headers as any).authorization === "undefined") {
        const tokenModel = JSON.parse(
          localStorage.getItem(AUTH_STORAGE_KEY) || "{}"
        );

        if (tokenModel?.state?.token) {
          token = tokenModel?.state?.token;
        }
      }
    }

    // No one logged in: the token the page was given stands in for theirs.
    if (!token && config.guestToken) token = config.guestToken;

    config.headers = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...config.headers,
    } as any;

    return config;
  },
  function (error: any) {
    if (getOnlineStatus() === "offline") {
      error = {
        message:
          "You are currently offline. Kindly turn on your network or try again",
      };
      return Promise.reject(error);
    }
  }
);

// A request sent before the user logged in through the modal (a slow one, say)
// can still fail after it. That failure is about the old credentials, so it
// must not reopen the modal on someone who has just logged in.
function wasSentWithOldCredentials(config?: InternalAxiosRequestConfig) {
  const currentToken = useAuthStore.getState().token;
  if (!currentToken) return false;

  const headers = config?.headers as any;
  const sent =
    typeof headers?.get === "function"
      ? headers.get("Authorization")
      : headers?.Authorization;

  return typeof sent === "string" && sent !== `Bearer ${currentToken}`;
}

// The API says "Authenticated, please login" when a call needs a signed-in
// user. Instead of leaving the page broken, ask them to log in right there.
function promptLoginIfRequired(
  body: unknown,
  config?: InternalAxiosRequestConfig,
) {
  if (typeof window === "undefined") return;
  if (config?.skipLoginPrompt) return;
  if (!isAuthRequiredBody(body)) return;
  if (isPublicAuthPath(window.location.pathname)) return;
  if (wasSentWithOldCredentials(config)) return;

  useLoginModalStore.getState().open({
    // A token on file means the login was rejected, i.e. it has expired.
    sessionExpired: Boolean(useAuthStore.getState().token),
  });
}

api.interceptors.response.use(
  function (response) {
    // The message can arrive in a 200 body too, not just as a 401.
    promptLoginIfRequired(response.data, response.config);
    return response;
  },
  function (error) {
    promptLoginIfRequired(error?.response?.data, error?.config);

    return Promise.reject(error);
  },
);

function getOnlineStatus() {
  return navigator.onLine ? "online" : "offline";
}

if (typeof window !== "undefined") {
  window.addEventListener("offline", getOnlineStatus);
  window.addEventListener("online", getOnlineStatus);
}

export default api;