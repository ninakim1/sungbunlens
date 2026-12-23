import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
// 화면 파일은 저장소 최상위 assets/ 로 나가고, prerender.mjs 가 html을 만든다
export default defineConfig(({isSsrBuild}) => ({
  plugins: [react()],
  base: '/assets/',
  build: isSsrBuild
    ? {emptyOutDir: true}
    : {outDir: '../assets', assetsDir: '.', emptyOutDir: true, manifest: 'manifest.json', rollupOptions: {input: 'src/main.tsx'}},
  ssr: {noExternal: [/^@astryxdesign/, /^@stylexjs/]},
}));
