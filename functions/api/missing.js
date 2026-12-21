// 설명이 없는 성분 이름 목록 (공개, 읽기 전용). 성분 이름과 횟수만 있고 개인정보·신고 내용은 없음
import {ready,json} from './_db.js';
const ok=n=>/^[가-힣A-Za-z0-9\-\/,.() ]{1,60}$/.test(n);
export async function onRequestGet({env}){
  if(!env.DB) return json({ok:false},503);
  await ready(env.DB);
  const q=k=>env.DB.prepare("SELECT name,cnt FROM miss WHERE kind=?1 ORDER BY cnt DESC,last DESC LIMIT 300").bind(k).all().then(r=>r.results.filter(x=>ok(x.name)));
  const [none,auto]=await Promise.all([q('none'),q('auto')]);
  return json({ok:true,none,auto});
}
