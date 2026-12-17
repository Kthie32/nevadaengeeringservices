import type { Config } from "tailwindcss";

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
        navy: { DEFAULT: "#0E2A8C", dark: "#0A1F6B" },
        // accent = bright royal blue for CTAs/highlights; accent.text = darker blue for small text on white (AA).
        accent: { DEFAULT: "#2563EB", hover: "#1D4ED8", text: "#1D4ED8" },
        surface: "#F4F7FE",
        mist: "#EEF3FD", // light blue-grey band ("How it works")
        // Royal blue palette for the poster-style /services page
        royal: { DEFAULT: "#1F45C4", dark: "#0E2A8C", deep: "#0A1F6B", light: "#3A6BF0", tint: "#EEF3FD", bright: "#2563EB", sky: "#7DB4FF", ink: "#0A1A5C" },
        ink: { DEFAULT: "#1A1F2B", muted: "#5B6474" },
        line: "#E2E6EC",
        whatsapp: { DEFAULT: "#25D366", hover: "#1EBE5A" },
      },
      fontFamily: {
        heading: ["var(--font-heading)", "Arial Narrow", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
      fontSize: {
        // [size, line-height]
        "h1-mobile": ["36px", { lineHeight: "44px" }],
        h1: ["56px", { lineHeight: "64px" }],
        "h2-mobile": ["28px", { lineHeight: "36px" }],
        h2: ["40px", { lineHeight: "48px" }],
        h3: ["22px", { lineHeight: "30px" }],
        eyebrow: ["13px", { lineHeight: "16px", letterSpacing: "0.12em" }],
      },
      borderRadius: {
        card: "12px",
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
        "slide-in-left": { from: { opacity: "0", transform: "translateX(-32px)" }, to: { opacity: "1", transform: "translateX(0)" } },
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
      },
    },
  },
  plugins: [],
};

export default config;
