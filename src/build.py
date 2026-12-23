# 성분렌즈 사이트 페이지 생성기 (NK Stitch 디자인 '성분렌즈 SUNGBUN LENS' 업데이트판 기준, 2026-12-23)
# 실행: python3 src/build.py && npx tailwindcss -c tailwind.config.js -i src/input.css -o assets/app.css --minify
import json, re, html, os, datetime
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
E = lambda s: html.escape(str(s), quote=True)
G = json.load(open(f'{R}/data/guides.json'))
THUMB = json.load(open(f'{R}/src/thumbs.json'))
NAMES = len({r[0] for r in json.load(open(f'{R}/data/names.json'))})
NOINDEX = '<meta name="robots" content="noindex, nofollow">'  # 12/25 공개 때 지움

NAV = [('index.html', '홈'), ('check.html', '전성분 분석'), ('compare.html', '비교하기'), ('dict.html', '성분사전'), ('guide.html', '가이드')]
LEGAL = [('about.html', '소개'), ('privacy.html', '개인정보처리방침'), ('terms.html', '이용약관'), ('notice.html', '광고·제휴 고지'), ('contact.html', '문의·오류 신고')]

def head(title, desc, root):
    return f'''<!DOCTYPE html><html lang="ko" data-root="{root}"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{E(title)}</title>{NOINDEX}
<meta name="description" content="{E(desc)}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700;800&display=swap" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block" rel="stylesheet">
<link rel="stylesheet" href="{root}assets/app.css">
<style>.material-symbols-outlined{{display:inline-block;width:1em;height:1em;line-height:1!important;overflow:hidden;white-space:nowrap;vertical-align:middle}}details>summary::-webkit-details-marker{{display:none}}@media (prefers-reduced-motion:reduce){{*{{transition:none!important;scroll-behavior:auto!important}}}}</style>
</head>
<body class="bg-light-surface text-light-on-surface font-body antialiased">
<div class="min-h-screen flex flex-col">'''

LOGO = '<svg class="w-4 h-4 shrink-0 text-light-secondary" viewBox="0 0 18 18" fill="none" aria-hidden="true"><rect x="1.5" y="1.5" width="15" height="15" stroke="currentColor" stroke-width="1.75"></rect><circle cx="9" cy="9" r="3.5" class="stroke-light-primary" stroke-width="1.75"></circle><circle cx="9" cy="9" r="1.25" fill="currentColor"></circle></svg>'

def header(active, root):
    links = ''.join(f'''<a href="{root}{h}"{' aria-current="page"' if h == active else ''} class="h-11 md:h-16 inline-flex items-center border-b-2 {'border-light-primary text-light-primary' if h == active else 'border-transparent text-light-on-surface-variant hover:text-light-primary'} font-label text-label-lg whitespace-nowrap transition-colors duration-state-change">{t}</a>''' for h, t in NAV)
    return f'''<header class="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
<div class="max-w-7xl mx-auto px-gutter-md md:px-page-margin md:h-16 flex flex-col md:flex-row md:items-center justify-between md:gap-gutter-lg">
<div class="h-12 md:h-auto flex items-center justify-between">
<a href="{root}index.html" class="inline-flex items-center gap-gutter-sm shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary">{LOGO}
<span class="font-headline text-headline-md text-light-primary tracking-tight">성분렌즈</span>
<span class="font-mono text-mono-sm text-light-on-surface-variant tracking-wider">SUNGBUN LENS</span></a></div>
<nav aria-label="주 메뉴" class="border-t border-light-outline-variant md:border-t-0 flex items-center justify-between md:justify-end gap-gutter-sm md:gap-gutter-xl overflow-x-auto">{links}</nav>
</div></header>
<main class="flex-1">'''

def footer(root):
    nav = ''.join(f'<a href="{root}{h}" class="font-label text-label-sm text-light-on-surface-variant hover:text-light-primary transition-colors">{t}</a>' for h, t in NAV)
    leg = ''.join(f'<a href="{root}{h}" class="font-label text-label-sm text-light-on-surface hover:text-light-secondary transition-colors">{t}</a>' for h, t in LEGAL)
    return f'''</main>
<footer class="border-t border-light-outline-variant bg-light-surface-container-lowest">
<div class="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg">
<div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-md">
<div class="flex flex-wrap items-center gap-gutter-sm md:gap-gutter-md"><span class="font-headline text-title-md text-light-primary">성분렌즈</span><span class="font-mono text-mono-sm text-light-secondary tracking-wider">SUNGBUN LENS</span><span class="font-body text-body-md text-light-on-surface-variant">화장품 전성분 해석 및 성분 가이드</span></div>
<div class="flex flex-wrap items-center gap-gutter-md md:gap-gutter-lg">{nav}</div></div>
<div class="border-t border-light-outline-variant pt-gutter-md flex flex-col gap-gutter-sm">
<div class="flex flex-wrap items-center gap-x-gutter-md gap-y-1">{leg}</div>
<p class="font-body text-label-sm font-medium text-light-on-surface-variant break-keep">성분 정보 출처: 식품의약품안전처 화장품 원료성분정보(공공데이터포털). 쉬운 설명은 성분렌즈가 직접 풀어 쓴 것이며, 의학적 진단이나 치료를 대신하지 않아요.</p>
<p class="font-mono text-mono-sm text-light-on-surface-variant">© 2026 성분렌즈 · sungbunlens.com</p></div>
</div></footer></div>
<script src="{root}assets/app.js" defer></script>
</body></html>'''

