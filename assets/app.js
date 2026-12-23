/* 성분렌즈 공통 스크립트 — 데이터 불러오기, 분석, 비교, 사전, 사진 인식 */
(() => {
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').replace(/[\s()·\-]/g, '').toLowerCase();
const pad = n => String(n).padStart(2, '0');
const ROOT = document.documentElement.dataset.root || '';
window.SL = { $, esc, norm };

const DISC = '이 결과의 성분 설명은 일반적인 정보 제공을 위한 것이며 의학적 진단·치료·조언이 아니에요. 제품의 성분과 함량은 바뀔 수 있으니 구매 전 제품 라벨을 확인하세요. 피부에 이상 반응이 있으면 사용을 중단하고 전문가와 상담하세요.';

/* ---------- 데이터 ---------- */
const M = new Map(), N = new Map(), A = new Map();
let D = [], DEF = null;
const ready = Promise.all([
  fetch(ROOT + 'data/easy.json').then(r => r.json()),
  fetch(ROOT + 'data/names.json').then(r => r.ok ? r.json() : []).catch(() => []),
  fetch(ROOT + 'data/alias.json').then(r => r.json()).catch(() => ({}))
]).then(([e, n, al]) => {
  Object.entries(al).forEach(([a, t]) => A.set(norm(a), t));
  D = e.map(x => [x.name, x.eng, x.tags, x.warn, x.notes, x.role || '']);
  D.forEach(x => { M.set(norm(x[0]), x); if (x[1]) M.set(norm(x[1]), x); });
  n.forEach(r => { const v = [r[0], r[1], r[2], r[3]]; N.set(norm(r[0]), v); if (r[1]) N.set(norm(r[1]), v); if (r[2]) r[2].split(/[,;]/).forEach(y => y.trim() && N.set(norm(y), v)); });
});
const loadDef = () => DEF || (DEF = fetch(ROOT + 'data/defs.json').then(r => r.json()).catch(() => ({})));

/* ---------- 분석 ---------- */
const clean = r => r.replace(/[\(（\[]\s*[\d.,]+\s*(ppm|ppb|%|mg|g|ml|iu)?\s*[\)）\]]/gi, '').replace(/\s*[\d.,]+\s*(ppm|ppb|%)\s*$/i, '').replace(/^[\s*·\-]+|[\s*]+$/g, '').replace(/^(전성분|성분)\s*[:：]\s*/, '').trim();
const split = t => t.split(/(?<!\d),|,(?!\d)|[\n，]/).map(clean).filter(Boolean);
const RULES = [[/하이알루로/, '히알루론산 계열'], [/발효/, '발효 유래'], [/(실록세인|실록산|메티콘)/, '실리콘'], [/세라마이드/, '세라마이드'], [/펩타이드/, '펩타이드'], [/(병풀|센텔라|마데카|아시아티)/, '시카'], [/콜라겐/, '콜라겐'], [/레티닐|레티날/, '비타민A'], [/토코페/, '비타민E'], [/아스코빅|아스코빌/, '비타민C']];
const rb = k => RULES.filter(([re]) => re.test(k)).map(r => r[1]);
const resolve = r => { const k = norm(r); const a = A.get(k); return a ? norm(a) : k; };
const analyze = t => split(t).map(raw => { const k = resolve(raw); const n = N.get(k); const e = M.get(k) || (n && M.get(norm(n[0]))); return { raw, e, n, r: !e && n ? rb(n[0]) : null }; });
const T = x => x.e ? x.e[2] : x.r || [];
const W = x => x.e ? x.e[3] : [];
const nm = x => x.n ? x.n[0] : x.e ? x.e[0] : x.raw;
const en = x => (x.e && x.e[1]) || (x.n && x.n[1]) || '';
const key = x => norm(x.n ? x.n[0] : x.raw);

/* 제품 종류 자동 판단: 자외선 차단 성분 → 선크림 / 앞 5개 안에 세정 성분 → 세정 제품 / 그 외 기초 */
const isSil = x => /실리콘/.test((x.e && x.e[5]) || '') || T(x).includes('실리콘');
const isWash = x => /세정/.test((x.e && x.e[5]) || '');
const isPig = x => /^색소/.test((x.e && x.e[5]) || '') || /산화철|^씨아이\d|^CI ?\d/.test(nm(x));
const kindOf = a => a.filter(isPig).length >= 2 ? 'base' : a.some(x => T(x).includes('유기자차') || T(x).includes('무기자차')) ? 'sun' : a.slice(0, 5).some(isWash) ? 'wash' : 'care';
const KIND = { base: '베이스 메이크업', sun: '선크림', wash: '세정 제품', care: '기초 제품' };
const summary = (a, kind = kindOf(a)) => {
  const has = k => a.some(x => T(x).includes(k)), w = k => a.filter(x => W(x).includes(k)).length, n = f => (c => c ? c + '개' : '없음')(a.filter(f).length);
  const sun = has('무기자차') && has('유기자차') ? '혼합자차' : has('무기자차') ? '무기자차' : has('유기자차') ? '유기자차' : '없음';
  const acids = ['AHA', 'BHA', 'PHA', 'LHA'].filter(has);
  /* 기능성 원료: 식약처 고시 원료 기준 (주름 개선·미백·자외선 차단) */
  const WH = ['나이아신아마이드', '알부틴', '닥나무추출물', '유용성감초추출물', '에칠아스코빌에텔', '3-O-에틸아스코빅애씨드', '마그네슘아스코빌포스페이트', '아스코빌글루코사이드', '아스코빌테트라이소팔미테이트', '알파-비사보롤', '비사보롤', '나이아신아마이드'];
  const WR = ['아데노신', '레티놀', '레티닐팔미테이트', '폴리에톡실레이티드레틴아마이드'];
  const has1 = L => a.some(x => L.includes(nm(x))), wash = kindOf(a) === 'wash';
  const fn = [has1(WR) && '주름 개선', has1(WH) && '미백', sun !== '없음' && '자외선 차단'].filter(Boolean);
  const cnt = k => w(k) ? w(k) + '개' : '없음';
  const I = {
    sun: ['자외선 차단 방식', sun], org: ['유기자차 성분', n(x => T(x).includes('유기자차'))], inorg: ['무기자차 성분', n(x => T(x).includes('무기자차'))],
    wash: ['세정 성분', n(isWash)], acid: ['각질 케어 성분', acids.join('·') || '없음'], fn: ['기능성 원료', fn.join('·') || '없음'],
    frag: ['알레르기 유발 성분', cnt('알레르기 유발 성분')], eth: ['에탄올(알코올)', w('에탄올(알코올)') ? '있음' : '없음'],
    fer: ['발효 유래 성분', n(x => T(x).includes('발효 유래'))], desc: ['설명이 있는 성분', a.filter(x => x.e).length + ' / ' + a.length] };
  const SET = ['sun', 'acid', 'fn', 'frag', 'fer']; // 모든 제품에 같은 칸
  return SET.map(k => I[k]);
};

const CLS = [['보습', /(글리세린|글라이콜|다이올|하이알루로|베타인|판테놀|솔비톨|트레할|우레아|피씨에이|폴리글루타|자일리|알란토인|세라마이드|꿀|락테이트|이노시톨|에리스리톨|글루코오스|프룩토|수크로|베타-글루칸|엑토인|세린|글라이신|알지닌|만니톨|라피노오스|사카라이드)/], ['유분', /(오일|버터|왁스|스쿠알|트라이글리세라이드|팔미테이트|미리스테이트|카보네이트|벤조에이트|헥사노에이트|헵타노에이트|헥사데칸|도데케인|도데칸|폴리데센|다이데센|아이소부텐|폴리부텐|페트롤라|세틸알코올|스테아릴알코올|세테아릴알코올|베헤닐알코올|아라키딜알코올|올레일알코올|실록세인|실록산|메티콘|세레신|라놀린|트라이에틸헥사노인|말레이트|도데칸올)/], ['활성', /(펩타이드|레티|아스코|나이아신|아데노신|살리실|글라이콜릭|락틱애씨드|만델릭|글루코노락톤|락토바이오닉|병풀|마데카|아시아티|알부틴|트라넥사믹|토코페|바쿠치올|유비퀴논|레스베라|페룰릭|글루타티온|디엔에이)/]];
const cls = x => { const n = nm(x), t = [...T(x), ...W(x)]; const o = CLS.filter(([, re]) => re.test(n)).map(c => c[0]); if (t.includes('기능성 원료') && !o.includes('활성')) o.push('활성'); if ((t.includes('알레르기 유발 성분') || /착향/.test((x.e && x.e[5]) || '')) && !o.includes('향')) o.push('향'); return o; };
const ROLE = { 수분: '보습·기제', 보습: '보습·기제', 유분: '유분·실리콘', 활성: '기능·활성', 향: '향' };

const track = a => { try { const items = a.filter(x => !x.e).map(x => x.n ? { name: x.n[0], kind: 'none' } : { name: x.raw, kind: 'unknown' }); fetch(ROOT + 'api/miss', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items }) }).catch(() => {}); } catch (e) {} };

