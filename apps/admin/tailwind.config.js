/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,vue}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#7C3AED",
          light: "#EDE9FE",
          dark: "#5B21B6",
        },
        background: "#F8F8FF",
        card: "#FFFFFF",
        navy: "#1A1A2E",
        border: "#E5E7EB",
        success: "#10B981",
        warning: "#F59E0B",
        info: "#3B82F6",
        danger: "#EF4444",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        syne: ["Inter", "system-ui", "sans-serif"],
        dm: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Courier New", "monospace"],
      },
      borderRadius: {
        lg: "20px",
        md: "10px",
        sm: "8px",
      },
    },
  },
  plugins: [],
}
