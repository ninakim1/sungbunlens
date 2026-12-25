/* 성분렌즈 공통 스크립트 — 데이터 불러오기, 분석, 비교, 사전, 사진 인식 */
(() => {
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').replace(/[\s()·\-]/g, '').toLowerCase();
const ROOT = document.documentElement.dataset.root || '';
window.SL = { $, esc, norm };

const DISC = '이 결과의 성분 설명은 일반적인 정보 제공을 위한 것이며 의학적 진단·치료·조언이 아니에요. 제품의 성분과 함량은 바뀔 수 있으니 구매 전 제품 라벨을 확인하세요. 피부에 이상 반응이 있으면 사용을 중단하고 전문가와 상담하세요.';

/* ---------- 데이터 ---------- */
const M = new Map(), N = new Map(), A = new Map();
let D = [], DEF = null, RD = null, EZ = null;
const easy = () => EZ || (EZ = fetch(ROOT + 'data/easy.json').then(r => r.json()));
/* 이름 사전(약 2MB)은 분석·비교·사전 화면에서만 받음 */
const ready = () => RD || (RD = Promise.all([
  easy(),
  fetch(ROOT + 'data/names.json').then(r => r.ok ? r.json() : []).catch(() => []),
  fetch(ROOT + 'data/alias.json').then(r => r.json()).catch(() => ({}))
]).then(([e, n, al]) => {
  Object.entries(al).forEach(([a, t]) => A.set(norm(a), t));
  D = e.map(x => [x.name, x.eng, x.tags, x.warn, x.notes, x.role || '']);
  D.forEach(x => { M.set(norm(x[0]), x); if (x[1]) M.set(norm(x[1]), x); });
  /* 별명 → 영문명 → 표준명 순서로 넣어 표준명이 항상 이김 (다른 성분의 별명이 표준명을 덮어쓰면 이름이 바뀌어 나옴) */
  n.forEach(v => { if (v[2]) v[2].split(/[,;]/).forEach(y => y.trim() && N.set(norm(y), v)); });
  n.forEach(v => { if (v[1]) N.set(norm(v[1]), v); });
  n.forEach(v => N.set(norm(v[0]), v));
}));
const loadDef = () => DEF || (DEF = fetch(ROOT + 'data/defs.json').then(r => r.json()).catch(() => ({})));

/* ---------- 분석 ---------- */
const clean = r => r.replace(/(?<!호의\s*)[\(（\[]\s*[\d.,]+\s*(ppm|ppb|%|mg|g|ml|iu)?\s*[\)）\]]/gi, '').replace(/\s*[\d.,]+\s*(ppm|ppb|%)\s*$/i, '').replace(/^[\s*·\-]+|[\s*]+$/g, '').replace(/^(전성분|성분)\s*[:：]\s*/, '').trim();
const split = t => t.split(/(?<!\d),|,(?!\d)|[\n，]/).map(clean).filter(Boolean);
const RULES = [[/하이알루로/, '히알루론산'], [/발효/, '발효 유래'], [/(실록세인|실록산|메티콘)/, '실리콘'], [/세라마이드/, '세라마이드'], [/펩타이드/, '펩타이드'], [/(병풀|센텔라|마데카|아시아티)/, '시카'], [/콜라겐/, '콜라겐'], [/레티닐|레티날/, '비타민A'], [/토코페/, '비타민E'], [/아스코빅|아스코빌/, '비타민C']];
const rb = k => RULES.filter(([re]) => re.test(k)).map(r => r[1]);
const resolve = r => { const k = norm(r); const a = A.get(k); return a ? norm(a) : k; };
const analyze = t => split(t).map(raw => { const k = resolve(raw); const n = N.get(k); const e = M.get(k) || (n && M.get(norm(n[0]))); return { raw, e, n, r: !e && n ? rb(n[0]) : null }; });
const T = x => x.e ? x.e[2] : x.r || [];
const W = x => x.e ? x.e[3] : [];
const nm = x => x.n ? x.n[0] : x.e ? x.e[0] : x.raw;
const en = x => (x.e && x.e[1]) || (x.n && x.n[1]) || '';
const key = x => norm(x.n ? x.n[0] : x.raw);

/* 성분 표 탭: 보습·유분은 easy.json의 역할로 나눔 (표에 보이는 역할과 항상 같게). 기능·활성은 태그와 성분 이름 */
const ACT = /(펩타이드|레티|아스코|나이아신|아데노신|살리실|글라이콜릭|락틱애씨드|만델릭|글루코노락톤|락토바이오닉|병풀|마데카|아시아티|알부틴|트라넥사믹|토코페|바쿠치올|유비퀴논|레스베라|페룰릭|글루타티온|디엔에이)/;
const roleOf = x => (x.e && x.e[5]) || '';
const TAB = {
  '기능·활성': x => T(x).some(k => k.startsWith('기능성 원료')) || (ACT.test(nm(x)) && !/자외선|착향제|유연제|보습제/.test(roleOf(x))),
  '보습': x => /보습제/.test(roleOf(x)) || T(x).includes('세라마이드') || /판테놀$/.test(nm(x)),
  '유분·실리콘': x => /유연제|실리콘/.test(roleOf(x)) || T(x).includes('실리콘') || /왁스$|^세레신$/.test(nm(x)),
  '체크 필요': x => W(x).includes('알레르기 유발 성분')
};

const track = a => { try { const items = a.filter(x => !x.e).map(x => x.n ? { name: x.n[0], kind: 'none' } : { name: x.raw, kind: 'unknown' }); fetch(ROOT + 'api/miss', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items }) }).catch(() => {}); } catch (e) {} };

