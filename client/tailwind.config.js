/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        fintech: {
          bg: '#080C14',
          card: '#0F172A',
          cardHover: '#1E293B',
          accent: '#10B981',
          accentGlow: '#06B6D4',
          border: 'rgba(255, 255, 255, 0.08)',
        },
        emerald: {
          450: '#10b981',
        }
      },
      boxShadow: {
        'glow-emerald': '0 0 25px -5px rgba(16, 185, 129, 0.3)',
        'glow-cyan': '0 0 25px -5px rgba(6, 182, 212, 0.3)',
        'fintech-card': '0 20px 40px -15px rgba(0, 0, 0, 0.5)',
      }
    },
  },
  plugins: [],
}
