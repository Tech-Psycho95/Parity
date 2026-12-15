import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#101827',
        ivory: '#F6F5F1',
        cobalt: '#365CF5',
        lime: '#C7F36A',
        slate: '#697386',
        border: '#E5E7EB',
        ok: '#15803D',
        watch: '#B45309',
        off: '#B91C1C',
        na: '#6B7280',
      },
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
      },
      borderRadius: {
        card: '16px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,24,39,0.05), 0 8px 24px rgba(16,24,39,0.06)',
        lift: '0 2px 4px rgba(16,24,39,0.06), 0 16px 40px rgba(16,24,39,0.10)',
      },
    },
  },
  plugins: [],
};

export default config;
