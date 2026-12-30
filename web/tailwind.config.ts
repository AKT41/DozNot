import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        surface: "var(--surface)",
        "surface-tinted": "var(--surface-tinted)",
        ink: "var(--ink)",
        muted: "var(--muted)",
        accent: "var(--accent)",
        "accent-hover": "var(--accent-hover)",
        "accent-soft": "var(--accent-soft)",
        warn: "var(--warn)",
        "warn-soft": "var(--warn-soft)",
        "dark-canvas": "var(--dark-canvas)",
        "dark-surface": "var(--dark-surface)",
      },
      fontFamily: {
        display: ["DozNotLira", "var(--font-display)", "Georgia", "serif"],
        sans: ["DozNotLira", "var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["DozNotLira", "var(--font-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        paper:
          "0 1px 2px rgba(20, 33, 29, 0.04), 0 12px 32px -12px rgba(20, 33, 29, 0.09)",
        device:
          "0 30px 60px -24px rgba(16, 29, 25, 0.55), 0 0 0 1px rgba(247, 245, 240, 0.08)",
        accent: "0 10px 26px -10px rgba(27, 94, 75, 0.5)",
      },
    },
  },
  plugins: [],
};

export default config;
