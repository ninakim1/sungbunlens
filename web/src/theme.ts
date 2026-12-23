import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral';

export const colorModes = ['light'];

// Astryx 기본(neutral) 테마 그대로. 한글용 글꼴과 읽기 크기(16px)만 바꿈
export const lensTheme = defineTheme({
  name: 'lens',
  extends: neutralTheme,
  typography: {
    scale: {base: 16, ratio: 1.2},
    body: {family: 'Pretendard Variable', fallbacks: 'Pretendard, -apple-system, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif'},
    heading: {family: 'Pretendard Variable', fallbacks: 'Pretendard, -apple-system, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif'},
  },
});
