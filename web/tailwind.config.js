/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#6BA6FF", // Soft Pastel Blue
        "primary-dark": "#508ae0",
        "bg-app": "#F3F6F9",
        surface: "#FFFFFF",
        "text-main": "#334155",
        "text-secondary": "#94A3B8",
        success: "#11d452",
        error: "#EF4444",
      },
      fontFamily: {
        display: ["Work Sans", "sans-serif"],
      },
    },
  },
  plugins: [],
};
