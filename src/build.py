# 성분렌즈 사이트 페이지 생성기 (디자인 아티팩트 '성분렌즈 홈' 기준, 2026-12-24)
# 실행: python3 src/build.py && npx tailwindcss -c tailwind.config.js -i src/input.css -o assets/app.css --minify
# 화면 스타일은 src/design.css(디자인 원본)와 src/pages.css(성분사전·안내 페이지 등 추가분)
import json, re, html, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
E = lambda s: html.escape(str(s), quote=True)
G = json.load(open(f'{R}/data/guides.json'))
EASY = {x['name']: x for x in json.load(open(f'{R}/data/easy.json'))}
NAMES = len({r[0] for r in json.load(open(f'{R}/data/names.json'))})
PHOTO_GUIDE = open(f'{R}/src/photo_guide.html').read().strip()
NOINDEX = '<meta name="robots" content="noindex, nofollow">'  # 공개 때 지움

NAV = [('index.html', '홈'), ('check.html', '전성분 분석'), ('compare.html', '비교하기'), ('dict.html', '성분사전'), ('guide.html', '가이드')]
LEGAL = [('about.html', '소개'), ('privacy.html', '개인정보처리방침'), ('terms.html', '이용약관'), ('notice.html', '광고·제휴 고지'), ('contact.html', '문의·오류 신고')]

svg = lambda d: f'<svg viewBox="0 0 24 24" aria-hidden="true">{d}</svg>'
I_GO = svg('<path d="M6 18 18 6M8 6h10v10"/>')
I_DOWN = svg('<path d="m5 9 7 7 7-7"/>')
I_CAM = svg('<path d="M4 7h4l2-3h4l2 3h4v13H4z"/><circle cx="12" cy="13" r="4"/>')
I_COPY = svg('<path d="M9 9h11v11H9zM5 15H4V4h11v1"/>')
I_INFO = svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v1.5"/>')
I_BACK = svg('<path d="M20 12H5M11 6l-6 6 6 6"/>')
I_FIND = '<svg class="mag" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>'

# ---------------- 공통: 메뉴, 푸터 ----------------
def head(title, desc, root):
    return f'''<!DOCTYPE html><html lang="ko" data-root="{root}"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{E(title)}</title>{NOINDEX}
<meta name="description" content="{E(desc)}">
<link rel="stylesheet" href="{root}assets/fonts/pretendard.css">
<link rel="stylesheet" href="{root}assets/app.css">
<link rel="expect" href="#end" blocking="render">
<style>@view-transition{{navigation:auto}}</style>
</head>
<body class="font-body antialiased">
<div class="min-h-screen flex flex-col">'''

def header(active, root):
    links = ''.join(f'''<a href="{root}{h}"{' aria-current="page"' if h == active else ''} class="h-11 md:h-16 inline-flex items-center border-b-2 {'border-light-primary text-light-primary' if h == active else 'border-transparent text-light-on-surface-variant hover:text-light-primary'} font-label text-label-lg whitespace-nowrap transition-colors duration-state-change">{t}{'<i class="ul"></i>' if h == active else ''}</a>''' for h, t in NAV)
    return f'''<header class="sticky -top-12 md:top-0 z-30 bg-light-surface-container-lowest border-b border-light-primary">
<div class="max-w-7xl mx-auto px-gutter-md md:px-page-margin md:h-16 flex flex-col md:flex-row md:items-center justify-between md:gap-gutter-lg">
<div class="h-12 md:h-auto flex items-center justify-between">
<a href="{root}index.html" class="inline-flex items-baseline gap-gutter-sm shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary">
<span class="w-3 h-3 bg-light-secondary inline-block self-center" aria-hidden="true"></span>
<span class="font-headline text-headline-md text-light-primary tracking-tight">성분렌즈</span>
<span class="font-mono text-mono-sm text-light-on-surface-variant">SUNGBUN LENS</span></a>
</div>
<nav aria-label="주 메뉴" class="border-t border-light-outline-variant md:border-t-0 flex items-center justify-between md:justify-end gap-gutter-sm md:gap-gutter-xl overflow-x-auto">{links}</nav>
</div></header>
<main class="flex-1">'''

