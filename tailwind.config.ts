import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        background: '#09090b',
        surface: '#111113',
        'surface-elevated': '#18181b',
        gold: '#D4A84B',
        'gold-subtle': 'rgba(212, 168, 75, 0.12)',
        'text-primary': '#fafafa',
        'text-secondary': '#a1a1aa',
        'text-muted': '#71717a',
        border: 'rgba(255, 255, 255, 0.06)',
        error: '#ef4444',
        green: '#22c55e',
      },
      fontFamily: {
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'slide-in-from-right': {
          '0%': { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
      },
      animation: {
        spin: 'spin 1s linear infinite',
        pulse: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-in-from-right-5': 'slide-in-from-right 0.2s ease-out',
      },
    },
  },
  plugins: [],
};
export default config;
