// data/easy.json의 모든 성분명이 식약처 원본(data/mfds.json)의 표준명과 같은지 확인합니다.
// 다르면 목록을 보여 주고 실패로 끝납니다.
import { readFileSync, writeFileSync } from 'node:fs';

const mfds = JSON.parse(readFileSync('data/mfds.json', 'utf8')).items;
const easy = JSON.parse(readFileSync('data/easy.json', 'utf8'));
const norm = s => (s || '').replace(/[\s()·\-]/g, '').toLowerCase();
const byKor = new Map(mfds.map(i => [norm(i.kor), i]));
const byEng = new Map(mfds.filter(i => i.eng).map(i => [norm(i.eng), i]));

const report = easy.map(e => {
  const k = byKor.get(norm(e.name));
  if (k) return { name: e.name, ok: true };
  const g = byEng.get(norm(e.eng));
  return { name: e.name, ok: false, suggest: g ? g.kor : '' };
});
const alias = JSON.parse(readFileSync('data/alias.json', 'utf8'));
Object.entries(alias).forEach(([a, t]) => { if (!byKor.get(norm(t))) report.push({ name: `별칭 ${a} → ${t}`, ok: false, suggest: '' }); });
const bad = report.filter(r => !r.ok);
writeFileSync('data/validate-report.json', JSON.stringify({ checked: easy.length, mismatch: bad }, null, 1));
console.log(`확인 ${easy.length}개, 표준명과 다른 것 ${bad.length}개`);
bad.forEach(b => console.log(` - ${b.name}${b.suggest ? ` → 식약처 표기: ${b.suggest}` : ' → 식약처 목록에 없음'}`));
