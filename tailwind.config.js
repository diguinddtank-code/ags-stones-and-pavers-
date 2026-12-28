import plugin from 'tailwindcss/plugin';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./lib/**/*.{js,ts,jsx,tsx}",
    "./*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      // Cut stone has square corners. Every rounded-* utility resolves to a hard edge; only true circles stay round.
      borderRadius: { none: '0', sm: '0', DEFAULT: '0', md: '0', lg: '0', xl: '0', '2xl': '0', '3xl': '0' },
      screens: {
        '3xl': '1920px',
      },
      fontFamily: {
        serif: ['"Barlow Condensed"', '"Arial Narrow"', 'sans-serif'],
        sans: ['Barlow', 'system-ui', 'sans-serif'],
        display: ['"Barlow Condensed"', '"Arial Narrow"', 'sans-serif'],
      },
      colors: {
        // Warm limestone neutrals instead of blue-greys, site-wide.
        slate: { 50: '#f8f4ec', 100: '#f1ece2', 200: '#dfd7c8', 300: '#cfc6b6', 400: '#a0988a', 500: '#6f685d', 600: '#5a544b', 700: '#45403a', 800: '#2e2b28', 900: '#1b1c1d', 950: '#121313' },
        gray: { 50: '#f8f4ec', 100: '#f1ece2', 200: '#dfd7c8', 300: '#cfc6b6', 400: '#a0988a', 500: '#6f685d', 600: '#5a544b', 700: '#45403a', 800: '#2e2b28', 900: '#1b1c1d', 950: '#121313' },
        paper: '#f1ece2',
        soot: '#1b1c1d',
        joint: '#cfc6b6',
        clay: '#9c4a2c',
        brand: {
          dark: '#1b1c1d',
          gold: '#e2a33a',
          goldHover: '#c98a24',
          slate: '#2e2b28',
          light: '#f1ece2',
          accent: '#233329',
        }
      },
      animation: {
        'marquee': 'marquee 80s linear infinite',
        'slow-zoom': 'zoom 20s alternate infinite',
        'fade-up': 'fadeUp 0.8s ease-out forwards',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-100%)' },
        },
        zoom: {
          '0%': { transform: 'scale(1)' },
          '100%': { transform: 'scale(1.15)' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' }
        },
        scaleIn: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' }
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' }
        }
      }
    }
  },
  plugins: [
    // The 3D studio keeps its panel beside the yard on desktops and on phones held sideways.
    plugin(({ addVariant }) => addVariant('side', ['@media (min-width: 1024px)', '@media (max-width: 1023px) and (min-width: 640px) and (orientation: landscape) and (max-height: 540px)'])),
    // Laptops: a 15-inch screen with 125% scaling leaves about 700px of page height. Use with `!` to beat lg:.
    plugin(({ addVariant }) => addVariant('short', '@media (min-width: 1024px) and (max-height: 820px)')),
  ],
}
