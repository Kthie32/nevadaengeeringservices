import type { Config } from "tailwindcss";
import { tw } from "./lib/theme";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./content/**/*.ts"],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: "16px", sm: "24px" },
      screens: { xl: "1248px" }, // 1200px content + 2 × 24px padding
    },
    extend: {
      colors: {
        // Site palette = "Tailored Solutions" royal blue. (Names kept so existing classes follow.)
        // Brand colours are DESIGN TOKENS (CSS variables) editable in Admin → Settings → Branding & identity.
        // Defaults (lib/theme.ts) = the original Nevada royal-blue palette. Opacity modifiers still work.
        navy: { DEFAULT: tw("royalDark"), dark: tw("royalDeep") },
        // accent = bright royal blue for CTAs/highlights; accent.text = darker blue for small text on white (AA).
        accent: { DEFAULT: tw("accent"), hover: tw("accentHover"), text: tw("royalInk") },
        "on-accent": tw("onAccent"),
        surface: tw("surface"),
        mist: tw("mist"), // light blue-grey band ("How it works")
        royal: {
          DEFAULT: tw("royal"),
          dark: tw("royalDark"),
          deep: tw("royalDeep"),
          light: tw("royalLight"),
          tint: tw("royalTint"),
          bright: tw("royalBright"),
          sky: tw("royalSky"),
          ink: tw("royalInk"),
        },
        ink: { DEFAULT: tw("ink"), muted: tw("inkMuted") },
        line: tw("line"),
        // Soft gold highlight chips (brand "gold tint").
        gold: { tint: "#FFEEDF", ink: "#482A00" },
        whatsapp: { DEFAULT: "#25D366", hover: "#1EBE5A" },
        // Dark admin dashboard theme (royal-blue flavoured). Used only under /admin.
        ad: {
          bg: "#0A0F1E", // app background (near-black navy)
          sidebar: "#070B16", // sidebar / darkest
          panel: "#111A2E", // cards, inputs
          panel2: "#18233E", // hover / nested / icon tiles
          border: "#26324C", // subtle borders
          text: "#E8EDF7", // primary text
          muted: "#8C98B2", // secondary text
          accent: "#7DB4FF", // sky-blue accent (headings/links)
          bright: "#2E6BF2", // primary button blue
          quick: "#A9C7F5", // "Quick create" soft blue fill
        },
      },
      fontFamily: {
        heading: ["var(--font-heading)", "Arial Narrow", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        // "display" headings use the brand heading font (Red Hat Display).
        display: ["var(--font-heading)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      fontSize: {
        // [size, line-height] — type scale matched to mindcrescentlabs.com
        "h1-mobile": ["2.6rem", { lineHeight: "1.1" }],
        h1: ["3.75rem", { lineHeight: "1.1" }],
        "h2-mobile": ["2.25rem", { lineHeight: "1.15" }],
        h2: ["3rem", { lineHeight: "1.1" }],
        h3: ["1.5rem", { lineHeight: "2rem" }],
        eyebrow: ["12px", { lineHeight: "16px", letterSpacing: "0.12em" }],
        // Brand type scale (from the "Refined landing" design): Red Hat Display / Radio Canada Big.
        "display-lg": ["52px", { lineHeight: "58px", letterSpacing: "-1px" }],
        "display-sm": ["32px", { lineHeight: "38px", letterSpacing: "-0.5px" }],
        "headline-lg": ["36px", { lineHeight: "42px", letterSpacing: "-0.5px" }],
        "headline-sm": ["28px", { lineHeight: "34px", letterSpacing: "-0.25px" }],
        "headline-md": ["24px", { lineHeight: "30px", letterSpacing: "-0.25px" }],
        "title-lg": ["20px", { lineHeight: "26px" }],
        "title-md": ["16px", { lineHeight: "24px" }],
        "body-lg": ["18px", { lineHeight: "28px" }],
        "body-md": ["15px", { lineHeight: "23px" }],
        "label-lg": ["14px", { lineHeight: "20px", letterSpacing: "0.25px" }],
        "label-sm": ["12px", { lineHeight: "16px", letterSpacing: "0.5px" }],
      },
      borderRadius: {
        card: "16px",
        btn: "8px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(11,31,61,.06), 0 8px 24px rgba(11,31,61,.06)",
        header: "0 4px 16px rgba(11,31,61,.10)",
      },
      maxWidth: {
        prose: "680px",
      },
      keyframes: {
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-14px)" } },
        bob: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-6px)" } },
        glow: { "0%,100%": { opacity: "0.55", transform: "scale(1)" }, "50%": { opacity: "1", transform: "scale(1.06)" } },
        beam: { "0%,100%": { opacity: "0.35" }, "50%": { opacity: "0.85" } },
        dash: { to: { strokeDashoffset: "-200" } },
        "spin-slow": { to: { transform: "rotate(360deg)" } },
        shimmer: { "0%": { transform: "translateX(-120%) skewX(-20deg)" }, "60%,100%": { transform: "translateX(260%) skewX(-20deg)" } },
        "fade-up": { from: { opacity: "0", transform: "translateY(24px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        "pop-in": { from: { opacity: "0", transform: "scale(.6)" }, to: { opacity: "1", transform: "scale(1)" } },
        kenburns: { from: { transform: "scale(1)" }, to: { transform: "scale(1.12)" } },
        "grow-y": { from: { transform: "scaleY(0)" }, to: { transform: "scaleY(1)" } },
        "slide-in-left": { from: { opacity: "0", transform: "translateX(-32px)" }, to: { opacity: "1", transform: "translateX(0)" } },
        // Headings "splash" in: blurred and spread out, then snap together with a little bounce.
        "splash-text": {
          "0%": { opacity: "0", transform: "scale(.82) translateY(14px)", filter: "blur(10px)", letterSpacing: "0.22em" },
          "55%": { opacity: "1", transform: "scale(1.04)", filter: "blur(0)" },
          "100%": { opacity: "1", transform: "none", filter: "none" },
        },
        // Product discs burst out from the centre (--sx/--sy) to their place on the arc, overshooting.
        "splash-out": {
          "0%": { opacity: "0", transform: "translate(var(--sx,0), var(--sy,0)) scale(.15) rotate(-140deg)" },
          "55%": { opacity: "1", transform: "translate(0,0) scale(1.32) rotate(10deg)" },
          "72%": { transform: "scale(.88) rotate(-4deg)" },
          "86%": { transform: "scale(1.08)" },
          "100%": { opacity: "1", transform: "none" },
        },
        // Recurring "splash" every cycle: a sharp bounce at the start, then still.
        "splash-bounce": {
          "0%, 100%": { transform: "scale(1)" },
          "4%": { transform: "scale(1.28)" },
          "8%": { transform: "scale(.9)" },
          "12%": { transform: "scale(1.06)" },
          "16%": { transform: "scale(1)" },
        },
        // Ripple ring bursting out of a disc, synced with splash-bounce.
        ripple: {
          "0%": { opacity: ".85", transform: "scale(.9)" },
          "18%": { opacity: "0", transform: "scale(2.3)" },
          "100%": { opacity: "0", transform: "scale(2.3)" },
        },
        // Spark dots flying out of a disc, synced with splash-bounce.
        spark: {
          "0%": { opacity: "0", transform: "rotate(var(--a)) translateX(0) scale(.4)" },
          "3%": { opacity: "1" },
          "16%": { opacity: "0", transform: "rotate(var(--a)) translateX(64px) scale(1)" },
          "100%": { opacity: "0", transform: "rotate(var(--a)) translateX(64px) scale(1)" },
        },
      },
      animation: {
        float: "float 5s ease-in-out infinite",
        bob: "bob 4s ease-in-out infinite",
        glow: "glow 3s ease-in-out infinite",
        beam: "beam 3s ease-in-out infinite",
        dash: "dash 6s linear infinite",
        "spin-slow": "spin-slow 40s linear infinite",
        shimmer: "shimmer 4.5s ease-in-out infinite",
        "fade-up": "fade-up .7s cubic-bezier(.2,.7,.2,1) both",
        "pop-in": "pop-in .6s cubic-bezier(.2,.9,.3,1.3) both",
        kenburns: "kenburns 7s ease-out both",
        "slide-in-left": "slide-in-left .8s cubic-bezier(.2,.7,.2,1) both",
        "splash-text": "splash-text .9s cubic-bezier(.2,.8,.25,1) both",
        "splash-out": "splash-out 1.1s cubic-bezier(.2,.8,.3,1) both",
        "splash-bounce": "splash-bounce 7s ease-out infinite",
        ripple: "ripple 7s ease-out infinite",
        spark: "spark 7s ease-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
