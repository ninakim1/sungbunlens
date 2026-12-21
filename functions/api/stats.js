// 관리자 현황 (ADMIN_KEY가 맞을 때만)
import {ready,json} from './_db.js';
export async function onRequestGet({request,env}){
  if(!env.DB||!env.ADMIN_KEY) return json({ok:false,why:'setup'},503);
  if(request.headers.get('x-admin-key')!==env.ADMIN_KEY) return json({ok:false,why:'key'},401);
  await ready(env.DB);
  const q=s=>env.DB.prepare(s).all().then(r=>r.results);
  const [top,unk,auto,rep,days,tot]=await Promise.all([
    q("SELECT name,cnt,last FROM miss WHERE kind='none' ORDER BY cnt DESC,last DESC LIMIT 100"),
    q("SELECT name,cnt,last FROM miss WHERE kind='unknown' ORDER BY cnt DESC,last DESC LIMIT 100"),
    q("SELECT name,cnt,last FROM miss WHERE kind='auto' ORDER BY cnt DESC,last DESC LIMIT 100"),
    q("SELECT id,name,msg,at FROM reports ORDER BY id DESC LIMIT 100"),
    q("SELECT day,analyses FROM daily ORDER BY day DESC LIMIT 30"),
    q("SELECT kind,COUNT(*) AS kinds,SUM(cnt) AS hits FROM miss GROUP BY kind")
  ]);
  return json({ok:true,top,unk,auto,rep,days,tot});
}
