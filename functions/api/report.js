// 정보 오류 신고
import {ready,json,clip} from './_db.js';
export async function onRequestPost({request,env}){
  if(!env.DB) return json({ok:false},503);
  let b; try{ b=await request.json(); }catch{ return json({ok:false},400); }
  const name=clip(b.name,80),msg=clip(b.msg,500);
  if(!msg) return json({ok:false},400);
  await ready(env.DB);
  await env.DB.prepare("INSERT INTO reports(name,msg,at) VALUES(?1,?2,?3)").bind(name,msg,new Date().toISOString()).run();
  return json({ok:true});
}
