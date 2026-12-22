# EU 규정 2023/1545로 새로 추가된 향료 알레르기 표시 대상 → easy.json warn에 'EU 알레르기 표시 성분'
import json,re
K='EU 알레르기 표시 성분'
L={re.sub(r'[^a-z]','',x.lower()) for x in open('data/eu_allergen.txt').read().split(',') if x.strip()}
L|={'pinene','alphapinene','betapinene','caryophyllene','alphaterpineol'}
d=json.load(open('data/easy.json'));n=[]
for e in d:
    w=[x for x in e.get('warn',[]) if x!=K]
    if any(re.sub(r'[^a-z]','',s.lower()) in L for s in (e.get('eng') or '').split(',')): w.append(K);n.append(e['name'])
    e['warn']=w
json.dump(d,open('data/easy.json','w'),ensure_ascii=False,indent=0)
print(len(n),n)
