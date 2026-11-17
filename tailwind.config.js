/** Design tokens extracted from the WAIS mockup */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      colors: {
        wais: {
          sky: '#8fd3ea',
          sun: '#ffc93c',
          teal: '#0b9484',
          coral: '#e63b60',
          amber: '#f4a259',
          ink: '#1f2f4d',
          cream: '#fff3df',
          grass: '#58b368',
        },
      },
      fontFamily: { sans: ['Fredoka', 'ui-rounded', 'system-ui', 'sans-serif'] },
      transitionTimingFunction: { out: 'cubic-bezier(0.23, 1, 0.32, 1)' },
      keyframes: {
        pop: { from: { opacity: '0', transform: 'scale(0.95)' }, to: { opacity: '1', transform: 'scale(1)' } },
        drift: { from: { transform: 'translateX(-20px)' }, to: { transform: 'translateX(20px)' } },
        bob: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-6px)' } },
      },
      animation: {
        pop: 'pop 250ms cubic-bezier(0.23, 1, 0.32, 1) both',
        drift: 'drift 12s ease-in-out infinite alternate',
        bob: 'bob 2s ease-in-out infinite',
      },
    },
  },
};
