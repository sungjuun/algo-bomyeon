"""레슨 자동 검사.

커리큘럼(site/curriculum.js)에서 열린 레슨(href 있는 것)을 모두 열고 단계를 하나씩 눌러 보며 확인한다.

실패로 치는 것 (exit 1)
- 페이지 스크립트 오류, 콘솔 오류
- 단계 수가 커리큘럼의 steps와 다름
- 그림 경로에 NaN·undefined (선이 깨짐)
- 코드 블록(pre)이 오른쪽 설명 칸을 넘침
- 그 단계에 보여야 할 블록이 확대된 그림 밖으로 잘림
- 연결선이 아이소메트릭 축(±30°, 세로)을 벗어남 (DR.paths가 예비로 비스듬한 선을 그린 경우)
- 서버·저장소 블록 윗면의 이름·부가 설명이 블록 밖으로 나감 (긴 이름은 label에 \n)
- 단계의 마지막 장면(움직임 줄이기 모드)에서 말풍선·꼬리표가 블록을 가리거나 서로 겹침
- 데이터 실수: show·flow·note·down·LINKS가 없는 노드를 가리킴, note·down 노드가 그 단계 show에 없음,
  w·good이 칩 범위를 넘음, LEARN이 없는 단계를 가리킴, seq 레슨에 N.web 없음

경고만 하는 것
- 연결선(LINKS)이 없는 두 노드 사이의 flow: 선 없이 곡선으로 날아가서 끊겨 보일 수 있음

사용법
  pip install playwright && playwright install chromium
  python tools/tests/check_lessons.py                 # 열린 레슨 전부
  python tools/tests/check_lessons.py dns big-o       # 특정 레슨만 (레슨 id = 파일 이름)
  python tools/tests/check_lessons.py --shots dns     # 단계별 마지막 장면을 모아 shots/lessons/<id>.png로 저장
"""
import base64
import os
import subprocess
import sys
import time
import urllib.request

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SHOTS = os.path.join(ROOT, 'shots', 'lessons')
PORT = 8767
BASE = f'http://localhost:{PORT}'

fails = []
warns = []

# 레슨 데이터(N, LINKS, S, LEARN)는 페이지의 블록 { } 안 const라 밖에서 안 보인다.
# 그래서 HTML에서 'const N=' 줄부터 'const LEARN=' 줄까지 잘라 따로 실행해 읽는다.
def data_source(html):
    lines = html.split('\n')
    try:
        a = next(i for i, l in enumerate(lines) if l.startswith('const N='))
        z = next(i for i, l in enumerate(lines) if i > a and l.startswith('const LEARN='))
    except StopIteration:
        return None
    # LEARN 뒤에 의사코드(CODE)·패킷(PKT) 데이터가 붙어 있으면 거기까지
    e = next((i for i, l in enumerate(lines) if i > z and l.startswith('const svg=document.getElementById')), z + 1)
    return '\n'.join(lines[a:e])