def page(fn, title, desc, active, body, root=''):
    os.makedirs(os.path.dirname(f'{R}/{fn}') or R, exist_ok=True)
    open(f'{R}/{fn}', 'w').write(head(title, desc, root) + header(active, root) + body + footer(root))

def ph(kicker, title, lede):
    return f'''<div class="flex flex-col gap-gutter-xs max-w-2xl"><span class="font-mono text-mono-sm text-light-secondary uppercase">{kicker}</span><h1 class="font-headline text-headline-lg text-light-on-surface break-keep">{title}</h1><p class="font-body text-body-md md:text-body-lg text-light-on-surface-variant break-keep [text-wrap:pretty]">{lede}</p></div>'''

BTN = 'inline-flex items-center justify-center gap-gutter-sm bg-light-primary text-light-on-primary px-gutter-xl py-gutter-sm rounded-none font-label text-label-lg whitespace-nowrap hover:bg-light-secondary transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2'
IBTN = 'inline-flex items-center justify-center gap-gutter-xs px-gutter-sm py-gutter-xs bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-variant transition-colors duration-state-change whitespace-nowrap'
ARROW = '<span class="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>'
DISC = '<p class="disc-text font-body text-label-sm text-light-on-surface-variant border-t border-light-outline-variant pt-gutter-md break-keep"></p>'

def frame(sfx, ta, label, dot, ph_text, action=''):
    """입력 틀: 제목 줄 / 입력칸 / 이미지·실행 버튼 줄"""
    return f'''<div class="flex flex-col">
<div class="bg-light-surface-container-low border-b border-light-outline-variant px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm"><div class="flex items-center gap-gutter-sm"><span class="w-2 h-2 {dot} inline-block" aria-hidden="true"></span><label for="{ta}" class="font-label text-label-lg text-light-on-surface">{label}</label></div><span id="ocr{sfx}" role="status" class="font-mono text-mono-sm text-light-on-surface-variant">쉼표(,)로 구분</span></div>
<div class="p-gutter-md flex-1 focus-within:shadow-[inset_0_0_0_1px_#1D4ED8]"><textarea id="{ta}" rows="4" class="w-full bg-light-surface-container-lowest border-0 p-0 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0 focus:outline-none resize-y" placeholder="{ph_text}"></textarea></div>
<div class="border-t border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
<div class="flex flex-wrap items-center gap-gutter-xs {'' if action else 'w-full justify-between'}"><span class="font-label text-label-sm text-light-on-surface-variant mr-gutter-xs">이미지로 입력</span><div class="flex items-center gap-gutter-xs">
<button id="paste{sfx}" type="button" class="{IBTN}"><span class="material-symbols-outlined text-[16px]" aria-hidden="true">content_paste</span>이미지 붙여넣기</button>
<label for="file{sfx}" class="{IBTN} cursor-pointer"><span class="material-symbols-outlined text-[16px]" aria-hidden="true">upload_file</span>이미지 불러오기</label>
<input id="file{sfx}" type="file" accept="image/*" class="hidden"></div></div>{action}</div></div>'''

