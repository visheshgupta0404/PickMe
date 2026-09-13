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
        // Theme 3: The Concrete Jungle (Asphalt & Neon Noir)
        // Accent: #FF2A5F (Aggressive Neon Pink) in Dark / #FF3366 (Bleeding Magenta) in Light
        amber: {
          50: '#fff0f4',
          100: '#ffd6e0',
          200: '#ffaec2',
          300: '#ff7d9e',
          400: '#ff527b',
          500: '#FF2A5F', // Aggressive Neon Pink (#FF2A5F)
          600: '#FF3366', // Bleeding Magenta Graffiti (#FF3366)
          700: '#e0194b',
          800: '#ba113c',
          900: '#960c30',
          950: '#5c0018',
        },
        // Structural: #090A0C (Asphalt) / #171A21 (Dark Brick) / #E2E5E6 (Concrete) / #C8CDD0 (Sidewalk)
        slate: {
          50: '#f6f7f8',
          100: '#E2E5E6', // Bleached concrete
          200: '#d5d9dc',
          300: '#C8CDD0', // Grungy sidewalk gray
          400: '#98a2a9',
          500: '#6c7780',
          600: '#4c555e',
          700: '#343c44',
          800: '#232831', // Rusted fire escapes / dark borders
          900: '#171A21', // Dark brick shadows
          950: '#090A0C', // Wet asphalt at midnight
        },
        game: {
          darkest: '#050607',
          dark: '#090A0C', // Wet asphalt at midnight
          panel: '#171A21', // Dark brick shadows / rusted fire escapes
          surface: '#1F232D',
          border: '#292F3C',
          gold: '#FF2A5F', // Neon sign pink
          goldLight: '#ff527b',
          goldDark: '#e0194b',
          crimson: '#FF2A5F',
          crimsonGlow: '#ff527b',
          amber: '#FF2A5F',
          emerald: '#00F0FF', // Vivid Cyber Cyan secondary accent
          steel: '#8E95A5',
          titanium: '#5B6375',
        },
        lightGame: {
          bg: '#E2E5E6', // Bleached concrete
          card: '#C8CDD0', // Grungy sidewalk gray
          panel: '#C8CDD0',
          surface: '#B8BEC2',
          border: '#AAB1B6',
          text: '#0D1117',
          textMuted: '#525B64',
          gold: '#FF3366', // Vivid bleeding magenta graffiti paint
          crimson: '#FF3366',
        }
      },
      boxShadow: {
        'tactical-gold': '0 0 25px rgba(255, 42, 95, 0.45)',
        'tactical-crimson': '0 0 25px rgba(255, 51, 102, 0.45)',
        'tactical-emerald': '0 0 25px rgba(0, 240, 255, 0.35)',
        'neon-glow': '0 0 20px rgba(255, 42, 95, 0.6), 0 0 40px rgba(255, 42, 95, 0.25)',
        'light-card': '0 4px 20px -2px rgba(0, 0, 0, 0.12), 0 2px 6px -1px rgba(0, 0, 0, 0.08)',
        'panel-depth': '0 10px 40px -10px rgba(0, 0, 0, 0.9)',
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
