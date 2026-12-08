/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FFFCF9',
        sand: '#F5F0E6',
        mint: '#DFE9D8',
        moss: { DEFAULT: '#375437', dark: '#2A412A', light: '#5E7D5E' },
        clay: { DEFAULT: '#375437', dark: '#2A412A' },
        star: '#C8963E',
        ink: '#41342D',
      },
      keyframes: {
        pagein: { from: { opacity: 0 }, to: { opacity: 1 } },
        fade: { from: { opacity: 0, transform: 'translateY(4px)' }, to: { opacity: 1, transform: 'none' } },
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Fraunces', 'Georgia', 'serif'],
        ui: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
