import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: '#0B0E14',
        slate: '#141820',
        chrome: '#1E2330',
        steel: '#2A3040',
        dim: '#6B7A90',
        soft: '#9CA8B8',
        bright: '#E2E8F0',
        accent: '#4FD1C5',
        'idx-blue': '#60A5FA',
        'idx-blue-dim': '#1E3A5F',
        'idx-green': '#34D399',
        'idx-green-dim': '#0D3B2E',
        pass: '#34D399',
        fail: '#F87171',
      },
      fontFamily: {
        mono: ['"SF Mono"', '"Cascadia Code"', '"Fira Code"', 'Consolas', 'monospace'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
