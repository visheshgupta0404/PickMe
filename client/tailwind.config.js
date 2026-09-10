/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        game: {
          darkest: '#090b10',
          dark: '#11141c',
          panel: '#181c28',
          surface: '#202536',
          border: '#2c344c',
          gold: '#f59e0b',
          goldLight: '#fbbf24',
          goldDark: '#b45309',
          crimson: '#ef4444',
          crimsonGlow: '#f87171',
          amber: '#f59e0b',
          emerald: '#10b981',
          steel: '#94a3b8',
          titanium: '#64748b',
        },
        lightGame: {
          bg: '#f8fafc',
          card: '#ffffff',
          panel: '#f1f5f9',
          surface: '#e2e8f0',
          border: '#cbd5e1',
          text: '#0f172a',
          textMuted: '#64748b',
          gold: '#d97706',
          crimson: '#dc2626',
        }
      },
      boxShadow: {
        'tactical-gold': '0 0 25px rgba(245, 158, 11, 0.25)',
        'tactical-crimson': '0 0 25px rgba(239, 68, 68, 0.35)',
        'tactical-emerald': '0 0 25px rgba(16, 185, 129, 0.25)',
        'light-card': '0 4px 20px -2px rgba(0, 0, 0, 0.05), 0 2px 6px -1px rgba(0, 0, 0, 0.03)',
        'panel-depth': '0 10px 40px -10px rgba(0, 0, 0, 0.7)',
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