# ---------------- 홈 ----------------
POP = [('나이아신아마이드', 'NIACINAMIDE', '기능성 원료'), ('징크옥사이드', 'ZINC OXIDE', '무기자차'), ('소듐하이알루로네이트', 'SODIUM HYALURONATE', '히알루론산'), ('살리실릭애씨드', 'SALICYLIC ACID', 'BHA'), ('세라마이드엔피', 'CERAMIDE NP', '세라마이드')]
WRAP = 'max-w-7xl mx-auto px-gutter-md md:px-page-margin'
IMGS = ' '.join(THUMB)
home = f'''<section class="bg-light-surface-container-lowest"><div class="{WRAP} py-gutter-xl md:py-section"><div class="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch">
<div class="lg:col-span-8 lg:pr-gutter-lg flex flex-col justify-between gap-gutter-lg md:gap-gutter-xl">
<div class="flex flex-col gap-gutter-md"><span class="font-mono text-mono-sm text-light-secondary uppercase">SUNGBUN LENS / COSMETIC INGREDIENT INDEX</span>
<h1 class="font-display text-display-lg-mobile md:text-display-lg text-light-primary break-keep text-balance">보기 어려운 화장품 성분,<br>검색만 하면 쉬운 말로 볼 수 있어요.</h1>
<p class="font-body text-body-lg text-light-on-surface-variant max-w-2xl break-keep">복잡한 영문 표기와 화학 명칭을 일상 언어로 풀어&nbsp;드려요. 전성분을 붙여넣거나 성분명을 검색해 성분의 역할과 확인할 점을 바로 살펴보세요.</p></div>
<div class="flex flex-col gap-gutter-md"><form id="homeSearch" class="flex flex-col sm:flex-row gap-gutter-sm" role="search"><label class="relative flex-1 flex items-center"><span class="sr-only">성분 검색</span><span aria-hidden="true" class="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3.5 pointer-events-none">search</span>
<input id="homeQ" type="search" placeholder="성분명 또는 영문 INCI 검색 (예: 나이아신아마이드, Zinc Oxide)" class="w-full h-12 bg-light-surface-container-low border border-light-outline-variant rounded-none pl-10 pr-gutter-md font-body text-body-md text-light-primary placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-secondary focus:ring-1 focus:ring-light-secondary focus:outline-none"></label>
<a href="check.html" class="h-12 {BTN}">성분분석 바로가기 {ARROW}</a></form>
<div class="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs"><span class="font-mono text-mono-sm text-light-on-surface-variant mr-1">POPULAR:</span>{''.join(f'<a href="dict.html?q={E(q)}" class="font-label text-label-sm text-light-primary bg-light-surface-container-low px-2.5 py-1 hover:bg-light-surface-variant hover:text-light-secondary transition-colors">{t}</a>' for q, t in [('나이아신아마이드','나이아신아마이드'),('징크옥사이드','징크옥사이드'),('살리실릭애씨드','살리실릭애씨드 (BHA)'),('세라마이드엔피','세라마이드엔피')])}</div></div></div>
<div class="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
<div class="flex items-end justify-between border-b border-light-outline-variant pb-gutter-sm shrink-0"><div class="flex flex-col gap-0.5"><span class="font-mono text-mono-sm text-light-secondary uppercase">INGREDIENT INDEX</span><h2 class="font-headline text-headline-md text-light-primary">자주 찾는 성분</h2></div><a href="dict.html" class="font-mono text-mono-sm text-light-secondary hover:underline whitespace-nowrap">성분사전 검색 →</a></div>
<div class="flex-1 grid grid-rows-5 divide-y divide-light-outline-variant">{''.join(f'<a href="dict.html?q={E(n)}" class="h-full py-gutter-sm flex items-center justify-between gap-gutter-sm hover:bg-light-surface-container-low px-1.5 -mx-1.5 transition-colors"><span class="flex items-baseline gap-gutter-sm min-w-0"><span class="font-mono text-mono-sm text-light-secondary shrink-0 w-5">{i:02d}</span><span class="flex flex-col gap-0.5 min-w-0"><span class="font-label text-label-lg text-light-primary">{n}</span><span class="font-mono text-mono-sm text-light-on-surface-variant truncate">{e}</span></span></span><span class="font-label text-label-sm text-light-secondary shrink-0">{t}</span></a>' for i, (n, e, t) in enumerate(POP, 1))}</div></div>
</div></div></section>
<section class="bg-light-surface py-gutter-xl md:py-section-lg"><div class="{WRAP} flex flex-col gap-gutter-lg md:gap-gutter-xl">
<div class="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md"><div class="flex flex-col gap-1"><span class="font-mono text-mono-sm text-light-secondary uppercase">INGREDIENT GUIDE</span><h2 class="font-headline text-headline-lg text-light-primary">성분 가이드</h2></div>
<div class="flex items-center justify-between gap-gutter-md md:gap-gutter-lg min-w-0"><div id="guideTabs" data-tone="blue" role="tablist" aria-label="가이드 카테고리" class="flex items-center gap-gutter-md md:gap-gutter-lg overflow-x-auto"></div><a href="guide.html" class="hidden sm:inline-flex items-center gap-1 font-label text-label-sm text-light-primary hover:text-light-secondary whitespace-nowrap">전체보기 <span class="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span></a></div></div>
<div id="guideCards" data-card="photo" data-img="{IMGS}" data-limit="6" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg"></div></div></section>'''
page('index.html', '성분렌즈 · 화장품 전성분 쉬운 해석', '화장품 전성분을 붙여넣거나 성분을 검색하면 쉬운 말로 풀어 주는 무료 성분 해석 사이트', 'index.html', home)

# ---------------- 전성분 분석 ----------------
def HOW(steps, key):
    li = ''.join(f'<li>{t}</li>' for t, _ in steps)
    f = f'assets/how/{key}.jpg'
    pic = f'<img src="{f}" alt="입력 예시 화면" loading="lazy" class="hidden md:block max-w-full h-auto border border-light-outline-variant rounded-sm">' if os.path.exists(f'{R}/{f}') else ''
    return f'<details class="w-full"><summary class="cursor-pointer list-none inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-secondary"><span class="material-symbols-outlined text-[18px]" aria-hidden="true">help</span>사용법 보기</summary><div class="mt-gutter-sm grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-center"><ol class="list-decimal pl-5 flex flex-col gap-gutter-xs font-body text-body-md text-light-on-surface-variant break-keep">{li}</ol>{pic}</div></details>'

