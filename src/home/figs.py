# 가이드 글 내용을 설명하는 도식 (사진·생성 이미지 대신 직접 그림). 320x200
B, K, L = '#1d4ed8', '#111', '#c9cdc8'
def T(x, y, s, size=15, c=K, a='middle', w=600): return f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{w}" fill="{c}" text-anchor="{a}">{s}</text>'
def chain(x, y, n, step, c, r=5):
    p = [(x + i*step, y + (7 if i % 2 else -7)) for i in range(n)]
    return f'<polyline points="{" ".join(f"{a},{b}" for a, b in p)}" fill="none" stroke="{c}" stroke-width="2.5"/>' + ''.join(f'<circle cx="{a}" cy="{b}" r="{r}" fill="{c}"/>' for a, b in p)
F = {}
F['g1'] = f'<circle cx="122" cy="100" r="68" fill="{B}"/><circle cx="198" cy="100" r="68" fill="none" stroke="{K}" stroke-width="2.5"/>' + T(94, 105, '유기자차', 15, '#fff') + T(160, 105, '혼합', 15, '#fff') + T(228, 105, '무기자차')
F['g2'] = T(92, 38, '물에 잘 녹음', 14) + T(228, 38, '기름에 잘 녹음', 14, B) + ''.join(f'<rect x="{x}" y="{y}" width="128" height="54" fill="{f}" stroke="{s}" stroke-width="2.5"/>' + T(x+64, y+35, t, 21, c) for x, y, t, f, s, c in [(28, 52, 'AHA', '#fff', K, K), (164, 52, 'BHA', B, B, '#fff'), (28, 118, 'PHA', '#fff', K, K), (164, 118, 'LHA', B, B, '#fff')])
F['g3'] = T(36, 62, '탄소 8~10개', 15, K, 'start') + chain(41, 86, 9, 10, L, 4) + T(36, 132, '탄소 12~24개', 15, B, 'start') + chain(41, 156, 18, 14, B, 5)
F['g4'] = f'<rect x="28" y="62" width="104" height="76" fill="{K}"/>' + T(80, 107, '향료', 20, '#fff') + ''.join(f'<rect x="168" y="{34+i*46}" width="124" height="36" fill="none" stroke="{B}" stroke-width="2"/>' + T(230, 57+i*46, t, 15, B) for i, t in enumerate(['리날룰', '리모넨', '시트랄']))
F['g5'] = T(36, 62, '에탄올', 15, K, 'start') + chain(41, 86, 2, 14, K) + T(36, 132, '세틸알코올', 15, B, 'start') + chain(41, 156, 16, 14, B)
F['g6'] = ''.join(f'<circle cx="{x}" cy="{y}" r="7" fill="{K}"/>' for x, y in [(98, 34), (126, 50), (154, 32), (184, 52), (212, 36), (112, 68), (168, 70), (202, 72)]) + f'<line x1="70" y1="92" x2="250" y2="92" stroke="{K}" stroke-width="2.5" stroke-dasharray="7 6"/><path d="M84 108h152l-14 62H98z" fill="{B}"/>' + T(160, 145, '여과물', 16, '#fff')
F['g7'] = ''.join(f'<rect x="36" y="{25+i*22}" width="{w}" height="13" fill="{B if i else K}"/>' for i, w in enumerate([248, 214, 176, 140, 104, 66, 30]))
F['g8'] = ''.join(f'<rect x="{34+i*28}" y="{170-h}" width="19" height="{h}" fill="{K if i < 5 else B}"/>' for i, h in enumerate([138, 104, 78, 56, 38, 14, 14, 14, 14])) + T(230, 142, '1% 이하', 15, B)
F['g9'] = f'<rect x="28" y="28" width="264" height="50" fill="{B}"/>' + T(160, 59, '기능성화장품', 19, '#fff') + ''.join(f'<rect x="{x}" y="100" width="{w}" height="68" fill="none" stroke="{K}" stroke-width="2.5"/>' + T(x+w/2, 139, t, 14) for x, w, t in [(28, 66, '미백'), (104, 90, '주름 개선'), (204, 88, '자외선 차단')])
def fig(i): return f'<svg viewBox="0 0 320 200" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">{F[i]}</svg>'
