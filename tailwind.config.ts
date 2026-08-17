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
        kanna: {
          gold: "#D4A338",
          goldHover: "#C49328",
          navy: "#0B132B",
          navyDark: "#070B19",
          strip: "#121929",
          cream: "#FAF8F5",
          border: "#EAE6DF",
        },
        brand: {
          orange: "#FF6A00",
          navy: "#002D72",
          gold: "#D4A338",
          dark: "#1A1A1A",
          gray: "#6B7280",
          light: "#F7F8FA",
          card: "#FFFFFF",
          border: "#E5E7EB",
        },
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Playfair Display", "Georgia", "serif"],
        poppins: ["var(--font-poppins)", "Poppins", "sans-serif"],
        noto: ["var(--font-noto)", "Noto Sans", "sans-serif"],
      },
      borderRadius: {
        'brand-sm': '8px',
        'brand-md': '12px',
        'brand-lg': '16px',
        'brand-xl': '20px',
        'brand-2xl': '24px',
      },
    },
  },
  plugins: [],
};

export default config;
