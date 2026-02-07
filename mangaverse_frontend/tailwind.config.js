/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Système de couleurs basé sur les variables CSS
        background: 'rgb(var(--bg) / <alpha-value>)',
      card: 'rgb(var(--card) / <alpha-value>)',
      foreground: 'rgb(var(--text) / <alpha-value>)',
      primary: 'rgb(var(--primary) / <alpha-value>)',
      secondary: 'rgb(var(--secondary) / <alpha-value>)',
      accent: 'rgb(var(--accent) / <alpha-value>)',
      border: 'rgb(var(--border) / <alpha-value>)',
      success: 'rgb(var(--success) / <alpha-value>)',
      warning: 'rgb(var(--warning) / <alpha-value>)',
      danger: 'rgb(var(--danger) / <alpha-value>)',
      muted: 'rgb(var(--muted) / <alpha-value>)',
        
        // Variables RGB pour l'opacité
        'primary-rgb': 'rgba(var(--color-primary-rgb), <alpha-value>)',
        'secondary-rgb': 'rgba(var(--color-secondary-rgb), <alpha-value>)',
        'accent-rgb': 'rgba(var(--color-accent-rgb), <alpha-value>)',
        
        // Compatibilité avec ton code existant
        skin: {
          base: 'var(--color-bg)',
          card: 'var(--color-card)',
          text: 'var(--color-text)',
          muted: 'var(--color-text-muted)',
          primary: 'var(--color-primary)',
          secondary: 'var(--color-secondary)',
          border: 'var(--color-border)',
        },
        aethel: 'var(--color-primary)',
        dark: 'var(--color-bg)',
        soldat: '#ef4444',
        
        // Couleurs spécifiques pour les modes spéciaux
        'streamer-overlay': 'rgba(0, 0, 0, 0.7)',
        'competitive-overlay': 'rgba(16, 16, 16, 0.95)',
      },
      fontFamily: {
        heading: 'var(--font-heading)',
        body: 'var(--font-body)',
        code: 'var(--font-code)',
        mono: 'var(--font-code)',
      },
      boxShadow: {
        'neon': 'var(--glow-primary)',
        'neon-secondary': 'var(--glow-secondary)',
        'glow': '0 0 20px rgba(var(--color-primary-rgb), 0.3)',
        'glow-md': '0 0 30px rgba(var(--color-primary-rgb), 0.4)',
        'glow-lg': '0 0 40px rgba(var(--color-primary-rgb), 0.5)',
        'glow-xl': '0 0 50px rgba(var(--color-primary-rgb), 0.6)',
        'inner-neon': 'inset 0 0 20px rgba(var(--color-primary-rgb), 0.2)',
        '3d': '0 6px 0 rgba(var(--color-primary-rgb), 0.4), 0 8px 20px rgba(0, 0, 0, 0.2)',
        '3d-hover': '0 4px 0 rgba(var(--color-primary-rgb), 0.4), 0 6px 15px rgba(0, 0, 0, 0.2)',
        '3d-active': '0 0px 0 rgba(var(--color-primary-rgb), 0.4), 0 2px 5px rgba(0, 0, 0, 0.1)',
      },
      backgroundImage: {
        'noise': "url('data:image/svg+xml,%3Csvg viewBox=\"0 0 256 256\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cfilter id=\"noise\"%3E%3CfeTurbulence type=\"fractalNoise\" baseFrequency=\"0.65\" numOctaves=\"3\" stitchTiles=\"stitch\"/%3E%3CfeColorMatrix type=\"saturate\" values=\"0\"/%3E%3C/filter%3E%3Crect width=\"100%25\" height=\"100%25\" filter=\"url(%23noise)\" opacity=\"0.03\"/%3E%3C/svg%3E')",
        'scanlines': 'linear-gradient(to bottom, transparent 50%, rgba(var(--color-primary-rgb), 0.03) 50%)',
        'grid': `linear-gradient(to right, var(--color-border) 1px, transparent 1px),
                 linear-gradient(to bottom, var(--color-border) 1px, transparent 1px)`,
        'gradient-primary': 'var(--gradient-primary)',
        'gradient-secondary': 'var(--gradient-secondary)',
        'gradient-danger': 'var(--gradient-danger)',
        'glass': 'linear-gradient(135deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.05))',
        'glass-heavy': 'linear-gradient(135deg, rgba(255, 255, 255, 0.15), rgba(255, 255, 255, 0.05))',
        'hologram': 'linear-gradient(45deg, rgba(var(--color-primary-rgb), 0.1) 0%, rgba(var(--color-secondary-rgb), 0.1) 100%)',
      },
      backdropBlur: {
        'glass': '10px',
        'heavy': '20px',
        'xheavy': '40px',
      },
      animation: {
        // Animations de base existantes
        'pulse-neon': 'pulse-neon 2s ease-in-out infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'glitch': 'glitch 0.3s linear',
        'glitch-constant': 'glitch 2s infinite linear',
        'float': 'float 3s ease-in-out infinite',
        'shimmer': 'shimmer 1.5s infinite',
        
        // Nouvelles animations 3D
        'float-3d': 'float3d 6s ease-in-out infinite',
        'rotate-3d': 'rotate3d 20s linear infinite',
        'hologram-pulse': 'hologramPulse 4s ease-in-out infinite',
        'notification-float': 'notificationFloat 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55) forwards',
        'spin-3d': 'spin3d 2s linear infinite',
        'flip-3d': 'flip3d 1s ease-in-out',
        'wave-3d': 'wave3d 2s ease-in-out infinite',
        
        // Transitions
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'slide-in-left': 'slideInLeft 0.3s ease-out',
        'slide-in-up': 'slideInUp 0.3s ease-out',
        'slide-in-down': 'slideInDown 0.3s ease-out',
        'fade-in': 'fadeIn 0.5s ease-out',
        'fade-out': 'fadeOut 0.5s ease-out',
        'bounce-slight': 'bounceSlight 0.5s ease-in-out',
        'spin-slow': 'spin 3s linear infinite',
        'ping-neon': 'pingNeon 1.5s cubic-bezier(0, 0, 0.2, 1) infinite',
        'scan': 'scan 2s linear infinite',
        'progress': 'progress 2s ease-in-out infinite',
      },
      keyframes: {
        // Keyframes existants
        'pulse-neon': {
          '0%, 100%': { opacity: 1, boxShadow: '0 0 20px currentColor' },
          '50%': { opacity: 0.7, boxShadow: '0 0 40px currentColor' }
        },
        'glitch': {
          '0%, 100%': { transform: 'translate(0)' },
          '20%': { transform: 'translate(-2px, 2px)' },
          '40%': { transform: 'translate(-2px, -2px)' },
          '60%': { transform: 'translate(2px, 2px)' },
          '80%': { transform: 'translate(2px, -2px)' }
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' }
        },
        'shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' }
        },
        
        // Nouvelles keyframes 3D
        'float3d': {
          '0%, 100%': { transform: 'translateY(0px) rotateX(0deg) rotateY(0deg)' },
          '33%': { transform: 'translateY(-20px) rotateX(5deg) rotateY(5deg)' },
          '66%': { transform: 'translateY(-10px) rotateX(-5deg) rotateY(-5deg)' }
        },
        'rotate3d': {
          '0%': { transform: 'rotateY(0deg) rotateX(5deg)' },
          '100%': { transform: 'rotateY(360deg) rotateX(5deg)' }
        },
        'hologramPulse': {
          '0%, 100%': { opacity: '0.9', transform: 'translateZ(0)' },
          '50%': { opacity: '1', transform: 'translateZ(10px)' }
        },
        'notificationFloat': {
          '0%': { opacity: '0', transform: 'translateY(-20px) rotateX(90deg) scale(0.8)' },
          '70%': { transform: 'translateY(5px) rotateX(0deg) scale(1.05)' },
          '100%': { opacity: '1', transform: 'translateY(0) rotateX(0deg) scale(1)' }
        },
        'spin3d': {
          '0%': { transform: 'rotateY(0deg) rotateX(15deg)' },
          '100%': { transform: 'rotateY(360deg) rotateX(15deg)' }
        },
        'flip3d': {
          '0%': { transform: 'perspective(1000px) rotateY(0deg)' },
          '50%': { transform: 'perspective(1000px) rotateY(90deg)' },
          '100%': { transform: 'perspective(1000px) rotateY(0deg)' }
        },
        'wave3d': {
          '0%, 100%': { transform: 'translateZ(0) rotateX(0deg)' },
          '25%': { transform: 'translateZ(20px) rotateX(5deg)' },
          '75%': { transform: 'translateZ(-10px) rotateX(-5deg)' }
        },
        
        // Keyframes utilitaires existants
        'slideInRight': {
          '0%': { transform: 'translateX(100%)', opacity: 0 },
          '100%': { transform: 'translateX(0)', opacity: 1 }
        },
        'slideInLeft': {
          '0%': { transform: 'translateX(-100%)', opacity: 0 },
          '100%': { transform: 'translateX(0)', opacity: 1 }
        },
        'slideInUp': {
          '0%': { transform: 'translateY(100%)', opacity: 0 },
          '100%': { transform: 'translateY(0)', opacity: 1 }
        },
        'slideInDown': {
          '0%': { transform: 'translateY(-100%)', opacity: 0 },
          '100%': { transform: 'translateY(0)', opacity: 1 }
        },
        'fadeIn': {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 }
        },
        'fadeOut': {
          '0%': { opacity: 1 },
          '100%': { opacity: 0 }
        },
        'bounceSlight': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-5px)' }
        },
        'pingNeon': {
          '75%, 100%': {
            transform: 'scale(2)',
            opacity: 0,
            boxShadow: '0 0 0 20px currentColor'
          }
        },
        'scan': {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' }
        },
        'progress': {
          '0%': { transform: 'translateX(-100%)' },
          '50%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(100%)' }
        }
      },
      transitionTimingFunction: {
        'bounce-in': 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        'bounce-out': 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        'smooth': 'cubic-bezier(0.4, 0, 0.2, 1)',
        'expo-in': 'cubic-bezier(0.95, 0.05, 0.795, 0.035)',
        'expo-out': 'cubic-bezier(0.19, 1, 0.22, 1)',
        'back-in': 'cubic-bezier(0.36, 0, 0.66, -0.56)',
        'back-out': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
      transitionDuration: {
        'theme': '500ms',
        'fast': '150ms',
        'slow': '500ms',
        'xslow': '1000ms',
      },
      screens: {
        'xs': '320px',
        'mobile': '375px',
        'mobile-lg': '425px',
        'tablet': '768px',
        'laptop': '1024px',
        'desktop': '1280px',
        'desktop-lg': '1440px',
        'ultrawide': '1920px',
        'retina': '2560px',
      },
      opacity: {
        'glass': '0.9',
        'strong-glass': '0.95',
        'heavy-glass': '0.98',
      },
      borderWidth: {
        'glow': '2px',
        'neon': '1px',
        'heavy': '3px',
      },
      textShadow: {
        'neon': '0 0 10px currentColor, 0 0 20px currentColor, 0 0 30px currentColor',
        'neon-sm': '0 0 5px currentColor, 0 0 10px currentColor',
        'neon-lg': '0 0 20px currentColor, 0 0 40px currentColor',
        '3d': '1px 1px 0 rgba(var(--color-primary-rgb), 0.2), 2px 2px 0 rgba(var(--color-primary-rgb), 0.15), 3px 3px 0 rgba(var(--color-primary-rgb), 0.1), 4px 4px 0 rgba(var(--color-primary-rgb), 0.05)',
      },
      spacing: {
        'safe-top': 'env(safe-area-inset-top)',
        'safe-bottom': 'env(safe-area-inset-bottom)',
        'safe-left': 'env(safe-area-inset-left)',
        'safe-right': 'env(safe-area-inset-right)',
      },
      zIndex: {
        'behind': '-10',
        'base': '0',
        'overlay': '10',
        'modal-overlay': '9998',
        'modal': '9999',
        'dropdown': '10000',
        'notification': '10001',
        'tooltip': '10002',
        'streamer-overlay': '10003',
        'particles': '-100',
      },
      scale: {
        'hover-card': '1.02',
        'hover-button': '1.05',
        'active-button': '0.95',
        'hover-icon': '1.1',
      },
      blur: {
        'glass': '10px',
        'heavy': '20px',
        'xheavy': '40px',
      },
      borderRadius: {
        'glass': '20px',
        'card': '16px',
        'button': '12px',
        'pill': '9999px',
        'hexagon': '10%',
      },
      rotate: {
        '15': '15deg',
        '30': '30deg',
        '60': '60deg',
        '135': '135deg',
        '180': '180deg',
      },
      skew: {
        '15': '15deg',
        '30': '30deg',
        '-15': '-15deg',
        '-30': '-30deg',
      },
      perspective: {
        '500': '500px',
        '1000': '1000px',
        '1500': '1500px',
      },
      transformStyle: {
        '3d': 'preserve-3d',
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"),
    function({ addUtilities, theme }) {
      const newUtilities = {
        // Text effects
        '.text-gradient': {
          background: 'var(--gradient-primary)',
          '-webkit-background-clip': 'text',
          'background-clip': 'text',
          color: 'transparent',
        },
        '.text-stroke': {
          '-webkit-text-stroke': '1px var(--color-primary)',
          color: 'transparent',
        },
        '.text-stroke-thick': {
          '-webkit-text-stroke': '2px var(--color-primary)',
          color: 'transparent',
        },
        '.text-3d': {
          textShadow: theme('textShadow.3d'),
        },
        
        // 3D Effects
        '.transform-3d': {
          transformStyle: 'preserve-3d',
        },
        '.perspective-3d': {
          perspective: '1000px',
        },
        '.backface-hidden': {
          backfaceVisibility: 'hidden',
        },
        '.card-3d': {
          transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
          transformStyle: 'preserve-3d',
        },
        '.btn-3d': {
          position: 'relative',
          transformStyle: 'preserve-3d',
          transition: 'transform 0.2s, box-shadow 0.2s',
          boxShadow: theme('boxShadow.3d'),
        },
        '.avatar-3d': {
          animation: 'rotate3d 20s linear infinite paused',
          transformStyle: 'preserve-3d',
        },
        '.hologram-3d': {
          position: 'relative',
          background: theme('backgroundImage.hologram'),
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(var(--color-primary-rgb), 0.3)',
          boxShadow: 'inset 0 0 50px rgba(var(--color-primary-rgb), 0.1), 0 0 30px rgba(var(--color-primary-rgb), 0.2)',
          animation: 'hologramPulse 4s ease-in-out infinite',
        },
        '.depth-layer-1': { transform: 'translateZ(10px)' },
        '.depth-layer-2': { transform: 'translateZ(20px)' },
        '.depth-layer-3': { transform: 'translateZ(30px)' },
        '.depth-layer-4': { transform: 'translateZ(40px)' },
        '.depth-layer-5': { transform: 'translateZ(50px)' },
        
        // Background effects
        '.bg-blur-overlay': {
          backdropFilter: 'blur(10px)',
          backgroundColor: 'rgba(var(--color-bg-rgb), 0.7)',
        },
        '.bg-grid-pattern': {
          backgroundImage: theme('backgroundImage.grid'),
          backgroundSize: '50px 50px',
        },
        
        // Border effects
        '.border-gradient': {
          border: '2px solid transparent',
          background: 'linear-gradient(var(--color-card), var(--color-card)) padding-box, var(--gradient-primary) border-box',
        },
        '.border-glow-animate': {
          border: '2px solid var(--color-primary)',
          boxShadow: '0 0 20px var(--color-primary)',
          animation: 'pulse-neon 2s infinite',
        },
        
        // Scrollbar
        '.scrollbar-hidden': {
          '-ms-overflow-style': 'none',
          'scrollbar-width': 'none',
        },
        '.scrollbar-hidden::-webkit-scrollbar': {
          display: 'none',
        },
        
        // Clip paths
        '.clip-star': {
          clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)',
        },
        '.clip-heart': {
          clipPath: 'polygon(50% 15%, 61% 0%, 100% 0%, 100% 60%, 50% 100%, 0% 60%, 0% 0%, 39% 0%)',
        },
        
        // Filter effects
        '.filter-glow': {
          filter: 'drop-shadow(0 0 10px var(--color-primary))',
        },
        '.filter-glow-heavy': {
          filter: 'drop-shadow(0 0 20px var(--color-primary))',
        },
        
        // Animation controls
        '.animation-paused': {
          animationPlayState: 'paused',
        },
        '.animation-running': {
          animationPlayState: 'running',
        },
        
        // Theme utilities
        '.theme-transition-all': {
          transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
        },
        
        // Mode utilities
        '.competitive-mode *': {
          animationDuration: '0.1s !important',
          transitionDuration: '0.1s !important',
        },
        
        '.epilepsy-safe': {
          animation: 'none !important',
          transition: 'none !important',
        },
        
        // Optimizations
        '.optimize-3d': {
          backfaceVisibility: 'hidden',
          '-webkit-font-smoothing': 'antialiased',
          '-moz-osx-font-smoothing': 'grayscale',
        },
        
        // Aspect ratios spéciaux
        '.aspect-hero': {
          aspectRatio: '16/7',
        },
        '.aspect-banner': {
          aspectRatio: '21/9',
        },
        '.aspect-square': {
          aspectRatio: '1',
        },
      };
      addUtilities(newUtilities, ['responsive', 'hover', 'focus']);
    }
  ],
};