/* 성분사전 검색: 식약처 목록에는 있는데 쉬운 설명이 없는 성분 이름만 보낸다 (검색어 자체는 보내지 않음). 한 번 본 이름은 다시 세지 않음 */
const asked = new Set();
const ask = L => { const items = L.filter(n => !asked.has(n)).map(name => ({ name, kind: 'none' })); if (!items.length) return; items.forEach(x => asked.add(x.name)); fetch(ROOT + 'api/miss', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items, from: 'dict' }) }).catch(() => {}); };

const FA = /(라우릭|미리스틱|팔미틱|스테아릭|올레익|리놀레익|리놀레닉|아라키딕|베헤닉|아이소스테아릭)애씨드|(라우레이트|미리스테이트|팔미테이트|스테아레이트|올리에이트|리놀리에이트|베헤네이트|아이소스테아레이트|코코에이트|올리베이트)$|폴리솔베이트|(오일|버터|왁스|밀납|라놀린)$|글리세릴스테아레이트에스이$|(오일|버터).*에스터$|시어버터추출물$|탈로우에이트$|(미리스틸|세틸|세테아릴|스테아릴|올레일|아라키딜|베헤닐)알코올$/;
const FA_NOT = /마이크로크리스탈린|파라핀|오조케라이트|세레신|폴리에틸렌|카프릴|카프릭|스쿠알|미네랄오일|유동파라핀|페트롤라|하이드록시|하이드로제네이티드캐스터|메티콘|실록|향|에센셜/;
const malCheck = x => { const n = nm(x); return FA.test(n) && !FA_NOT.test(n) && !/착향/.test((x.e && x.e[5]) || ''); };

