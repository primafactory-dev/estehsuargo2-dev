/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // Aktifkan mode gelap berbasis class
  theme: {
    extend: {
      colors: {
        // Palet untuk Light Mode
        'light-primary': '#81D4FA', // Light Blue
        'light-secondary': '#A5D6A7', // Mint
        'light-accent': '#FFD54F', // Yellow
        'light-base-100': '#FFFFFF', // White
        'light-base-200': '#F9FAFB', // Gray-50
        'light-text': '#111827', // Gray-900

        // Palet untuk Dark Mode
        'dark-primary': '#1565C0',   // Medium Blue
        'dark-secondary': '#2E8B57', // Sea Green (turunan dari palet)
        'dark-accent': '#00BCD4', // Cyan (turunan dari palet)
        'dark-base-100': '#121212',  // Hampir hitam, standar material design
        'dark-base-200': '#1E293B',  // Slate-800
        'dark-text': '#E5E7EB', // Gray-200
      }
    },
  },
  plugins: [],
}