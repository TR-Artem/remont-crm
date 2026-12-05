import type { Config } from "tailwindcss";

// Цвета читаются из CSS-переменных (app/globals.css): светлая и тёмная тема
// переключаются атрибутом data-theme на <html>, без пересборки классов.
const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "var(--ink)",
        paper: "var(--paper)",
        hair: "var(--hair)",
        "row-hover": "var(--row-hover)",
        sidebar: {
          DEFAULT: "var(--ink)",
          card: "var(--card)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          light: "var(--accent-soft)",
        },
        surface: {
          DEFAULT: "var(--paper)",
          card: "var(--card)",
          border: "var(--hair)",
          muted: "var(--muted)",
        },
        text: {
          DEFAULT: "var(--ink)",
          secondary: "var(--text-2)",
          muted: "var(--text-3)",
        },
        success: {
          DEFAULT: "var(--moss-text)",
          light: "var(--moss-bg)",
        },
        warning: {
          DEFAULT: "var(--ochre-text)",
          light: "var(--ochre-bg)",
        },
        danger: {
          DEFAULT: "var(--clay-text)",
          light: "var(--clay-bg)",
        },
        master: {
          DEFAULT: "var(--plum-text)",
          light: "var(--plum-bg)",
        },
        slate: {
          DEFAULT: "var(--slate-text)",
          light: "var(--slate-bg)",
        },
      },
      borderRadius: {
        card: "2px",
        btn: "2px",
      },
    },
  },
  plugins: [],
};
export default config;
