import type { Config } from "tailwindcss";

/** Maps copied token names onto the custom properties in styles/tokens.css. */
function withOpacity(variable: string) {
  return `rgb(var(${variable}) / <alpha-value>)`;
}

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        accent: withOpacity("--color-accent"),
        "accent-subtle": withOpacity("--color-accent-subtle"),
        side: withOpacity("--color-side"),
        mist: withOpacity("--color-mist"),
        violet: withOpacity("--color-violet"),
        "violet-subtle": withOpacity("--color-violet-subtle"),
        "line-strong": withOpacity("--color-line-strong"),
        "line-control": withOpacity("--color-line-control"),
        ink: withOpacity("--color-ink"),
        "ink-muted": withOpacity("--color-ink-muted"),
        "ink-faint": withOpacity("--color-ink-faint"),
        surface: withOpacity("--color-surface"),
        "surface-raised": withOpacity("--color-surface-raised"),
        paper: withOpacity("--color-paper"),
        "signal-amber": withOpacity("--color-signal-amber"),
        "signal-amber-hover": withOpacity("--color-signal-amber-hover"),
        "signal-amber-subtle": withOpacity("--color-signal-amber-subtle"),
        "signal-teal": withOpacity("--color-signal-teal"),
        "signal-teal-hover": withOpacity("--color-signal-teal-hover"),
        "signal-teal-subtle": withOpacity("--color-signal-teal-subtle"),
        "muted-rose": withOpacity("--color-muted-rose"),
        "muted-rose-subtle": withOpacity("--color-muted-rose-subtle"),
        success: withOpacity("--color-success"),
        "success-subtle": withOpacity("--color-success-subtle"),
        warning: withOpacity("--color-warning"),
        "warning-subtle": withOpacity("--color-warning-subtle"),
        "on-amber": withOpacity("--color-on-amber"),
        chalk: withOpacity("--color-chalk"),
        "monogram-1": withOpacity("--color-monogram-1"),
        "monogram-2": withOpacity("--color-monogram-2"),
        "monogram-3": withOpacity("--color-monogram-3"),
        "monogram-4": withOpacity("--color-monogram-4"),
        "monogram-5": withOpacity("--color-monogram-5"),
        "monogram-6": withOpacity("--color-monogram-6"),
        scrim: withOpacity("--color-scrim"),
        line: withOpacity("--color-line"),
        error: withOpacity("--color-error"),
        "error-subtle": withOpacity("--color-error-subtle"),
      },
      fontFamily: {
        display: ["var(--font-display)"],
        sans: ["var(--font-body)"],
        mono: ["var(--font-mono)"],
      },
      fontSize: {
        "2xs": ["var(--text-2xs-size)", { lineHeight: "var(--text-2xs-line-height)" }],
        xs: ["var(--text-xs-size)", { lineHeight: "var(--text-xs-line-height)" }],
        sm: ["var(--text-sm-size)", { lineHeight: "var(--text-sm-line-height)" }],
        base: ["var(--text-base-size)", { lineHeight: "var(--text-base-line-height)" }],
        lg: ["var(--text-lg-size)", { lineHeight: "var(--text-lg-line-height)" }],
        xl: ["var(--text-xl-size)", { lineHeight: "var(--text-xl-line-height)" }],
        "2xl": ["var(--text-2xl-size)", { lineHeight: "var(--text-2xl-line-height)" }],
        "3xl": ["var(--text-3xl-size)", { lineHeight: "var(--text-3xl-line-height)" }],
      },
      fontWeight: {
        "sans-medium": "var(--font-weight-sans-medium)",
        "sans-semibold": "var(--font-weight-sans-semibold)",
        "sans-bold": "var(--font-weight-sans-bold)",
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        nest: "var(--radius-nest)",
        card: "var(--radius-card)",
        full: "var(--radius-full)",
      },
      spacing: { page: "var(--space-page)" },
      maxWidth: {
        drawer: "var(--size-drawer)",
      },
      boxShadow: {
        card: "var(--shadow-card)",
        "card-hover": "var(--shadow-card-hover)",
        pop: "var(--shadow-pop)",
        nest: "var(--shadow-nest)",
        amber: "var(--shadow-amber)",
        "amber-hover": "var(--shadow-amber-hover)",
      },
      backgroundImage: {
        "glow-teal": "radial-gradient(closest-side, var(--glow-teal), transparent 70%)",
        "glow-ember": "radial-gradient(closest-side, var(--glow-ember), transparent 70%)",
      },
      letterSpacing: {
        display: "var(--tracking-display)",
        heading: "var(--tracking-heading)",
      },
      transitionDuration: { fast: "var(--motion-duration-fast)" },
      transitionTimingFunction: { standard: "var(--motion-ease-standard)" },
      keyframes: {
        "pop-in": {
          "0%": { opacity: "0", transform: "translateY(8px) scale(0.98)" },
          "100%": { opacity: "1", transform: "none" },
        },
        "slide-in-left": {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(0)" },
        },
      },
      animation: {
        "pop-in": "pop-in var(--motion-duration-fast) var(--motion-ease-emphasized) both",
        "slide-in-left":
          "slide-in-left var(--motion-duration-base) var(--motion-ease-emphasized) both",
      },
    },
  },
};

export default config;
