import { actions } from "astro:actions";
import { ref, watch } from "vue";
import { STORE_PREFIX } from "../consts.ts";
import type { safeUser } from "../types/schema";
import useNotification from "./useNotification";

const storeKey = `${STORE_PREFIX}auth`;
const currentUser = ref<safeUser | null>(null);
let isSessionChecked = false;
let sessionCheckPromise: Promise<void> | null = null;

watch(
  currentUser,
  (newVal) => {
    if (newVal) {
      localStorage.setItem(storeKey, JSON.stringify(newVal));
    } else {
      localStorage.removeItem(storeKey);
    }
  },
  { deep: true }
);

const useAuth = () => {
  const { notify } = useNotification();

  (function retrieveUser() {
    if (currentUser.value) return;
    try {
      const stored = localStorage.getItem(storeKey);
      if (stored) {
        const storedUser = JSON.parse(stored);
        if (storedUser instanceof Object) currentUser.value = storedUser;
      }
    } catch {
      /* ignore errors */
    }
  })();

  const handleAuthError = () => {
    if (currentUser.value) {
      currentUser.value = null;
      notify("Session expired, please log in again", "error");
      const dialog = document.getElementById("user-dialog") as HTMLDialogElement | null;
      if (dialog) {
        try {
          dialog.showModal();
        } catch {}
      }
    }
  };

  const checkSession = async () => {
    if (isSessionChecked) return;
    if (sessionCheckPromise) return sessionCheckPromise;

    sessionCheckPromise = (async () => {
      if (!currentUser.value) {
        isSessionChecked = true;
        return;
      }

      const { data, error } = await actions.whoami();
      isSessionChecked = true;

      if (error || !data?.user) {
        handleAuthError();
      } else {
        currentUser.value = data.user;
      }
      sessionCheckPromise = null;
    })();
    return sessionCheckPromise;
  };

  // Trigger check on invocation
  checkSession();

  function loginUser(user: safeUser) {
    currentUser.value = user;
    notify("Logged in successfully", "success");
  }

  async function logoutUser() {
    currentUser.value = null;
    const { error } = await actions.logoutUser();
    if (error) {
      console.error("Logout failed:", error);
      notify("Logout failed", "error");
    } else {
      notify("Logged out successfully", "success");
    }
  }

  async function withAuth<T, E extends { code?: string; message?: string }>(
    fn: () => Promise<{ data?: T; error?: E }>
  ) {
    const result = await fn();
    if (result.error && result.error.code === "UNAUTHORIZED") {
      handleAuthError();
    }
    return result;
  }

  return {
    loginUser,
    logoutUser,
    currentUser,
    withAuth,
  };
};

export default useAuth;
