"""설계도 자동 검사.

site/bp-*.html(쇼핑몰 틀 + 생성된 설계도)을 모두 열고 슬라이더로 여섯 단계를 하나씩 넘기며 확인한다.
페이지가 그림을 그릴 때 svg._bp에 남기는 지금 단계의 블록(NN)·선(D)과 데이터(N, C, STAGES, CHIPS)를 읽는다.

실패로 치는 것 (exit 1)
- 페이지 스크립트 오류, 콘솔 오류, 단계 수가 6이 아님
- 데이터 실수: 단계의 nodes·links·count·labels·desc가 없는 블록을 가리킴, 선의 양 끝이 그 단계 nodes에 없음,
  chips 수가 CHIPS와 다름, 이어지는 레슨(les, lesson)이 커리큘럼에 없는 레슨 id
- 그림 경로에 NaN·undefined (선이 깨짐)
- 연결선이 아이소메트릭 축(±30°, 세로)을 벗어남
- 연결선이 양 끝이 아닌 다른 블록 위를 지나감 (블록 외곽선을 조금 줄여서 스치는 정도는 봐줌)
- 두 블록이 서로 겹침
- 위쪽 칩 글자가 칸을 넘침
- 휴대폰(375×812): 가로 스크롤이 생김, "크게 보기" 버튼이 없음

사용법
  pip install playwright && playwright install chromium
  python tools/tests/check_blueprints.py              # 설계도 전부
  python tools/tests/check_blueprints.py rank feed    # 특정 설계도만 (bp-<이름>.html)
"""
import glob
import os
import subprocess
import sys
import time
import urllib.request

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PORT = 8768
BASE = f'http://localhost:{PORT}'
fails = []

# 지금 단계 검사. 반환: 문제 문자열 목록
STAGE_CHECK = r"""(lessonIds) => {
  const svg = document.getElementById('d'), B = svg._bp, out = [];
  if (!B) return ['svg._bp가 없어요 (bp-shop.html의 draw()가 남겨야 해요)'];
  const st = B.STAGES[B.cur], NN = B.NN;
  // 데이터
  for (const k of st.nodes) if (!B.N[k]) out.push(`nodes의 없는 블록 '${k}'`);
  for (const key of ['count', 'labels', 'desc', 'icons'])
    for (const k of Object.keys(st[key] || {})) if (!st.nodes.includes(k)) out.push(`${key}의 '${k}'가 이 단계 nodes에 없음`);
  st.links.forEach(([a, b]) => { if (!st.nodes.includes(a) || !st.nodes.includes(b)) out.push(`선 ${a}→${b}의 끝이 nodes에 없음`); });
  if ((st.chips || []).length !== B.CHIPS.length) out.push(`chips ${(st.chips || []).length}개, CHIPS ${B.CHIPS.length}개`);
  for (const l of st.les || []) if (!lessonIds.includes(l)) out.push(`이어지는 레슨에 없는 id '${l}'`);
  for (const d of Object.values(st.desc || {})) [].concat(d.lesson || []).forEach(l => { if (!lessonIds.includes(l)) out.push(`desc의 없는 레슨 '${l}'`); });
  // 선: 깨짐, 축, 다른 블록 지나가기
  const inside = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) c = !c; } return c; };
  const shrink = (n, f) => DR.outline(n).map(([x, y]) => [n.x + (x - n.x) * f, n.y + (y - n.y) * f]);
  const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'path'); svg.appendChild(tmp);
  st.links.forEach(([a, b], i) => {
    const d = B.D[i] || '';
    if (!d || /NaN|undefined/.test(d)) { out.push(`선 ${a}→${b} 경로가 깨짐: ${d.slice(0, 40)}`); return; }
    const m = (d.match(/-?[\d.]+/g) || []).map(Number);
    for (let j = 0; j + 3 < m.length; j += 2) {
      const dx = m[j + 2] - m[j], dy = m[j + 3] - m[j + 1];
      if (Math.hypot(dx, dy) < 3) continue;
      let t = Math.abs(Math.atan2(dy, dx) * 180 / Math.PI); t = t > 90 ? 180 - t : t;
      if (!(Math.abs(t - 30) < 1.5 || Math.abs(t - 90) < 1.5)) { out.push(`선 ${a}→${b}이 축을 벗어남 (${Math.round(t)}°)`); break; }
    }
    tmp.setAttribute('d', d);
    const L = tmp.getTotalLength(), hit = new Set();
    for (let s = 0; s <= L; s += 4) {
      const q = tmp.getPointAtLength(s), p = [q.x, q.y];
      for (const k of st.nodes) if (k !== a && k !== b && !hit.has(k) && inside(p, shrink(NN[k], 0.8))) hit.add(k);
    }
    hit.forEach(k => out.push(`선 ${a}→${b}이 블록 '${k}' 위를 지나감`));
  });
  tmp.remove();
  // 블록끼리 겹침
  for (let i = 0; i < st.nodes.length; i++) for (let j = i + 1; j < st.nodes.length; j++) {
    const A = NN[st.nodes[i]], Bn = NN[st.nodes[j]], pa = shrink(A, 0.85), pb = shrink(Bn, 0.85);
    if (pa.some(p => inside(p, pb)) || pb.some(p => inside(p, pa)) || inside([A.x, A.y], pb))
      out.push(`블록 '${st.nodes[i]}'와 '${st.nodes[j]}'가 겹침`);
  }
  // 칩 넘침
  document.querySelectorAll('#chips > *').forEach(c => { if (c.scrollWidth > c.clientWidth + 1) out.push(`칩 글자가 넘침: ${c.textContent}`); });
  return out;
}"""

