/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FBF8F2',
        sand: '#F1ECE1',
        mint: '#E3E8DC',
        moss: { DEFAULT: '#1F3529', dark: '#14251C', light: '#5B7263' },
        clay: { DEFAULT: '#1F3529', dark: '#14251C' },
        brass: { DEFAULT: '#B08D57', light: '#CDB083', dark: '#806136' },
        star: '#B08D57',
        ink: '#262B26',
      },
      borderRadius: { DEFAULT: '2px', md: '3px', lg: '4px' },
      keyframes: {
        pagein: { from: { opacity: 0 }, to: { opacity: 1 } },
        fade: { from: { opacity: 0, transform: 'translateY(4px)' }, to: { opacity: 1, transform: 'none' } },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        ui: ['"DM Sans"', 'system-ui', 'sans-serif'],
        logo: ['Marcellus', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}
