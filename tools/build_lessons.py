"""레슨 생성기: 템플릿(seq=순차 엔진, beat=동시 요청 엔진) + 메타 + 데이터(ld/<id>.js)"""
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import re, sys, json

TPL = {'seq': open(ROOT+'/tools/templates/tpl_seq.html').read(), 'beat': open(ROOT+'/tools/templates/tpl_beat.html').read()}

def sub1(pat, rep, s, lid):
    s2, n = re.subn(pat, lambda m: rep(m) if callable(rep) else rep, s, count=1, flags=re.S)
    if n != 1: print(lid, 'MISS', pat[:40])
    return s2

def build(lid, m):
    s = TPL[m['tpl']]
    s = sub1(r'<title>.*?</title>', f"<title>{m['title']} · 알고 보면</title>", s, lid)
    s = sub1(r'<meta name="claude:search" content="[^"]*">', f'<meta name="claude:search" content="{m["search"]}">', s, lid)
    s = sub1(r'<div class="crumb">.*?</div>', f'<div class="crumb">{m["crumb"]}</div>', s, lid)
    s = sub1(r'<h1>.*?</h1>', f"<h1>{m['h1']}</h1>", s, lid)
    mi, lv, st = m['pills']
    s = sub1(r'<div class="pills">.*?</div>', f'<div class="pills"><span class="pill p1">◷ {mi}분</span><span class="pill p2">▮ {lv}</span><span class="pill p3">≡ {st}단계</span></div>', s, lid)
    s = sub1(r'<p class="sub">.*?</p>', f'<p class="sub">{m["sub"]}</p>', s, lid)
    s = sub1(r'(<svg id="d"[^>]*aria-label=")[^"]*', lambda mm: mm.group(1) + m['aria'], s, lid)
    if m['tpl'] == 'seq':
        for i, c in enumerate(m['chips']):
            s = sub1(rf'(<div class="chip" id="c{i}"><small>)[^<]*', lambda mm, c=c: mm.group(1) + c, s, lid)
        s = sub1(r'<div class="legend">.*?</div>', '<div class="legend">\n' + '\n'.join(f'        <span><i style="background:{c}"></i>{t}</span>' for c, t in m['legend']) + '\n      </div>', s, lid)
    s = sub1(r"const LID='[^']*';", f"const LID='{lid}';", s, lid)
    data = open(f'{ROOT}/content/lessons/{lid}.js').read()
    a = s.index('const N={'); b = s.index('const svg=document.getElementById')
    s = s[:a] + data.strip() + '\n' + s[b:]
    open(ROOT+'/site/' + m.get('file', lid + '.html'), 'w').write(s)

if __name__ == '__main__':
    META = json.load(open(ROOT+'/content/lessons/meta.json'))
    for lid in (sys.argv[1:] or META.keys()):
        build(lid, META[lid])
    print('built', sys.argv[1:] or list(META))
