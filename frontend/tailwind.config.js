/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      colors: {
        cyber: {
          bg: '#040711',
          navy: '#070d1f',
          panel: '#0b1329',
          cyan: '#22d3ee',
          blue: '#3b82f6',
          purple: '#a855f7',
        },
      },
      boxShadow: {
        'glow-cyan': '0 0 24px -4px rgba(34, 211, 238, 0.25)',
        'glow-blue': '0 0 24px -4px rgba(59, 130, 246, 0.28)',
        'glow-purple': '0 0 24px -4px rgba(168, 85, 247, 0.28)',
        'glow-emerald': '0 0 24px -4px rgba(16, 185, 129, 0.28)',
        'glow-rose': '0 0 24px -4px rgba(244, 63, 94, 0.28)',
      },
    },
  },
  plugins: [],
}
