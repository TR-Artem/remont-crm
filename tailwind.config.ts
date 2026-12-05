import type { Config } from "tailwindcss";

// Палитра «бумага и графит»: тёплый фон вместо белого, графит вместо чёрного,
// один акцент — ельник. Имена токенов сохранены, поэтому все экраны переехали на новую тему.
const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#1F2421",
        paper: "#F3EEE4",
        hair: "#D8CFBE",
        sidebar: {
          DEFAULT: "#1F2421",
          card: "#2A302C",
        },
        accent: {
          DEFAULT: "#2F5D4E",
          light: "#E3EBE4",
        },
        surface: {
          DEFAULT: "#F3EEE4",
          card: "#FBF8F2",
          border: "#D8CFBE",
          muted: "#EAE4D8",
        },
        text: {
          DEFAULT: "#1F2421",
          secondary: "#5E5B52",
          muted: "#8E8A7E",
        },
        success: {
          DEFAULT: "#4A6B2F",
          light: "#E6EDD9",
        },
        warning: {
          DEFAULT: "#9A6A14",
          light: "#F5EAD0",
        },
        danger: {
          DEFAULT: "#A4402A",
          light: "#F4E1D9",
        },
        master: {
          DEFAULT: "#6B4062",
          light: "#EEE3EC",
        },
        slate: {
          DEFAULT: "#3E566E",
          light: "#E4EAF0",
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