/* ---------- 공통 조각 ---------- */
const badge = (t, warn) => `<span class="inline-flex items-center h-6 px-gutter-sm border rounded-sm font-label text-label-sm leading-none whitespace-nowrap ${warn ? 'border-light-error text-light-error bg-light-surface-container-lowest' : 'border-light-outline-variant text-light-secondary bg-light-surface-container-low'}">${esc(t)}</span>`;
/* 태그 묶음: 비타민A·B5·C·E → 비타민, AHA·BHA·PHA·LHA → 각질 케어, 히알루론산 두 종류 → 히알루론산 (성분사전 탭 기준) */
const grp = t => /^비타민/.test(t) ? '비타민' : /^[ABPL]HA$/.test(t) ? '각질 케어' : /히알루론산/.test(t) ? '히알루론산' : t;
const sub = t => /^비타민(.+)/.test(t) ? t.replace('비타민', '') : /^[ABPL]HA$/.test(t) ? t : t === '저분자 히알루론산' ? '저분자' : '';
const tagB = t => sub(t) ? `<span class="inline-flex items-center gap-1 h-6 px-gutter-sm border border-light-outline-variant rounded-sm bg-light-surface-container-low font-label text-label-sm leading-none text-light-secondary whitespace-nowrap">${esc(grp(t))}<span class="font-mono text-label-sm text-light-on-surface-variant">${esc(sub(t))}</span></span>` : badge(t);
const badges = x => { const tt = T(x); return [...tt.filter(t => !(t.endsWith(' 계열') && tt.some(o => o !== t && o.includes(t.replace(' 계열', ''))))).map(tagB)].join(' '); };
/* 역할 한 줄(굵은 글자). 같은 말이 태그에도 있으면 태그 쪽을 숨겨 한 번만 보이게 함 */
const WARN = { '알레르기 유발 성분': 1 };
/* 주의(식약처 고시 근거) / 참고(공개 연구 근거) 안내 */
const FA = /(라우릭|미리스틱|팔미틱|스테아릭|올레익|리놀레익|리놀레닉|아라키딕|베헤닉|아이소스테아릭)애씨드|(라우레이트|미리스테이트|팔미테이트|스테아레이트|올리에이트|리놀리에이트|베헤네이트|아이소스테아레이트|코코에이트|올리베이트)$|폴리솔베이트|(오일|버터|왁스|밀납|라놀린)$/;
const FA_NOT = /마이크로크리스탈린|파라핀|오조케라이트|세레신|폴리에틸렌|카프릴|카프릭|스쿠알|미네랄오일|유동파라핀|페트롤라|하이드록시|하이드로제네이티드캐스터|메티콘|실록|향|에센셜/;
const malCheck = x => { const n = nm(x); return FA.test(n) && !FA_NOT.test(n) && !/착향/.test((x.e && x.e[5]) || ''); };
const NOTE_LINE = (lv, t) => `<span class="block mt-1 font-body text-label-sm ${lv === '주의' ? 'text-light-error' : 'text-light-on-surface-variant'}"><b class="font-label">${lv}</b> · ${t}</span>`;
const warnText = x => { const o = [];
  if (W(x).includes('알레르기 유발 성분')) o.push(NOTE_LINE('주의', '식약처가 정한 알레르기 유발 성분이에요. 일정 함량을 넘으면 전성분에 따로 적어야 해요.'));
  if (T(x).includes('AHA')) o.push(NOTE_LINE('주의', 'AHA가 든 제품은 자외선 차단제를 함께 쓰도록 식약처 사용 주의사항에 정해져 있어요. 씻어 내는 제품은 제외예요.'));
  if (W(x).includes('EU 알레르기 표시 성분')) o.push(NOTE_LINE('참고', 'EU에서 알레르기 표시 대상으로 정한 향료 성분이에요. 일정 함량을 넘으면 전성분에 따로 적어야 해요.'));
  if (malCheck(x)) o.push(NOTE_LINE('참고', '탄소 12~24개 지방산 계열이라 말라세지아의 먹이가 될 수 있다고 알려진 성분이에요. 근거는 실험실 연구 수준이에요.'));
  return o.join(''); };
