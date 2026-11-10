import { create } from "zustand";

interface OpenOptions {
  /** A saved login was rejected (expired), as opposed to a visitor who never logged in. */
  sessionExpired?: boolean;
}

interface LoginModalState {
  isOpen: boolean;
  sessionExpired: boolean;
  /**
   * Bumped every time someone logs in through the modal, so each query cache
   * can refresh the data that was fetched under the old (or missing) login.
   */
  loginCount: number;
  open: (options?: OpenOptions) => void;
  close: () => void;
  completeLogin: () => void;
}

// A plain store (not React context) because the thing that opens the modal is
// the axios response interceptor, which runs outside the component tree.
export const useLoginModalStore = create<LoginModalState>((set) => ({
  isOpen: false,
  sessionExpired: false,
  loginCount: 0,
  // Several requests usually fail together; only the first one should act, so
  // an already-open modal is left exactly as it is.
  open: ({ sessionExpired = false } = {}) =>
    set((state) => (state.isOpen ? state : { isOpen: true, sessionExpired })),
  close: () => set({ isOpen: false }),
  completeLogin: () =>
    set((state) => ({ isOpen: false, loginCount: state.loginCount + 1 })),
}));
