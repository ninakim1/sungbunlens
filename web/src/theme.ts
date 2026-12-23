import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral';

export const colorModes = ['light'];

const sans = {family: 'Pretendard Variable', fallbacks: 'Pretendard, -apple-system, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif'};

// Astryx 부품 위에 Hallmark의 Refract 테마 색·모서리·그림자를 얹음.
// Refract 원래 글꼴(Funnel)은 한글이 없어 Pretendard를 씀. 빨강(주의)은 Astryx 값을 그대로 둠
export const lensTheme = defineTheme({
  name: 'lens',
  extends: neutralTheme,
  typography: {scale: {base: 16, ratio: 1.2}, body: sans, heading: sans},
  tokens: {
    '--color-background-body': 'oklch(98.2% 0.006 95)',
    '--color-background-surface': 'oklch(98.2% 0.006 95)',
    '--color-background-card': 'oklch(99.7% 0.004 95)',
    '--color-background-popover': 'oklch(99.7% 0.004 95)',
    '--color-background-muted': 'oklch(96.4% 0.006 95)',
    '--color-background-gray': 'oklch(93.6% 0.008 95)',
    '--color-text-primary': 'oklch(23% 0.035 245)',
    '--color-text-secondary': 'oklch(44% 0.03 243)',
    '--color-icon-primary': 'oklch(23% 0.035 245)',
    '--color-icon-secondary': 'oklch(50% 0.025 240)',
    '--color-border': 'oklch(89.5% 0.008 230)',
    '--color-border-emphasized': 'oklch(82% 0.02 230)',
    '--color-border-control': 'oklch(58% 0.03 240)',
    '--color-accent': 'oklch(50% 0.12 234)',
    '--color-accent-muted': 'oklch(94% 0.025 220)',
    '--color-text-accent': 'oklch(44% 0.12 236)',
    '--color-icon-accent': 'oklch(50% 0.12 234)',
    '--color-on-accent': 'oklch(99% 0.003 95)',
    '--color-track': 'oklch(91% 0.02 220)',
    '--focus-outline-color': 'oklch(56% 0.14 234)',
    '--shadow-low': '2px 3px 6px -2px oklch(40% 0.05 230 / 0.12)',
    '--shadow-med': '10px 16px 28px -16px oklch(52% 0.09 220 / 0.38), 2px 3px 6px -2px oklch(40% 0.05 230 / 0.12)',
    '--shadow-high': '28px 40px 70px -30px oklch(60% 0.11 212 / 0.45), 2px 3px 6px -2px oklch(40% 0.05 230 / 0.12)',
    '--radius-inner': '8px',
    '--radius-element': '12px',
    '--radius-container': '22px',
    '--size-element-sm': '32px',
    '--size-element-md': '40px',
    '--size-element-lg': '48px',
    '--text-display-1-weight': '500',
    '--text-display-2-weight': '500',
    '--text-display-1-leading': '1.2',
  },
  components: {
    button: {
      base: {borderRadius: '9999px'},
      'size:lg': {paddingInline: '24px'},
      'variant:secondary': {backgroundColor: 'var(--color-background-card)', boxShadow: 'inset 0 0 0 1px var(--color-border-emphasized)'},
    },
    heading: {base: {letterSpacing: '-0.02em'}},
  },
});
