/** @type {import('tailwindcss').Config} */

// Palette sampled from the SASA logo: brass-gold letters, the pink/blue ribbon,
// and the maroon badge the logo sits on (Instagram profile + posters).
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        gold: {
          DEFAULT: '#E0A544',
          light: '#FBE59A',
          dark: '#9A5F14',
        },
        maroon: {
          DEFAULT: '#7B0D17',
          light: '#A31C29',
          deep: '#4A0710',
        },
        ribbon: {
          pink: '#F07BE6', 
          blue: '#8FB4FF',
        },
        // Warm maroon-black: body text on light, page background in dark mode.
        dark: {
          DEFAULT: '#26080D',
          soft: '#360D14',
          softer: '#4B141D',
        },
        cream: '#FFF8EA',
        accent: '#FBE59A',
      },
      fontFamily: {
        // Roman capitals over a clean sans, like the SASA sign on the stage.
        // Cinzel is loaded up to 600 only, so font-bold headings stay refined.
        heading: ['Cinzel', '"Noto Serif Tamil"', 'serif'],
        body: ['Jost', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 40px -10px rgba(74,7,16,0.22)',
        gold: '0 10px 36px -10px rgba(224,165,68,0.6)',
        glass: '0 8px 32px 0 rgba(74, 7, 16, 0.15)',
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #FBE59A 0%, #E0A544 52%, #C17C28 100%)',
        'maroon-gradient': 'linear-gradient(150deg, #7B0D17 0%, #4A0710 100%)',
        'ribbon-gradient': 'linear-gradient(90deg, #8FB4FF 0%, #F07BE6 45%, #FBE59A 100%)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
      },
      animation: {
        float: 'float 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
