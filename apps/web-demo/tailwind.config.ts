import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      maxWidth: {
        '7xl': '1440px',
        'site': '1440px',
      },
      screens: {
        'site': '1440px',
      },
      opacity: {
        3: '0.03',
        4: '0.04',
        6: '0.06',
        7: '0.07',
        8: '0.08',
        12: '0.12',
        14: '0.14',
        16: '0.16',
        18: '0.18',
        22: '0.22',
        28: '0.28',
        32: '0.32',
        45: '0.45',
        55: '0.55',
        65: '0.65',
        85: '0.85',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        display: ['"Outfit"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        darkGraphite: {
          DEFAULT: '#15171c',
          canvas: '#0d0e11',
          surface: '#15171c',
          elevated: '#1a1d24',
          border: 'rgba(255, 255, 255, 0.08)',
        },
        brand: {
          deep: '#00296b',      /* Deep Sapphire Navy */
          royal: '#003f88',     /* Royal Cobalt Blue */
          blue: '#00509d',      /* Cerulean / Aegean Blue */
          ice: '#93c5fd',       /* Soft Blue Accent */
          dark: '#00296b',      /* Primary Heading & Strong Text */
          light: '#F8F9FE',     /* Light Tint Background */
          subtle: '#E8EFF7',    /* Soft Blue Pill Background */
        },
        deevars: {
          navy: '#00296b',
          royal: '#003f88',
          blue: '#00509d',
          green: '#003f88',
          lightGreen: '#E8EFF7',
          cream: '#F8F9FE',
        },
      },
    },
  },
  plugins: [],
};

export default config;
