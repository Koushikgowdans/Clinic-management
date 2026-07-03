/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        clinic: {
          teal: "#0F6E6A",
          tealDark: "#0A4F4C",
          amber: "#E8A33D",
          ink: "#12211F",
          mist: "#F3F6F5",
          slate: "#5B6B69",
        },
      },
      fontFamily: {
        display: ["'Fraunces'", "serif"],
        body: ["'Inter'", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(18,33,31,0.06), 0 4px 12px rgba(18,33,31,0.06)",
      },
    },
  },
  plugins: [],
};