GO_A = f'<button id="goA" type="button" class="w-full sm:w-auto shrink-0 {BTN}">성분 해석하기 {ARROW}</button>'
check = f'''<section class="bg-light-surface-container-lowest border-b border-light-outline-variant"><div class="{WRAP} py-gutter-xl md:py-section flex flex-col gap-gutter-lg">
{ph('INGREDIENT ANALYZER','전성분 분석','제품의 전성분 표기를 그대로 붙여넣으면, 성분마다 어떤 역할로 들어갔는지와 확인할 점을 쉬운 말로 정리해&nbsp;드려요.')}
<div class="border border-light-outline-variant bg-light-surface-container-lowest">{frame('A','inA','전성분 입력','bg-light-primary','전성분을 쉼표로 구분해 붙여넣거나 이미지로 불러오세요', GO_A)}</div>
{HOW([(x, 0) for x in ['<b>전성분 복사:</b> 쇼핑몰 상세페이지나 제품 뒷면의 전성분을 그대로 복사해요. 함량 표기(예: 30,000ppm)가 붙어 있어도 괜찮아요.','<b>사진으로 넣기:</b> 전성분 사진을 붙여넣거나 불러오면 글자를 읽어 입력칸에 채워&nbsp;드려요. 틀린 글자는 고친 뒤 눌러&nbsp;주세요.','<b>성분 해석하기:</b> 자외선 차단 방식, 각질 케어 성분, 기능성 원료, 알레르기 유발 성분, 발효 유래 성분이 한 번에 나와요.','<b>성분 눌러 보기:</b> 표의 성분을 누르면 식약처 공개 정보가 보여요. 틀린 정보는 화면 오른쪽 아래 오류 신고로 알려&nbsp;주세요.']], 'check')}
</div></section>
<section id="outA" class="hidden bg-light-surface scroll-mt-24 md:scroll-mt-16"><div class="{WRAP} py-gutter-xl md:py-section flex flex-col gap-gutter-xl">
<div class="flex flex-col gap-gutter-md"><div class="flex flex-col gap-gutter-xs"><div class="flex items-center justify-between"><h2 class="font-headline text-headline-md text-light-on-surface">분석 요약</h2><span id="cntA" class="font-mono text-mono-sm text-light-secondary tabular-nums"></span></div>
<p class="font-body text-xs font-normal text-light-on-surface-variant break-keep">완제품의 효능·효과가 아니라, 성분 하나하나의 일반적인 특성을 기준으로 정리한 참고 안내예요.</p></div>
<dl id="sumA" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-gutter-sm md:gap-gutter-md"></dl></div>
<div class="flex flex-col gap-gutter-lg"><div class="flex flex-col gap-gutter-xs"><div class="flex items-center gap-gutter-xs"><h2 class="font-headline text-headline-md text-light-on-surface">전성분 해석</h2><span class="relative group inline-flex" tabindex="0" aria-label="순서 기준"><span class="material-symbols-outlined text-[20px] text-light-on-surface cursor-help" aria-hidden="true">info</span><span role="tooltip" class="pointer-events-none fixed inset-x-gutter-md mt-gutter-xl md:mt-0 md:absolute md:inset-x-auto md:left-full md:top-1/2 md:-translate-y-1/2 md:ml-gutter-sm md:w-[min(560px,50vw)] bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant break-keep opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus:opacity-100 group-focus:visible transition-opacity duration-150 z-20">전성분은 많이 들어간 순서로 적어요. 다만 1% 이하 성분과 향료·색소는 순서와 상관없이 적을 수 있어요.</span></span></div>
<p class="font-body text-xs font-normal text-light-on-surface-variant break-keep">전성분을 표기 순서대로 풀이한 참고 정보예요. 제품의 실제 사용 결과나 안전성을 보장하지 않아요.</p></div>
<div id="tabsA" role="tablist" aria-label="성분 역할 필터" class="flex items-center gap-gutter-lg border-b border-light-outline-variant overflow-x-auto"></div>
<div class="bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden"><table class="w-full md:table-fixed text-left border-collapse block md:table">
<thead class="hidden md:table-header-group"><tr class="border-b border-light-outline-variant bg-light-surface-container-low">{''.join(f'<th scope="col" class="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant {w}">{t}</th>' for t,w in [('순서','w-16'),('성분명 / INCI','w-60'),('주요 역할','w-52'),('쉬운 설명','')])}</tr></thead>
<tbody id="rowsA" class="divide-y divide-light-outline-variant block md:table-row-group"></tbody></table></div></div>
{DISC}</div></section>'''
page('check.html', '전성분 분석 · 성분렌즈', '전성분을 붙여넣거나 사진으로 넣으면 성분마다 쉬운 설명과 확인할 점을 보여 줘요.', 'check.html', check)

