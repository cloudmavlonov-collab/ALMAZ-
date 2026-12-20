/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        background: "oklch(var(--c-obsidian) / <alpha-value>)",
        foreground: "oklch(var(--c-paper) / <alpha-value>)",
        card: "oklch(var(--c-coal) / <alpha-value>)",
        "card-foreground": "oklch(var(--c-paper) / <alpha-value>)",
        popover: "oklch(var(--c-coal) / <alpha-value>)",
        "popover-foreground": "oklch(var(--c-paper) / <alpha-value>)",
        primary: {
          DEFAULT: "oklch(var(--c-crimson) / <alpha-value>)",
          foreground: "oklch(var(--c-paper) / <alpha-value>)",
        },
        secondary: {
          DEFAULT: "oklch(var(--c-iron) / <alpha-value>)",
          foreground: "oklch(var(--c-paper) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "oklch(var(--c-iron) / <alpha-value>)",
          foreground: "oklch(var(--c-ash) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "oklch(var(--c-crimson-bright) / <alpha-value>)",
          foreground: "oklch(var(--c-paper) / <alpha-value>)",
        },
        destructive: {
          DEFAULT: "oklch(var(--c-crimson) / <alpha-value>)",
          foreground: "oklch(var(--c-paper) / <alpha-value>)",
        },
        border: "oklch(var(--c-line) / <alpha-value>)",
        input: "oklch(var(--c-line) / <alpha-value>)",
        ring: "oklch(var(--c-crimson-bright) / <alpha-value>)",
        obsidian: "oklch(var(--c-obsidian) / <alpha-value>)",
        coal: "oklch(var(--c-coal) / <alpha-value>)",
        iron: "oklch(var(--c-iron) / <alpha-value>)",
        line: "oklch(var(--c-line) / <alpha-value>)",
        paper: "oklch(var(--c-paper) / <alpha-value>)",
        ash: "oklch(var(--c-ash) / <alpha-value>)",
        crimson: "oklch(var(--c-crimson) / <alpha-value>)",
        "crimson-dark": "oklch(var(--c-crimson-dark) / <alpha-value>)",
        ember: "oklch(var(--c-crimson-bright) / <alpha-value>)",
        gold: "oklch(var(--c-gold) / <alpha-value>)",
        success: "oklch(var(--c-success) / <alpha-value>)",
      },
      fontFamily: {
        sans: ['"Golos Text"', 'system-ui', 'sans-serif'],
        display: ['Oswald', '"Golos Text"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        xl: "calc(var(--radius) + 4px)",
        lg: "var(--radius)",
        md: "calc(var(--radius) - 1px)",
        sm: "calc(var(--radius) - 2px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
