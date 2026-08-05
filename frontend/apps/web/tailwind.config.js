// tailwind.config.js
module.exports = {
  darkMode: ["class"],
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Refined Government UI Palette
        mainBg: '#F8FAFC',

        // Deep authoritative blue for chrome and CTAs
        primary: {
          DEFAULT: '#0B1E40 ',
          light: '#163161',
          dark: '#071530',
          foreground: '#FFFFFF'
        },

        // Teal accent for success / primary actions (softer than neon green)
        accent: {
          DEFAULT: '#0D9488',
          light: '#2DD4BF',
          dark: '#0F766E',
          foreground: '#FFFFFF'
        },

        // Warm gold accent for stats, badges, highlights
        amber: {
          DEFAULT: '#F59E0B',
          light: '#FCD34D',
          dark: '#D97706',
          foreground: '#FFFFFF'
        },

        // Emerald for success states
        emerald: {
          DEFAULT: '#10B981',
          light: '#34D399',
          dark: '#059669'
        },

        // Neutral grayscale for backgrounds and text
        neutral: {
          50: '#FAFAFA',
          100: '#F4F6F8',
          200: '#E6E8EB',
          300: '#D0D5DD',
          400: '#98A2B3',
          500: '#667085',
          600: '#475467',
          700: '#344054',
          800: '#1D2939',
          900: '#101828',
          DEFAULT: '#E6E8EB',
          dark: '#475467'
        },
        
        // Keeping your shadcn-ui colors and other custom definitions
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))'
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))'
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))'
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))'
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        chart: {
          '1': 'hsl(var(--chart-1))',
          '2': 'hsl(var(--chart-2))',
          '3': 'hsl(var(--chart-3))',
          '4': 'hsl(var(--chart-4))',
          '5': 'hsl(var(--chart-5))'
        },
        sidebar: {
          DEFAULT: 'hsl(var(--sidebar-background))',
          foreground: 'hsl(var(--sidebar-foreground))',
          primary: 'hsl(var(--sidebar-primary))',
          'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
          accent: 'hsl(var(--sidebar-accent))',
          'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
          border: 'hsl(var(--sidebar-border))',
          ring: 'hsl(var(--sidebar-ring))'
        }
      },
      fontFamily: {
        sans: [
          'Inter',
          'sans-serif'
        ],
        display: [
          'Poppins',
          'sans-serif'
        ]
      },
      screens: {
        sm: '480px',
        md: '768px',
        lg: '1024px',
        xl: '1280px'
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)'
      },
      // Added some beautiful box shadows for premium feel
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
        'medium': '0 10px 30px -5px rgba(0, 0, 0, 0.08)',
        'hard': '0 20px 40px -10px rgba(0, 0, 0, 0.12)',
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
        'glow-primary': '0 0 25px rgba(11, 30, 64, 0.2)',
        'glow-accent': '0 0 25px rgba(13, 148, 136, 0.3)'
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'hero-pattern': "url('/assets/pattern.svg')",
      }
    }
  },
  plugins: [require("tailwindcss-animate")],
};