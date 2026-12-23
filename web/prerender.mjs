// 모든 페이지를 글자가 들어 있는 html로 저장 (검색 노출·애드센스용). 실행: npm run build
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {render, viewEasy} from './.ssr/render.js';
const R = new URL('../', import.meta.url).pathname;
const json = f => JSON.parse(readFileSync(R + f, 'utf8'));
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
const NOINDEX = '<meta name="robots" content="noindex, nofollow">'; // 공개할 때 '' 로 바꾸고 다시 빌드 (admin은 항상 유지)

const M = json('assets/manifest.json');
const entry = M['src/main.tsx'];
const css = new Set(), js = new Set();
const walk = (k, seen = new Set()) => { if (seen.has(k)) return; seen.add(k); (M[k].css ?? []).forEach(c => css.add(c)); js.add(M[k].file); (M[k].imports ?? []).forEach(i => walk(i, seen)); };
const guides = json('data/guides.json');
const easy = new Map(json('data/easy.json').map(x => [x.name, x]));
const meta = guides.map(({id, tag, title, sum, draft}) => ({id, tag, title, sum, draft}));
const count = new Set(json('data/names.json').map(r => r[0])).size;
const sample = ['정제수', '글리세린', '부틸렌글라이콜', '나이아신아마이드', '판테놀', '살리실릭애씨드', '소듐하이알루로네이트', '토코페롤', '리모넨'].map(n => { if (!easy.has(n)) throw new Error('쉬운 설명 없음: ' + n); return viewEasy(easy.get(n)); });

const page = (file, name, title, desc, props) => {
  css.clear(); js.clear(); walk('src/main.tsx'); walk({guides: 'src/pages/guides.tsx'}[name] ?? `src/pages/${name}.tsx`);
  const p = {path: '/' + (file === 'index.html' ? '' : file), ...props};
  const out = `<!DOCTYPE html><html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>${name === 'admin' ? '<meta name="robots" content="noindex, nofollow">' : NOINDEX}
<meta name="description" content="${esc(desc)}">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
${[...css].map(c => `<link rel="stylesheet" href="/assets/${c}">`).join('')}
${[...js].map(j => `<link rel="modulepreload" href="/assets/${j}">`).join('')}
</head><body><div id="root">${render(name, p)}</div>
<script id="page" type="application/json">${JSON.stringify({page: name, props: p}).replace(/</g, '\\u003c')}</script>
<script type="module" src="/assets/${entry.file}"></script></body></html>`;
  mkdirSync(R + 'guide', {recursive: true});
  writeFileSync(R + file, out);
};

page('index.html', 'home', '성분렌즈 · 화장품 전성분 쉬운 해석', '화장품 전성분을 붙여넣거나 성분을 검색하면 쉬운 말로 풀어 주는 무료 성분 해석 사이트', {sample, guides: meta.slice(0, 6)});
page('check.html', 'check', '전성분 분석 · 성분렌즈', '전성분을 붙여넣거나 사진으로 넣으면 성분마다 쉬운 설명과 확인할 점을 보여 줘요.');
page('compare.html', 'compare', '비교하기 · 성분렌즈', '두 화장품의 전성분을 넣으면 분류별 성분 개수와 공통·차이 성분을 나란히 보여 줘요.');
page('dict.html', 'dict', '성분사전 · 성분렌즈', '화장품 성분을 한글명이나 영문 INCI로 검색해 쉬운 설명을 찾아보세요.', {count});
page('guide.html', 'guides', '성분 가이드 · 성분렌즈', '선크림, 각질 케어, 히알루론산 등 성분표를 읽는 기준을 정리한 가이드 글', {guides: meta});
for (const g of guides) page(`guide/${g.id}.html`, 'article', `${g.title} · 성분렌즈`, g.sum, {g});
page('admin.html', 'admin', '성분 데이터 현황 · 성분렌즈', '성분렌즈 성분 데이터 현황');

const LG = readFileSync(new URL('content/legal.html', import.meta.url), 'utf8');
const plain = s => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
const spans = s => s.split(/(<b>.*?<\/b>|<a .*?<\/a>)/).filter(Boolean).map(t => t.startsWith('<b>') ? {b: plain(t)} : t.startsWith('<a') ? {a: t.match(/href="([^"]+)"/)[1].replace(/^#(\w+)$/, '/$1.html'), t: plain(t)} : plain(t));
for (const [id, name] of [['about', '소개'], ['privacy', '개인정보처리방침'], ['terms', '이용약관'], ['notice', '광고·제휴 고지'], ['contact', '문의·오류 신고']]) {
  const src = LG.match(new RegExp(`id="v-${id}"><div class="w[^"]*">([\\s\\S]*?)</div></section>`))[1];
  const blocks = [...src.matchAll(/<(h2|p|ul)( class="mut")?>([\s\S]*?)<\/\1>/g)].map(([, t, mut, x]) => ({k: mut ? 'mut' : t, v: t === 'ul' ? [...x.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(m => spans(m[1])) : [spans(x)]}));
  page(`${id}.html`, 'legal', `${name} · 성분렌즈`, `성분렌즈 ${name}`, {title: plain(src.match(/<h1>(.*?)<\/h1>/)[1]), blocks});
}
console.log('페이지 생성 완료:', guides.length, '개 글 포함');
