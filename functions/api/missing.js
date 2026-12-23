// 설명이 없는 성분 이름 목록 (공개, 읽기 전용). 성분 이름과 횟수만 있고 개인정보·신고 내용은 없음
// 이미 쉬운 설명을 넣은 성분은 빼고 보낸다 (안 빼면 자주 나온 이름이 목록을 다 차지해 새 성분이 밀림)
import {ready,json} from './_db.js';
const ok=n=>/^[가-힣A-Za-z0-9\-\/,.() ]{1,60}$/.test(n);
const norm=s=>String(s||'').replace(/[\s()·\-]/g,'').toLowerCase();
export async function onRequestGet({request,env}){
  if(!env.DB) return json({ok:false},503);
  await ready(env.DB);
  let done=new Set();
  try{ const E=await (await env.ASSETS.fetch(new URL('/data/easy.json',request.url))).json(); done=new Set(E.map(x=>norm(x.name))); }catch{}
  const q=k=>env.DB.prepare("SELECT name,cnt FROM miss WHERE kind=?1 ORDER BY cnt DESC,last DESC LIMIT 5000").bind(k).all().then(r=>r.results.filter(x=>ok(x.name)&&!done.has(norm(x.name))).slice(0,300));
  const [none,auto]=await Promise.all([q('none'),q('auto')]);
  return json({ok:true,none,auto});
}
