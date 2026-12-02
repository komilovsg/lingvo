// Tailwind config: same theme as the inlined stylesheet
module.exports = {
  // Тёмная тема включается классом .dark на <html>
  darkMode: 'class',
  // Path to the temp copy of index.html is passed by build-css.sh
  content: [process.env.TW_CONTENT || './index.html'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'] },
      colors: {
        brand: {
          purple: '#7C3AED', purpleDark: '#5B21B6', purpleLight: '#EDE9FE',
          green: '#10B981', greenDark: '#059669', greenLight: '#D1FAE5',
          black: '#0F172A', white: '#FFFFFF'
        }
      }
    }
  }
}