DATA_CHECK = r"""(src) => {
  const out = [], warn = [];
  const {N, LINKS: L, S, LEARN} = new Function(src + ';return {N, LINKS: typeof LINKS === "undefined" ? [] : LINKS, S, LEARN};')();
  const has = k => Object.prototype.hasOwnProperty.call(N, k);
  const linked = (a, b) => L.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  const beat = S.some(s => Array.isArray(s.flow) && Array.isArray((s.flow[0] || [])[0]));
  if (!beat && !has('web')) out.push('N.web이 없음 (seq 템플릿이 요구함)');
  L.forEach(([a, b]) => { if (!has(a) || !has(b)) out.push(`LINKS [${a}, ${b}]: 없는 노드`); });
  S.forEach((s, i) => {
    const tag = `단계 ${i + 1}`;
    const show = s.show || Object.keys(N);
    show.forEach(k => { if (!has(k)) out.push(`${tag}: show의 '${k}'가 N에 없음`); });
    const legs = beat ? (s.flow || []).flat() : (s.flow || []);
    legs.forEach(([a, b]) => {
      if (!has(a) || !has(b)) { out.push(`${tag}: flow [${a}, ${b}]에 없는 노드`); return; }
      if (s.show && (!show.includes(a) || !show.includes(b))) out.push(`${tag}: flow [${a}, ${b}]의 노드가 show에 없음`);
      if (a !== b && !linked(a, b)) warn.push(`${tag}: flow [${a}, ${b}]에 연결선이 없음`);
    });
    // note: ['노드', '글'] 하나 또는 [['노드', '글'], ...] 여러 개
    (!s.note ? [] : Array.isArray(s.note[0]) ? s.note : [s.note]).forEach(nt => {
      if (!Array.isArray(nt) || nt.length !== 2 || typeof nt[1] !== 'string') { out.push(`${tag}: note 형식이 ['노드', '글']이 아님`); return; }
      if (!has(nt[0])) out.push(`${tag}: note의 '${nt[0]}'가 N에 없음`);
      else if (s.show && !show.includes(nt[0])) out.push(`${tag}: note의 '${nt[0]}'가 show에 없음`);
    });
    // down: 장애 난 노드 목록. 그 단계에 보이는 노드여야 해요
    (s.down || []).forEach(k => {
      if (!has(k)) out.push(`${tag}: down의 '${k}'가 N에 없음`);
      else if (s.show && !show.includes(k)) out.push(`${tag}: down의 '${k}'가 show에 없음`);
    });
    const nc = (s.c || []).length;
    ['w', 'good'].forEach(f => { if (s[f] !== undefined && (s[f] < 0 || s[f] >= nc)) out.push(`${tag}: ${f}=${s[f]}가 칩 ${nc}개 범위 밖`); });
  });
  LEARN.forEach(([t, i]) => { if (i < 0 || i >= S.length) out.push(`LEARN '${t}': 없는 단계 ${i}`); });
  // 의사코드 패널: 단계 수, 줄 번호 범위, 카운터 길이
  const X = new Function(src + ';return {C: typeof CODE === "undefined" ? null : CODE, P: typeof PKT === "undefined" ? null : PKT};')();
  if (X.C) {
    if (X.C.at.length !== S.length) out.push(`CODE.at이 ${X.C.at.length}개, 단계는 ${S.length}개`);
    X.C.at.forEach((a, i) => a.forEach(n => { if (n < 1 || n > X.C.lines.length) out.push(`CODE.at 단계 ${i + 1}: 없는 줄 ${n}`); }));
    Object.entries(X.C.cnt || {}).forEach(([k, v]) => { if (v.length !== S.length) out.push(`CODE.cnt '${k}'가 ${v.length}개, 단계는 ${S.length}개`); });
    X.C.lines.forEach((l, i) => { if (l.length > 48) warn.push(`CODE ${i + 1}번 줄이 ${l.length}자 (길면 가로 스크롤)`); });
  }
  // 패킷 표: 단계 수, 늘어나기만 하는지, 호스트 이름
  if (X.P) {
    if (X.P.at.length !== S.length) out.push(`PKT.at이 ${X.P.at.length}개, 단계는 ${S.length}개`);
    X.P.at.forEach((n, i) => { if (n > X.P.rows.length) out.push(`PKT.at 단계 ${i + 1}: 줄 ${n}개 > 전체 ${X.P.rows.length}개`); if (i && n < X.P.at[i - 1]) out.push(`PKT.at 단계 ${i + 1}: 줄 수가 줄어듦`); });
    X.P.rows.forEach((r, j) => { [r.a, r.b].forEach(h => { if (!X.P.hosts[h]) out.push(`PKT ${j + 1}번 줄: 없는 호스트 '${h}'`); }); if (j && r.t < X.P.rows[j - 1].t) out.push(`PKT ${j + 1}번 줄: 시간이 앞 줄보다 이름`); });
  }
  return {out, warn, pat: X.P ? X.P.at : null};
}"""