/* ---------- 요약: 모든 제품 같은 다섯 칸 [이름, 표시값, 해당 성분] ---------- */
const FN = '기능성 원료';
const summary = a => {
  const by = f => [...new Set(a.filter(f).map(nm))], tag = k => by(x => T(x).includes(k));
  const org = tag('유기자차'), ino = tag('무기자차'), sun = by(x => T(x).includes('유기자차') || T(x).includes('무기자차'));
  const cell = (k, L) => { const on = L.filter(([, h]) => h.length); return [k, on.map(([n, h]) => `${n} (${h.length})`).join('·') || '없음', [...new Set(on.flatMap(([, h]) => h))]]; };
  return [
    cell('자외선 차단 방식', [[org.length && ino.length ? '혼합자차' : ino.length ? '무기자차' : '유기자차', sun]]),
    cell('각질 케어 성분', ['AHA', 'BHA', 'PHA', 'LHA'].map(k => [k, tag(k)])),
    /* 식약처 고시 원료 기준. 미백·주름 개선은 easy.json 태그(scripts/derive_tags.py의 고시 목록). 자외선 차단은 첫 칸에 나오므로 넣지 않음 */
    cell(FN, [['주름 개선', tag(FN + ' 주름 개선')], ['미백', tag(FN + ' 미백')]]),
    cell('알레르기 유발 성분', [['있음', by(x => W(x).includes('알레르기 유발 성분'))]]),
    cell('발효 유래 성분', [['있음', tag('발효 유래')]])
  ];
};
const SUM_IMG = ['sun', 'layers', 'drop', 'flower', 'bubbles'];
const sumImg = (i, off, px) => `<img src="${ROOT}assets/summary/${SUM_IMG[i]}${off ? '-off' : ''}.webp" alt="" width="${px}" height="${px}">`;
const sumVal = v => esc(v).replace(/ \(/g, '\u00a0(').replace(/·/g, '·<wbr>');

/* ---------- 성분 줄 (분석·비교·사전 공통) ---------- */
/* 태그 묶음: 비타민A·B5·C·E → 비타민, AHA·BHA·PHA·LHA → 각질 케어, 기능성 원료 미백·주름 개선, 히알루론산 저분자 (성분사전 탭 = 앞 이름) */
const tagOf = t => /^비타민./.test(t) ? ['비타민', t.slice(3)] : /^[ABPL]HA$/.test(t) ? ['각질 케어', t] : t.startsWith(FN + ' ') ? [FN, t.slice(FN.length + 1)] : t === '히알루론산 저분자' ? ['히알루론산', '저분자'] : [t, ''];
const tagHtml = ([a, b]) => `<span class="tag">${esc(a)}${b ? ` <i>${esc(b)}</i>` : ''}</span>`;
/* 주의(식약처 고시 근거) / 참고(공개 연구 근거) 안내 */
const notesOf = x => [
  W(x).includes('알레르기 유발 성분') && ['주의', '식약처가 정한 알레르기 유발 성분이에요. 일정 함량을 넘으면 전성분에 따로 적어야 해요.'],
  T(x).includes('AHA') && ['주의', 'AHA가 든 제품은 자외선 차단제를 함께 쓰도록 식약처 사용 주의사항에 정해져 있어요. 씻어 내는 제품은 제외예요.'],
  W(x).includes('EU 알레르기 표시 성분') && ['참고', 'EU에서 알레르기 표시 대상으로 정한 향료 성분이에요. 일정 함량을 넘으면 전성분에 따로 적어야 해요.'],
  malCheck(x) && ['참고', '모낭염을 일으킬 수 있는 균(말라세지아)이 먹이로 쓸 수 있는 지방 계열이에요. 실험실 연구 결과이고, 바르면 모낭염이 생긴다는 뜻은 아니에요.']
].filter(Boolean);
const noteHtml = (n, el = 'span') => `<${el} class="nt${n[0] === '주의' ? ' w' : ''}"><b>${n[0]}</b> · ${n[1]}</${el}>`;
const DOWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg>';
/* id: 펼침 칸 id, no: 순서 번호, eng: 영문명을 이름 아래에 표시(사전) */
const row = (x, id, { no, eng } = {}) => {
  const tags = T(x).map(tagOf), role = (x.e && x.e[5]) || '';
  const desc = x.e ? x.e[4].join(' ') : x.n ? '쉬운 설명을 준비하고 있어요.' : '식약처 목록에 없는 표기예요. 오타나 다른 이름일 수 있어요.';
  const body = `${no == null ? '' : `<span class="no">${String(no).padStart(2, '0')}</span>`}<span class="nm"><b>${esc(nm(x))}</b>${eng && en(x) ? `<span class="en">${esc(en(x))}</span>` : ''}</span><span class="tg${tags.length ? '' : ' z'}">${tags.map(tagHtml).join('') || '<span aria-hidden="true">—</span>'}</span><span class="bd">${role ? `<span class="rl">${esc(role)}</span>` : ''}<span class="ds">${esc(desc)}</span>${notesOf(x).map(n => noteHtml(n)).join('')}</span>`;
  if (!x.n) return `<div class="rw">${body}</div>`;
  return `<button type="button" class="rw" aria-expanded="false" aria-controls="${id}">${body}<span class="mo"><span class="mt">식약처 정보</span>${DOWN}</span></button><div class="inf" id="${id}" hidden><p>식약처 정보</p><dl><div><dt>표준명</dt><dd>${esc(x.n[0])}</dd></div>${x.n[1] ? `<div><dt>영문명</dt><dd>${esc(x.n[1])}</dd></div>` : ''}<div><dt>정의</dt><dd class="mfdef" data-k="${esc(x.n[0])}">불러오는 중…</dd></div></dl></div>`;
};
const fillDefs = root => { const els = root.querySelectorAll('.mfdef:not([data-done])'); if (!els.length) return; loadDef().then(D2 => els.forEach(m => { m.dataset.done = 1; const d = D2[m.dataset.k] || ''; m.textContent = d && !/다음의 구조를 갖는|구조식/.test(d) ? d.replace(/^이 원료는\s*/, '') : '식약처 정의가 따로 없어요.'; })); };
const bindRows = box => box.addEventListener('click', e => {
  const b = e.target.closest('button.rw'); if (!b) return;
  const open = b.getAttribute('aria-expanded') !== 'true', d = $(b.getAttribute('aria-controls'));
  b.setAttribute('aria-expanded', open); b.querySelector('.mt').textContent = open ? '닫기' : '식약처 정보'; d.hidden = !open; if (open) fillDefs(d);
});
const TABS = ['전체', ...Object.keys(TAB)];
const inTab = (x, t) => t === '전체' || TAB[t](x);
const tabBtn = (t, on, n) => `<button type="button" aria-pressed="${on}" data-t="${esc(t)}">${esc(t)}${n == null ? '' : ` <span>${n}</span>`}</button>`;
const bindTabs = (box, fn) => box.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; fn(b.dataset.t); const on = box.querySelector('[aria-pressed=true]'); on && on.focus(); });
const reveal = el => { el.hidden = false; el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); };

/* ---------- 오류 신고: 사이트 전체에 버튼 하나 (화면 오른쪽 아래) ---------- */
(() => {
  const b = document.createElement('div');
  b.innerHTML = `<div class="fb"><button id="topBtn" type="button" aria-label="맨 위로"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V5M5.5 11.500 12 5l6.500 6.500"/></svg></button><button id="repBtn" type="button" aria-label="오류 신고"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4h12l-2.5 4L18 12H6"/></svg><span>오류 신고</span></button></div>
<dialog id="repDlg" aria-label="오류 신고" class="w-[min(92vw,420px)] p-0 border border-light-primary bg-light-surface-container-lowest text-light-on-surface backdrop:bg-black/30"><form method="dialog" id="repForm" class="p-gutter-lg flex flex-col gap-gutter-md">
<div class="flex items-center justify-between"><span class="font-headline text-headline-md">오류 신고</span><button value="x" formnovalidate aria-label="닫기" class="w-11 h-11 flex items-center justify-center -my-2 -mr-3"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button></div>
<p class="font-body text-body-md text-light-on-surface-variant break-keep">틀린 설명, 잘못 인식된 성분, 화면 오류를 알려 주세요. 지금 보고 있는 페이지 주소가 함께 전달돼요.</p>
<label class="flex flex-col gap-1 font-label text-label-sm">성분 이름 (선택)<input id="repName" maxlength="80" class="h-11 border bf px-gutter-sm font-body text-body-md"></label>
<label class="flex flex-col gap-1 font-label text-label-sm">내용<textarea id="repMsg" required maxlength="300" rows="4" class="border bf p-gutter-sm font-body text-body-md"></textarea></label>
<p id="repSt" class="font-body text-label-sm text-light-on-surface-variant" role="status"></p>
<button id="repGo" value="go" class="h-11 bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-secondary">보내기</button></form></dialog>`;
  document.body.append(...b.children);
  const dlg = $('repDlg');
  $('repBtn').onclick = () => { $('repSt').textContent = ''; dlg.showModal(); };
  $('repForm').addEventListener('submit', e => {
    if (e.submitter && e.submitter.value !== 'go') return;
    e.preventDefault(); const msg = $('repMsg').value.trim(); if (!msg) return;
    $('repSt').textContent = '보내는 중…';
    fetch(ROOT + 'api/report', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: $('repName').value.trim() || location.pathname, msg: msg + ' [' + location.pathname + location.search + ']' }) })
      .then(r => { $('repSt').textContent = r.ok ? '고마워요. 확인 후 고칠게요.' : '지금은 신고를 받을 수 없어요. 문의 페이지로 알려 주세요.'; if (r.ok) { $('repMsg').value = ''; $('repName').value = ''; setTimeout(() => dlg.close(), 1200); } })
      .catch(() => { $('repSt').textContent = '보내지 못했어요. 잠시 뒤 다시 시도해 주세요.'; });
  });
})();

