/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#182a2a',
        moss: '#4f7569',
        paper: '#f5f5f0',
        lime: '#c8f36b',
      },
      boxShadow: {
        card: '0 8px 30px rgba(24, 42, 42, 0.06)',
      },
    },
  },
  plugins: [],
};
