/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'secure-dark': '#0f1419',
        'secure-darker': '#0a0e13',
        'secure-card': '#1a2235',
        'secure-accent': '#3b82f6',
        'secure-accent-hover': '#2563eb',
        'secure-success': '#10b981',
        'secure-warning': '#f59e0b',
        'secure-danger': '#ef4444',
      },
    },
  },
  plugins: [],
}
