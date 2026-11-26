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
          ice: '#4cc9f0',       /* Ice Blue Glow Accent */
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
