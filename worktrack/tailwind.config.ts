import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0B0E1A",
          900: "#12172B",
          800: "#1A2038",
          700: "#252C49",
          600: "#343C5E",
        },
        paper: {
          50: "#FAFAF8",
          100: "#F3F2EE",
          200: "#E6E4DD",
        },
        stamp: {
          400: "#FFA35E",
          500: "#FF8A3D",
          600: "#E96F1F",
        },
        signal: {
          teal: "#2DD4BF",
          tealDark: "#0E9488",
          rose: "#FB7185",
          amberSoft: "#FCD34D",
        },
      },
      fontFamily: {
        display: ["var(--font-manrope)", "sans-serif"],
        body: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-jbmono)", "monospace"],
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      boxShadow: {
        stamp: "0 0 0 1px rgba(255,138,61,0.25), 0 8px 24px -8px rgba(255,138,61,0.35)",
        card: "0 1px 2px rgba(0,0,0,0.04), 0 8px 24px -12px rgba(0,0,0,0.12)",
      },
      keyframes: {
        "punch-in": {
          "0%": { transform: "scale(0.9) rotate(-6deg)", opacity: "0" },
          "60%": { transform: "scale(1.04) rotate(2deg)", opacity: "1" },
          "100%": { transform: "scale(1) rotate(0deg)", opacity: "1" },
        },
        "tick": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
      },
      animation: {
        "punch-in": "punch-in 0.6s cubic-bezier(0.16,1,0.3,1) both",
        "tick-slow": "tick 60s linear infinite",
      },
    },
  },
  plugins: [],
};
export default config;
