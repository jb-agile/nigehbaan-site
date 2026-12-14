import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

// Colours resolve to the console tokens in src/index.css.
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: {
        "2xl": "1280px",
      },
    },
    extend: {
      fontFamily: {
        sans: ["var(--font)"],
        heading: ["var(--font)"],
        body: ["var(--font)"],
        mono: ["var(--mono)"],
        urdu: ['"Noto Nastaliq Urdu"', "serif"],
      },
      colors: {
        border: "hsl(var(--border))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        page: "var(--page)",
        soft: "var(--soft)",
        surface: {
          DEFAULT: "var(--surface)",
          2: "var(--surface-2)",
          3: "var(--surface-3)",
        },
        line: {
          DEFAULT: "var(--line)",
          strong: "var(--line-strong)",
        },
        ink: {
          DEFAULT: "var(--text)",
          body: "var(--text-body)",
          secondary: "var(--text-secondary)",
          muted: "var(--text-muted)",
        },
        accent: "var(--accent)",
        fg: "rgb(var(--fg-rgb) / <alpha-value>)",
        gold: { DEFAULT: "var(--gold)", ink: "var(--gold-ink)" },
        link: "var(--link)",
        cyan: "var(--cyan)",
        indigo: "#b08a4e",
        tone: {
          good: "var(--tone-good)",
          "good-ink": "var(--tone-good-ink)",
          "warning-ink": "var(--tone-warning-ink)",
          "serious-ink": "var(--tone-serious-ink)",
          warning: "var(--tone-warning)",
          serious: "var(--tone-serious)",
          critical: "var(--tone-critical)",
          "critical-ink": "var(--tone-critical-ink)",
          low: "var(--tone-low)",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "8px",
        sm: "6px",
      },
    },
  },
  plugins: [animate],
} satisfies Config;
