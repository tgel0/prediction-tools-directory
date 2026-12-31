import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{html,js,svelte,ts}"],

  theme: {
    extend: {
      colors: {
        // Neutral ground semantic tokens
        bg: "var(--bg)",
        "bg-sunken": "var(--bg-sunken)",
        card: "var(--card)",
        line: "var(--line)",
        "line-strong": "var(--line-strong)",
        fg: "var(--fg)",
        "fg-2": "var(--fg-2)",
        muted: "var(--muted)",
        faint: "var(--faint)",
        signal: "var(--signal)",
        "signal-deep": "var(--signal-deep)",
        "signal-wash": "var(--signal-wash)",
        yes: "var(--yes)",
        no: "var(--no)",
        "inverse-bg": "var(--inverse-bg)",
        "inverse-fg": "var(--inverse-fg)",

        // Legacy token aliases mapped to Neutral ground so secondary pages inherit light/dark cleanly
        "terminal-black": "var(--bg)",
        "terminal-dark": "var(--card)",
        "terminal-slate": "var(--line)",
        "neon-green": "var(--signal-deep)",
        "neon-blue": "var(--signal-deep)",
        gold: "var(--signal)",
        "dim-gray": "var(--muted)"
      },
      fontFamily: {
        sans: ['"Geist"', "ui-sans-serif", "system-ui", "-apple-system", '"Segoe UI"', "sans-serif"],
        mono: ['"Geist Mono"', "ui-monospace", '"SFMono-Regular"', "Menlo", "monospace"],
        serif: ['"Instrument Serif"', '"Iowan Old Style"', "Georgia", "serif"]
      }
    }
  },

  plugins: []
} as Config;
