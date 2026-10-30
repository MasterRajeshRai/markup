import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      maxWidth: {
        '7xl': '1366px',
        'site': '1366px',
      },
      screens: {
        'site': '1366px',
      },
      colors: {
        deevars: {
          navy: '#023C6C',
          green: '#66AC4C',
          lightGreen: '#EDF7EA',
          cream: '#FAFAF6',
        },
      },
    },
  },
  plugins: [],
};

export default config;