/* ---------- 맨 위로: 화면 2개 이상 내려간 뒤 위로 조금 올리면 나오고, 아래로 내리면 숨음 ---------- */
(() => {
  const b = $('topBtn'), root = document.documentElement; let last = scrollY, tall = root.scrollHeight, up = 0;
  addEventListener('scroll', () => { const y = scrollY, h = root.scrollHeight, d = y - last, grew = h !== tall; last = y; tall = h;
    if (y < innerHeight * 2) { up = 0; b.classList.remove('on'); return; }
    if (d < 0) { up -= d; if (up > 40) b.classList.add('on'); }
    else if (d > 0 && !grew) { up = 0; b.classList.remove('on'); } /* 줄 높이가 새로 계산돼 화면이 밀린 건 내린 것으로 보지 않음 */
  }, { passive: true });
  b.addEventListener('click', () => { b.blur(); scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
})();

/* ---------- 사진으로 전성분 읽기 ---------- */
let TES = null;
const loadTes = () => TES || (TES = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js'; s.onload = () => ok(window.Tesseract); s.onerror = no; document.head.appendChild(s); }));
/* 줄바꿈 이어붙이기: 한글 사이에서 끊긴 줄은 붙이고, 쉼표 뒤에서 끊긴 줄만 띄어 씀. 숫자 속 쉼표(30,000·1,2-)는 보호 */
const HG = /[가-힣]/;
const tidy = t => {
  t = t.replace(/\r/g, '').replace(/^[\s\S]*?(전성분|성분)\s*[:：]?\s*\n?/, m => m.length < 40 ? '' : m);
  const L = t.split('\n').map(x => x.trim()).filter(Boolean);
  let o = '';
  L.forEach(x => { if (!o) { o = x; return; } const p = o.slice(-1), q = x[0]; o += (/[,，]/.test(p) || !(HG.test(p) && HG.test(q)) && !/[-/]/.test(p) ? ' ' : '') + x; });
  return o.replace(/(\d)\s*[,，]\s*(\d{3})(?!\d)/g, '$1\u0000$2').replace(/(\d)\s*,\s*(\d)\s*-/g, '$1\u0000$2-')
    .replace(/\s*[,，.]\s*(?=[가-힣A-Za-z0-9])/g, ', ').replace(/\s{2,}/g, ' ').replace(/\u0000/g, ',').trim();
};
/* 표 캡처: 글자 위치로 칸을 나누고, 사전에 있는 성분 이름이 모인 칸만 남김. 나눌 근거가 없으면 원문 그대로 */
const known = r => { const k = norm(clean(r)); return !!k && (M.has(k) || N.has(k) || A.has(k)); };
const hits = t => { const L = split(tidy(t)); return { n: L.length, h: L.filter(known).length }; };
const med = a => [...a].sort((x, y) => x - y)[a.length >> 1];
const pick = data => {
  const all = data.text || '', L = (data.lines || []).map(l => (l.words || []).filter(w => !/^[|_\-—~\[\]lI!ㅣㆍ·]+$/.test(w.text))).filter(l => l.length);
  if (L.length < 2) return all;
  const box = w => w.bbox, mid = w => (w.bbox.x0 + w.bbox.x1) / 2, letter = w => /[가-힣A-Za-z0-9]/.test(w.text), H = med(L.flat().filter(w => HG.test(w.text)).map(w => box(w).y1 - box(w).y0)) || 1;
  const join = ws => ws.reduce((o, w, i) => o + (i && box(w).x0 - box(ws[i - 1]).x1 > H * .45 ? ' ' : '') + w.text, '');
  const toLines = F => L.map(l => l.filter(F)).filter(l => l.length).map(l => ({ t: join(l), y0: Math.min(...l.map(w => box(w).y0)), y1: Math.max(...l.map(w => box(w).y1)) })).sort((a, b) => a.y0 - b.y0);
  const text = ls => ls.map(l => l.t).join('\n');
  /* 1) 세로로 비어 있는 틈(칸 경계)에서 좌우로 나누고, 성분 이름이 거의 없는 쪽은 버림 */
  let keep = () => true;
  for (let turn = 0; turn < 3; turn++) {
    const ws = L.flat().filter(w => letter(w) && keep(w)).sort((a, b) => box(a).x0 - box(b).x0); let end = -1, best = null;
    ws.forEach(w => { if (end >= 0) { const g = box(w).x0 - end; if (g > H * .9 && (!best || g > best.g)) best = { g, x: end + g / 2 }; } end = Math.max(end, box(w).x1); });
    if (!best) break;
    const prev = keep, l = w => prev(w) && mid(w) <= best.x, r = w => prev(w) && mid(w) > best.x, a = hits(text(toLines(l))).h, b = hits(text(toLines(r))).h;
    if (a <= 1 && b >= 2 && b > a) keep = r; else if (b <= 1 && a >= 2 && a > b) keep = l; else break;
  }
  /* 2) 줄 사이가 크게 벌어진 곳에서 위아래로 나누고, 성분 이름이 있는 칸만 남김 */
  const ls = toLines(keep), dy = ls.slice(1).map((x, i) => x.y0 - ls[i].y0).filter(d => d > H * .8).sort((a, b) => a - b), far = Math.min((dy[Math.floor(dy.length * .3)] || H) * 1.6, H * 2.6), cells = [[ls[0]]];
  ls.slice(1).forEach((x, i) => { if (x.y0 - ls[i].y0 > far) cells.push([x]); else cells[cells.length - 1].push(x); });
  const sc = cells.map(c => hits(text(c))), top = Math.max(...sc.map(x => x.h));
  if (top < 2) return all;
  return text(cells.filter((c, i) => sc[i].h === top || (sc[i].h >= 1 && sc[i].h / sc[i].n >= .4)).flat());
};
/* 전성분 뒤에 이어지는 다른 항목(사용방법, 주의사항 등)부터는 버림 */
const END = /(사용\s*방법|사용\s*법|사용\s*시|사용할\s*때|주의\s*사항|기능성\s*화장품|해당\s*사항|제조\s*(국|번호|업자|연월|판매)|책임\s*판매|사용\s*기한|개봉\s*후|품질\s*보증|소비자\s*상담|고객\s*(센터|상담)|효능\s*[·,]?\s*효과|보관\s*방법|내용량)/;
const NOT_ING = /^(해당\s*(사항)?\s*없음|대한민국|한국|상세\s*(페이지|설명)?\s*(참조|참고)|전성분|모든\s*성분)$/;
const trimEnd = t => { const m = t.match(END); return m && split(t.slice(0, m.index)).filter(known).length >= 2 ? t.slice(0, m.index) : t; };
/* 사전 기반 보정: 사전에 없는 이름은 자모 단위로 가장 가까운 표준명으로 바꿈 */
const JA = s => { let o = ''; for (const c of s) { const k = c.charCodeAt(0) - 0xAC00; o += k >= 0 && k < 11172 ? String.fromCharCode(0x1100 + (k / 588 | 0), 0x1161 + ((k % 588) / 28 | 0)) + (k % 28 ? String.fromCharCode(0x11A7 + k % 28) : '') : c; } return o; };
const lev = (a, b, cap) => { if (Math.abs(a.length - b.length) > cap) return cap + 1; let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const c = [i]; let m = i; for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (c[j] < m) m = c[j]; } if (m > cap) return cap + 1; p = c; } return p[b.length]; };
/* 쉬운 설명이 있는 흔한 성분은 넉넉하게, 나머지는 엄격하게 고침. '○○추출물'처럼 뒷말이 같으면 앞이름만 비교해 다른 식물로 바뀌지 않게 함 */
const TAIL = /(발효여과물|발효용해물|발효물|추출물|오일|버터|왁스|가루)$/;
let KO = null;
const fix = items => {
  if (!KO) { const S = new Map(); N.forEach(v => v[0] && HG.test(v[0]) && S.set(v[0], 0)); D.forEach(x => S.set(x[0], 1)); KO = [...S].map(([n, easy]) => { const k = norm(n), t = (k.match(TAIL) || [''])[0]; return { n, easy, t, j: JA(k), js: JA(k.slice(0, k.length - t.length)) }; }); }
  let fixed = 0; const bad = [];
  const out = items.map(raw => {
    const nm = clean(raw), k = norm(nm);
    if (!k || M.has(k) || N.has(k) || A.has(k)) return raw;
    const t = (k.match(TAIL) || [''])[0], j = JA(k), js = JA(k.slice(0, k.length - t.length)); let best = null, tie = false;
    for (const c of KO) {
      const same = t && c.t === t, a = same ? js : j, b = same ? c.js : c.j, cap = a.length < 8 ? 1 : Math.max(2, Math.floor(a.length * (c.easy ? .25 : .16)));
      const lim = best ? Math.min(cap, best.d) : cap; if (Math.abs(a.length - b.length) > lim) continue;
      const d = lev(a, b, lim); if (d > lim) continue;
      if (!best || d < best.d || (d === best.d && c.easy > best.easy)) { best = { n: c.n, d, easy: c.easy }; tie = false; } else if (d === best.d && c.easy === best.easy) tie = true;
    }
    if (best && !tie) { fixed++; return raw.replace(nm, best.n); }
    bad.push(nm); return raw;
  });
  return { text: out.join(', '), fixed, bad };
};
/* 작은 캡처는 글자가 작아 오인식이 많음 → 2~3배 키우고 흑백으로 바꿔서 읽음 */
const prep = file => new Promise(ok => { const im = new Image(); im.onload = () => { const sc = Math.min(3, Math.max(1, 2000 / im.width)); const c = document.createElement('canvas'); c.width = im.width * sc; c.height = im.height * sc; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.filter = 'grayscale(1) contrast(1.4)'; g.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(im.src); c.toBlob(b => ok(b || file), 'image/png'); }; im.onerror = () => ok(file); im.src = URL.createObjectURL(file); });
const ocr = async (file, ta, st) => {
  if (!file || !/^image\//.test(file.type)) { st.textContent = '이미지 파일만 읽을 수 있어요.'; return; }
  st.textContent = '사진 인식 준비 중… (처음 한 번은 조금 걸려요)';
  try {
    const [T5, img] = await Promise.all([loadTes(), prep(file), ready()]);
    const r = await T5.recognize(img, 'kor', { logger: m => { if (m.status === 'recognizing text') st.textContent = '사진 인식 중… ' + Math.round(m.progress * 100) + '%'; } });
    const t = trimEnd(tidy(pick(r.data))).replace(/\s*[\(\[](?=[^가-힣]*\d)(?:[\d.A-Za-z%|\[\] ]|,(?=\d))*[\)\]]?/g, '');
    if (!t) { st.textContent = '글자를 찾지 못했어요. 전성분 부분만 밝게 찍어 주세요.'; return; }
    const f = fix(t.split(/(?<!\d),|,(?!\d)/).map(x => x.trim()).filter(x => x && !NOT_ING.test(x)).map(x => x.replace(/([가-힣])\s+(?=[가-힣])/g, '$1')));
    ta.value = f.text; ta.dispatchEvent(new Event('input')); ta.focus();
    st.textContent = '인식 완료' + (f.fixed ? ` · ${f.fixed}개는 사전 이름으로 자동 보정` : '') + (f.bad.length ? ` · 확인해 주세요: ${f.bad.slice(0, 3).join(', ')}${f.bad.length > 3 ? ` 외 ${f.bad.length - 3}개` : ''}` : ' · 결과를 한 번 확인해 주세요');
  } catch (e) { st.textContent = '사진 인식을 불러오지 못했어요. 글자로 붙여넣어 주세요.'; }
};
const bindOcr = (ta, st, pasteBtn, fileInput) => {
  if (!ta) return;
  fileInput && fileInput.addEventListener('change', e => { const f = e.target.files && e.target.files[0]; if (f) ocr(f, ta, st); e.target.value = ''; });
  ta.addEventListener('paste', e => { const it = [...(e.clipboardData?.items || [])].find(i => i.type.startsWith('image/')); if (it) { e.preventDefault(); ocr(it.getAsFile(), ta, st); } });
  pasteBtn && pasteBtn.addEventListener('click', async () => {
    try { const items = await navigator.clipboard.read(); for (const i of items) { const t = i.types.find(x => x.startsWith('image/')); if (t) { const b = await i.getType(t); ocr(new File([b], 'clip', { type: t }), ta, st); return; } } st.textContent = '복사된 이미지가 없어요. 사진을 복사한 뒤 다시 눌러 주세요.'; }
    catch (e) { st.textContent = '입력칸을 누르고 Ctrl+V(휴대폰은 길게 눌러 붙여넣기)로 사진을 붙여넣어 주세요.'; ta.focus(); }
  });
};

/* ---------- 입력칸 공통: 사진 버튼, 'n개 입력됨', 촬영 안내 창 ---------- */
const bindInput = (id, clearMsg) => {
  const ta = $(id), n = $(id + 'n'), f = $(id + 'f');
  bindOcr(ta, $(id + 's'), $(id + 'p'), f);
  f.closest('label').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f.click(); } });
  ta.addEventListener('input', () => { const c = split(ta.value).length; n.textContent = c ? c + '개 입력됨' : ''; clearMsg(); });
  return ta;
};
const initPhotoGuide = () => { const d = document.querySelector('dialog.gd'); if (!d) return; document.querySelector('.gd-o').onclick = () => d.showModal(); d.querySelector('.gd-x').onclick = () => d.close(); d.addEventListener('click', e => { if (e.target === d) d.close(); }); };

