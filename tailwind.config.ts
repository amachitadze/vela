import type { Config } from "tailwindcss"

const config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
    "*.{js,ts,jsx,tsx,mdx}",
  ],
  future: {
    hoverOnlyWhenSupported: true,
    respectDefaultRingColorOpacity: true,
    disableColorOpacityUtilitiesByDefault: true,
  },
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          // VELA green, tuned so white text and green text on white meet WCAG AA (5.2:1)
          DEFAULT: "#147d3c",
          light: "#1c9f4d", // original VELA brand green (icons, large accents)
          dark: "#11672f", // hover / active
          foreground: "hsl(var(--primary-foreground))",
        },
        // One brand-aligned green scale for the whole app. Components use Tailwind's
        // green-* utilities directly; overriding the scale keeps them consistent with
        // `primary` and makes green-600 text/buttons accessible on white.
        green: {
          50: "#effaf3",
          100: "#dbf3e3",
          200: "#b7e6c8",
          300: "#84d3a3",
          400: "#4cb87a",
          500: "#1c9f4d",
          600: "#147d3c",
          700: "#11672f",
          800: "#0f5227",
          900: "#0c4221",
          950: "#052512",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        accent: {
          DEFAULT: "#FFD447", // VELA highlight yellow
          foreground: "#1A1A1A", // Text on accent background
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        neutral: {
          DEFAULT: "#f8f8f8", // VELA neutral background
          foreground: "#1A1A1A", // VELA default text color
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        xl: "calc(var(--radius) + 4px)",
        "2xl": "calc(var(--radius) + 8px)",
        "3xl": "calc(var(--radius) + 16px)",
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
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
      fontFamily: {
        // Inter for Latin/Spanish, Noto Sans Georgian for Georgian script
        sans: ["var(--font-inter)", "var(--font-georgian)", "system-ui", "sans-serif"],
        heading: ["var(--font-inter)", "var(--font-georgian)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgb(16 24 40 / 0.04), 0 2px 8px -2px rgb(16 24 40 / 0.06)",
        "card-hover": "0 16px 32px -12px rgb(16 24 40 / 0.18), 0 4px 8px -4px rgb(16 24 40 / 0.06)",
        soft: "0 24px 48px -24px rgb(16 24 40 / 0.25)",
        "primary-glow": "0 8px 20px -6px rgb(20 125 60 / 0.45)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
  safelist: ["text-green-600", "bg-green-50", "border-green-200", "text-red-600", "bg-red-50", "border-red-200"],
} satisfies Config

export default config
