/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        night: {
          700: '#18233c',
          800: '#111a2e',
          900: '#0b1220',
          950: '#070d18',
        },
        sun: {
          300: '#fde68a',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
        },
      },
      fontFamily: {
        sans: [
          '"Segoe UI"',
          'Tahoma',
          '"Noto Kufi Arabic"',
          '"Noto Naskh Arabic"',
          'system-ui',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