/* ---------- 전성분 분석 ---------- */
const initCheck = () => {
  const res = $('outA'); if (!res) return;
  const msg = $('msgA'), ta = bindInput('inA', () => msg.textContent = ''), q = s => res.querySelector(s);
  let rows = [], tab = '전체';
  const draw = () => {
    q('.tabs').innerHTML = TABS.map(t => tabBtn(t, t === tab, rows.filter(x => inTab(x, t)).length)).join('');
    q('.rows').innerHTML = rows.map((x, i) => inTab(x, tab) ? `<li>${row(x, 'inf' + i, { no: i + 1 })}</li>` : '').join('') || '<li class="none">해당하는 성분이 없어요.</li>';
  };
  bindRows(q('.rows')); bindTabs(q('.tabs'), t => { tab = t; draw(); });
  $('goA').onclick = () => ready().then(() => {
    const a = analyze(ta.value); if (!a.length) { msg.textContent = '전성분을 먼저 넣어 주세요.'; return; }
    msg.textContent = ''; track(a); rows = a; tab = '전체';
    q('.sum').innerHTML = summary(a).map(([k, v, h], i) => { const z = !h.length; return `<div class="${z ? 'z' : ''}">${sumImg(i, z, 72)}<dt>${k}</dt><dd class="v">${esc(v).replace(/ /g, '\u00a0').replace(/·/g, '·<br>')}</dd><dd class="h">${z ? '해당 성분이 없어요' : esc(h[0]) + (h.length > 1 ? ` 외 ${h.length - 1}개` : '')}</dd></div>`; }).join('');
    draw(); reveal(res);
  });
  const p = new URLSearchParams(location.search).get('i'); if (p) { ta.value = p; ta.dispatchEvent(new Event('input')); $('goA').click(); }
};