def footer(root):
    li = lambda L: ''.join(f'<li><a href="{root}{h}">{t}</a></li>' for h, t in L)
    return f'''</main>
<footer class="ft"><div class="ft-g"><div class="ft-b"><p class="ft-n">성분렌즈</p><p class="ft-d">화장품 전성분 분석 및 성분 가이드. 복잡한 원료 표기를 쉬운 일상 언어로 풀어냅니다.</p></div><nav aria-label="주요 메뉴"><p class="ft-h">주요 메뉴</p><ul>{li(NAV)}</ul></nav><nav aria-label="이용 안내"><p class="ft-h">이용 안내</p><ul>{li(LEGAL)}</ul></nav><div><p class="ft-h">데이터 출처</p><p class="ft-s">식품의약품안전처 화장품 원료성분정보(공공데이터포털). 쉬운 설명은 성분렌즈가 직접 풀어 쓴 것이며, 의학적 진단이나 치료를 대신하지 않아요.</p></div></div><p class="ft-c">© 2026 성분렌즈 · sungbunlens.com</p></footer></div>
<script>try{{if(sessionStorage.getItem('nav')&&!location.hash&&innerWidth<768)scrollTo({{top:48,behavior:'instant'}});sessionStorage.removeItem('nav')}}catch(e){{}}</script><i id="end" hidden></i>
<script src="{root}assets/app.js" defer></script>
</body></html>'''

def page(fn, title, desc, active, body, root=''):
    os.makedirs(os.path.dirname(f'{R}/{fn}') or R, exist_ok=True)
    open(f'{R}/{fn}', 'w').write(head(title, desc, root) + header(active, root) + body + footer(root))

# 가이드 사진: assets/guide/<글 id>.webp 가 있으면 사진, 없으면 빈칸
def pic(g, root='', alt=''):
    f = f'assets/guide/{g["id"]}.webp'
    return f'<img class="gp" src="{root}{f}" alt="{E(alt)}" width="900" height="562">' if os.path.exists(f'{R}/{f}') else '<div class="ph" aria-hidden="true"></div>'

# ---------------- 홈 ----------------
HERO = '정제수|글리세린|부틸렌글라이콜|나이아신아마이드|프로판다이올|1,2-헥산다이올|스쿠알란|판테놀|베타인|호호바씨오일|세테아릴알코올|시어버터|펜틸렌글라이콜|소듐하이알루로네이트|세라마이드엔피|콜레스테롤|병풀추출물|마데카소사이드|아시아티코사이드|녹차추출물|알란토인|비사보롤|다이포타슘글리시리제이트|살리실릭애씨드|아데노신|카페인|카보머|잔탄검|알지닌|트로메타민|에틸헥실글리세린|페녹시에탄올|토코페롤|다이소듐이디티에이|리모넨|리날룰|향료'.split('|')
FIRST = '나이아신아마이드'
assert all(n in EASY for n in HERO), [n for n in HERO if n not in EASY]
names = ' '.join(f'<span><button type="button" data-n="{E(n)}" aria-pressed="{"true" if n == FIRST else "false"}">{E(n)}</button>{"," if n != HERO[-1] else ""}</span>' for n in HERO)
f0 = EASY[FIRST]
cards = ''.join(f'<a class="g" href="guide/{g["id"]}.html">{pic(g)}<b>{E(g["title"])}</b><span>{E(g["sum"])}</span></a>' for g in G)
home = f'''<section class="h hA" id="homeA"><div class="raw"><div><p class="names">{names}</p></div><p class="cap">성분 이름을 눌러 보세요</p></div>
<div class="read"><h1><span>보기 어려운 화장품 성분,</span> <span>검색만 하면</span> <span>쉬운 말로 볼 수 있어요.</span></h1><div class="out" id="hOut" aria-live="polite"><p class="n">{FIRST}</p><p class="t">{E(' '.join(f0['notes']))}</p><p class="role">{E(f0['role'])}</p></div>
<form id="homeSearch" role="search">{I_FIND}<input id="homeQ" type="search" aria-label="성분 검색" placeholder="성분명 검색 (예: 나이아신아마이드)"><button>성분 찾기</button></form></div></section>
<section class="h h-g gK pic"><h2>성분 가이드</h2><div class="l">{cards}</div></section>
<section class="h tools"><div><p class="k">전성분 분석</p><h2>가지고 있는 제품의 전성분을 바로 분석해 보세요</h2><p class="p">전성분 텍스트를 붙여넣거나 성분표 이미지를 올리면 성분마다 어떤 역할인지 쉬운 말로 정리해 드려요.</p><a class="go" href="check.html">전성분 분석 열기{I_GO}</a></div><div><p class="k">두 제품 나란히 비교</p><h2>고민되는 두 화장품의 배합 차이를 한눈에</h2><p class="p">자외선 차단, 각질 케어, 기능성 성분이 어떻게 다른지 요약으로 보고 각 성분의 차이를 대조해 볼 수 있어요.</p><a class="go" href="compare.html">비교하기 열기{I_GO}</a></div></section>'''
page('index.html', '성분렌즈 · 화장품 전성분 쉬운 해석', '화장품 전성분을 붙여넣거나 성분을 검색하면 쉬운 말로 풀어 주는 무료 성분 해석 사이트', 'index.html', home)

