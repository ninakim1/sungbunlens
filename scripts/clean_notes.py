# 쉬운 설명에서 불필요한 문장을 지웁니다. (위치·양·유행·자주 쓰는 제품 종류·상표명 별칭) + 자외선A/B → UVA/UVB
import json,re,sys
DRY='--dry' in sys.argv
e=json.load(open('data/easy.json'))
DROP=[r'앞쪽|뒤쪽|맨 앞|성분표 (앞|뒤|위)|앞부분|뒷부분|첫 줄',
      r'적게|소량|조금만|아주 적은|아주 조금|미량',
      r'요즘|최근|인기|유행|트렌드',
      r'순한|순하다|순하게|자주 (보여|들어|쓰|보이|등장|나와)|많이 (쓰|들어|보이|보여|넣)|단골|빠지지 않|에 많아요|흔히 쓰|많은 제품|거의 모든|대부분의 (제품|화장품)|주인공',
      r'말라세지아|자외선 차단제를 (함께|같이)|차단제를 (꼭 )?함께 쓰세요|알레르기 유발 (성분|목록)|예민하면|유명한|가장 유명|사람도 있어요|체크해 보세요|느끼는 사람|소개돼요|소개되는|홍보|트러블|지성·|건성·|민감 피부|예민한 피부',
      r'[A-Za-z][A-Za-z ]*\d* ?(SX|XL|®|™)|라고도 불러요.*[A-Z]{2,}|[A-Z]{2,}[^.]*라고도 불러요']
SPLIT=re.compile(r'(?<=[요다]\.)\s+|(?<=[요다]\.)$')
SUB=[(r'순한 ',''),(r'아주 적은 양만 ',''),(r'(?:[가-힣·]+ )?(?:[가-힣·]+에 )(?:많이|자주) (?:쓰는|쓰이는|들어가는) ',''),
     (r'순한 선크림을 찾을 때 많이 보지만, ',''),(r'(?<=[가-힣]) 사촌인데, 좀 더 순한 모공·각질 케어로 소개되는 경우가 많아요', ' 계열이에요')]
log=[];empty=[]
for x in e:
  new=[]
  for n in x['notes']:
    n=n.replace('자외선A','UVA').replace('자외선 A','UVA').replace('자외선B','UVB').replace('자외선 B','UVB')
    for a,b in SUB: n=re.sub(a,b,n)
    ss=[s for s in re.split(r'(?<=[.!?])\s+',n.strip()) if s and not re.fullmatch(r'(성분|계면활성제|세정 성분|유화 성분|오일)이?에요\.',s.strip())]
    keep=[s for s in ss if not any(re.search(p,s) for p in DROP)]
    if len(keep)<len(ss): log.append((x['name'],[s for s in ss if s not in keep]))
    if keep: new.append(' '.join(keep))
  if not new: empty.append(x['name'])  # 설명이 비면 역할 한 줄만 표시
  x['notes']=new
print('수정',len(log),'전부 지워질 뻔해서 원문 유지',len(empty))
for nm,d in log: print(nm,'|',' / '.join(d))
print('EMPTY',empty)
if not DRY: json.dump(e,open('data/easy.json','w'),ensure_ascii=False,indent=0)
