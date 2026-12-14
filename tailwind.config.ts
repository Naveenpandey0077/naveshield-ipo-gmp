import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        page: '#F8FAFC',
        line: '#E2E8F0',
        brand: { DEFAULT: '#0F766E', light: '#10B981', dark: '#115E59' },
        ink: '#0F172A',
        gain: '#16A34A',
        loss: '#EF4444',
        caution: { bg: '#FEFCE8', border: '#FACC15' },
      },
      fontFamily: {
        // System fonts only (no web-font download) => fastest First Contentful Paint.
        sans: [
          'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Noto Sans', 'Noto Sans Devanagari',
          'Nirmala UI', 'Mangal', 'Helvetica Neue', 'Arial', 'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};

export default config;
