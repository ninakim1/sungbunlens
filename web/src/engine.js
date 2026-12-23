/* 성분렌즈 분석 엔진 — 기존 assets/app.js의 계산 부분을 그대로 옮김. 화면은 pages/ 에 있음 */
const norm = s => String(s || '').replace(/[\s()·\-]/g, '').toLowerCase();
const ROOT = '/';
const DISC = '이 결과의 성분 설명은 일반적인 정보 제공을 위한 것이며 의학적 진단·치료·조언이 아니에요. 제품의 성분과 함량은 바뀔 수 있으니 구매 전 제품 라벨을 확인하세요. 피부에 이상 반응이 있으면 사용을 중단하고 전문가와 상담하세요.';


/* ---------- 데이터 ---------- */
const M = new Map(), N = new Map(), A = new Map();
let D = [], DEF = null, P = null;
const load = () => P || (P = Promise.all([
  fetch(ROOT + 'data/easy.json').then(r => r.json()),
  fetch(ROOT + 'data/names.json').then(r => r.ok ? r.json() : []).catch(() => []),
  fetch(ROOT + 'data/alias.json').then(r => r.json()).catch(() => ({}))
]).then(([e, n, al]) => {
  Object.entries(al).forEach(([a, t]) => A.set(norm(a), t));
  D = e.map(x => [x.name, x.eng, x.tags, x.warn, x.notes, x.role || '']);
  D.forEach(x => { M.set(norm(x[0]), x); if (x[1]) M.set(norm(x[1]), x); });
  n.forEach(r => { const v = [r[0], r[1], r[2], r[3]]; N.set(norm(r[0]), v); if (r[1]) N.set(norm(r[1]), v); if (r[2]) r[2].split(/[,;]/).forEach(y => y.trim() && N.set(norm(y), v)); });
}));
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

