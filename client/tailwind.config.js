/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Text"',
          '"DM Sans"',
          'system-ui',
          'sans-serif',
        ],
        display: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Display"',
          '"Space Grotesk"',
          '"DM Sans"',
          'system-ui',
          'sans-serif',
        ],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        ios: {
          bg: '#F2F2F7',
          dark: '#05080F',
          blue: '#0A84FF',
          cyan: '#0EA5E9',
          teal: '#14B8A6',
          green: '#10B981',
          mint: '#34C759',
          indigo: '#5E5CE6',
          purple: '#BF5AF2',
          pink: '#FF375F',
          orange: '#FF9F0A',
        },
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.25s ease-out',
        'slide-up': 'slideUp 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
        'orb-float': 'orbFloat 16s ease-in-out infinite alternate',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px) scale(0.98)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        orbFloat: {
          '0%': { transform: 'translate3d(-3%, -2%, 0) scale(1)' },
          '100%': { transform: 'translate3d(4%, 3%, 0) scale(1.1)' },
        },
      },
    },
  },
  plugins: [],
};