const roleText = r => r ? `<span class="block mb-0.5 font-body text-label-sm leading-tight font-normal text-light-outline">${esc(r)}</span>` : ''; // 역할: 이름·설명과 구분되게 작고 연한 글자로 한 줄
const inRole = (t, r) => !!r && norm(r).includes(norm(t));
const easyText = x => x.e ? roleText(x.e[5]) + x.e[4].map(esc).join(' ') + warnText(x) : x.n ? '<span class="text-light-outline">쉬운 설명 준비 중이에요. 눌러서 식약처 정보를 볼 수 있어요.</span>' : '<span class="text-light-error">식약처 목록에 없는 표기예요. 오타나 다른 이름일 수 있어요.</span>';
const detail = x => `<div class="flex flex-col gap-gutter-sm">${x.n ? `<p class="font-body text-body-md text-light-on-surface-variant"><b class="text-light-on-surface">식약처 정보</b> · 표준명 ${esc(x.n[0])}${x.n[1] ? ' · ' + esc(x.n[1]) : ''}</p><p class="mfdef font-body text-body-md text-light-on-surface-variant" data-k="${esc(x.n[0])}">정의 불러오는 중…</p>` : ''}</div>`;
const fillDefs = root => { const els = root.querySelectorAll('.mfdef:not([data-done])'); if (!els.length) return; loadDef().then(D2 => els.forEach(m => { m.dataset.done = 1; const d = D2[m.dataset.k] || ''; const ok = d && !/다음의 구조를 갖는|구조식/.test(d); m.textContent = ok ? '정의: ' + d.replace(/^이 원료는\s*/, '') : '식약처 정의가 따로 없어요.'; })); };
/* 오류 신고: 사이트 전체에 버튼 하나 (화면 오른쪽 아래) */
(() => {
  const b = document.createElement('div');
  b.innerHTML = `<button id="repBtn" type="button" aria-label="오류 신고" title="오류 신고" class="fixed right-3 bottom-3 sm:right-4 sm:bottom-4 z-40 inline-flex items-center justify-center gap-1.5 w-10 h-10 sm:w-auto sm:h-auto sm:px-gutter-md sm:py-gutter-sm bg-light-surface-container-lowest/90 border border-light-outline-variant sm:border-light-primary rounded-full sm:rounded-sm font-label text-label-sm text-light-on-surface-variant sm:text-light-primary hover:bg-light-primary hover:text-light-on-primary transition-colors"><span class="material-symbols-outlined text-[18px]" aria-hidden="true">flag</span><span class="hidden sm:inline">오류 신고</span></button>
<dialog id="repDlg" class="w-[min(92vw,420px)] p-0 border border-light-primary rounded-sm bg-light-surface-container-lowest backdrop:bg-black/30"><form method="dialog" id="repForm" class="p-gutter-lg flex flex-col gap-gutter-md">
<div class="flex items-center justify-between"><span class="font-headline text-headline-md">오류 신고</span><button value="x" aria-label="닫기" class="material-symbols-outlined text-[20px]">close</button></div>
<p class="font-body text-body-md text-light-on-surface-variant break-keep">틀린 설명, 잘못 인식된 성분, 화면 오류를 알려 주세요. 지금 보고 있는 페이지 주소가 함께 전달돼요.</p>
<label class="flex flex-col gap-1 font-label text-label-sm">성분 이름 (선택)<input id="repName" maxlength="80" class="h-10 border border-light-outline-variant rounded-sm px-gutter-sm font-body text-body-md"></label>
<label class="flex flex-col gap-1 font-label text-label-sm">내용<textarea id="repMsg" required maxlength="300" rows="4" class="border border-light-outline-variant rounded-sm p-gutter-sm font-body text-body-md"></textarea></label>
<p id="repSt" class="font-body text-label-sm text-light-on-surface-variant" role="status"></p>
<button id="repGo" value="go" class="h-11 bg-light-primary text-light-on-primary rounded-sm font-label text-label-lg hover:bg-light-secondary">보내기</button></form></dialog>`;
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
/* 사전 기반 보정: 사전에 없는 이름은 자모 단위로 가장 가까운 표준명으로 바꿈 */
const JA = s => { let o = ''; for (const c of s) { const k = c.charCodeAt(0) - 0xAC00; o += k >= 0 && k < 11172 ? String.fromCharCode(0x1100 + (k / 588 | 0), 0x1161 + ((k % 588) / 28 | 0)) + (k % 28 ? String.fromCharCode(0x11A7 + k % 28) : '') : c; } return o; };
const lev = (a, b, cap) => { if (Math.abs(a.length - b.length) > cap) return cap + 1; let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const c = [i]; let m = i; for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (c[j] < m) m = c[j]; } if (m > cap) return cap + 1; p = c; } return p[b.length]; };
let KO = null;
const fix = items => {
  if (!KO) { const S = new Set(); D.forEach(x => S.add(x[0])); N.forEach(v => v[0] && HG.test(v[0]) && S.add(v[0])); KO = [...S].map(n => [n, JA(norm(n))]); }
  let fixed = 0, bad = 0;
  const out = items.map(raw => {
    const nm = clean(raw); const k = norm(nm);
    if (!k || M.has(k) || N.has(k) || A.has(k)) return raw;
    const j = JA(k), cap = Math.max(2, Math.floor(j.length * 0.25)); let best = null, bd = cap + 1;
    for (const [n, jn] of KO) { if (Math.abs(jn.length - j.length) > bd) continue; const d = lev(j, jn, bd); if (d < bd) { bd = d; best = n; if (!d) break; } }
    if (best) { fixed++; return raw.replace(nm, best); }
    bad++; return raw;
  });
  return { text: out.join(', '), fixed, bad };
};
/* 작은 캡처는 글자가 작아 오인식이 많음 → 2~3배 키우고 흑백으로 바꿔서 읽음 */
const prep = file => new Promise(ok => { const im = new Image(); im.onload = () => { const sc = Math.min(3, Math.max(1, 2000 / im.width)); const c = document.createElement('canvas'); c.width = im.width * sc; c.height = im.height * sc; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.filter = 'grayscale(1) contrast(1.4)'; g.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(im.src); c.toBlob(b => ok(b || file), 'image/png'); }; im.onerror = () => ok(file); im.src = URL.createObjectURL(file); });
const ocr = async (file, ta, st) => {
  if (!file || !/^image\//.test(file.type)) { st.textContent = '이미지 파일만 읽을 수 있어요.'; return; }
  st.textContent = '사진 인식 준비 중… (처음 한 번은 조금 걸려요)';
  try {
    const [T5, img] = await Promise.all([loadTes(), prep(file), ready]);
    const r = await T5.recognize(img, 'kor', { logger: m => { if (m.status === 'recognizing text') st.textContent = '사진 인식 중… ' + Math.round(m.progress * 100) + '%'; } });
    const t = tidy(r.data.text || '').replace(/\s*[\(\[](?=[^가-힣]*\d)(?:[\d.A-Za-z%|\[\] ]|,(?=\d))*[\)\]]?/g, '');
    if (!t) { st.textContent = '글자를 찾지 못했어요. 전성분 부분만 밝게 찍어 주세요.'; return; }
    const f = fix(t.split(/(?<!\d),|,(?!\d)/).map(x => x.trim()).filter(Boolean));
    ta.value = f.text; ta.focus();
    st.textContent = '인식 완료' + (f.fixed ? ` · ${f.fixed}개는 사전 이름으로 자동 보정` : '') + (f.bad ? ` · ${f.bad}개는 못 알아봤어요. 확인 후 고쳐 주세요` : ' · 결과를 한 번 확인해 주세요');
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

/* ---------- 분석 화면 ---------- */
const SAMPLES = {
  serum: '정제수, 부틸렌글라이콜, 나이아신아마이드, 글리세린, 판테놀, 마데카소사이드, 세라마이드엔피, 소듐하이알루로네이트, 카보머, 알지닌, 에틸헥실글리세린',
  sun: '정제수, 징크옥사이드, 사이클로헥사실록세인, 에칠헥실메톡시신나메이트, 프로판다이올, 티타늄디옥사이드, 판테놀, 토코페롤, 향료, 리모넨'
};
const initCheck = () => {
  const ta = $('inA'); if (!ta) return;
  bindOcr(ta, $('ocrA'), $('pasteA'), $('fileA'));
  document.querySelectorAll('[data-sample]').forEach(b => b.onclick = () => { ta.value = SAMPLES[b.dataset.sample]; $('goA').click(); });
  let rows = [], role = '전체';
  const draw = () => {
    const vis = rows.filter(x => role === '전체' || (role === '체크 필요' ? W(x).some(k => WARN[k]) : x.c.map(c => ROLE[c]).includes(role)));
    $('rowsA').innerHTML = vis.map(x => `<tr class="block md:table-row p-gutter-md md:p-0 hover:bg-light-surface-container-low cursor-pointer" data-i="${x.i}">
<td class="block md:table-cell pb-gutter-xs md:py-gutter-md md:px-0 md:text-center font-mono text-mono-sm text-light-on-surface-variant tabular-nums align-top"><span class="md:leading-6 md:inline-block">${pad(x.i + 1)}</span></td>
<td class="block md:table-cell py-gutter-xs md:py-gutter-md md:px-gutter-md align-top"><div class="flex flex-col"><span class="font-title text-title-md text-light-on-surface">${esc(nm(x))}</span><span class="font-mono text-mono-sm text-light-on-surface-variant">${esc(en(x))}</span></div></td>
<td class="block md:table-cell py-gutter-xs md:py-gutter-md md:px-gutter-md align-top"><div class="flex flex-wrap gap-gutter-xs">${badges(x) || '<span class="hidden md:inline font-label text-label-sm text-light-outline">—</span>'}</div></td>
<td class="block md:table-cell py-gutter-xs md:py-gutter-md md:px-gutter-md font-body text-body-md text-light-on-surface break-keep align-top">${easyText(x)}</td></tr>
<tr class="hidden bg-light-surface-container-low" data-d="${x.i}"><td colspan="4" class="block md:table-cell p-gutter-md">${detail(x)}</td></tr>`).join('') || '<tr><td colspan="4" class="p-gutter-md font-body text-body-md text-light-on-surface-variant">해당하는 성분이 없어요.</td></tr>';
  };
  $('rowsA').addEventListener('click', e => { const tr = e.target.closest('tr[data-i]'); if (!tr) return; const d = $('rowsA').querySelector(`tr[data-d="${tr.dataset.i}"]`); d.classList.toggle('hidden'); fillDefs(d); });
  $('tabsA').addEventListener('click', e => { const b = e.target.closest('[data-role]'); if (!b) return; role = b.dataset.role; tabs(); draw(); });
  const tabs = () => { const cnt = r => rows.filter(x => r === '전체' || (r === '체크 필요' ? W(x).some(k => WARN[k]) : x.c.map(c => ROLE[c]).includes(r))).length;
    $('tabsA').innerHTML = ['전체', '기능·활성', '보습·기제', '유분·실리콘', '체크 필요'].map(r => `<button role="tab" data-role="${r}" aria-selected="${r === role}" class="pb-gutter-sm border-b-2 ${r === role ? 'border-light-secondary text-light-secondary' : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'} font-label text-label-lg whitespace-nowrap">${r} (${cnt(r)})</button>`).join(''); };
  $('goA').onclick = () => ready.then(() => {
    const a = analyze(ta.value); if (!a.length) { $('ocrA').textContent = '전성분을 먼저 붙여넣어 주세요.'; return; }
    track(a); rows = a.map((x, i) => Object.assign(x, { i, c: cls(x) })); role = '전체';
    $('cntA').textContent = '총 ' + a.length + '개';
    $('sumA').innerHTML = summary(a).map(([k, v]) => `<div class="flex flex-col gap-gutter-xs"><dt class="font-label text-label-sm text-light-on-surface-variant">${k}</dt><dd class="font-title text-title-md ${v === '없음' ? 'text-light-on-surface-variant' : 'text-light-on-surface'} break-keep">${esc(v)}</dd></div>`).join('');
    $('outA').classList.remove('hidden'); tabs(); draw();
    $('outA').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });
  const q = new URLSearchParams(location.search).get('i'); if (q) { ta.value = q; $('goA').click(); }
};

/* ---------- 비교 화면 ---------- */
const initCompare = () => {
  const ta = $('cA'), tb = $('cB'); if (!ta) return;
  bindOcr(ta, $('ocrCA'), $('pasteCA'), $('fileCA')); bindOcr(tb, $('ocrCB'), $('pasteCB'), $('fileCB'));
  $('goC').onclick = () => ready.then(() => {
    const a = analyze(ta.value), b = analyze(tb.value); if (!a.length || !b.length) { $('ocrCB').textContent = '두 제품의 전성분을 모두 넣어 주세요.'; return; }
    track(a.concat(b));
    const ka = new Set(a.map(key)), kb = new Set(b.map(key));
    const kA = kindOf(a), kB = kindOf(b), kind = kA === kB ? kA : 'care';
    const KS = { base: ['자외선 차단', '보습', '유분', '실리콘', '색소', '향'], sun: ['유기자차', '무기자차', '보습', '유분', '향'], wash: ['세정', '보습', '유분', '향'], care: ['보습', '유분', '실리콘', '각질 케어', '기능성', '향'] };
    const IN = { '자외선 차단': x => T(x).includes('유기자차') || T(x).includes('무기자차'), 색소: isPig, 유기자차: x => T(x).includes('유기자차'), 무기자차: x => T(x).includes('무기자차'), 세정: isWash, 실리콘: isSil, '각질 케어': x => ['AHA', 'BHA', 'PHA', 'LHA'].some(t => T(x).includes(t)), 기능성: x => T(x).includes('기능성 원료'),
      보습: x => cls(x).includes('보습'), 유분: x => cls(x).includes('유분') && !((kind === 'care' || kind === 'base') && isSil(x)), 향: x => cls(x).includes('향') };
    const ks = KS[kind];
    const P = arr => Object.fromEntries(ks.map(k => [k, arr.map((x, i) => [x, i + 1]).filter(([x]) => IN[k](x))]));
    const pa = P(a), pb = P(b), mx = Math.max(1, ...ks.map(k => Math.max(pa[k].length, pb[k].length)));
    const pos = xs => xs.map(([x]) => esc(nm(x))).join(', ') || '없음';
    const LBL = { 보습: '수분을 붙잡는 성분', '자외선 차단': '유기자차·무기자차 성분', 색소: '피부톤 색을 내는 성분', 유분: kind === 'care' || kind === 'base' ? '오일·버터·왁스' : '오일·버터·실리콘 등', 실리콘: '매끄러운 사용감', '각질 케어': 'AHA·BHA·PHA·LHA', 기능성: '식약처 고시 기능성 원료', 향: '향료·알레르기 유발 향 성분', 유기자차: '자외선을 흡수하는 성분', 무기자차: '자외선을 막는 광물 성분', 세정: '씻어 내는 성분' };
    $('barsC').innerHTML = ks.map(k => { const kb2 = new Set(pb[k].map(([x]) => key(x))), ka2 = new Set(pa[k].map(([x]) => key(x)));
      return `<details class="group border-b border-light-outline-variant"><summary class="grid grid-cols-[1fr_104px_1fr] md:grid-cols-[1fr_200px_1fr] items-center gap-gutter-md py-gutter-md cursor-pointer list-none">
<div class="flex items-center justify-end gap-gutter-sm"><span class="font-mono text-mono-sm tabular-nums">${pa[k].length}개</span><div class="w-full max-w-[220px] h-2 bg-light-surface-container flex justify-end"><div class="h-2 bg-light-primary" style="width:${pa[k].length / mx * 100}%"></div></div></div>
<div class="flex flex-col items-center text-center break-keep"><span class="font-title text-title-md">${k}</span><span class="font-label text-label-sm text-light-on-surface-variant">${LBL[k]}</span></div>
<div class="flex items-center gap-gutter-sm"><div class="w-full max-w-[220px] h-2 bg-light-surface-container"><div class="h-2 bg-light-secondary" style="width:${pb[k].length / mx * 100}%"></div></div><span class="font-mono text-mono-sm tabular-nums">${pb[k].length}개</span></div></summary>
<div class="pb-gutter-md grid gap-gutter-xs font-body text-body-md text-light-on-surface-variant break-keep"><p><b class="text-light-on-surface">공통</b> · ${pos(pa[k].filter(([x]) => kb2.has(key(x))))}</p><p><b class="text-light-on-surface">A에만</b> · ${pos(pa[k].filter(([x]) => !kb2.has(key(x))))}</p><p><b class="text-light-on-surface">B에만</b> · ${pos(pb[k].filter(([x]) => !ka2.has(key(x))))}</p></div></details>`; }).join('');
    const sa = summary(a, kind), sb = summary(b, kind);
    $('chkC').innerHTML = sa.map((r, i) => `<tr class="border-b border-light-outline-variant ${r[1] !== sb[i][1] ? 'font-semibold' : ''}"><td class="py-gutter-sm px-gutter-md font-body text-body-md text-light-on-surface-variant">${r[0]}</td><td class="py-gutter-sm px-gutter-md font-body text-body-md">${esc(r[1])}</td><td class="py-gutter-sm px-gutter-md font-body text-body-md">${esc(sb[i][1])}</td></tr>`).join('');
    /* 상세 비교 칸: 성분명 + 오른쪽 태그 하나(비교 분류) + 쉬운 설명 한 줄. */
    const cell = (x, side) => x ? `<div class="flex flex-col gap-1"><div class="flex items-start justify-between gap-gutter-sm"><span class="font-title text-title-md text-light-on-surface break-keep">${esc(nm(x))}</span><span class="shrink-0 flex flex-wrap justify-end gap-1">${badges(x)}</span></div><span class="font-body text-body-md text-light-on-surface break-keep">${x.e ? roleText(x.e[5]) + x.e[4].map(esc).join(' ') + warnText(x) : x.n ? '쉬운 설명 준비 중이에요.' : '식약처 목록에 없는 표기예요.'}</span></div>` : '';
    const n = Math.max(a.length, b.length);
    $('rowsC').innerHTML = Array.from({ length: n }, (_, i) => `<tr class="block md:table-row border-b border-light-outline-variant"><td class="block md:table-cell md:w-14 px-gutter-md pt-gutter-md md:px-0 md:text-center md:py-gutter-md font-mono text-mono-sm text-light-on-surface-variant tabular-nums align-top"><span class="md:leading-6 md:inline-block">${pad(i + 1)}</span></td><td class="block md:table-cell px-gutter-md py-gutter-sm md:py-gutter-md align-top md:border-l md:border-light-outline-variant"><span class="md:hidden font-label text-label-sm text-light-on-surface-variant">제품 A · </span>${cell(a[i], kb)}</td><td class="block md:table-cell px-gutter-md py-gutter-sm md:py-gutter-md align-top md:border-l md:border-light-outline-variant"><span class="md:hidden font-label text-label-sm text-light-on-surface-variant">제품 B · </span>${cell(b[i], ka)}</td></tr>`).join('');
    $('nA').textContent = '총 ' + a.length + '개'; $('nB').textContent = '총 ' + b.length + '개';
    $('outC').classList.remove('hidden'); $('outC').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
};

/* ---------- 성분 사전 ---------- */
const initDict = () => {
  const q = $('dq'); if (!q) return;
  let cat = '전체';
  const CATS = ['전체', '유기자차', '무기자차', '각질 케어', '기능성 원료', '비타민', '히알루론산', '세라마이드', '펩타이드', '시카', '발효 유래', '콜라겐', '실리콘'];
  const tabs = () => $('dtabs').innerHTML = CATS.map(c => `<button role="tab" data-c="${c}" aria-selected="${c === cat}" class="pb-gutter-sm border-b-2 ${c === cat ? 'border-light-secondary text-light-secondary' : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'} font-label text-label-lg whitespace-nowrap">${c}</button>`).join('');
  const row = (n, e, tags, warn, text, extra) => `<tr class="block md:table-row p-gutter-md md:p-0 border-b border-light-outline-variant hover:bg-light-surface-container-low">
<td class="block md:table-cell md:py-gutter-md md:px-gutter-md align-top"><div class="flex flex-col"><span class="font-title text-title-md">${esc(n)}</span><span class="font-mono text-mono-sm text-light-on-surface-variant">${esc(e)}</span></div></td>
<td class="block md:table-cell py-gutter-xs md:py-gutter-md md:px-gutter-md align-top"><div class="flex flex-wrap gap-gutter-xs">${tags.filter(t => !(t.endsWith(' 계열') && tags.some(o => o !== t && o.includes(t.replace(' 계열', ''))))).map(tagB).join(' ')} ${warn.map(t => badge(t, 1)).join(' ')}</div></td>
<td class="block md:table-cell py-gutter-xs md:py-gutter-md md:px-gutter-md font-body text-body-md text-light-on-surface break-keep align-top">${text}${extra || ''}</td></tr>`;
  const draw = () => ready.then(() => {
    const s = norm(q.value), sort = $('dsort').value;
    let L = D.filter(e => (cat === '전체' || e[2].some(t => grp(t) === cat)) && (!s || norm(e[0]).includes(s) || norm(e[1]).includes(s)));
    L.sort((x, y) => sort === 'en' ? String(x[1]).localeCompare(String(y[1])) : sort === 'rev' ? y[0].localeCompare(x[0], 'ko') : x[0].localeCompare(y[0], 'ko'));
    let html = L.slice(0, 300).map(e => row(e[0], e[1], e[2], [], roleText(e[5]) + e[4].map(esc).join(' ') + warnText({ e }))).join('');
    if (s && cat === '전체') {
      const seen = new Set(L.map(e => e[0])), more = [];
      for (const v of new Set(N.values())) { if (more.length >= 40) break; if (!seen.has(v[0]) && (norm(v[0]).includes(s) || norm(v[1]).includes(s))) more.push(v); }
      html += more.map(v => { return row(v[0], v[1], rb(v[0]), [], '<span class="text-light-outline">쉬운 설명 준비 중이에요.</span>', `<p class="mfdef mt-gutter-xs" data-k="${esc(v[0])}"></p>`); }).join('');
    }
    $('drows').innerHTML = html || '<tr><td class="p-gutter-md font-body text-body-md text-light-on-surface-variant" colspan="3">찾는 성분이 없어요. 철자를 바꿔 보거나 영문명으로 찾아보세요.</td></tr>';
    $('dcount').textContent = L.length + ' / ' + D.length + ' 쉬운 설명';
    fillDefs($('drows'));
  });
  $('dtabs').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) { cat = b.dataset.c; tabs(); draw(); } });
  q.addEventListener('input', draw); $('dsort').addEventListener('change', draw);
  const p = new URLSearchParams(location.search).get('q'); if (p) q.value = p;
  tabs(); draw();
};

/* ---------- 가이드 목록 (홈·가이드) ---------- */
const initGuides = () => {
  const box = $('guideCards'); if (!box) return;
  fetch(ROOT + 'data/guides.json').then(r => r.json()).then(G => {
    let cat = '전체';
    const cats = ['전체', ...new Set(G.map(g => g.tag))];
    const limit = +box.dataset.limit || 99;
    const draw = () => {
      const L = G.filter(g => cat === '전체' || g.tag === cat).slice(0, limit);
      box.innerHTML = L.map((g, i) => `<a href="${ROOT}guide/${g.id}.html" class="group py-gutter-md md:py-gutter-lg border-b border-light-outline-variant flex flex-col gap-gutter-xs hover:bg-light-surface-container transition-colors duration-state-change">
<span class="font-label text-label-sm text-light-on-surface-variant">${esc(g.tag)}${g.draft ? ' · 초안' : ''}</span>
<h3 class="font-title text-title-md text-light-primary group-hover:text-light-secondary transition-colors break-keep">${esc(g.title)}</h3>
<p class="font-body text-body-md text-light-on-surface-variant break-keep">${esc(g.sum)}</p></a>`).join('');
      const t = $('guideTabs'); if (t) t.innerHTML = cats.map(c => `<button role="tab" data-c="${esc(c)}" aria-selected="${c === cat}" class="font-label text-label-lg border-b-2 pb-gutter-sm whitespace-nowrap ${c === cat ? 'text-light-secondary border-light-secondary' : 'text-light-on-surface-variant hover:text-light-primary border-transparent'}">${esc(c)}${c === '전체' ? ` (${G.length})` : ''}</button>`).join('');
    };
    const t = $('guideTabs'); t && t.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) { cat = b.dataset.c; draw(); } });
    const f = $('guideFeat'); if (f && G[0]) { const g = G[0]; f.innerHTML = `<span class="font-label text-label-sm text-light-on-surface-variant">${esc(g.tag)} · 추천 아티클</span><h2 class="font-headline text-headline-lg text-light-primary break-keep">${esc(g.title)}</h2><p class="font-body text-body-lg text-light-on-surface-variant break-keep">${esc(g.sum)}</p><a href="${ROOT}guide/${g.id}.html" class="self-start inline-flex items-center gap-gutter-sm bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm rounded-sm font-label text-label-lg hover:bg-light-secondary transition-colors duration-state-change">아티클 읽기 <span class="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span></a>`; }
    draw();
  }).catch(() => {});
};

