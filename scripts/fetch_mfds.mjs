// 식약처 화장품 원료성분정보 전체를 받아 data/mfds.json에 저장합니다.
// 인증키는 환경변수 MFDS_KEY로만 받습니다 (GitHub Secrets).
import { writeFileSync } from 'node:fs';

const KEY = process.env.MFDS_KEY;
if (!KEY) { console.error('MFDS_KEY가 없습니다.'); process.exit(1); }

const BASE = 'https://apis.data.go.kr/1471000/CsmtcsIngdCpntInfoService01/getCsmtcsIngdCpntInfoService01';
const ROWS = 500; // API 최대값

async function page(no) {
  const url = `${BASE}?serviceKey=${encodeURIComponent(KEY)}&pageNo=${no}&numOfRows=${ROWS}&type=json`;
  for (let t = 1; t <= 3; t++) {
    try {
      const r = await fetch(url);
      const j = await r.json();
      if (j.header?.resultCode !== '00') throw new Error(j.header?.resultMsg);
      return j.body;
    } catch (e) {
      console.error(`page ${no} 실패 (${t}/3): ${e.message}`);
      await new Promise(s => setTimeout(s, 2000 * t));
    }
  }
  throw new Error(`page ${no}를 받지 못했습니다.`);
}

const first = await page(1);
const total = first.totalCount;
const pages = Math.ceil(total / ROWS);
let items = first.items || [];
for (let p = 2; p <= pages; p++) {
  const b = await page(p);
  items = items.concat(b.items || []);
}
if (items.length < total * 0.98) throw new Error(`받은 개수가 부족합니다: ${items.length}/${total}`);

const clean = items.map(i => ({
  kor: i.INGR_KOR_NAME?.trim() || '',
  eng: i.INGR_ENG_NAME?.trim() || '',
  cas: i.CAS_NO?.trim() || '',
  syn: i.INGR_SYNONYM?.trim() || '',
  def: i.ORIGIN_MAJOR_KOR_NAME?.trim() || ''
})).filter(i => i.kor);

writeFileSync('data/mfds.json', JSON.stringify({ fetched: new Date().toISOString().slice(0, 10), total, items: clean }));
// 화면용 가벼운 이름 목록 (정의 제외)
writeFileSync('data/names.json', JSON.stringify(clean.map(i => [i.kor, i.eng, i.syn, i.cas])));
// 식약처 기원·정의 (화면에서 펼칠 때만 불러옴)
writeFileSync('data/defs.json', JSON.stringify(Object.fromEntries(clean.filter(i => i.def).map(i => [i.kor, i.def]))));
console.log(`완료: ${clean.length}/${total}건`);