/* ---------- 비교하기 ---------- */
const initCompare = () => {
  const res = $('outC'); if (!res) return;
  const msg = $('msgC'), clear = () => msg.textContent = '', A1 = bindInput('cA', clear), B1 = bindInput('cB', clear), q = s => res.querySelector(s);
  let P = [[], []], tab = '전체';
  const cell = (x, p) => x ? `<div class="cl">${row(x.x, 'c' + p + x.i, { no: x.i + 1 })}</div>` : '<div class="cl"></div>';
  const draw = () => {
    q('.tabs').innerHTML = TABS.map(t => tabBtn(t, t === tab)).join('');
    const L = P.map(a => a.map((x, i) => ({ x, i })).filter(o => inTab(o.x, tab)));
    q('.pairs').innerHTML = Array.from({ length: Math.max(L[0].length, L[1].length, 1) }, (_, i) => `<li>${L.map((l, p) => i === 0 && !l.length ? '<div class="cl none">해당하는 성분이 없어요.</div>' : cell(l[i], p)).join('')}</li>`).join('');
  };
  bindRows(q('.pairs')); bindTabs(q('.tabs'), t => { tab = t; draw(); });
  q('.ab').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; res.dataset.show = b.dataset.p; res.querySelectorAll('.ab [data-p]').forEach(k => k.setAttribute('aria-pressed', k === b)); });
  $('goC').onclick = () => ready().then(() => {
    const a = analyze(A1.value), b = analyze(B1.value); if (!a.length || !b.length) { msg.textContent = '두 제품의 전성분을 모두 넣어 주세요.'; return; }
    msg.textContent = ''; track(a.concat(b)); P = [a, b]; tab = '전체';
    const S = P.map(summary);
    q('.vs tbody').innerHTML = S[0].map(([k], i) => `<tr><th scope="row"><span>${sumImg(i, S.every(s => !s[i][2].length), 44)}${k}</span></th>${S.map(s => `<td${s[i][2].length ? '' : ' class="z"'}>${sumVal(s[i][1])}</td>`).join('')}</tr>`).join('');
    draw(); reveal(res);
  });
};