# 단계마다: 깨진 경로, 넘친 코드 블록, 그리고 보여야 할 블록이 확대된 화면(viewBox) 밖으로 잘리는지.
# DR.fit은 확대할 때 화면을 기본 그림 영역(0~800, 0~480) 안으로 끌어당기므로, 블록이 적은 단계에서
# 블록이 그 영역 밖에 있으면 잘린다. svg._vb는 fit이 정한 최종 viewBox(애니메이션 목표값).
STEP_CHECK = r"""([src, i]) => {
  const out = {
    bad: [...document.querySelectorAll('svg path')].filter(p => /NaN|undefined/.test(p.getAttribute('d') || '')).length,
    // 글꼴이 조금 넓은 환경(리눅스 CI 등)에서도 안 넘치게, 글자 사이를 살짝 벌려서 여유를 확인한다
    over: [...document.querySelectorAll('pre')].filter(p => {
      if (!p.offsetParent) return false;
      const ls = p.style.letterSpacing; p.style.letterSpacing = '0.02em';
      const o = p.scrollWidth > p.clientWidth + 2; p.style.letterSpacing = ls; return o;
    }).length,
    cut: []
  };
  const svg = document.querySelector('svg#d');
  if (!src || !svg || !svg._vb || !window.DR || !DR.box) return out;
  const {N, S} = new Function(src + ';return {N, S};')();
  // 화면의 svg 비율이 viewBox와 다르면(가운데 맞춤) 한쪽 방향으로 더 보이므로 실제로 보이는 영역으로 넓혀 비교
  let [x, y, w, h] = svg._vb;
  const r = svg.getBoundingClientRect(), sc = Math.min(r.width / w, r.height / h);
  const vw = r.width / sc, vh = r.height / sc;
  x -= (vw - w) / 2; y -= (vh - h) / 2; w = vw; h = vh;
  // 블록 상자(DR.box)는 이름표·말풍선 여백까지 넉넉히 잡혀 있어 조금 걸치는 건 실제로 잘리지 않는다
  const s = S[i], tol = 60;
  (s.show || Object.keys(N)).forEach(k => {
    if (!N[k]) return;
    const [a, b, c, d] = DR.box(N[k]);
    if (a < x - tol || b < y - tol || c > x + w + tol || d > y + h + tol) out.cut.push(k);
  });
  return out;
}"""


# 연결선(path)의 곧은 토막이 모두 ±30° 또는 세로인지. route 형식은 M L 또는 M L Q L
AXIS_CHECK = r"""() => [...document.querySelectorAll('svg#d path[marker-end], svg#d path[stroke-dasharray]')].map((p, i) => {
  const n = (p.getAttribute('d') || '').match(/-?[\d.]+/g);
  if (!n) return null;
  const m = n.map(Number), segs = m.length === 4 ? [[0, 1, 2, 3]] : [[0, 1, 2, 3], [6, 7, 8, 9]];
  const bad = segs.map(([a, b, c, d]) => {
    const dx = m[c] - m[a], dy = m[d] - m[b];
    if (Math.hypot(dx, dy) < 3) return null;
    let t = Math.abs(Math.atan2(dy, dx) * 180 / Math.PI); t = t > 90 ? 180 - t : t;
    return Math.abs(t - 30) < 1.5 || Math.abs(t - 90) < 1.5 ? null : Math.round(t);
  }).filter(v => v !== null);
  return bad.length ? `${i + 1}번째 선 ${bad.join(', ')}°` : null;
}).filter(Boolean)"""


def ci_report(title):
    """GitHub Actions에서: 실패를 주석(::error)으로 남기고 실행 요약에 표로 적는다. 로그인 없이 실행 페이지에서 보인다."""
    if not os.environ.get('GITHUB_ACTIONS'):
        return
    for m in fails[:30]:
        print(f'::error title={title}::{m}')
    path = os.environ.get('GITHUB_STEP_SUMMARY')
    if path:
        with open(path, 'a', encoding='utf-8') as f:
            f.write(f'### {title}: ' + ('통과 ✅' if not fails else f'실패 {len(fails)}개 ❌') + '\n\n')
            for m in fails[:100]:
                f.write(f'- {m}\n')
            f.write('\n')


def check(ok, msg):
    if not ok:
        fails.append(msg)
        print('  ✗', msg)


# 서버·저장소·Redis 블록 윗면의 이름(17px)과 부가 설명(12.5px)이 블록 외곽선 안에 있는지.
# 글자 상자의 네 모서리(조금 안쪽)를 외곽선 path에 isPointInFill로 확인한다. 길면 label에 \n을 넣어 두 줄로.
LABEL_CHECK = r"""async () => {
  if (document.fonts) await document.fonts.ready;
  const out = [];
  for (const g of document.querySelectorAll('svg#d g.dr-n')) {
    const sil = g.querySelector('path');
    if (!sil || Math.abs(sil.getBBox().width - 136) > 3) continue;
    for (const t of g.querySelectorAll(':scope > g text')) {
      const fs = t.getAttribute('font-size');
      if (fs !== '17' && fs !== '12.5') continue;
      const b = t.getBBox(), ix = 3, iy = b.height * 0.22;
      const pts = [[b.x + ix, b.y + iy], [b.x + b.width - ix, b.y + iy], [b.x + ix, b.y + b.height - iy], [b.x + b.width - ix, b.y + b.height - iy]];
      if (pts.some(([x, y]) => !sil.isPointInFill(new DOMPoint(x, y)))) out.push(t.textContent);
    }
  }
  return [...new Set(out)];
}"""


