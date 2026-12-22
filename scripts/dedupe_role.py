# 쉬운 설명 문장이 역할(회색 글자)을 그대로 반복만 하면 그 문장을 지웁니다.
# 예) 역할 '실리콘' + "실리콘 성분이에요." → 삭제 / "유화제로도 쓰여요." → 삭제
# 새 정보가 있는 문장("올리브에서 얻은 유화제예요.")은 그대로 둡니다.
import json,re,sys
e=json.load(open('data/easy.json'));log=[]
GEN=r'(성분)?(이에요|예요|이다)?\.?|(으로|로)(도)?쓰여요\.?|(이|가)?들어가요\.?'
for x in e:
  r=x.get('role','');words=set()
  for p in r.split('·'):
    p=p.strip(); m=re.match(r'(.+?)\((.+)\)',p)
    words|={m.group(1).strip(),m.group(2).strip(),p} if m else ({p} if p else set())
  out=[]
  for n in x['notes']:
    ss=[s for s in re.split(r'(?<=[.!?])\s+',n.strip()) if s]
    keep=[]
    for s in ss:
      core=s
      for w in sorted(words,key=len,reverse=True): core=core.replace(w,'')
      core=re.sub(r'\s+','',core)
      if words and re.fullmatch(GEN,core): log.append((x['name'],r,s)); continue
      keep.append(s)
    if keep: out.append(' '.join(keep))
  x['notes']=out
for a in log: print(*a,sep=' | ')
print(len(log))
if '--dry' not in sys.argv: json.dump(e,open('data/easy.json','w'),ensure_ascii=False,indent=0)
