/** @type {import('tailwindcss').Config} */
export default {
    content: [
      "./index.html",
      "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
      extend: {
        colors: {
          background: '#050505',
          surface: '#0A0A0A',
          panel: '#111111',
          border: '#222222',
          primary: '#EBEBEB',
          muted: '#888888',
          accent: '#333333'
        },
        fontFamily: {
          serif: ['"Libre Baskerville"', 'serif'],
          sans: ['Inter', 'sans-serif'],
        }
      },
    },
    plugins: [],
  }