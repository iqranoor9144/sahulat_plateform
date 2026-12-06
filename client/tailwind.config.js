export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#10282B',
        leaf: { DEFAULT: '#0F7B6C', dark: '#0A5C50', soft: '#DDF0EC' },
        marigold: { DEFAULT: '#F2B134', soft: '#FDF1D6' },
        paper: '#F2F5F4',
        line: '#D9E2E0',
        danger: { DEFAULT: '#C8443A', soft: '#FBE7E5' },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['Figtree', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
