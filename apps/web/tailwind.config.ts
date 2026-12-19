/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#0B1020",
          surface: "#111827",
          elevated: "#172033",
          border: "#1F2A44",
        },
        lime: {
          electric: "#C6F36B",
          soft: "#D8F89A",
        },
        cyan: {
          soft: "#75D7E8",
        },
        ink: {
          DEFAULT: "#F8FAFC",
          muted: "#94A3B8",
          dim: "#64748B",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-manrope)", "var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 40px -10px rgba(198, 243, 107, 0.28)",
        "glow-cyan": "0 0 40px -10px rgba(117, 215, 232, 0.25)",
      },
    },
  },
  plugins: [],
};
