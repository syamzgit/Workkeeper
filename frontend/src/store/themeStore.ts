import { create } from "zustand";

interface ThemeStore {
  isDark: boolean;
  toggleDarkMode: () => void;
  setDarkMode: (isDark: boolean) => void;
}

export const useThemeStore = create<ThemeStore>((set) => {
  const initial = localStorage.getItem("theme") === "dark";
  // immediately apply class to document
  if (initial) {
    document.documentElement.classList.add("dark");
  }
  return {
    isDark: initial,
    toggleDarkMode: () =>
      set((state) => {
        const newIsDark = !state.isDark;
        localStorage.setItem("theme", newIsDark ? "dark" : "light");
        document.documentElement.classList.toggle("dark", newIsDark);
        return { isDark: newIsDark };
      }),
    setDarkMode: (isDark: boolean) => {
      localStorage.setItem("theme", isDark ? "dark" : "light");
      document.documentElement.classList.toggle("dark", isDark);
      set({ isDark });
    },
  };
});