# ---------------- 비교 ----------------
compare = f'''<section class="bg-light-surface-container-lowest border-b border-light-outline-variant"><div class="{WRAP} py-gutter-xl md:py-section flex flex-col gap-gutter-lg">
{ph('INGREDIENT COMPARISON','비교하기','비교할 두 화장품의 전성분을 A, B 칸에 각각 붙여넣고 비교하기를 누르면 분류별 성분 개수와 전성분별 쉬운 설명을 나란히 보여&nbsp;드려요.')}
<div class="border border-light-outline-variant bg-light-surface-container-lowest grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-light-outline-variant">{frame('CA','cA','제품 A 전성분','bg-light-primary','제품 A의 전성분을 쉼표로 구분해 붙여넣거나 이미지로 불러오세요')}{frame('CB','cB','제품 B 전성분','bg-light-outline','제품 B의 전성분을 쉼표로 구분해 붙여넣거나 이미지로 불러오세요')}</div>
<div class="flex justify-center"><button id="goC" type="button" class="w-full sm:w-auto {BTN}">비교하기 {ARROW}</button></div>
{HOW([(x, 0) for x in ['두 제품의 전성분을 A, B 칸에 각각 붙여넣거나 사진으로 넣어요.','분류별(보습·유분·향 등) 성분 개수가 막대로 나와요. 막대를 누르면 공통 성분과 한쪽에만 있는 성분이 보여요.','주요 항목 비교 표에서 두 제품이 다른 항목은 굵게 표시돼요.','함량은 비교하지 않아요. 어느 제품이 더 좋다는 판단이 아니에요.']], 'compare')}
</div></section>
<section id="outC" class="hidden bg-light-surface scroll-mt-24 md:scroll-mt-16"><div class="{WRAP} py-gutter-xl md:py-section flex flex-col gap-section">
<div class="flex flex-col gap-gutter-lg"><div class="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md"><div class="flex flex-col gap-gutter-xs"><div class="flex items-center gap-gutter-xs"><h2 class="font-headline text-headline-md text-light-on-surface">분류별 성분 개수</h2><span class="relative group inline-flex" tabindex="0" aria-label="계산 방법"><span class="material-symbols-outlined text-[20px] text-light-on-surface cursor-help" aria-hidden="true">info</span><span role="tooltip" class="pointer-events-none fixed inset-x-gutter-md mt-gutter-xl md:mt-0 md:absolute md:inset-x-auto md:left-full md:top-1/2 md:-translate-y-1/2 md:ml-gutter-sm md:w-[min(560px,50vw)] bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant break-keep opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus:opacity-100 group-focus:visible transition-opacity duration-150 z-20">전성분의 각 성분을 제품 종류에 맞는 분류(보습·유분·향 등)로 나눠 개수를 셌어요. 한 성분이 두 분류에 들 수도 있어요. 함량은 비교하지 않아요. 1% 이하 성분과 향료·색소는 순서를 바꿔 적을 수 있어서, 순서로 함량을 추정하면 같은 제품도 다르게 나올 수 있기 때문이에요.</span></span></div><p class="font-body text-body-md text-light-on-surface-variant">막대를 누르면 해당 성분이 보여요.</p></div>
<div class="flex items-center gap-gutter-lg font-label text-label-sm text-light-on-surface"><span class="inline-flex items-center gap-gutter-xs"><span class="w-3 h-3 bg-light-on-surface" aria-hidden="true"></span>제품 A (왼쪽)</span><span class="inline-flex items-center gap-gutter-xs"><span class="w-3 h-3 bg-light-outline" aria-hidden="true"></span>제품 B (오른쪽)</span></div></div>
<div class="bg-light-surface-container-lowest border border-light-outline-variant"><div class="hidden md:grid grid-cols-[38fr_24fr_38fr] items-center bg-light-surface-container-low border-b border-light-outline-variant px-gutter-lg py-gutter-md gap-gutter-lg font-title text-title-md text-light-on-surface"><span class="inline-flex items-center justify-end gap-gutter-xs">제품 A<span class="w-2.5 h-2.5 bg-light-on-surface" aria-hidden="true"></span></span><span class="text-center font-label text-label-lg">성분 분류</span><span class="inline-flex items-center gap-gutter-xs"><span class="w-2.5 h-2.5 bg-light-outline" aria-hidden="true"></span>제품 B</span></div>
<div id="barsC" class="divide-y divide-light-outline-variant"></div></div></div>
<div class="flex flex-col gap-gutter-lg"><h2 class="font-headline text-headline-md text-light-on-surface">주요 항목 비교</h2><div class="bg-light-surface-container-lowest border border-light-outline-variant overflow-x-auto"><table class="w-full text-left border-collapse"><thead><tr class="bg-light-surface-container-low border-b border-light-outline-variant">{''.join(f'<th scope="col" class="py-gutter-sm px-gutter-md md:px-gutter-lg font-label text-label-sm text-light-on-surface-variant {w}">{t}</th>' for t, w in [('항목','w-1/3'),('제품 A','w-1/3'),('제품 B','w-1/3')])}</tr></thead><tbody id="chkC" class="divide-y divide-light-outline-variant"></tbody></table></div></div>
<div class="flex flex-col gap-gutter-lg"><h2 class="font-headline text-headline-md text-light-on-surface">전성분 상세 비교</h2>
<div class="bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden"><table class="w-full md:table-fixed text-left border-collapse block md:table"><thead class="hidden md:table-header-group"><tr class="bg-light-surface-container-low border-b border-light-outline-variant"><th scope="col" class="w-16 px-gutter-sm py-gutter-md text-center font-mono text-mono-sm text-light-on-surface-variant">NO.</th>{''.join(f'<th scope="col" class="px-gutter-lg py-gutter-md border-l border-light-outline-variant"><span class="flex items-center justify-between gap-gutter-sm"><span class="font-title text-title-md text-light-on-surface">제품 {k} 전성분</span><span id="n{k}" class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums"></span></span></th>' for k in 'AB')}</tr></thead><tbody id="rowsC" class="divide-y divide-light-outline-variant block md:table-row-group"></tbody></table></div></div>
{DISC}</div></section>'''
page('compare.html', '비교하기 · 성분렌즈', '두 화장품의 전성분을 넣으면 분류별 성분 개수와 공통·차이 성분을 나란히 보여 줘요.', 'compare.html', compare)

