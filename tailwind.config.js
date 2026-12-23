/* 색·크기는 디자인 아티팩트 tokens.json 값. 메뉴·오류 신고처럼 클래스로 만든 부분에만 쓰고, 화면 스타일은 src/design.css */
const s = (size, line, weight, ls = '0px') => [size, { lineHeight: line, letterSpacing: ls, fontWeight: weight }];
module.exports = {
  content: ['./src/build.py', './src/*.html', './assets/app.js'],
  theme: { extend: {
    colors: {
      'light-primary': '#111111', 'light-on-primary': '#ffffff', 'light-secondary': '#1d4ed8', 'light-error': '#ba1a1a',
      'light-surface': '#ffffff', 'light-surface-container-lowest': '#ffffff', 'light-on-surface': '#111111',
      'light-on-surface-variant': '#5c5c5c', 'light-outline-variant': '#e2e2e2'
    },
    spacing: { 'gutter-xs': '4px', 'gutter-sm': '8px', 'gutter-md': '16px', 'gutter-lg': '24px', 'gutter-xl': '32px', 'page-margin': '32px' },
    borderRadius: { none: '0px', sm: '0px', full: '0px' },
    fontFamily: { body: 'var(--font-sans)', headline: 'var(--font-sans)', label: 'var(--font-sans)', mono: 'var(--font-sans)' },
    fontSize: {
      'headline-md': s('20px', '28px', 600, '-0.2px'), 'label-lg': s('16px', '24px', 600), 'body-md': s('16px', '24px', 400),
      'label-sm': s('14px', '20px', 400), 'mono-sm': s('14px', '20px', 400)
    },
    transitionDuration: { 'state-change': '120ms' }
  } },
  plugins: [require('@tailwindcss/forms')]
};