# ---------------- 전성분 분석 · 비교하기 공통 ----------------
def side(title, lead, steps, extra=''):
    li = ''.join(f'<li><i>{i}</i><b>{a}</b><span>{b}</span></li>' for i, (a, b) in enumerate(steps, 1))
    return f'<div class="side"><div class="head"><h1>{title}</h1><p class="lead">{lead}</p></div><div class="guide"><ol class="how">{li}</ol>{extra}</div></div>'
def photo_btns(k):  # k = 입력칸 id. 상태 문구(인식 진행·결과)는 id="{k}s"
    return f'<div class="btns"><label class="sm2" tabindex="0">{I_CAM}사진 찍기·불러오기<input id="{k}f" type="file" accept="image/*" hidden></label><button class="sm2" id="{k}p" type="button">{I_COPY}복사한 이미지 붙여넣기</button></div><p class="ost" id="{k}s" role="status"></p>'
GUIDE_BTN = f'<button type="button" class="gd-o" aria-haspopup="dialog">{I_INFO}촬영 전 확인해 주세요</button>'
ORDER = '화장품 성분표는 함량이 많은 순서로 나열되며, 1% 이하의 성분과 향료·색소는 순서와 상관없이 적을 수 있어요. 성분을 누르면 식약처 정보가 열려요.'
USE = f'''<div class="use"><h2><span class="ut">사용법 보기</span><button type="button" class="ub" aria-expanded="false" aria-controls="useList" onclick="this.setAttribute('aria-expanded',this.getAttribute('aria-expanded')!=='true')">사용법 보기{I_DOWN}</button></h2><ul id="useList"><li>쇼핑몰 상세페이지의 전성분을 그대로 복사해도 돼요. 함량 표기(예: 30,000ppm)가 붙어 있어도 괜찮아요.</li><li>자외선 차단 방식, 각질 케어 성분, 기능성 원료, 알레르기 유발 성분, 발효 유래 성분이 한 번에 나와요.</li><li>결과 표에서 성분을 누르면 식약처 공개 정보가 보여요.</li></ul></div>'''
TABS = '<div class="tabs" role="group" aria-label="성분 역할로 골라 보기"></div>'