# ---------------- 성분 사전 ----------------
dct = f'''<section class="bg-light-surface-container-lowest"><div class="{WRAP} pt-gutter-xl md:pt-section pb-gutter-lg flex flex-col gap-gutter-lg">
<div class="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg">{ph('INGREDIENT DICTIONARY','성분사전','한글명이나 영문 INCI 명칭을 검색해 성분이 무엇이고 화장품에 왜 들어가는지 찾아보세요.')}
<label class="relative flex items-center w-full md:w-96 shrink-0"><span class="sr-only">성분 검색</span><span aria-hidden="true" class="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 pointer-events-none">search</span><input id="dq" type="search" placeholder="성분명 또는 영문 INCI 검색" class="w-full bg-light-surface-container-low border border-light-outline-variant pl-10 pr-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"></label></div>
<div class="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md"><div id="dtabs" role="tablist" aria-label="성분 분류" class="flex items-center gap-gutter-lg overflow-x-auto min-w-0"></div>
<label class="flex items-center gap-gutter-sm pb-gutter-sm font-label text-label-sm text-light-on-surface-variant shrink-0">정렬 <select id="dsort" class="bg-light-surface-container-low border border-light-outline-variant pl-gutter-sm pr-gutter-xl py-gutter-xs font-label text-label-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"><option value="ko">이름순 (가나다)</option><option value="rev">이름순 (역순)</option><option value="en">영문명순 (A-Z)</option></select></label></div>
</div></section>
<section class="bg-light-surface"><div class="{WRAP} py-gutter-xl md:py-section flex flex-col gap-gutter-md">
<p id="dcount" class="font-mono text-mono-sm text-light-on-surface-variant"></p>
<div class="bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden"><table class="w-full md:table-fixed text-left border-collapse block md:table"><thead class="hidden md:table-header-group"><tr class="bg-light-surface-container-low border-b border-light-outline-variant">{''.join(f'<th scope="col" class="py-gutter-sm px-gutter-md font-label text-label-sm text-light-on-surface-variant {w}">{t}</th>' for t,w in [('성분명 / INCI','w-72'),('분류','w-44 border-l border-light-outline-variant'),('쉬운 설명','border-l border-light-outline-variant')])}</tr></thead><tbody id="drows" class="divide-y divide-light-outline-variant block md:table-row-group"></tbody></table></div>
<p class="font-body text-xs font-normal text-light-on-surface-variant break-keep">쉬운 설명이 있는 성분을 먼저 보여 줘요. 검색하면 식약처 목록 {NAMES:,}개 중 이름이 맞는 성분도 함께 나와요.</p>
</div></section>'''
page('dict.html', '성분사전 · 성분렌즈', '화장품 성분을 한글명이나 영문 INCI로 검색해 쉬운 설명을 찾아보세요.', 'dict.html', dct)

# ---------------- 가이드 목록 ----------------
guide = f'''<section class="bg-light-surface-container-lowest"><div class="{WRAP} py-gutter-xl md:py-section flex flex-col gap-gutter-lg md:gap-gutter-xl">
{ph('EDITORIAL GUIDE','성분 가이드','성분표만으로는 알기 어려운 원리와 고르는 기준을 주제별 아티클로 차분하게 정리했어요.')}
<article class="bg-light-surface-container-low grid grid-cols-1 lg:grid-cols-12 overflow-hidden"><div class="lg:col-span-4 aspect-[16/9] lg:aspect-auto lg:h-64"><img src="{THUMB["g1"]}" alt="" class="w-full h-full object-cover"></div><div id="guideFeat" class="lg:col-span-8 p-gutter-lg flex flex-col justify-between gap-gutter-md"></div></article>
</div></section>
<section class="bg-light-surface"><div class="{WRAP} py-gutter-xl md:py-section flex flex-col gap-gutter-lg">
<div id="guideTabs" role="tablist" aria-label="가이드 카테고리" class="flex items-center gap-gutter-md md:gap-gutter-lg overflow-x-auto"></div>
<div id="guideCards" data-card="row" data-img="{IMGS}" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch"></div></div></section>'''
page('guide.html', '성분 가이드 · 성분렌즈', '선크림, 각질 케어, 히알루론산 등 성분표를 읽는 기준을 정리한 가이드 글', 'guide.html', guide)

