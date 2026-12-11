module.exports = {
  content: ["./src/**/*.{ts,tsx,js}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: "#0B0C10",
        sidebar: "#101116",
        surface: "#15171D",
        surface2: "#1B1E25",
        bdr: "#292D36",
        accent: "#FF6A00",
        violet: "#A78BFA",
        ok: "#22C55E",
        warn: "#F59E0B",
        crit: "#EF4444",
        ptext: "#F5F5F5",
        stext: "#A1A1AA",
        mtext: "#71717A",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
    },
  },
};
