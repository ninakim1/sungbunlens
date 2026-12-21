# src/add*.txt (영문명|역할|쉬운 설명)을 식약처 영문명과 대조해 data/easy.json에 추가합니다. 식약처에 없는 이름은 넣지 않습니다.
import json,sys,glob
m=json.load(open('data/mfds.json'))['items']; e=json.load(open('data/easy.json'))
n=lambda s:''.join(c for c in (s or '').lower() if c.isalnum())
eng={}
for i in m:
  for s in [i.get('eng')]+(i.get('eng') or '').split(',')+(i.get('syn') or '').split(','):
    if s and s.strip(): eng.setdefault(n(s),i)
byname={n(x['name']):x for x in e}
add=upd=0;miss=[]
for f in sorted(glob.glob('src/add*.txt')):
  for line in open(f):
    if line.count('|')!=2:continue
    en,role,note=line.rstrip('\n').split('|')
    i=eng.get(n(en))
    if not i: miss.append(en); continue
    k=n(i['kor'])
    if k in byname:
      x=byname[k]
      if not x.get('role'): x['role']=role; upd+=1
      continue
    x={'name':i['kor'],'eng':i['eng'],'tags':[],'warn':[],'notes':[note],'role':role}
    e.append(x);byname[k]=x;add+=1
for x in e:
  if x['eng'].startswith('Lauramide DEA'): x['role']='세정 보조·점증제'
  if x['eng'].startswith('Quercetin'): x['role']='산화방지제'
json.dump(e,open('data/easy.json','w'),ensure_ascii=False,indent=0)
print('추가',add,'역할 보충',upd,'식약처에 없음',len(miss),'합계',len(e))
print(', '.join(miss))
