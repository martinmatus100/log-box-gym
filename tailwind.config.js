/** @type {import('tailwindcss').Config} */
// Los colores salen de variables CSS (src/index.css) para poder cambiar de tema en vivo.
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          deep: v('bg-deep'),
          surface: v('bg-surface'),
          elevated: v('bg-elevated'),
        },
        border: {
          subtle: v('border-subtle'),
        },
        text: {
          primary: v('text-primary'),
          secondary: v('text-secondary'),
        },
        accent: {
          DEFAULT: v('accent'),
          glow: 'rgb(var(--accent) / 0.12)',
        },
        success: v('success'),
        danger: '#FF3B3B',
        // Pagos de cuota: azul fijo, distinto del acento en ambos temas
        pay: '#3DA9FF',
        box: v('accent'),
      },
      // Un escalón más grande que el default de Tailwind en los tamaños de texto
      fontSize: {
        xs: ['0.8125rem', '1.125rem'],
        sm: ['0.9375rem', '1.375rem'],
        base: ['1.0625rem', '1.5rem'],
        lg: ['1.1875rem', '1.75rem'],
      },
      fontFamily: {
        // Lectura pixelada del rastreador; títulos en bloque
        sans: ['VT323', 'monospace'],
        mono: ['VT323', 'monospace'],
        display: ['Silkscreen', 'monospace'],
      },
      // Estilo HUD: esquinas casi rectas en todo, incluido rounded-full.
      borderRadius: {
        'pill': '4px',
        'card': '4px',
        'full': '4px',
      },
    },
  },
  plugins: [],
}
