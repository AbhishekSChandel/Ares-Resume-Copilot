/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'dark-bg': '#1a1a1a',
        'dark-card': '#2a2a2a',
        'dark-border': '#3a3a3a',
        'purple-accent': '#a855f7',
        'purple-light': '#c084fc',
        'purple-dark': '#9333ea',
        'purple-card': '#3a2a4a',
      },
    },
  },
  plugins: [],
}

