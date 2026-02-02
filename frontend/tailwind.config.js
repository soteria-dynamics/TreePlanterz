/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        earth: {
          50: '#f5f3f0',
          100: '#e8e4dd',
          200: '#d4cabe',
          300: '#b8a692',
          400: '#9d8366',
          500: '#87704e',
          600: '#6b5940',
          700: '#564836',
          800: '#483d30',
          900: '#3f362b',
        },
        forest: {
          50: '#f0f9f4',
          100: '#dcf0e3',
          200: '#bbe0ca',
          300: '#8bc9a8',
          400: '#59ad81',
          500: '#3a9164',
          600: '#29744f',
          700: '#205c41',
          800: '#1c4a35',
          900: '#183d2d',
        },
      },
    },
  },
  plugins: [],
};