# ---------------- 가이드 글 ----------------
def im(s):
    s = E(s)
    s = re.sub(r'\*\*(.+?)\*\*', r'<b class="text-light-on-surface">\1</b>', s)
    s = re.sub(r' ?\[(\d+(?:, \d+)*)\]', r'<sup class="text-light-secondary font-mono text-[11px]">[\1]</sup>', s)
    return s
def table(rows):
    th = ''.join(f'<th scope="col" class="py-gutter-sm px-gutter-sm md:px-gutter-md font-label text-label-sm text-light-on-surface-variant">{im(c)}</th>' for c in rows[0])
    tr = ''.join('<tr class="border-b border-light-outline-variant last:border-0">' + ''.join(f'<td class="py-gutter-md px-gutter-sm md:px-gutter-md {"font-title text-title-md" if j == 0 else "font-body text-body-md text-light-on-surface-variant"} break-keep align-top">{im(c)}</td>' for j, c in enumerate(r)) + '</tr>' for r in rows[1:])
    return f'<div class="bg-light-surface-container-lowest overflow-x-auto"><table class="w-full min-w-[520px] text-left border-collapse"><thead><tr class="bg-light-surface-container-low border-b border-light-outline-variant">{th}</tr></thead><tbody>{tr}</tbody></table></div>'
