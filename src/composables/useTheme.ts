import { THEME_STORAGE_KEY } from "../consts.ts";

export type Theme = "light" | "dark";

const useTheme = () => {
  function getTheme(): Theme {
    if (typeof document === "undefined") return "light";
    return document.documentElement.classList.contains("dark") ? "dark" : "light";
  }

  function setTheme(theme: Theme) {
    if (typeof document === "undefined") return;
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }

  /**
   * Credit to [@hooray](https://github.com/hooray)
   * @see https://github.com/vuejs/vitepress/pull/2347
   */
  function toggleTheme(): Theme {
    const isAppearanceTransition =
      // @ts-expect-error experimental API
      document.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const next = getTheme() === "light" ? "dark" : ("light" as Theme);
    if (!isAppearanceTransition) {
      // fallback
      setTheme(next);
      return next;
    }

    const endRadius = Math.hypot(Math.max(0, innerWidth), Math.max(0, innerHeight));
    const transition = document.startViewTransition(() => {
      setTheme(next);
    });
    transition.ready.then(() => {
      const clipPath = [`circle(0px at 0px 0px)`, `circle(${endRadius}px at 0px 0px)`];
      document.documentElement.animate(
        {
          clipPath: next === "light" ? clipPath : [...clipPath].reverse(),
        },
        {
          duration: 400,
          easing: "ease-in",
          fill: "forwards",
          pseudoElement: next === "light" ? "::view-transition-new(root)" : "::view-transition-old(root)",
        }
      );
    });
    return next;
  }
  return {
    theme: {
      get: getTheme,
      set: setTheme,
    },
    toggleTheme,
  };
};

export default useTheme;
