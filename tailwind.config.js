/** Oja Ledger design tokens: a school exercise book.
 *  Colours are CSS variables, set in src/styles.css.
 *  @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: v('ink'),
        margin: v('margin'), // the red line down the page
        line: v('line'), // the blue lines
        in: v('in'), // blue biro, money coming in
        out: v('out'), // red biro, money going out
        amber: v('amber'),
        shell: v('shell'),
        'shell-2': v('shell-2'),
        'on-shell': v('on-shell'),
        'on-shell-mute': v('on-shell-mute'),
        page: v('page'),
        'page-2': v('page-2'),
        'on-page': v('on-page'),
        'on-page-mute': v('on-page-mute'),
        rule: v('rule'),
      },
      fontFamily: {
        serif: ['"Besley Variable"', '"Shantell Sans Variable"', 'Georgia', 'serif'],
        sans: ['"Besley Variable"', '"Shantell Sans Variable"', 'Georgia', 'serif'],
        mono: ['"Shantell Sans Variable"', 'cursive'],
      },
      fontSize: { xs: ['.95rem', '1.35rem'], sm: ['1rem', '1.5rem'] },
      borderRadius: { page: '3px', key: '3px', md: '3px', lg: '3px', xl: '3px', '2xl': '3px' },
      keyframes: {
        rise: { from: { transform: 'translateY(28px)', opacity: '0' }, to: { transform: 'none', opacity: '1' } },
        fade: { from: { opacity: '0' }, to: { opacity: '1' } },
        stamp: {
          '0%': { transform: 'rotate(-11deg) scale(1.9)', opacity: '0' },
          '18%': { transform: 'rotate(-11deg) scale(1)', opacity: '1' },
          '78%': { opacity: '1' },
          '100%': { transform: 'rotate(-11deg) scale(1)', opacity: '0' },
        },
        write: { from: { clipPath: 'inset(-20% 100% -20% 0)' }, to: { clipPath: 'inset(-20% -4% -20% 0)' } },
        shake: { '0%,100%': { transform: 'none' }, '20%,60%': { transform: 'translateX(-8px)' }, '40%,80%': { transform: 'translateX(8px)' } },
      },
      animation: {
        rise: 'rise .28s cubic-bezier(.2,.8,.2,1)',
        fade: 'fade .18s ease-out',
        stamp: 'stamp 1.5s cubic-bezier(.2,1.4,.4,1) forwards',
        write: 'write 1.1s steps(26) both',
      },
    },
  },
  plugins: [],
}