SQUARE = {'g1', 'g2', 'g7'}  # 정사각 원본이 있는 사진. 나머지는 가로 사진
for gi, g in enumerate(G):
    B = g['body']; heads = [b[1] for b in B if b[0] == 'h']
    out, take, refs, lede = [], None, [], None
    first_h = next((i for i, b in enumerate(B) if b[0] == 'h'), len(B))
    for i, b in enumerate(B):
        t = b[0]
        if t == 'l' and i < first_h and take is None: take = b[1]; continue
        if t == 'toc' or t == 'img': continue
        if t == 'cap' and i > 0 and B[i-1][0] == 'img': out.append(f'<p class="font-body text-label-sm text-light-on-surface-variant">{im(b[1])}</p>') if False else None; continue
        if t == 'h': n = heads.index(b[1]) + 1; out.append(f'</div><div id="s{n}" class="flex flex-col gap-gutter-md scroll-mt-28 md:scroll-mt-24 pt-gutter-md"><h2 class="font-headline text-headline-lg break-keep">{im(b[1])}</h2>')
        elif t == 'h3': out.append(f'<h3 class="font-headline text-headline-md pt-gutter-md break-keep">{im(b[1])}</h3>')
        elif t == 'p': out.append(f'<p class="font-body text-body-lg text-light-on-surface-variant break-keep">{im(b[1])}</p>')
        elif t == 'l': out.append('<ul class="flex flex-col gap-gutter-xs list-disc pl-5 font-body text-body-lg text-light-on-surface-variant break-keep">' + ''.join(f'<li>{im(x)}</li>' for x in b[1]) + '</ul>')
        elif t == 'cap': out.append(f'<p class="font-body text-label-sm text-light-on-surface-variant text-right">{im(b[1])}</p>')
        elif t == 't': out.append(table(b[1]))
        elif t == 'warn': out.append(f'<aside class="border-l-4 border-light-secondary bg-light-surface-container-low px-gutter-md md:px-gutter-lg py-gutter-md flex flex-col gap-gutter-xs"><span class="font-label text-label-sm text-light-secondary">알아 두면 좋아요 · {im(b[1])}</span><p class="font-body text-body-md text-light-on-surface break-keep">{im(b[2])}</p></aside>')
        elif t == 'sum': out.append(f'<p class="bg-light-surface-container-lowest p-gutter-md md:p-gutter-lg font-body text-body-md break-keep">{im(b[1])}</p>')
        elif t == 'refs': refs = b[1]
    body = ''.join(out)
    intro_end = body.find('</div><div id="s1"')
    intro, rest = (body[:intro_end], body[intro_end:]) if intro_end >= 0 else (body, '')
    tk = f'<div class="bg-light-surface-container-lowest border-l-4 border-l-light-primary p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-sm"><span class="font-mono text-mono-sm text-light-primary uppercase">KEY TAKEAWAYS</span><ul class="flex flex-col gap-gutter-xs list-disc pl-5 font-body text-body-md break-keep">' + ''.join(f'<li>{im(x)}</li>' for x in take) + '</ul></div>' if take else ''
    rf = f'<details class="border-t border-light-outline-variant pt-gutter-md"><summary class="cursor-pointer list-none font-label text-label-lg">참고자료 · {len(refs)}건</summary><ol class="mt-gutter-sm list-decimal pl-5 flex flex-col gap-gutter-xs font-body text-body-md text-light-on-surface-variant">' + ''.join(f'<li><a href="{E(u)}" target="_blank" rel="noopener" class="hover:text-light-secondary underline-offset-2 hover:underline break-keep">{E(t)}</a></li>' for t, u in refs) + '</ol></details>' if refs else ''
    toc = ''.join(f'<li><a href="#s{i+1}" class="block py-gutter-sm border-b border-light-outline-variant last:border-0 font-label text-label-lg hover:text-light-secondary break-keep">{i+1:02d}. {E(h)}</a></li>' for i, h in enumerate(heads))
    img = THUMB.get(g['id'])
    hero = f'''<section class="bg-light-surface-container-lowest"><div class="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl md:py-section"><div class="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center">
<div class="{'lg:col-span-8' if img else 'lg:col-span-12'} flex flex-col gap-gutter-md"><div class="flex flex-wrap items-center gap-gutter-sm md:gap-gutter-md"><a href="../guide.html" class="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-on-surface-variant hover:text-light-primary"><span class="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>가이드 목록</a><span class="text-light-outline-variant" aria-hidden="true">/</span><span class="font-label text-label-sm text-light-secondary">{E(g['tag'])}</span><span class="font-mono text-mono-sm text-light-on-surface-variant">성분렌즈 · NK{' · 초안' if g.get('draft') else ''}</span></div>
<h1 class="font-display text-display-lg-mobile md:text-display-lg text-balance break-keep">{E(g['title'])}</h1><p class="font-body text-body-lg text-light-on-surface-variant break-keep">{E(g['sum'])}</p></div>
{f'<div class="lg:col-span-4"><div class="bg-light-surface-container-low overflow-hidden aspect-[16/10] {'lg:aspect-square' if g['id'] in SQUARE else ''}"><img src="../{img}" alt="" class="w-full h-full object-cover"></div></div>' if img else ''}</div></div></section>'''
    art = f'''{hero}<section class="bg-light-surface"><div class="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl md:py-section"><div class="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
<article class="lg:col-span-8 flex flex-col gap-gutter-xl md:gap-section"><div class="flex flex-col gap-gutter-lg empty:hidden">{intro}{tk}{rest}</div>{rf}
<p class="font-body text-label-sm text-light-on-surface-variant pt-gutter-md break-keep">제품의 사용감에는 개인차가 있어요. 이 글은 일반적인 정보로, 의학적 진단이나 치료를 대신하지 않아요.</p></article>
<aside class="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-gutter-lg">{f'<nav aria-label="목차" class="bg-light-surface-container-lowest p-gutter-md md:p-gutter-lg"><span class="font-mono text-mono-sm text-light-on-surface-variant uppercase">TABLE OF CONTENTS</span><ol class="mt-gutter-sm">{toc}</ol></nav>' if heads else ''}
<div class="bg-light-surface-container-lowest p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-sm"><span class="font-mono text-mono-sm text-light-secondary uppercase">CHECK INGREDIENTS</span><span class="font-title text-title-md break-keep">내 제품 전성분으로 확인하기</span><p class="font-body text-body-md text-light-on-surface-variant break-keep">전성분을 붙여넣으면 이 글에서 다룬 성분이 몇 번째에 들어 있는지 바로 볼 수 있어요.</p><a href="../check.html" class="{BTN} !px-gutter-md">{E(g.get('cta') or '전성분 붙여넣어 분석하기')} {ARROW}</a></div></aside>
</div></div></section>'''
    page(f'guide/{g["id"]}.html', f'{g["title"]} · 성분렌즈', g['sum'], 'guide.html', art, '../')

# ---------------- 소개·약관 등 ----------------
LG = open(f'{R}/src/legal.html').read()
for fn, t in LEGAL + [('admin.html', '성분 데이터 현황')]:
    sid = fn[:-5]
    m = re.search(rf'<section class="v" id="v-{sid}"><div class="w[^"]*">([\s\S]*?)</div></section>', LG)
    inner = m.group(1) if m else ''
    inner = re.sub(r'href="#(\w+)"', r'href="\1.html"', inner)
    inner = (inner.replace('<h1>', '<h1 class="font-headline text-headline-lg mb-gutter-md">').replace('<h2>', '<h2 class="font-headline text-headline-md mt-gutter-xl mb-gutter-sm">')
             .replace('<p>', '<p class="font-body text-body-lg text-light-on-surface-variant break-keep mb-gutter-sm">').replace('<p class="mut">', '<p class="font-body text-body-md text-light-outline mb-gutter-sm">')
             .replace('<ul>', '<ul class="list-disc pl-5 font-body text-body-lg text-light-on-surface-variant mb-gutter-sm">').replace('<a href', '<a class="underline text-light-secondary" href'))
    page(fn, f'{t} · 성분렌즈', f'성분렌즈 {t}', '', f'<section class="bg-light-surface-container-lowest"><div class="max-w-3xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl md:py-section">{inner}</div></section>' + (open(f'{R}/src/admin.js.html').read() if sid == 'admin' else ''))
print('built', len(G), 'guides')