/* 등록된 성분 수: 화면에 보일 때 한 번, 0에서 실제 개수까지 1.4초 동안 올라감 */
const countUp = (e, end) => {
  const m = matchMedia('(prefers-reduced-motion: reduce)'), f = n => n.toLocaleString('ko-KR');
  e.textContent = f(end);
  if (m.matches || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(x => {
    if (!x.some(i => i.isIntersecting)) return;
    io.disconnect(); e.style.minWidth = e.getBoundingClientRect().width + 'px'; let s = null;
    requestAnimationFrame(function go(t) { if (s === null) s = t; const p = m.matches ? 1 : Math.min((t - s) / 1400, 1); e.textContent = f(Math.round(end * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(go); else e.style.minWidth = ''; });
  });
  io.observe(e);
};

/* ---------- 성분사전 ---------- */
const initDict = () => {
  const q = $('dq'); if (!q) return;
  const CATS = ['전체', '유기자차', '무기자차', '각질 케어', FN, '비타민', '히알루론산', '세라마이드', '펩타이드', '시카', '발효 유래', '콜라겐', '실리콘'], box = $('drows');
  let cat = '전체', wait;
  const draw = () => ready().then(() => {
    $('dtabs').innerHTML = CATS.map(c => tabBtn(c, c === cat)).join('');
    const s = norm(q.value), sort = $('dsort').value;
    const L = D.filter(e => (cat === '전체' || e[2].some(t => tagOf(t)[0] === cat)) && (!s || norm(e[0]).includes(s) || norm(e[1]).includes(s)));
    L.sort((x, y) => sort === 'en' ? String(x[1]).localeCompare(String(y[1])) : sort === 'rev' ? y[0].localeCompare(x[0], 'ko') : x[0].localeCompare(y[0], 'ko'));
    const X = L.map(e => ({ raw: e[0], e, n: N.get(norm(e[0])), r: null }));
    if (s && cat === '전체') {
      const seen = new Set(L.map(e => e[0])); let more = 0;
      for (const v of new Set(N.values())) { if (more >= 40) break; if (!seen.has(v[0]) && !M.has(norm(v[0])) && (norm(v[0]).includes(s) || norm(v[1]).includes(s))) { X.push({ raw: v[0], e: undefined, n: v, r: rb(v[0]) }); more++; } }
    }
    box.innerHTML = X.map((x, i) => `<li>${row(x, 'd' + i, { eng: true })}</li>`).join('') || '<li class="none">찾는 성분이 없어요. 철자를 바꿔 보거나 영문명으로 찾아보세요.</li>';
    /* 1.5초 동안 더 치지 않으면: 이름이 딱 맞거나 결과가 3개 이하일 때 설명 없는 성분을 보강 목록에 올림 */
    clearTimeout(wait);
    const none = X.filter(x => !x.e), hit = none.filter(x => norm(x.n[0]) === s || norm(x.n[1]) === s);
    if (s.length > 1 && none.length && (hit.length || X.length <= 3)) wait = setTimeout(() => ask((hit.length ? hit : none).map(x => x.n[0])), 1500);
  });
  bindRows(box); bindTabs($('dtabs'), t => { cat = t; draw(); });
  box.addEventListener('click', e => { const b = e.target.closest('button.rw'), n = b && b.querySelector('.nm b').textContent; if (n && !M.has(norm(n)) && !D.some(e => N.get(norm(e[0])) === N.get(norm(n)))) ask([n]); });
  q.addEventListener('input', draw); $('dform').addEventListener('submit', e => { e.preventDefault(); if (!q.value.trim()) q.focus(); draw(); }); $('dsort').addEventListener('change', draw);
  const p = new URLSearchParams(location.search).get('q'); if (p) q.value = p;
  draw(); ready().then(() => countUp($('dtotal'), D.length));
};

/* ---------- 홈: 성분 이름을 누르면 쉬운 풀이, 검색은 성분사전으로 ---------- */
const initHome = () => {
  const f = $('homeSearch'); if (!f) return;
  f.addEventListener('submit', e => { e.preventDefault(); const v = $('homeQ').value.trim(); location.href = ROOT + 'dict.html' + (v ? '?q=' + encodeURIComponent(v) : ''); });
  const box = document.querySelector('.names'), out = $('hOut'), map = easy().then(E => new Map(E.map(x => [x.name, x])));
  box.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (!b) return;
    box.querySelectorAll('[data-n]').forEach(k => k.setAttribute('aria-pressed', k === b));
    map.then(m => { const x = m.get(b.dataset.n); if (!x || b.getAttribute('aria-pressed') !== 'true') return;
      const o = { e: [x.name, x.eng, x.tags, x.warn, x.notes, x.role || ''] };
      out.innerHTML = `<p class="n">${esc(x.name)}</p><p class="t">${esc(x.notes.join(' '))}</p><p class="role">${esc(x.role)}</p>${notesOf(o).filter(n => n[0] === '주의').map(n => noteHtml(n, 'p')).join('')}`; }); });
};

/* ---------- 가이드: 주제 탭, 글 목차 ---------- */
const initGuides = () => {
  const P = document.querySelector('.gl'); if (!P) return;
  const f = P.querySelector('.feat'), L = [...P.querySelectorAll('.grs .gr')];
  bindTabs(P.querySelector('.tabs'), t => { P.querySelectorAll('[data-t]').forEach(k => k.setAttribute('aria-pressed', k.dataset.t === t)); f.hidden = t !== '전체'; L.forEach(a => a.hidden = t === '전체' ? a.classList.contains('f0') : a.dataset.c !== t); });
};
const initToc = () => {
  const L = [...document.querySelectorAll('.toc a')]; if (!L.length) return;
  const H = L.map(a => document.querySelector(a.getAttribute('href'))), root = document.documentElement; let hold = 0, t;
  const set = n => L.forEach((a, i) => i === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  const look = () => { let n = 0; H.forEach((h, i) => { if (h.getBoundingClientRect().top <= 140) n = i; }); if (root.scrollTop > 0 && root.scrollTop + innerHeight >= root.scrollHeight - 4) n = L.length - 1; set(n); };
  addEventListener('scroll', () => { if (hold) { clearTimeout(t); t = setTimeout(() => hold = 0, 150); } else look(); }, { passive: true });
  L.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); set(i); hold = 1; clearTimeout(t); t = setTimeout(() => hold = 0, 400); history.replaceState(null, '', a.getAttribute('href')); H[i].scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }));
  look();
};