# ---------------- 전성분 분석 ----------------
check = f'''<section class="pg">{side('전성분 분석', '제품의 전성분을 넣으면 성분마다 어떤 역할인지, 확인할 점은 무엇인지 쉬운 말로 정리해 드려요.',
  [('전성분을 넣어요', '사진을 찍거나 복사해서 붙여넣어요.'), ('글자를 확인해요', '사진에서 잘못 읽은 글자는 입력 칸에서 고칠 수 있어요.'), ('전성분 분석하기를 눌러요', '성분마다 역할과 확인할 점이 나와요.')],
  USE)}
<div class="main"><div class="box"><h2>사진으로 넣기</h2><p class="d">제품 뒷면의 전성분을 찍으면 글자를 읽어 아래 칸에 채워 드려요.</p>{photo_btns('inA')}{GUIDE_BTN}<div class="or">또는</div><div class="top"><h2>복사해서 붙여넣기</h2><span class="cnt" id="inAn" role="status"></span></div><p class="d">성분 이름은 쉼표(,)로 구분됩니다.</p><textarea id="inA" rows="6" aria-label="전성분" placeholder="정제수, 글리세린, 나이아신아마이드…"></textarea></div><button class="go2" id="goA" type="button">전성분 분석하기</button><p class="msg" id="msgA" role="alert"></p></div></section>
<section class="res" id="outA" hidden><div class="res-s"><h2>분석 요약</h2><p class="fine">완제품의 효능·효과가 아니라, 성분 하나하나의 일반적인 특성을 정리한 참고 안내예요.</p><dl class="sum"></dl></div><div class="res-m"><h2>전성분 분석</h2><p class="fine">{ORDER}</p>{TABS}<div class="hd" aria-hidden="true"><span>순서</span><span>성분명</span><span>분류</span><span>쉬운 설명</span><span></span></div><ul class="rows"></ul><p class="fine disc"></p></div></section>
{PHOTO_GUIDE}'''
page('check.html', '전성분 분석 · 성분렌즈', '전성분을 붙여넣거나 사진으로 넣으면 성분마다 쉬운 설명과 확인할 점을 보여 줘요.', 'check.html', check)

# ---------------- 비교하기 ----------------
def pbox(k, p):
    return f'<div class="box"><div class="top"><h2>제품 {p}</h2><span class="cnt" id="{k}n" role="status"></span></div><textarea id="{k}" rows="3" aria-label="제품 {p} 전성분" placeholder="제품 {p}의 전성분을 붙여넣으세요"></textarea>{photo_btns(k)}</div>'
compare = f'''<section class="pg">{side('비교하기', '두 화장품의 전성분을 넣으면 무엇이 다른지 한눈에 보고, 성분마다 쉬운 설명을 나란히 읽을 수 있어요.',
  [('제품 A의 전성분을 넣어요', '복사해서 붙여넣거나 사진으로 넣어요.'), ('제품 B도 똑같이 넣어요', '고민되는 다른 제품을 넣어요.'), ('비교하기를 눌러요', '비교 요약이 먼저, 그 아래에 성분 설명이 나란히 나와요.')], USE)}
<div class="main">{pbox('cA', 'A')}{pbox('cB', 'B')}{GUIDE_BTN}<button class="go2" id="goC" type="button">비교하기</button><p class="msg" id="msgC" role="alert"></p></div></section>
<section class="res cmp" id="outC" data-show="a" hidden><h2>비교 요약</h2><p class="fine">괄호 안은 성분 개수예요. 함량은 비교하지 않고, 어느 제품이 더 좋다는 판단도 아니에요.</p><table class="vs"><thead><tr><td></td><th scope="col">제품 A</th><th scope="col">제품 B</th></tr></thead><tbody></tbody></table><div class="res-m"><h2>전성분 비교</h2><p class="fine">{ORDER}</p>{TABS}<div class="ab" role="group" aria-label="볼 제품"><button type="button" data-p="a" aria-pressed="true">제품 A</button><button type="button" data-p="b" aria-pressed="false">제품 B</button></div><ol class="pairs"></ol><p class="fine disc"></p></div></section>
{PHOTO_GUIDE}'''
page('compare.html', '비교하기 · 성분렌즈', '두 화장품의 전성분을 넣으면 비교 요약과 성분별 쉬운 설명을 나란히 보여 줘요.', 'compare.html', compare)

