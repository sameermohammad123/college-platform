/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#14231F", forest: "#183D32", sage: "#DCE8DF",
        cream: "#F7F6F0", gold: "#C7A66A", muted: "#68736D"
      },
      fontFamily: { sans: ["Arial", "Helvetica", "sans-serif"] },
      boxShadow: { soft: "0 20px 60px rgba(20,35,31,.08)" }
    }
  },
  plugins: []
};