/* ---------- 홈 검색 ---------- */
const initHome = () => { const f = $('homeSearch'); if (f) f.addEventListener('submit', e => { e.preventDefault(); const v = $('homeQ').value.trim(); location.href = ROOT + 'dict.html' + (v ? '?q=' + encodeURIComponent(v) : ''); }); ready.then(() => { const n = new Set([...N.values()].map(v => v[0])).size; document.querySelectorAll('.idx-count').forEach(e => e.textContent = n.toLocaleString('ko-KR')); }); };

/* ---------- 홈 시안 A·B·C ---------- */
const plain = x => x.e ? x.e[4].join(' ') : x.n ? '쉬운 설명을 준비하고 있어요.' : '';
const hNotes = x => { const o = [];
  if (W(x).includes('알레르기 유발 성분')) o.push(['주의', '식약처가 정한 알레르기 유발 성분이에요. 일정 함량을 넘으면 전성분에 따로 적어야 해요.']);
  if (T(x).includes('AHA')) o.push(['주의', 'AHA가 든 제품은 자외선 차단제를 함께 쓰도록 식약처 사용 주의사항에 정해져 있어요. 씻어 내는 제품은 제외예요.']);
  return o.map(([l, t]) => `<p class="nt w">${l} · ${t}</p>`).join(''); };