/* ---------- 예전 주소(#check 등) 이어 주기 ---------- */
const OLD = { check: 'check.html', compare: 'compare.html', dict: 'dict.html', guide: 'guide.html', about: 'about.html', privacy: 'privacy.html', terms: 'terms.html', notice: 'notice.html', contact: 'contact.html', admin: 'admin.html' };
const h = location.hash.slice(1); if (h && (OLD[h] || /^g\d+$/.test(h)) && !document.getElementById(h)) location.replace(ROOT + (OLD[h] || 'guide/' + h + '.html'));

document.querySelectorAll('.disc').forEach(e => e.textContent = DISC);
initPhotoGuide(); initCheck(); initCompare(); initDict(); initGuides(); initToc(); initHome();
})();

/* 모바일: 로고 줄이 올라가 숨은 상태에서 메뉴를 누르면 새 페이지도 같은 상태로 연다 (메뉴가 48px 내려왔다 붙는 움직임 방지) */
document.querySelectorAll('header nav a').forEach(a => a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; try { scrollY >= 48 ? sessionStorage.setItem('nav', 1) : sessionStorage.removeItem('nav'); } catch (x) {} }));
document.addEventListener('touchstart', () => {}, { passive: true }); /* iOS에서 누르는 동안 색(:active)이 보이게 함 */
