// 표가 없으면 처음 한 번 만든다
export async function ready(db){
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS miss (name TEXT NOT NULL, kind TEXT NOT NULL, cnt INTEGER NOT NULL DEFAULT 0, first TEXT, last TEXT, PRIMARY KEY(name,kind))"),
    db.prepare("CREATE TABLE IF NOT EXISTS reports (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, msg TEXT, at TEXT)"),
    db.prepare("CREATE TABLE IF NOT EXISTS daily (day TEXT PRIMARY KEY, analyses INTEGER NOT NULL DEFAULT 0)")
  ]);
}
export const json=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store'}});
export const clip=(s,n)=>String(s||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,n);
