import type { Config } from "tailwindcss";

export default {
  darkMode: 'class',
  content: [
    "./src/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px"
      }
    },
    extend: {
      fontFamily: {
        sans: ["Poppins", "Inter", "sans-serif"],
      },
      colors: {

        primary: {
          DEFAULT: '#10B981', // Emerald
          hover: '#059669', // Darker Emerald for hover
        },
        secondary: {
          DEFAULT: '#0F172A', // Navy
          lighter: '#1E293B', // Lighter Navy
        },
        accent: {
          DEFAULT: '#ECFDF5', // Light Emerald
        },
        sky: {
          DEFAULT: '#38BDF8', // Sky Blue
        },
        sand: {
          DEFAULT: '#FDE68A', // Sand
        }
      },
      borderRadius: {
        lg: "0.5rem",
        md: "0.375rem",
        sm: "0.25rem"
      },
      keyframes: {
        waveFloat: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        waveFloat: 'waveFloat 6s ease-in-out infinite',
        shimmer: 'shimmer 2s infinite',
      },
    }
  }
} satisfies Config;
