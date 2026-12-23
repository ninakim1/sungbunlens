# 홈 시안. src/home/variant.txt 의 글자(A·B·C)로 고름
import json
import figs
SAMPLE = '정제수, 글리세린, 부틸렌글라이콜, 나이아신아마이드, 1,2-헥산다이올, 판테놀, 소듐하이알루로네이트, 세라마이드엔피, 병풀추출물, 아데노신, 카보머, 토코페롤, 리날룰, 향료'
H1 = '<span>보기 어려운 화장품 성분,</span> <span>검색만 하면</span> <span>쉬운 말로 볼 수 있어요.</span>'
def names():
    return SAMPLE.replace('1,2-', '1#2-').split(', ')
def build(v, R, G, E):
    D = {e['name']: e for e in json.load(open(f'{R}/data/easy.json'))}
    g = lambda: ''.join(f'<a class="g" href="guide/{x["id"]}.html"><b>{E(x["title"])}</b><span>{E(x["sum"])}</span></a>' for x in G)
    ns = [n.replace('#', ',') for n in names()]
    first = D['나이아신아마이드']; css = '<link rel="stylesheet" href="assets/home.css">'
    guide = f'<section class="h h-g gA"><h2>성분 가이드</h2><div class="l">{g()}</div></section>'
    if v in ('A-card', 'A-pic'):
        pic = v == 'A-pic'
        guide = f'<section class="h h-g gK {"pic" if pic else "txt"}"><h2>성분 가이드</h2><div class="l">' + ''.join(f'<a class="g" href="guide/{x["id"]}.html">{figs.fig(x["id"]) if pic else ""}<b>{E(x["title"])}</b><span>{E(x["sum"])}</span></a>' for x in G) + '</div></section>'
    if v.startswith('A'):
        raw = ' '.join(f'<span><button type="button" data-n="{E(n)}" aria-pressed="{"true" if n == first["name"] else "false"}">{E(n)}</button>{"," if n != ns[-1] else ""}</span>' for n in ns)
        return css + f'''<section class="h hA" id="homeA"><div class="raw"><div><p class="cap">예시 전성분이에요. 궁금한 이름을 눌러 보세요.</p><p class="names">{raw}</p></div><a class="btn" href="check.html">내 제품 전성분 넣기</a></div>
<div class="read"><h1>{H1}</h1><div class="out" id="hOut" aria-live="polite"><p class="n">{first["name"]}</p><p class="t">{" ".join(first["notes"])}</p><p class="role">{first["role"]}</p></div>
<form id="homeSearch" role="search"><input id="homeQ" type="search" aria-label="성분 검색" placeholder="성분명이나 영문명으로 찾기"><button>성분 찾기</button></form></div></section>'''+ '\n' + guide
    if v == 'B':
        ex = ''.join(f'<button type="button" data-n="{n}" aria-pressed="{"true" if n == first["name"] else "false"}">{n}</button>' for n in ['나이아신아마이드', '징크옥사이드', '살리실릭애씨드', '소듐하이알루로네이트', '리날룰'])
        return css + f'''<section class="h hB" id="homeB"><h1>{H1}</h1>
<div><div class="say"><span class="slot"><input id="hIn" list="hList" value="{first["name"]}" aria-label="성분 이름" placeholder="성분 이름" autocomplete="off" spellcheck="false"></span><span class="mid">쉽게 말하면</span><span class="ans" id="hAns" aria-live="polite">{" ".join(first["notes"])}</span></div><div class="more" id="hMore"><p class="role">{first["role"]}</p></div></div><datalist id="hList"></datalist>
<div class="foot"><div class="ex" id="hEx">{ex}</div><div class="act"><a class="btn" href="check.html">전성분 전체 분석</a><a class="lnk" href="compare.html">두 제품 비교하기</a></div></div></section>
<section class="h h-g gB"><h2>성분 가이드</h2>{g()}</section>'''
    rows = ''.join(f'<div class="row"><b>{E(n)}</b><span>{E(" ".join(D[n]["notes"]))}</span></div>' for n in ns[:7])
    return css + f'''<div class="hC-w"><section class="h hC" id="homeC"><div class="sheet" aria-live="polite"><dl class="sum" id="hSum"></dl><div id="hRows">{rows}</div><p class="rest" id="hRest">외 {len(ns)-7}개</p></div>
<div class="side"><h1>{H1}</h1><div><label for="hTa">전성분을 여기에 붙여넣으세요</label><textarea id="hTa" spellcheck="false">{E(SAMPLE)}</textarea><div class="act"><button class="btn" type="button" id="hGo">전체 결과 보기</button><a class="lnk" href="compare.html">두 제품 비교하기</a></div><p class="nt" id="hEg" style="margin-top:14px">지금 보이는 건 예시예요. 지우고 내 제품 전성분을 넣으면 바로 바뀌어요.</p></div></div></section></div>
<section class="h h-g gC"><h2>성분 가이드</h2><div class="l">{g()}</div></section>'''
