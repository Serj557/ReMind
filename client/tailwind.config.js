import typography from "@tailwindcss/typography";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "Segoe UI", "Roboto", "Arial", "sans-serif"],
        display: ["Space Grotesk", "Inter", "system-ui", "sans-serif"]
      },
      colors: {
        rm: {
          // Dark graphite base + warm sand/bronze accents (like reference)
          bg: "#0B0B0A",
          panel: "#121110",
          stroke: "rgba(255,255,255,0.10)",
          text: "rgba(255,255,255,0.92)",
          muted: "rgba(255,255,255,0.62)",
          sand: "#D8C7A5",
          bronze: "#B08D57",
          ember: "#E7C08A"
        }
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(216, 199, 165, 0.12), 0 18px 80px rgba(0, 0, 0, 0.55)"
      }
    }
  },
  plugins: [typography]
};