# ---------------- 성분사전 ----------------
dct = f'''<section class="res dc"><h1>성분사전</h1><p class="lead">한글명이나 영문 INCI 이름으로 검색해 성분이 무엇이고 화장품에 왜 들어가는지 찾아보세요.</p>
<div class="disc-d"><p class="tot">쉬운 설명이 있는 성분 : <b><span id="dtotal">{len(EASY):,}</span>개</b></p><p class="fine">식약처에 등록된 성분 {NAMES:,}개를 검색할 수 있어요.</p><p class="fine">아직 쉬운 설명이 없는 성분은 검색해 주시면 보통 1주일 안에 등록돼요.</p></div>
<form class="find" id="dform" role="search">{I_FIND}<input id="dq" type="search" aria-label="성분 검색" placeholder="성분명 검색 (예: 나이아신아마이드)"><button>성분 찾기</button></form>
<div class="bar"><div class="tabs" id="dtabs" role="group" aria-label="성분 분류로 골라 보기"></div><label class="fine">정렬 <select id="dsort"><option value="ko">가나다순</option><option value="rev">가나다 역순</option><option value="en">영문 이름순</option></select></label></div>
<div class="hd" aria-hidden="true"><span>성분명</span><span>분류</span><span>쉬운 설명</span><span></span></div><ul class="rows" id="drows"></ul></section>'''
page('dict.html', '성분사전 · 성분렌즈', '화장품 성분을 한글명이나 영문 INCI로 검색해 쉬운 설명을 찾아보세요.', 'dict.html', dct)

# ---------------- 가이드 목록 ----------------
def gr(g, cls=''):
    return f'<a class="gr{cls}" href="guide/{g["id"]}.html" data-c="{E(g["tag"])}">{pic(g)}<span class="tx"><span class="ct">{E(g["tag"])}</span><b>{E(g["title"])}</b><span class="sm">{E(g["sum"])}</span></span></a>'
cats = ['전체', *dict.fromkeys(g['tag'] for g in G)]
tabs = ''.join(f'<button type="button" data-t="{E(c)}" aria-pressed="{"true" if c == "전체" else "false"}">{E(c)}</button>' for c in cats)
guide = f'''<section class="gl"><h1>성분 가이드</h1><p class="lead">성분표만으로는 알기 어려운 원리와 고르는 기준을 주제별로 정리했어요.</p><div class="feat">{gr(G[0], ' big')}</div><div class="tabs" role="group" aria-label="주제로 골라 보기">{tabs}</div><div class="grs">{gr(G[0], ' f0').replace('<a ', '<a hidden ', 1)}{''.join(gr(g) for g in G[1:])}</div></section>'''
page('guide.html', '성분 가이드 · 성분렌즈', '선크림, 각질 케어, 히알루론산 등 성분표를 읽는 기준을 정리한 가이드 글', 'guide.html', guide)

# ---------------- 가이드 글 (Page6Article 틀) ----------------
WJ = '&#8288;'  # 줄바꿈 때 닫는 따옴표·각주가 다음 줄로 혼자 떨어지지 않게
def im(s):
    s = E(s).replace('&quot;', '"').replace('&#x27;', "'")
    s = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)
    s = re.sub(r'==(.+?)==', r'<mark>\1</mark>', s)
    s = re.sub(r'~~(.+?)~~', r'<mark class="o">\1</mark>', s)
    s = re.sub(r'’(?=(?:</b>)?[가-힣])', '’' + WJ, s)
    return re.sub(r' ?(\[\d+(?:, \d+)*\])', WJ + r'<sup>\1</sup>', s)
def table(rows):
    th = ''.join(f'<th scope="col">{im(c)}</th>' for c in rows[0])
    tr = ''.join('<tr>' + ''.join(f'<th scope="row">{im(c)}</th>' if j == 0 else f'<td>{im(c)}</td>' for j, c in enumerate(r)) + '</tr>' for r in rows[1:])
    return f'<div class="tw"><table><thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table></div>'
