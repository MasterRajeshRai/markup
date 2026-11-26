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
        darkNavy: {
          DEFAULT: '#051129',
          deep: '#040e23',
          surface: '#071635',
          elevated: '#0b1d42',
        },
        brand: {
          deep: '#3a0ca3',      /* Primary Zaffre Deep Indigo */
          royal: '#3f37c9',     /* Primary Royal Ultramarine */
          blue: '#4361ee',      /* Vibrant Blue Accent */
          ice: '#4cc9f0',       /* Ice Blue Glow */
          dark: '#1e1045',      /* Rich Deep Dark for Headings */
          light: '#F8F9FE',     /* Light Tint Background */
          subtle: '#EDE9FE',    /* Soft Violet Pill Background */
        },
        deevars: {
          navy: '#3a0ca3',
          royal: '#3f37c9',
          green: '#3f37c9',
          lightGreen: '#EDE9FE',
          cream: '#F8F9FE',
        },
      },
    },
  },
  plugins: [],
};

export default config;
