/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#050508',
        spore: '#12161F',
        ivory: '#EBE6DC',
        ash: '#8A8D93',
        stranger: '#E71D36',
        rift: '#00F0FF',
      },
      fontFamily: {
        display: ['Cinzel', 'serif'],
        sans: ['Space Grotesk', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        neon: '0 0 25px rgba(231, 29, 54, 0.65), 0 0 60px rgba(231, 29, 54, 0.25)',
        rift: '0 0 25px rgba(0, 240, 255, 0.55)',
      },
    },
  },
  plugins: [],
};
