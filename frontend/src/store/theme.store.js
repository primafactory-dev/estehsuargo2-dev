import { defineStore } from 'pinia';

export const useThemeStore = defineStore('theme', {
  state: () => ({
    theme: 'light', // 'light' atau 'dark'
  }),
  actions: {
    initTheme() {
      const storedTheme = localStorage.getItem('theme');
      const userPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

      if (storedTheme) {
        this.setTheme(storedTheme);
      } else if (userPrefersDark) {
        this.setTheme('dark');
      } else {
        this.setTheme('light');
      }
    },
    setTheme(newTheme) {
      this.theme = newTheme;
      localStorage.setItem('theme', newTheme);
      if (newTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    },
    toggleTheme() {
      this.setTheme(this.theme === 'light' ? 'dark' : 'light');
    }
  }
});