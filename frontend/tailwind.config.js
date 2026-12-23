/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          yellow: "#F8CB46",
          yellowDark: "#EAB308",
          emerald: "#0C831F",
          emeraldDark: "#096818",
          surface: "#F7F8FA",
          ink: "#1C1C1C",
          muted: "#6B7280",
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "Inter", "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(28, 28, 28, 0.04), 0 4px 16px rgba(28, 28, 28, 0.04)",
        cardHover: "0 12px 28px rgba(28, 28, 28, 0.09)",
        pill: "0 10px 30px rgba(12, 131, 31, 0.28)",
      },
    },
  },
  plugins: [],
};