GO = """async (v) => { const r = document.querySelector('input[type=range]'); r.value = v;
  r.dispatchEvent(new Event('input', {bubbles: true})); await new Promise(z => setTimeout(z, 250));
  return document.getElementById('d')._bp.cur; }"""


def check(ok, msg):
    if not ok:
        fails.append(msg)
        print('  ✗', msg)


def ci_report(title):
    """GitHub Actions에서: 실패를 주석(::error)으로 남기고 실행 요약에 적는다."""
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


def main():
    only = sys.argv[1:]
    keys = sorted(os.path.basename(p)[3:-5] for p in glob.glob(os.path.join(ROOT, 'site', 'bp-*.html')))
    if only:
        check(set(only) <= set(keys), f'없는 설계도: {set(only) - set(keys)}')
        keys = [k for k in keys if k in only]
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=os.path.join(ROOT, 'site'),
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(50):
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
            pg = b.new_page(viewport={'width': 1440, 'height': 900})
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
            pg.goto(f'{BASE}/index.html')
            ids = pg.evaluate('AB.CURR.flatMap(s => s.lessons.map(l => l.id))')
            for k in keys:
                errs.clear()
                pg.goto(f'{BASE}/bp-{k}.html')
                pg.evaluate('localStorage.clear()')
                pg.reload()
                pg.wait_for_timeout(400)
                n = pg.evaluate("document.getElementById('d')._bp.STAGES.length")
                check(n == 6, f'{k}: 단계가 {n}개')
                bad = pg.evaluate("""(ids) => { const B = document.getElementById('d')._bp, out = [];
                  for (const [key, c] of Object.entries(B.C)) { if (!B.N[key]) out.push(`C의 없는 블록 '${key}'`);
                    [].concat(c.lesson || []).forEach(l => { if (!ids.includes(l)) out.push(`C.${key}의 없는 레슨 '${l}'`); }); }
                  return out; }""", ids)
                for m in bad:
                    check(False, f'{k}: {m}')
                for s in range(n):
                    cur = pg.evaluate(GO, s)
                    check(cur == s, f'{k}: {s + 1}단계로 넘어가지 않음')
                    for m in pg.evaluate(STAGE_CHECK, ids):
                        check(False, f'{k} {s + 1}단계: {m}')
                for e in errs:
                    check(False, f'{k}: 스크립트 오류 {e[:120]}')
                print(f'{k:8s} 단계 {n}')
            # 휴대폰
            mob = b.new_page(viewport={'width': 375, 'height': 812}, is_mobile=True, has_touch=True)
            for k in keys:
                mob.goto(f'{BASE}/bp-{k}.html#s6')
                mob.wait_for_timeout(500)
                w, x = mob.evaluate("[document.documentElement.scrollWidth, !!document.querySelector('.dr-x')]")
                check(w <= 376, f'{k}: 휴대폰에서 가로 스크롤 (폭 {w}px)')
                check(x, f'{k}: 휴대폰에서 크게 보기 버튼 없음')
            b.close()
    finally:
        srv.terminate()
    print(f'\n설계도 {len(keys)}개 확인')
    print('통과' if not fails else f'실패 {len(fails)}개')
    ci_report('설계도 검사')
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