const grp = t => /^비타민/.test(t) ? '비타민' : /^[ABPL]HA$/.test(t) ? '각질 케어' : /히알루론산/.test(t) ? '히알루론산' : t;
const sub = t => /^비타민(.+)/.test(t) ? t.replace('비타민', '') : /^[ABPL]HA$/.test(t) ? t : t === '저분자 히알루론산' ? '저분자' : '';
const FA = /(라우릭|미리스틱|팔미틱|스테아릭|올레익|리놀레익|리놀레닉|아라키딕|베헤닉|아이소스테아릭)애씨드|(라우레이트|미리스테이트|팔미테이트|스테아레이트|올리에이트|리놀리에이트|베헤네이트|아이소스테아레이트|코코에이트|올리베이트)$|폴리솔베이트|(오일|버터|왁스|밀납|라놀린)$/;
const FA_NOT = /마이크로크리스탈린|파라핀|오조케라이트|세레신|폴리에틸렌|카프릴|카프릭|스쿠알|미네랄오일|유동파라핀|페트롤라|하이드록시|하이드로제네이티드캐스터|메티콘|실록|향|에센셜/;
const malCheck = x => { const n = nm(x); return FA.test(n) && !FA_NOT.test(n) && !/착향/.test((x.e && x.e[5]) || ''); };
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
const ocr = async (file, setText, say) => {
  if (!file || !/^image\//.test(file.type)) { say('이미지 파일만 읽을 수 있어요.'); return; }
  say('사진 인식 준비 중… (처음 한 번은 조금 걸려요)');
  try {
    const [T5, img] = await Promise.all([loadTes(), prep(file), load()]);
    const r = await T5.recognize(img, 'kor', { logger: m => { if (m.status === 'recognizing text') say('사진 인식 중… ' + Math.round(m.progress * 100) + '%'); } });
    const t = tidy(r.data.text || '').replace(/\s*[\(\[](?=[^가-힣]*\d)(?:[\d.A-Za-z%|\[\] ]|,(?=\d))*[\)\]]?/g, '');
    if (!t) { say('글자를 찾지 못했어요. 전성분 부분만 밝게 찍어 주세요.'); return; }
    const f = fix(t.split(/(?<!\d),|,(?!\d)/).map(x => x.trim()).filter(Boolean));
    setText(f.text);
    say('인식 완료' + (f.fixed ? ` · ${f.fixed}개는 사전 이름으로 자동 보정` : '') + (f.bad ? ` · ${f.bad}개는 못 알아봤어요. 확인 후 고쳐 주세요` : ' · 결과를 한 번 확인해 주세요'));
  } catch (e) { say('사진 인식을 불러오지 못했어요. 글자로 붙여넣어 주세요.'); }
};

/* ---------- 화면에 넘길 값 ---------- */
/* 주의(식약처 고시 근거) / 참고(공개 연구 근거) */
const notesOf = x => { const o = [];
  if (W(x).includes('알레르기 유발 성분')) o.push(['주의', '식약처가 정한 알레르기 유발 성분이에요. 일정 함량을 넘으면 전성분에 따로 적어야 해요.']);
  if (T(x).includes('AHA')) o.push(['주의', 'AHA가 든 제품은 자외선 차단제를 함께 쓰도록 식약처 사용 주의사항에 정해져 있어요. 씻어 내는 제품은 제외예요.']);
  if (W(x).includes('EU 알레르기 표시 성분')) o.push(['참고', 'EU에서 알레르기 표시 대상으로 정한 향료 성분이에요. 일정 함량을 넘으면 전성분에 따로 적어야 해요.']);
  if (malCheck(x)) o.push(['참고', '탄소 12~24개 지방산 계열이라 말라세지아의 먹이가 될 수 있다고 알려진 성분이에요. 근거는 실험실 연구 수준이에요.']);
  return o; };
const tagsOf = x => { const tt = T(x); return tt.filter(t => !(t.endsWith(' 계열') && tt.some(o => o !== t && o.includes(t.replace(' 계열', ''))))).map(t => sub(t) ? [grp(t), sub(t)] : [t, ""]); };
const view = x => ({ name: nm(x), eng: en(x), role: (x.e && x.e[5]) || '', text: x.e ? x.e[4].join(' ') : '', state: x.e ? 'easy' : x.n ? 'none' : 'unknown', tags: tagsOf(x), notes: notesOf(x), std: x.n ? [x.n[0], x.n[1]] : null });
const viewEasy = r => view({ raw: r.name, e: [r.name, r.eng, r.tags, r.warn, r.notes, r.role || ''], n: null });
const defText = async name => { const d = (await loadDef())[name] || ''; return d && !/다음의 구조를 갖는|구조식/.test(d) ? '정의: ' + d.replace(/^이 원료는\s*/, '') : '식약처 정의가 따로 없어요.'; };

/* 분석 탭 */
const TABS = ['전체', '기능·활성', '보습·기제', '유분·실리콘', '체크 필요'];
const inTab = (x, t) => t === '전체' || (t === '체크 필요' ? W(x).includes('알레르기 유발 성분') : cls(x).map(c => ROLE[c]).includes(t));

/* 비교: 제품 종류별 분류와 성분 */
const compare = (a, b) => {
  const kA = kindOf(a), kB = kindOf(b), kind = kA === kB ? kA : 'care';
  const KS = { base: ['자외선 차단', '보습', '유분', '실리콘', '색소', '향'], sun: ['유기자차', '무기자차', '보습', '유분', '향'], wash: ['세정', '보습', '유분', '향'], care: ['보습', '유분', '실리콘', '각질 케어', '기능성', '향'] };
  const has = t => x => T(x).includes(t);
  const IN = { '자외선 차단': x => has('유기자차')(x) || has('무기자차')(x), 색소: isPig, 유기자차: has('유기자차'), 무기자차: has('무기자차'), 세정: isWash, 실리콘: isSil, '각질 케어': x => ['AHA', 'BHA', 'PHA', 'LHA'].some(t => T(x).includes(t)), 기능성: has('기능성 원료'),
    보습: x => cls(x).includes('보습'), 유분: x => cls(x).includes('유분') && !((kind === 'care' || kind === 'base') && isSil(x)), 향: x => cls(x).includes('향') };
  const LBL = { 보습: '수분을 붙잡는 성분', '자외선 차단': '유기자차·무기자차 성분', 색소: '피부톤 색을 내는 성분', 유분: kind === 'care' || kind === 'base' ? '오일·버터·왁스' : '오일·버터·실리콘 등', 실리콘: '매끄러운 사용감', '각질 케어': 'AHA·BHA·PHA·LHA', 기능성: '식약처 고시 기능성 원료', 향: '향료·알레르기 유발 향 성분', 유기자차: '자외선을 흡수하는 성분', 무기자차: '자외선을 막는 광물 성분', 세정: '씻어 내는 성분' };
  const names = (xs, f) => xs.filter(f).map(nm);
  const groups = KS[kind].map(k => { const pa = a.filter(IN[k]), pb = b.filter(IN[k]), sa = new Set(pa.map(key)), sb = new Set(pb.map(key));
    return { id: k, name: k, label: LBL[k], a: pa.length, b: pb.length, both: names(pa, x => sb.has(key(x))), onlyA: names(pa, x => !sb.has(key(x))), onlyB: names(pb, x => !sa.has(key(x))) }; });
  const sa = summary(a, kind), sb = summary(b, kind);
  return { groups, max: Math.max(1, ...groups.flatMap(g => [g.a, g.b])), items: sa.map((r, i) => ({ id: r[0], name: r[0], a: r[1], b: sb[i][1], differs: r[1] !== sb[i][1] })) };
};

/* 성분사전 */
const CATS = ['전체', '유기자차', '무기자차', '각질 케어', '기능성 원료', '비타민', '히알루론산', '세라마이드', '펩타이드', '시카', '발효 유래', '콜라겐', '실리콘'];
const dict = (q, cat, sort) => {
  const s = norm(q);
  const L = D.filter(e => (cat === '전체' || e[2].some(t => grp(t) === cat)) && (!s || norm(e[0]).includes(s) || norm(e[1]).includes(s)));
  L.sort((x, y) => sort === 'en' ? String(x[1]).localeCompare(String(y[1])) : sort === 'rev' ? y[0].localeCompare(x[0], 'ko') : x[0].localeCompare(y[0], 'ko'));
  const out = L.map(e => view({ raw: e[0], e, n: N.get(norm(e[0])) || null }));
  if (s && cat === '전체') { const seen = new Set(L.map(e => e[0])); let c = 0;
    for (const v of new Set(N.values())) { if (c >= 40) break; if (!seen.has(v[0]) && (norm(v[0]).includes(s) || norm(v[1]).includes(s))) { c++; out.push(view({ raw: v[0], e: null, n: v, r: rb(v[0]) })); } } }
  return { rows: out, easy: L.length, total: D.length };
};
const SAMPLE = '정제수, 부틸렌글라이콜, 나이아신아마이드, 글리세린, 판테놀, 마데카소사이드, 세라마이드엔피, 소듐하이알루로네이트, 카보머, 알지닌, 에틸헥실글리세린';
export { load, analyze, split, summary, track, view, viewEasy, defText, key, TABS, inTab, compare, CATS, dict, ocr, DISC, SAMPLE };
