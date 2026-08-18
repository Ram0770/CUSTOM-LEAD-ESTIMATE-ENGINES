/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Times New Roman"', 'Times', 'serif'],
        serif: ['"Times New Roman"', 'Times', 'serif'],
      },
      colors: {
        cream: {
          50: '#fcfaf7',
          100: '#f5f0e6',
          200: '#e8dec9',
          300: '#d9caab',
          900: '#2b2315',
        },
        fintech: {
          lightBg: '#f5f0e6',
          card: '#ffffff',
          accent: '#059669',
          accentCyan: '#0284c7',
        }
      },
      boxShadow: {
        'light-card': '0 10px 30px -5px rgba(43, 35, 21, 0.06), 0 4px 12px -2px rgba(43, 35, 21, 0.04)',
        'light-glow': '0 0 25px -5px rgba(5, 150, 105, 0.15)',
      }
    },
  },
  plugins: [],
}
