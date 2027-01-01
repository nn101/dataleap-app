/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "1.5rem",
        lg: "2rem",
        xl: "3rem",
      },
    },
    extend: {
      colors: {
        ink: {
          950: "#0A0D12",
          900: "#0E1116",
          800: "#161A22",
          700: "#1F242F",
          600: "#2A303D",
          500: "#3A4150",
        },
        paper: {
          50: "#FBF8F1",
          100: "#F5F0E6",
          200: "#ECE5D4",
          300: "#DDD3BC",
        },
        gold: {
          DEFAULT: "#D4A24C",
          soft: "#E8C77E",
          deep: "#B8862F",
        },
        teal: {
          DEFAULT: "#2DD4BF",
          soft: "#5EEAD4",
          deep: "#0F766E",
        },
        mist: {
          DEFAULT: "#8B92A1",
          soft: "#B8BDC8",
        },
        success: "#34D399",
        error: "#F87171",
      },
      fontFamily: {
        display: ['Fraunces', 'Noto Serif SC', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'Noto Sans SC', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'float-slow': 'float-slow 8s ease-in-out infinite',
        'float-rev': 'float-rev 10s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
