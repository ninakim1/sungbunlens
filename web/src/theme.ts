import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral';
import {ALT} from './alt';

export const colorModes = ['light'];

const sans = {family: 'Noto Sans KR', fallbacks: '"Apple SD Gothic Neo", "Malgun Gothic", sans-serif'};
const flat = '0 0 0 0 transparent';

// 원래 사이트의 Stitch 디자인 시스템(SUNGBUN LENS)을 Astryx 테마로 옮긴 것
export const lensTheme = defineTheme({
  name: 'lens',
  extends: neutralTheme,
  // alt1은 Stitch 글자 크기(12·14·17·20·24·29·35·42), alt2는 Hallmark 기준에 맞춰 본문 16px
  typography: {scale: {base: ALT === 2 ? 16 : 14, ratio: 1.2}, body: sans, heading: sans},
  tokens: {
    '--color-background-body': '#fbf9f9',
    '--color-background-surface': '#ffffff',
    '--color-background-card': '#ffffff',
    '--color-background-popover': '#ffffff',
    '--color-background-muted': '#f5f3f3',
    '--color-background-gray': '#f5f3f3',
    '--color-text-primary': '#1b1c1c',
    '--color-text-secondary': '#4c4546',
    '--color-icon-primary': '#1b1c1c',
    '--color-icon-secondary': '#4c4546',
    '--color-border': '#c4c7c7',
    '--color-border-emphasized': '#c4c7c7',
    '--color-border-control': '#7e7576',
    '--color-accent': '#000000',
    '--color-accent-muted': '#e8edfc',
    '--color-on-accent': '#ffffff',
    '--color-text-accent': '#1d4ed8',
    '--color-icon-accent': '#1d4ed8',
    '--color-track': '#efeded',
    '--color-text-error': '#ba1a1a',
    '--color-text-gray': '#1b1c1c',
    '--color-background-blue': '#e8edfc',
    '--color-text-blue': '#1d4ed8',
    '--focus-outline-color': '#1d4ed8',
    '--shadow-low': flat,
    '--shadow-med': flat,
    '--shadow-high': '0 0 0 1px #000000',
    '--radius-inner': '0px',
    '--radius-element': '0px',
    '--radius-container': '0px',
    '--radius-page': '0px',
    '--size-element-sm': ALT === 2 ? '32px' : '28px',
    '--size-element-md': ALT === 2 ? '44px' : '36px',
    '--size-element-lg': '48px',
    '--text-display-1-weight': '800',
    '--text-display-2-weight': '800',
    '--text-display-3-weight': '800',
    '--text-heading-1-weight': '800',
    '--text-heading-2-weight': '800',
    '--text-heading-3-weight': '700',
    '--text-display-1-leading': '1.28',
  },
  components: {
    button: {
      base: {fontWeight: '700'},
      'size:lg': {paddingInline: '24px'},
      'variant:secondary': {backgroundColor: 'var(--color-background-card)', boxShadow: 'inset 0 0 0 1px var(--color-border)'},
    },
    heading: {base: {letterSpacing: '-0.02em'}},
    'table-header-cell': {base: {backgroundColor: 'var(--color-background-muted)'}},
  },
});
