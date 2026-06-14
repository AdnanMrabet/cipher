import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: 'var(--ink)',
        panel: 'var(--panel)',
        raised: 'var(--raised)',
        line: 'var(--line)',
        paper: 'var(--paper)',
        muted: 'var(--muted)',
        faint: 'var(--faint)',
        signal: 'var(--signal)',
        glitch: 'var(--glitch)',
      },
      fontFamily: {
        display: ['var(--font-display)', 'monospace'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
