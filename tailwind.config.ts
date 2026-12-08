import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#2f241d",
        muted: "#7e6e62",
        line: "#eadbcc",
        paper: "#fffaf2",
        wash: "#f6ecdf",
        yen: "#d97706",
        plum: "#8f4a2f",
        amber: "#f59e0b",
        cocoa: "#4b3428",
        cream: "#fff7e8",
        peach: "#ffe3bf"
      },
      boxShadow: {
        soft: "0 8px 24px rgba(92, 55, 25, 0.07)"
      }
    }
  },
  plugins: []
};

export default config;