const initHomeV = () => {
  const A1 = $('homeA'), B1 = $('homeB'), C1 = $('homeC');
  if (A1) A1.querySelector('.names').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (!b) return; ready.then(() => {
    A1.querySelectorAll('[data-n]').forEach(k => k.setAttribute('aria-pressed', k === b)); const x = analyze(b.dataset.n)[0];
    $('hOut').innerHTML = `<p class="n">${esc(nm(x))}</p><p class="t">${esc(plain(x))}</p><p class="role">${esc((x.e && x.e[5]) || '')}</p>${hNotes(x)}`; }); });
  if (B1) { const inp = $('hIn'), ans = $('hAns'); ready.then(() => { $('hList').innerHTML = D.map(e => `<option value="${esc(e[0])}">`).join(''); });
    const show = () => ready.then(() => { const v = inp.value.trim(), x = v ? analyze(v)[0] : null; let t = x ? plain(x) : ''; if (!t) t = v ? '아직 찾는 이름이 없어요. 끝까지 적어 주세요.' : '이름을 적어 주세요.';
      ans.textContent = t; ans.classList.toggle('long', t.length > 26); $('hMore').innerHTML = x && x.e ? `<p class="role">${esc(x.e[5])}</p>${hNotes(x)}` : '';
      $('hEx').querySelectorAll('[data-n]').forEach(k => k.setAttribute('aria-pressed', k.dataset.n === v)); });
    let tm; inp.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(show, 180); }); inp.addEventListener('focus', () => inp.select());
    $('hEx').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) { inp.value = b.dataset.n; show(); } }); }
  if (C1) { const ta = $('hTa'), MAX = 7; const show = () => ready.then(() => { const a = analyze(ta.value);
      $('hSum').innerHTML = [['전체', '총 ' + a.length + '개'], ...summary(a).filter(([k]) => /각질|기능성|알레르기|자외선|발효/.test(k))].map(([k, v]) => `<div><dt>${esc(k)}</dt><dd class="${v === '없음' ? 'no' : ''}">${esc(v)}</dd></div>`).join('');
      $('hRows').innerHTML = a.slice(0, MAX).map(x => `<div class="row"><b>${esc(nm(x))}</b><span>${esc(plain(x) || '식약처 목록에 없는 표기예요. 오타일 수 있어요.')}</span>${hNotes(x)}</div>`).join('') || '<p class="role">전성분을 넣으면 여기에 풀이가 나와요.</p>';
      $('hRest').textContent = a.length > MAX ? `외 ${a.length - MAX}개` : ''; });
    let tm; ta.addEventListener('input', () => { $('hEg').hidden = true; clearTimeout(tm); tm = setTimeout(show, 200); }); show();
    $('hGo').onclick = () => { location.href = 'check.html?i=' + encodeURIComponent(ta.value); }; }
};

/* ---------- 예전 주소(#check 등) 이어 주기 ---------- */
const OLD = { check: 'check.html', compare: 'compare.html', dict: 'dict.html', guide: 'guide.html', about: 'about.html', privacy: 'privacy.html', terms: 'terms.html', notice: 'notice.html', contact: 'contact.html', admin: 'admin.html' };
const h = location.hash.slice(1); if (h && (OLD[h] || /^g\d+$/.test(h)) && !document.getElementById(h)) location.replace(ROOT + (OLD[h] || 'guide/' + h + '.html'));

document.querySelectorAll('.disc-text').forEach(e => e.textContent = DISC);
initCheck(); initCompare(); initDict(); initGuides(); initHome(); initHomeV();
})();
