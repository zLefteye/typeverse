/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        cyber: {
          bg: '#0A0E17',
          surface: '#111827',
          card: '#1A1F2E',
          border: '#2A3040',
        },
        neon: {
          cyan: '#00F5D4',
          pink: '#F72585',
          purple: '#7B2FF7',
          gold: '#FFC300',
          green: '#00E676',
          red: '#FF1744',
        },
      },
      fontFamily: {
        orbitron: ['Orbitron', 'sans-serif'],
        noto: ['Noto Sans SC', 'Noto Sans JP', 'Noto Sans KR', 'sans-serif'],
      },
      animation: {
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
        'slide-up': 'slide-up 0.5s ease-out',
        'neon-flicker': 'neon-flicker 1.5s ease-in-out infinite alternate',
      },
      keyframes: {
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 5px #00F5D4, 0 0 10px #00F5D4' },
          '50%': { boxShadow: '0 0 20px #00F5D4, 0 0 40px #00F5D4' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'neon-flicker': {
          '0%': { opacity: '1' },
          '50%': { opacity: '0.8' },
          '100%': { opacity: '1' },
        },
      },
      backgroundImage: {
        'cyber-gradient': 'linear-gradient(135deg, #0A0E17 0%, #1A1F2E 50%, #0A0E17 100%)',
        'neon-gradient': 'linear-gradient(135deg, #00F5D4 0%, #7B2FF7 50%, #F72585 100%)',
      },
    },
  },
  plugins: [],
};