# 마지막 장면(움직임 줄이기 모드라 단계를 누르면 바로 그려짐)에서 말풍선·꼬리표가 보이는 블록을 가리거나 서로 겹치는지.
# 블록은 외곽선 path에 isPointInFill로, 말풍선·꼬리표끼리는 사각형으로 비교한다.
OVERLAP_CHECK = r"""async () => {
  if (document.fonts) await document.fonts.ready;
  const svg = document.querySelector('svg#d'), out = [];
  if (!svg) return out;
  const vis = el => { for (let e = el; e && e !== svg; e = e.parentNode) if (e.getAttribute && e.getAttribute('opacity') === '0') return false; return true; };
  const blocks = [...svg.querySelectorAll('g.dr-n:not(.dr-off)')].map(g => ({p: g.querySelector('path'), name: (g.querySelector('text') || {}).textContent || '?'}));
  const box = (r, kind) => { const b = r.getBBox(); return {x: b.x, y: b.y, w: b.width, h: b.height, kind, tx: [...r.parentNode.querySelectorAll('text')].map(t => t.textContent).join(' ').trim()}; };
  const items = [...svg.querySelectorAll('rect[rx="13"][height="27"]')].filter(vis).map(r => box(r, '말풍선'))
    .concat([...svg.querySelectorAll('rect[rx="8"][height="30"]')].filter(vis).map(r => box(r, '꼬리표')));
  for (const it of items) {
    const pts = [];
    for (let i = 0; i <= 6; i++) for (let j = 0; j <= 2; j++) pts.push([it.x + 3 + (it.w - 6) * i / 6, it.y + 3 + (it.h - 6) * j / 2]);
    for (const b of blocks) if (b.p && pts.filter(([x, y]) => b.p.isPointInFill(new DOMPoint(x, y))).length >= 2) out.push(`${it.kind} "${it.tx}"가 블록 "${b.name}"를 가림`);
  }
  for (let a = 0; a < items.length; a++) for (let c = a + 1; c < items.length; c++) {
    const A = items[a], B = items[c];
    const ox = Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x), oy = Math.min(A.y + A.h, B.y + B.h) - Math.max(A.y, B.y);
    if (ox > 4 && oy > 4) out.push(`${A.kind} "${A.tx}"와 ${B.kind} "${B.tx}"가 겹침`);
  }
  return out;
}"""


