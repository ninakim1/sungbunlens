# 태그를 역할·성분명에서 자동으로 맞춥니다. 태그 = 성분사전 분류 탭에 쓰는 '분류' 이름만.
import json,re
e=json.load(open('data/easy.json'))
ROLE=[(r'유기자차','유기자차'),(r'무기자차','무기자차'),(r'\(AHA\)','AHA'),(r'\(BHA\)','BHA'),(r'\(PHA\)','PHA'),(r'\(LHA\)','LHA'),(r'실리콘','실리콘')]
NAME=[(r'하이드롤라이즈드(소듐)?하이알루로','히알루론산 저분자'),(r'하이알루로','히알루론산'),(r'세라마이드|하이드록시프로필비스(라우라|팔미타)마이드엠이에이','세라마이드'),(r'펩타이드','펩타이드'),(r'병풀|센텔라|마데카|아시아티','시카'),
      (r'발효|락토바실러스|비피다|사카로마이세스|갈락토미세스','발효 유래'),(r'^레티놀|레티닐|레틴알|레티날|레티노에이트|레틴아마이드','비타민A'),(r'판테','비타민B5'),(r'아스코빅|아스코빌','비타민C'),(r'토코페','비타민E'),(r'(실록세인|실록산|메티콘)','실리콘'),(r'콜라겐','콜라겐')]
KEEP={'유기자차','무기자차','AHA','BHA','PHA','LHA','실리콘','히알루론산 저분자','히알루론산','펩타이드','시카','발효 유래','비타민A','비타민B5','비타민C','비타민E','콜라겐'}
# 기능성 원료: 식약처 고시 「기능성화장품 심사에 관한 규정」 별표 4 목록에 있는 이름만
WH={'나이아신아마이드','알부틴','닥나무추출물','유용성감초추출물','에칠아스코빌에텔','3-O-에틸아스코빅애씨드','마그네슘아스코빌포스페이트','아스코빌글루코사이드','아스코빌테트라이소팔미테이트','알파-비사보롤','비사보롤'}
WR={'아데노신','레티놀','레티닐팔미테이트','폴리에톡실레이티드레틴아마이드'}
ch=0
for x in e:
  if x.get('role')=='기능성 원료': x['role']='피부컨디셔닝제'  # 기능성은 태그로만 표시
  t=[k for k in x['tags'] if k in KEEP]
  for p,k in ROLE:
    if re.search(p,x.get('role','')) and k not in t: t.append(k)
  for p,k in NAME:
    if re.search(p,x['name']) and k not in t: t.append(k)
  if x['name'] in WH: t.append('기능성 원료 미백')
  if x['name'] in WR: t.append('기능성 원료 주름 개선')
  if '히알루론산 저분자' in t and '히알루론산' in t: t.remove('히알루론산')
  if t!=x['tags']: ch+=1
  x['tags']=t
json.dump(e,open('data/easy.json','w'),ensure_ascii=False,indent=0)
import collections;print('바뀐 성분',ch);print(collections.Counter(k for x in e for k in x['tags']).most_common())

# EU 알레르기 표시 성분도 같이 갱신
import subprocess as _sp, sys as _sys
_sp.run([_sys.executable, "scripts/eu_allergen.py"], check=True)