ul = lambda L: '<ul>' + ''.join(f'<li>{im(x)}</li>' for x in L) + '</ul>'
NEXT = f'''<nav class="nx" aria-label="다른 기능으로 이동"><b>내 화장품의 성분이 궁금하다면?</b><a href="../check.html">전성분 분석{I_GO}</a><a href="../compare.html">비교하기{I_GO}</a><a href="../dict.html">성분사전{I_GO}</a></nav>'''
for g in G:
    heads, out, refs = [], [], []
    for b in g['body']:
        t = b[0]
        if t == 'h': heads.append(b[1]); out.append(f'<h2 id="s{len(heads)}">{im(b[1])}</h2>')
        elif t == 'h3': out.append(f'<h3>{im(b[1])}</h3>')
        elif t == 'p': out.append(f'<p>{im(b[1])}</p>')
        elif t == 'l': out.append(ul(b[1]) if heads else f'<div class="key"><b>먼저 요약하면</b>{ul(b[1])}</div>')
        elif t == 't': out.append(table(b[1]))
        elif t == 'cap': out.append(f'<p class="cp">{im(b[1])}</p>')
        elif t == 'warn': out.append(f'<aside class="tip"><span>알아 두면 좋아요</span><b>{im(b[1])}</b><p>{im(b[2])}</p></aside>')
        elif t == 'label': out.append(f'<figure class="lb"><div><b>전성분</b> {im(b[1])}</div><figcaption>{im(b[2])}</figcaption></figure>')
        elif t == 'spf': out.append('<figure class="sp"><div>' + ''.join(f'<div><span>SPF</span><b>{E(a)}</b><span>PA</span><b>{E(p)}</b></div>' for a, p in b[1]) + f'</div><figcaption>{im(b[2])}</figcaption></figure>')
        elif t == 'refs': refs = b[1]
        else: raise SystemExit(f'{g["id"]}: 모르는 블록 {t}')
    rf = f'<details><summary>참고자료 {len(refs)}건{I_DOWN}</summary><ol>' + ''.join(f'<li><a href="{E(u)}" target="_blank" rel="noopener">{E(t)}</a></li>' for t, u in refs) + '</ol></details>' if refs else ''
    toc = ''.join(f'<li><a href="#s{i}">{im(h)}</a></li>' for i, h in enumerate(heads, 1))
    cap = f'<figcaption>{im(g["cap"])}</figcaption>' if g.get('cap') else ''
    art = f'''<section class="ar"><div class="as"><div class="ahd"><p class="bc"><a href="../guide.html">{I_BACK}성분 가이드</a></p><h1>{E(g['title'])}</h1><p class="lead">{E(g['sum'])}</p></div><nav class="toc" aria-label="목차"><ol>{toc}</ol></nav></div><figure class="hero">{pic(g, '../', g.get('alt', ''))}{cap}</figure><article class="bdy">{''.join(out)}{NEXT}{rf}<p class="cp">제품의 사용감에는 개인차가 있어요. 이 글은 일반적인 정보로, 의학적 진단이나 치료를 대신하지 않아요.</p></article></section>'''
    page(f'guide/{g["id"]}.html', f'{g["title"]} · 성분렌즈', g['sum'], 'guide.html', art, '../')

# ---------------- 소개·약관 등 ----------------
LG = open(f'{R}/src/legal.html').read()
for fn, t in LEGAL + [('admin.html', '성분 데이터 현황')]:
    sid = fn[:-5]
    m = re.search(rf'<section class="v" id="v-{sid}"><div class="w[^"]*">([\s\S]*?)</div></section>', LG)
    inner = re.sub(r'href="#(\w+)"', r'href="\1.html"', m.group(1))
    page(fn, f'{t} · 성분렌즈', f'성분렌즈 {t}', '', f'<section class="doc{" adm" if sid == "admin" else ""}">{inner}</section>' + (open(f'{R}/src/admin.js.html').read() if sid == 'admin' else ''))
print('built', len(G), 'guides')