def lesson(pg, les, errs, shots, pr):
    lid, href = les['id'], les['href']
    errs.clear()
    pg.goto(f'{BASE}/{href}')
    pg.wait_for_timeout(300)
    src = data_source(urllib.request.urlopen(f'{BASE}/{href}').read().decode('utf-8'))
    if src is None:
        check(False, f'{lid}: 레슨 데이터(const N= ~ const LEARN=)를 찾지 못함')
        d = {'out': [], 'warn': []}
    else:
        d = pg.evaluate(DATA_CHECK, src)
    for m in d['out']:
        check(False, f'{lid}: {m}')
    for m in d['warn']:
        warns.append(f'{lid}: {m}')
    for m in pg.evaluate(AXIS_CHECK):
        check(False, f'{lid}: 연결선이 격자 축을 벗어남 ({m})')
    for m in pg.evaluate(LABEL_CHECK):
        check(False, f'{lid}: 블록 글자 "{m}"가 블록 밖으로 나감 (label에 \\n을 넣어 두 줄로, 또는 sub를 짧게)')
    n = pg.locator('.dots button').count()
    if les.get('steps'):
        check(n == les['steps'], f'{lid}: 단계 {n}개, 커리큘럼은 {les["steps"]}개')
    imgs = []
    for i in range(n):
        pg.click(f'.dots button >> nth={i}')
        pg.wait_for_timeout(350)
        r = pg.evaluate(STEP_CHECK, [src, i])
        check(r['bad'] == 0, f'{lid}: 단계 {i + 1} 그림 경로에 NaN')
        check(r['over'] == 0, f'{lid}: 단계 {i + 1} 코드 블록 넘침')
        check(not r['cut'], f'{lid}: 단계 {i + 1} 블록이 화면 밖으로 잘림 {r["cut"]} (좌표를 0~800, 0~480 쪽으로)')
    # 마지막 장면: 말풍선·꼬리표 겹침, 그림 모음
    pr.goto(f'{BASE}/{href}')
    pr.wait_for_timeout(300)
    for i in range(n):
        pr.click(f'.dots button >> nth={i}')
        pr.wait_for_timeout(150)
        for m in pr.evaluate(OVERLAP_CHECK):
            check(False, f'{lid}: 단계 {i + 1} {m} (꼬리표를 다른 블록에, 말풍선 글을 짧게, 또는 블록 자리를 옮기기)')
        if shots and pr.locator('svg#d').count():
            imgs.append(base64.b64encode(pr.locator('svg#d').screenshot()).decode())
    # 패킷 표·시퀀스 보기: 단계마다 보이는 줄 수가 PKT.at과 같은지
    if d.get('pat'):
        for i, k in enumerate(d['pat']):
            pg.click(f'.dots button >> nth={i}')
            pg.click('#views button[data-v="pk"]')
            rows = pg.locator('#pview tbody tr').count()
            check(rows == k, f'{lid}: 단계 {i + 1} 패킷 표 {rows}줄, 데이터는 {k}줄')
            pg.click('#views button[data-v="seq"]')
            check(pg.locator('#pview .pseqw svg.pseq').count() == (1 if k else 0), f'{lid}: 단계 {i + 1} 시퀀스 보기')
        pg.click('#views button[data-v="d"]')
    for e in errs:
        check(False, f'{lid}: 오류 {e}')
    if shots and imgs:
        vp = pg.viewport_size
        pg.set_viewport_size({'width': 1640, 'height': 400})
        cells = ''.join(f'<div><div>{lid} {i + 1}</div><img style="width:100%" src="data:image/png;base64,{b}"></div>'
                        for i, b in enumerate(imgs))
        pg.set_content('<body style="margin:0;display:grid;grid-template-columns:repeat(4,1fr);gap:3px;'
                       f'font:12px sans-serif">{cells}</body>')
        pg.screenshot(path=os.path.join(SHOTS, f'{lid}.png'), full_page=True)
        pg.set_viewport_size(vp)
    return n


def main():
    args = sys.argv[1:]
    shots = '--shots' in args
    only = [a for a in args if not a.startswith('--')]
    if shots:
        os.makedirs(SHOTS, exist_ok=True)
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=os.path.join(ROOT, 'site'),
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(50):  # 서버가 뜰 때까지 최대 10초
        try:
            urllib.request.urlopen(BASE + '/index.html', timeout=1)
            break
        except OSError:
            time.sleep(0.2)
    try:
        with sync_playwright() as p:
            # 리눅스 headless Chrome은 기본으로 글자 폭을 픽셀 단위로 반올림해(font-render-hinting=full) 확대 배율마다 글자 폭이 달라진다.
            # 그러면 CI에서만 글자 넘침·말풍선 겹침이 나와서, 윈도·맥과 같게 반올림을 끈다
            b = p.chromium.launch(args=['--font-render-hinting=none'])
            pg = b.new_page(viewport={'width': 1600, 'height': 900})
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
            pr = b.new_page(viewport={'width': 1600, 'height': 900})  # 움직임 줄이기: 단계를 누르면 마지막 장면이 바로 그려짐
            pr.emulate_media(reduced_motion='reduce')
            pg.goto(f'{BASE}/index.html')
            pg.wait_for_timeout(300)
            lessons = pg.evaluate("AB.CURR.flatMap(s => s.lessons.filter(l => l.href)"
                                  ".map(l => ({id: l.href.replace(/\\.html$/, ''), href: l.href, steps: l.steps})))")
            soon = pg.evaluate('AB.CURR.flatMap(s => s.lessons.filter(l => !l.href)).length')
            if only:
                lessons = [x for x in lessons if x['id'] in only]
                check(len(lessons) == len(only), f'없는 레슨 id: {set(only) - {x["id"] for x in lessons}}')
            total = 0
            for les in lessons:
                n = lesson(pg, les, errs, shots, pr)
                total += n
                print(f'{les["id"]:22s} 단계 {n}')
            pg.evaluate('localStorage.clear()')
            b.close()
    finally:
        srv.terminate()
    print(f'\n레슨 {len(lessons)}개 · 단계 {total}개 확인 (준비 중 {soon}개)')
    if warns:
        print(f'경고 {len(warns)}개 (연결선 없는 flow)')
        for w in warns:
            print('  !', w)
    print('통과' if not fails else f'실패 {len(fails)}개')
    ci_report('레슨 검사')
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
