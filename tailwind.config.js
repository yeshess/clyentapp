module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}", // ← this makes Tailwind apply to all your JS/React files
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#2D60FF", // Main blue in ClientAI reference
        },
        'background-gray': '#F7F9FC', // App/Shell background
      },
      borderRadius: {
        xl: '1rem'
      }
    }
  },
  plugins: [],
}