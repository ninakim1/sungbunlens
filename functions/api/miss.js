// 분석·성분사전 검색에서 설명이 없는 성분 이름만 모은다. 사전 검색(from:dict)은 분석 횟수에 넣지 않는다 (제품명·전체 전성분·개인정보는 받지 않음)
import {ready,json,clip} from './_db.js';
const KINDS=['auto','none','unknown'];
export async function onRequestPost({request,env}){
  if(!env.DB) return json({ok:false},503);
  let b; try{ b=await request.json(); }catch{ return json({ok:false},400); }
  const items=(Array.isArray(b.items)?b.items:[]).slice(0,120)
    .map(x=>({name:clip(x&&x.name,80),kind:KINDS.includes(x&&x.kind)?x.kind:''})).filter(x=>x.name&&x.kind);
  const seen=new Set(),uniq=items.filter(x=>{const k=x.kind+'|'+x.name;if(seen.has(k))return false;seen.add(k);return true});
  await ready(env.DB);
  const now=new Date().toISOString(),day=now.slice(0,10);
  const st=uniq.map(x=>env.DB.prepare("INSERT INTO miss(name,kind,cnt,first,last) VALUES(?1,?2,1,?3,?3) ON CONFLICT(name,kind) DO UPDATE SET cnt=cnt+1,last=?3").bind(x.name,x.kind,now));
  if(b.from!=='dict') st.push(env.DB.prepare("INSERT INTO daily(day,analyses) VALUES(?1,1) ON CONFLICT(day) DO UPDATE SET analyses=analyses+1").bind(day));
  if(st.length) await env.DB.batch(st);
  return json({ok:true,n:uniq.length});
}
