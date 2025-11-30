/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Fredoka', 'sans-serif'],
      },
      boxShadow: {
        'cartoon': '5px 5px 0px 0px #000',
      },
    },
  },
  plugins: [],
}
