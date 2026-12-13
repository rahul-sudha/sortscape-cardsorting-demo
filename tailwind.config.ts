import type { Config } from 'tailwindcss'

/**
 * Sortscape design tokens
 *
 * Text:      Ink #0B1238 (primary), Muted #4A5170
 * Surfaces:  Chalk #FFFFFF (base), Mist #F8F9FA (raised), Fog #F1F3F4 (sunken)
 *            Border #DADCE0, Hover #F1F3F4, Divider #E8EAED
 * Brand:     Flare #FF1414, reserved for the logo, never for UI
 * Semantic:  bright fill (DEFAULT), darker `text` shade for text and icons on
 *            white, pale `tint` for backgrounds.
 *
 * The gray scale is rebuilt on the same neutrals so existing gray-* classes
 * stay in the family.
 */
const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['var(--font-plex-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        ink: {
          DEFAULT: '#0B1238',
          2: '#1C2452',
          3: '#4A5170',
          4: '#8A90A6',
        },
        chalk: '#FFFFFF',
        mist: '#F8F9FA',
        fog: '#F1F3F4',
        canvas: '#F8F9FA',
        line: '#E8EAED',
        border: '#DADCE0',
        flare: { DEFAULT: '#FF1414', tint: '#FFE3E1' },
        alert: { DEFAULT: '#E5483B', text: '#B3261E', tint: '#FDECEA', line: '#F5C6C1' },
        warning: { DEFAULT: '#F7B500', text: '#8A5A00', tint: '#FFF6DB', line: '#F2DC9C' },
        success: { DEFAULT: '#2EA65A', text: '#1B7A40', tint: '#E3F5EA', line: '#BCE3C9' },
        info: { DEFAULT: '#3A7BEF', text: '#1F55C7', tint: '#E7F0FE', line: '#C3D7FB' },
        gray: {
          50: '#F8F9FA',
          100: '#F1F3F4',
          200: '#E8EAED',
          300: '#DADCE0',
          400: '#9CA1B5',
          500: '#6B7190',
          600: '#4A5170',
          700: '#363D5E',
          800: '#1F2647',
          900: '#0B1238',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(11, 18, 56, 0.04)',
        pop: '0 12px 28px -8px rgba(11, 18, 56, 0.18), 0 2px 6px rgba(11, 18, 56, 0.06)',
      },
      borderRadius: {
        card: '8px',
      },
    },
  },
  plugins: [],
}
export default config
