/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Space Grotesk"', '"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        obsidian: '#06080F',
        brand: {
          50: '#f3f0ff',
          100: '#e9e3ff',
          200: '#d5cbff',
          300: '#b6a4ff',
          400: '#9478ff',
          500: '#7c5cfc',
          600: '#6943f5',
          700: '#5731db',
          800: '#4828b4',
          900: '#3b2291',
        },
        aurora: {
          iris: '#7C5CFC',
          cyan: '#22D3EE',
          orchid: '#E879F9',
          mint: '#34D399',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.25s ease-out',
        'slide-up': 'slideUp 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
        'aurora-drift': 'auroraDrift 18s ease-in-out infinite alternate',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        auroraDrift: {
          '0%': { transform: 'translate3d(-3%, -2%, 0) scale(1)' },
          '100%': { transform: 'translate3d(4%, 3%, 0) scale(1.08)' },
        },
      },
    },
  },
  plugins: [],
};
