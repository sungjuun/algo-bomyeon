"""메인 페이지 자동 검사.

site/index.html을 열고 확인한다. 질문 그림(svg#hero)은 페이지가 그릴 때 svg._hero에 남기는
장면 데이터(SC)·지금 질문(i)·연결선(links)·그리기 함수(draw)로 읽는다.

실패로 치는 것 (exit 1)
- 스크립트 오류, 콘솔 오류 (밝은·어두운 화면, 처음 온 사람·다시 온 사람, 휴대폰)
- 제목 "궁금했던"이 한 번이 아님 (빌드가 메인을 덮어썼는지)
- 질문 그림 데이터: 장면이 열린 레슨이 아님, 블록의 이름·종류·부가 설명·색·아이콘이 그 레슨 데이터와 다름,
  연결선이 그 레슨에 없음, 이동(legs)의 블록이 없거나 연결선 없는 두 블록 사이(토큰이 안 보임), 없는 토큰 종류,
  꼬리표(notes)의 블록이 없거나 순서가 범위 밖
- 질문 그림: 경로에 NaN, 연결선이 격자 축(±30°, 세로)을 벗어남, 연결선이 다른 블록 위를 지나감, 블록끼리 겹침,
  블록 윗면 글자가 블록 밖으로 나감, 블록이 그림 밖으로 잘림,
  재생 중 어느 순간이든 말풍선·꼬리표가 블록을 가리거나 서로 겹침
- 질문을 눌러도 그 질문이 켜지지 않거나 요약·레슨 링크가 그대로, 움직임 줄이기가 꺼져 있는데 그림이 재생되지 않음
- 메인의 링크가 없는 파일을 가리킴, 레슨 수·코스 칸·섹션 줄 수가 커리큘럼과 다름
- 다시 온 사람: 이어서 보기·다음 레슨 카드가 맞는 레슨을 가리키지 않음, 기록 지우기 뒤 시작 버튼으로 돌아오지 않음
- 휴대폰(375×812): 가로 스크롤, 그림 칸이 4:3이 아님, 블록이 그림 밖으로 잘림, 크게 보기 버튼이 없음,
  크게 보기에서 ◀ ▶·좌우로 밀기로 질문이 넘어가지 않음, 가로로 돌린 크게 보기에서 그림이 화면 높이를 다 쓰지 않음,
  Esc로 닫히지 않음

사용법
  pip install playwright && playwright install chromium
  python tools/tests/check_main.py
"""
import os
import re
import subprocess
import sys
import time
import urllib.request

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = os.path.join(ROOT, 'site')
PORT = 8771
MIN_FONT = 6.5  # 휴대폰 세로 화면 그림 글자의 가운데 값 하한(px). 장면을 넓게 그대로 두면 5.8px 안팎
BASE = f'http://localhost:{PORT}'
fails = []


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


# 레슨 데이터(N, LINKS)는 레슨 페이지의 블록 { } 안 const라 HTML에서 잘라 따로 실행해 읽는다 (check_lessons.py와 같은 방식)
def lesson_source(href):
    lines = open(os.path.join(SITE, href), encoding='utf-8').read().split('\n')
    try:
        a = next(i for i, l in enumerate(lines) if l.startswith('const N='))
        z = next(i for i, l in enumerate(lines) if i > a and l.startswith('const LEARN='))
    except StopIteration:
        return None
    return '\n'.join(lines[a:z])


# 장면 데이터: 레슨과 같은 블록·연결선인지, 이동·꼬리표가 있는 블록을 가리키는지
DATA_CHECK = r"""(srcs) => {
  const H = document.getElementById('hero')._hero, out = [];
  const KINDS = ['cred', 'cookie', 'q', 'bad', 'ok', 'wait'];
  const pair = (L, a, b) => L.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  H.SC.forEach((s, i) => {
    const tag = `${i + 1}번 질문(${s.id})`, has = k => Object.prototype.hasOwnProperty.call(s.N, k), l = AB.find(s.id);
    if (!l || !l.href) { out.push(`${tag}: 열린 레슨이 아님`); return; }
    if (!s.q || !s.take) out.push(`${tag}: 질문(q)이나 요약(take)이 비어 있음`);
    const src = srcs[s.id];
    if (!src) out.push(`${tag}: 레슨 데이터(const N= ~ const LEARN=)를 찾지 못함`);
    else {
      const {N, LINKS} = new Function(src + ';return {N, LINKS: typeof LINKS === "undefined" ? [] : LINKS};')();
      for (const k in s.N) {
        if (!N[k]) { out.push(`${tag}: 블록 '${k}'가 레슨에 없음`); continue; }
        for (const f of ['label', 'k', 'sub', 'tone', 'icon'])
          if ((s.N[k][f] || '') !== (N[k][f] || '')) out.push(`${tag}: 블록 '${k}'의 ${f}가 레슨과 다름 (메인 '${s.N[k][f] || ''}', 레슨 '${N[k][f] || ''}')`);
      }
      s.LINKS.forEach(([a, b]) => { if (!pair(LINKS, a, b)) out.push(`${tag}: 연결선 [${a}, ${b}]이 레슨에 없음`); });
    }
    s.LINKS.forEach(([a, b]) => { if (!has(a) || !has(b)) out.push(`${tag}: 연결선 [${a}, ${b}]에 없는 블록`); });
    s.legs.forEach((mv, j) => mv.forEach(([a, b, kind]) => {
      if (!has(a) || !has(b)) { out.push(`${tag}: ${j + 1}번째 이동 [${a}, ${b}]에 없는 블록`); return; }
      if (a !== b && !pair(s.LINKS, a, b)) out.push(`${tag}: ${j + 1}번째 이동 [${a}, ${b}]에 연결선이 없음 (토큰이 안 보여요)`);
      if (!KINDS.includes(kind)) out.push(`${tag}: ${j + 1}번째 이동의 토큰 종류 '${kind}'가 없음`);
    }));
    (s.notes || []).forEach(([k, t, from]) => {
      if (!has(k)) out.push(`${tag}: 꼬리표 '${t}'의 블록 '${k}'가 없음`);
      if (!(from >= -1 && from < s.legs.length)) out.push(`${tag}: 꼬리표 '${t}'의 순서 ${from}이 범위 밖`);
    });
    // 휴대폰 세로 배치 M: 있는 블록만, 이동·꼬리표에 쓰이는 블록은 빠짐없이, 빠진 블록 때문에 끊긴 이동이 없게
    if (!s.M) out.push(`${tag}: 휴대폰 세로 배치(M)가 없음`);
    else {
      for (const k in s.M) if (!has(k)) out.push(`${tag}: 휴대폰 배치(M)의 블록 '${k}'가 N에 없음`);
      const used = new Set(); s.legs.forEach(mv => mv.forEach(([a, b]) => { used.add(a); used.add(b); })); (s.notes || []).forEach(([k]) => used.add(k));
      used.forEach(k => { if (!s.M[k]) out.push(`${tag}: 이동이나 꼬리표에 쓰이는 블록 '${k}'가 휴대폰 배치(M)에 없음`); });
    }
  });
  return out;
}"""

# 지금 질문의 그림: 깨진 경로, 선의 축·다른 블록 지나가기, 블록 겹침, 윗면 글자 넘침, 그림 밖으로 잘림
SCENE_CHECK = r"""async () => {
  if (document.fonts) await document.fonts.ready;
  const svg = document.getElementById('hero'), H = svg._hero, N = H.N, keys = Object.keys(N), out = [];  // H.N: 지금 화면의 배치(휴대폰 세로면 M)
  const bad = [...svg.querySelectorAll('path')].filter(p => /NaN|undefined/.test(p.getAttribute('d') || '')).length;
  if (bad) out.push(`그림 경로 ${bad}개에 NaN`);
  const inside = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) c = !c; } return c; };
  const shrink = (n, f) => DR.outline(n).map(([x, y]) => [n.x + (x - n.x) * f, n.y + (y - n.y) * f]);
  // 연결선 (route 형식은 M L 또는 M L Q L: 곧은 토막은 앞뒤 두 개)
  H.LINKS.forEach(([a, b]) => {
    const g = H.links[a + b];
    if (!g) { out.push(`연결선 ${a}→${b}이 그려지지 않음`); return; }
    const m = (g.path.getAttribute('d').match(/-?[\d.]+/g) || []).map(Number);
    const segs = m.length === 4 ? [[0, 1, 2, 3]] : [[0, 1, 2, 3], [6, 7, 8, 9]];
    for (const [p, q, r, t] of segs) {
      const dx = m[r] - m[p], dy = m[t] - m[q];
      if (Math.hypot(dx, dy) < 3) continue;
      let ang = Math.abs(Math.atan2(dy, dx) * 180 / Math.PI); ang = ang > 90 ? 180 - ang : ang;
      if (!(Math.abs(ang - 30) < 1.5 || Math.abs(ang - 90) < 1.5)) { out.push(`연결선 ${a}→${b}이 격자 축을 벗어남 (${Math.round(ang)}°)`); break; }
    }
    const L = g.path.getTotalLength(), hit = new Set();
    for (let d = 0; d <= L; d += 4) {
      const pt = g.path.getPointAtLength(d);
      for (const k of keys) if (k !== a && k !== b && !hit.has(k) && inside([pt.x, pt.y], shrink(N[k], 0.8))) hit.add(k);
    }
    hit.forEach(k => out.push(`연결선 ${a}→${b}이 블록 '${k}' 위를 지나감`));
  });
  // 블록끼리 겹침
  for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) {
    const A = N[keys[i]], B = N[keys[j]], pa = shrink(A, 0.85), pb = shrink(B, 0.85);
    if (pa.some(p => inside(p, pb)) || pb.some(p => inside(p, pa)) || inside([A.x, A.y], pb)) out.push(`블록 '${keys[i]}'와 '${keys[j]}'가 겹침`);
  }
  // 서버·저장소·Redis 블록 윗면의 이름(17px)과 부가 설명(12.5px)이 블록 외곽선 안에 있는지
  for (const g of svg.querySelectorAll('g.dr-n')) {
    const sil = g.querySelector('path');
    if (!sil || Math.abs(sil.getBBox().width - 136) > 3) continue;
    for (const t of g.querySelectorAll(':scope > g text')) {
      const fs = t.getAttribute('font-size');
      if (fs !== '17' && fs !== '12.5') continue;
      const b = t.getBBox(), ix = 3, iy = b.height * 0.22;
      const pts = [[b.x + ix, b.y + iy], [b.x + b.width - ix, b.y + iy], [b.x + ix, b.y + b.height - iy], [b.x + b.width - ix, b.y + b.height - iy]];
      if (pts.some(([x, y]) => !sil.isPointInFill(new DOMPoint(x, y)))) out.push(`블록 글자 "${t.textContent}"가 블록 밖으로 나감 (label에 \\n을 넣어 두 줄로)`);
    }
  }
  return out;
}"""

# 블록이 그림 밖으로 잘리는지: DR.fit이 정한 viewBox(svg._vb)를 실제 svg 비율로 넓혀 보이는 영역과 비교
CUT_CHECK = r"""() => {
  const svg = document.getElementById('hero'), H = svg._hero;
  let [x, y, w, h] = svg._vb;
  const r = svg.getBoundingClientRect(), sc = Math.min(r.width / w, r.height / h), vw = r.width / sc, vh = r.height / sc;
  x -= (vw - w) / 2; y -= (vh - h) / 2; w = vw; h = vh;
  const tol = 60;  // DR.box는 이름표·말풍선 여백까지 넉넉히 잡혀 있어 조금 걸치는 건 실제로 잘리지 않아요
  return Object.keys(H.N).filter(k => { const [a, b, c, d] = DR.box(H.N[k]); return a < x - tol || b < y - tol || c > x + w + tol || d > y + h + tol; });
}"""

# 재생 중 말풍선·꼬리표: 이동마다 한가운데 순간과 마지막 장면을 그려서 블록을 가리거나 서로 겹치는지
BUBBLE_CHECK = r"""async () => {
  if (document.fonts) await document.fonts.ready;
  const svg = document.getElementById('hero'), H = svg._hero, s = H.SC[H.i], L = s.legs.length, out = new Map();
  const times = [...Array(L).keys()].map(k => [k * H.LEG + H.LEG / 2, `${k + 1}번째 이동 중`]).concat([[L * H.LEG + H.RIP + 1, '마지막 장면']]);
  const blocks = [...svg.querySelectorAll('g.dr-n')].map(g => ({p: g.querySelector('path'), name: (g.querySelector('text') || {}).textContent || '?'}));
  const text = r => r.nextElementSibling && r.nextElementSibling.tagName === 'text' && r.getAttribute('height') === '30'
    ? r.nextElementSibling.textContent : [...r.parentNode.querySelectorAll('text')].map(t => t.textContent).join(' ').trim();
  const box = (r, kind) => { const b = r.getBBox(); return {x: b.x, y: b.y, w: b.width, h: b.height, kind, tx: text(r)}; };
  for (const [t, when] of times) {
    H.draw(t);
    const items = [...svg.querySelectorAll('rect[rx="13"][height="27"]')].map(r => box(r, '말풍선'))
      .concat([...svg.querySelectorAll('rect[rx="8"][height="30"]')].map(r => box(r, '꼬리표')));
    const add = m => { if (!out.has(m)) out.set(m, when); };
    for (const it of items) {
      const pts = [];
      for (let i = 0; i <= 6; i++) for (let j = 0; j <= 2; j++) pts.push([it.x + 3 + (it.w - 6) * i / 6, it.y + 3 + (it.h - 6) * j / 2]);
      for (const b of blocks) if (b.p && pts.filter(([x, y]) => b.p.isPointInFill(new DOMPoint(x, y))).length >= 2) add(`${it.kind} "${it.tx}"가 블록 "${b.name}"를 가림`);
    }
    for (let a = 0; a < items.length; a++) for (let c = a + 1; c < items.length; c++) {
      const A = items[a], B = items[c];
      const ox = Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x), oy = Math.min(A.y + A.h, B.y + B.h) - Math.max(A.y, B.y);
      if (ox > 4 && oy > 4) add(`${A.kind} "${A.tx}"와 ${B.kind} "${B.tx}"가 겹침`);
    }
  }
  H.draw(L * H.LEG + H.RIP + 1);  // 마지막 장면으로 되돌려 두기
  return [...out].map(([m, when]) => `${when}: ${m}`);
}"""

# 질문을 누른 뒤: 그 질문만 켜지고, 그림·요약·레슨 링크가 그 질문 것인지
PICK = r"""(i) => {
  const qi = [...document.querySelectorAll('#ql .qi')];
  qi[i].click();
  const H = document.getElementById('hero')._hero, s = H.SC[i], l = AB.find(s.id);
  return {cur: H.i, on: qi.map(b => b.classList.contains('on')), pressed: qi[i].getAttribute('aria-pressed'),
          take: document.getElementById('take').textContent === s.take, go: document.getElementById('heroGo').getAttribute('href') === l.href};
}"""

PAGE = r"""() => ({
  nLes: +document.getElementById('nLes').textContent, ready: AB.all().filter(l => l.href).length,
  cols: document.querySelectorAll('#road > li').length, courses: AB.COURSES.length,
  rows: document.querySelectorAll('#road .sr').length, secs: AB.CURR.length,
  qs: document.querySelectorAll('#ql .qi').length, scenes: document.getElementById('hero')._hero.SC.length,
  minis: ['m1', 'm2'].map(id => document.getElementById(id).querySelectorAll('path').length),
  hrefs: [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')),
  theme: document.documentElement.dataset.theme || 'light'
})"""

# 다시 온 사람의 카드: kind가 'doing'이면 첫 레슨 이어서 보기, 'done'이면 다음 레슨
RESUME = r"""(kind) => {
  const a = document.querySelector('a.resume'), l = AB.all().find(x => x.href);
  return {has: !!a, href: a && a.getAttribute('href'), text: a ? a.textContent.replace(/\s+/g, ' ').trim() : '',
          want: kind === 'done' ? AB.next(l.id).href : l.href, reset: !document.getElementById('reset').hidden};
}"""

MOB = r"""() => {
  const s = document.getElementById('hero'), r = s.getBoundingClientRect(), st = s.parentElement, x = st.querySelector('.dr-x'), bar = st.querySelector('.dr-bar span');
  const ts = [...s.querySelectorAll('text')].filter(t => { const b = t.getBBox(); return b.width > 0 && b.height > 0; });
  const eff = ts.map(t => parseFloat(getComputedStyle(t).fontSize) * (t.getBoundingClientRect().height / t.getBBox().height)).sort((a, b) => a - b);
  return {sw: document.documentElement.scrollWidth, iw: innerWidth, ih: innerHeight, ratio: r.width / r.height, svgH: r.height,
          btn: !!x && x.getBoundingClientRect().width > 0, big: st.classList.contains('dr-big'), lock: document.body.classList.contains('dr-lock'),
          label: bar ? bar.textContent : '', i: s._hero.i, on: [...document.querySelectorAll('#ql .qi')].findIndex(b => b.classList.contains('on')),
          btnOut: !!x && x.getBoundingClientRect().width > 0 && x.getBoundingClientRect().right > innerWidth + 1,
          cover: !!x && (b => b.width > 0 && b.bottom > r.top && b.top < r.bottom && b.right > r.left && b.left < r.right)(x.getBoundingClientRect()),
          mob: s._hero.mob, cap: getComputedStyle(st.querySelector('.cap')).display, font: eff.length ? eff[Math.floor(eff.length / 2)] : 0};
}"""

# 그림을 좌우로 밀기 (dx < 0: 왼쪽으로 밀면 다음 질문)
SWIPE = r"""(dx) => {
  const s = document.getElementById('hero'), r = s.getBoundingClientRect(), x0 = r.left + r.width / 2 - dx / 2, y0 = r.top + r.height / 2;
  const t = (x, y) => new Touch({identifier: 1, target: s, clientX: x, clientY: y});
  s.dispatchEvent(new TouchEvent('touchstart', {touches: [t(x0, y0)], changedTouches: [t(x0, y0)], bubbles: true}));
  s.dispatchEvent(new TouchEvent('touchend', {touches: [], changedTouches: [t(x0 + dx, y0 + 4)], bubbles: true}));
  return s._hero.i;
}"""


def ev(page, js, arg=None, what='', default=None):
    """페이지에서 검사 함수를 돌린다. 페이지 쪽 오류(데이터 실수로 그리기가 깨진 경우 등)는 실패로 남기고 계속 간다."""
    try:
        return page.evaluate(js, arg)
    except Exception as e:  # playwright Error
        check(False, f'{what}: 검사 중 페이지 오류 {str(e).splitlines()[0][:160]}')
        return default


def big_view(mob, n, font):
    """휴대폰 크게 보기: 열기, ◀ ▶(끝에서 처음으로 돌기), 좌우로 밀기, 가로로 돌리기, Esc로 닫기"""
    mob.click('.st .dr-x')
    mob.wait_for_timeout(300)
    m = mob.evaluate(MOB)
    check(m['big'] and m['label'].startswith(f'1/{n} · '), f'크게 보기가 열리지 않음 (제목 "{m["label"]}")')
    if not m['big']:
        return
    mob.click('.dr-bar [data-a=next]')
    m = mob.evaluate(MOB)
    check(m['i'] == 1 and m['on'] == 1 and m['label'].startswith(f'2/{n} · '),
          f'크게 보기 ▶로 다음 질문이 안 됨 (지금 {m["i"] + 1}번, 제목 "{m["label"]}")')
    mob.click('.dr-bar [data-a=prev]')
    mob.click('.dr-bar [data-a=prev]')
    m = mob.evaluate(MOB)
    check(m['i'] == n - 1 and m['label'].startswith(f'{n}/{n} · '), f'크게 보기 ◀로 첫 질문에서 마지막 질문으로 안 넘어감 (지금 {m["i"] + 1}번)')
    check(mob.evaluate(SWIPE, -140) == 0, '그림을 왼쪽으로 밀어도 다음 질문으로 안 넘어감')
    check(mob.evaluate(SWIPE, 140) == n - 1, '그림을 오른쪽으로 밀어도 이전 질문으로 안 넘어감')
    mob.click('.dr-bar [data-a=next]')  # 글자 크기를 세로 화면과 같은 1번 질문에서 비교하려고
    # 가로로 돌리기
    mob.set_viewport_size({'width': 812, 'height': 375})
    mob.wait_for_timeout(400)
    m = mob.evaluate(MOB)
    check(m['big'], '가로로 돌리니 크게 보기가 닫힘')
    check(m['svgH'] >= 0.7 * m['ih'], f'가로 크게 보기에서 그림 높이가 {m["svgH"]:.0f}px (화면 {m["ih"]}px의 70% 미만)')
    check(m['cap'] == 'none', '가로 크게 보기에서 아래 요약 칸이 그림 높이를 차지함')
    font[1] = f'{m["font"]:.1f}'
    mob.keyboard.press('Escape')
    mob.wait_for_timeout(200)
    m = mob.evaluate(MOB)
    check(not m['big'] and not m['lock'], 'Esc로 크게 보기가 닫히지 않음')


def links_ok(hrefs):
    bad = set()
    for h in hrefs:
        if re.match(r'^(https?:|mailto:|#|javascript:)', h):
            continue
        path = h.split('#')[0].split('?')[0]
        if path and not os.path.exists(os.path.join(SITE, path)):
            bad.add(h)
    return sorted(bad)


def main():
    html = open(os.path.join(SITE, 'index.html'), encoding='utf-8').read()
    check(html.count('궁금했던') == 1, f'제목 "궁금했던"이 {html.count("궁금했던")}번 (빌드가 메인을 덮어썼는지 확인)')
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=SITE,
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(50):  # 서버가 뜰 때까지 최대 10초
        try:
            urllib.request.urlopen(BASE + '/index.html', timeout=1)
            break
        except OSError:
            time.sleep(0.2)
    font = ['', '']
    try:
        with sync_playwright() as p:
            # 리눅스 headless Chrome은 기본으로 글자 폭을 픽셀 단위로 반올림해(font-render-hinting=full) 확대 배율마다 글자 폭이 달라진다.
            # 그러면 CI에서만 글자 넘침·말풍선 겹침이 나와서, 윈도·맥과 같게 반올림을 끈다
            b = p.chromium.launch(args=['--font-render-hinting=none'])
            errs = []

            def watch(page, where):
                page.on('pageerror', lambda e: errs.append(f'{where}: {e}'))
                page.on('console', lambda m: m.type == 'error' and errs.append(f'{where}: {m.text}'))
                return page

            # ── 데스크톱, 움직임 줄이기: 질문을 누르면 마지막 장면이 바로 그려지고 재생 루프가 없어서 draw()로 순간을 골라 그릴 수 있다
            pr = watch(b.new_page(viewport={'width': 1440, 'height': 900}), '데스크톱')
            pr.emulate_media(reduced_motion='reduce')
            pr.goto(f'{BASE}/index.html')
            pr.evaluate('localStorage.clear()')
            pr.reload()
            pr.wait_for_timeout(300)
            pg = pr.evaluate(PAGE)
            check(pg['nLes'] == pg['ready'], f'제목 위 레슨 수 {pg["nLes"]}개, 열린 레슨은 {pg["ready"]}개')
            check(pg['cols'] == pg['courses'], f'코스 칸 {pg["cols"]}개, 커리큘럼 코스는 {pg["courses"]}개')
            check(pg['rows'] == pg['secs'], f'코스의 섹션 줄 {pg["rows"]}개, 커리큘럼 섹션은 {pg["secs"]}개')
            check(pg['qs'] == pg['scenes'], f'질문 버튼 {pg["qs"]}개, 장면은 {pg["scenes"]}개')
            check(all(pg['minis']), f'설계도·실험실 미리보기 그림이 비어 있음 {pg["minis"]}')
            for h in links_ok(pg['hrefs']):
                check(False, f'링크 {h}: site/에 없는 파일')
            # 장면 데이터를 레슨 데이터와 비교
            scenes = pr.evaluate("document.getElementById('hero')._hero.SC.map(s => [s.id, (AB.find(s.id) || {}).href || ''])")
            srcs = {sid: lesson_source(href) if href and os.path.exists(os.path.join(SITE, href)) else None for sid, href in scenes}
            for m in pr.evaluate(DATA_CHECK, srcs):
                check(False, f'질문 그림 데이터 {m}')
            # 질문마다 그림
            for i, (sid, _) in enumerate(scenes):
                tag = f'{i + 1}번 질문({sid})'
                r = ev(pr, PICK, i, tag)
                if r is None:
                    continue
                check(r['cur'] == i and r['on'] == [j == i for j in range(len(scenes))] and r['pressed'] == 'true',
                      f'{tag}을 눌렀는데 그 질문이 켜지지 않음')
                check(r['take'] and r['go'], f'{tag}: 아래 요약이나 레슨 링크가 그 질문 것이 아님')
                for m in ev(pr, SCENE_CHECK, None, tag, []):
                    check(False, f'{tag}: {m}')
                cut = ev(pr, CUT_CHECK, None, tag, [])
                check(not cut, f'{tag}: 블록이 그림 밖으로 잘림 {cut}')
                for m in ev(pr, BUBBLE_CHECK, None, tag, []):
                    check(False, f'{tag} {m} (말풍선 글을 짧게, 꼬리표를 다른 블록에, 또는 블록 자리를 옮기기)')
                print(f'{i + 1}번 질문 {sid:15s} 확인')
            # 다시 온 사람: 첫 레슨을 보는 중 → 이어서 보기, 끝까지 봄 → 다음 레슨, 기록 지우기 → 시작 버튼
            for kind, step, word in [('doing', '1', '이어서 보기'), ('done', 'l.steps - 1', '다음 레슨')]:
                pr.evaluate(f'(() => {{ const l = AB.all().find(x => x.href); AB.save(l.id, {step}, l.steps); }})()')
                pr.reload()
                pr.wait_for_timeout(250)
                r = pr.evaluate(RESUME, kind)
                check(r['has'] and r['href'] == r['want'] and word in r['text'],
                      f'다시 온 사람({word}): 카드가 {r["href"]}를 가리킴, {r["want"]}여야 함 ({r["text"][:40]})')
                check(r['reset'], f'다시 온 사람({word}): 기록 지우기 버튼이 안 보임')
            pr.once('dialog', lambda d: d.accept())
            with pr.expect_navigation():
                pr.click('#reset')
            pr.wait_for_timeout(250)
            check(pr.locator('#startBtn').count() == 1 and pr.locator('a.resume').count() == 0 and not pr.evaluate('AB.hasProgress()'),
                  '기록 지우기 뒤 처음 온 사람 화면(시작 버튼)으로 돌아오지 않음')
            # 어두운 화면
            pr.evaluate("localStorage.setItem('lt', JSON.stringify('dark'))")
            pr.reload()
            pr.wait_for_timeout(250)
            check(pr.evaluate(PAGE)['theme'] == 'dark', '어두운 화면이 적용되지 않음')
            pr.evaluate("localStorage.removeItem('lt')")

            # ── 데스크톱, 움직임 그대로: 그림이 실제로 재생되는지
            pm = watch(b.new_page(viewport={'width': 1440, 'height': 900}), '데스크톱 재생')
            pm.goto(f'{BASE}/index.html')
            pm.wait_for_timeout(1500)
            w = pm.evaluate("parseFloat(document.querySelector('#ql .qi.on .pg i').style.width) || 0")
            check(w > 0, '질문 그림이 재생되지 않음 (진행 막대가 그대로)')

            # ── 휴대폰. 크게 보기는 실제 휴대폰에서 전체 화면(requestFullscreen)도 켜는데, 검사에서는 창 크기를 바꾸면
            # 전체 화면이 풀리면서 크게 보기도 닫히므로 꺼 둔다. 화면을 덮는 크게 보기 자체는 그대로 확인된다
            mob = watch(b.new_page(viewport={'width': 375, 'height': 812}, is_mobile=True, has_touch=True), '휴대폰')
            mob.emulate_media(reduced_motion='reduce')
            mob.add_init_script('Element.prototype.requestFullscreen = undefined; Element.prototype.webkitRequestFullscreen = undefined;')
            mob.goto(f'{BASE}/index.html')
            mob.wait_for_timeout(400)
            n = len(scenes)
            m = mob.evaluate(MOB)
            check(m['sw'] <= m['iw'] + 1, f'휴대폰에서 가로 스크롤 (폭 {m["sw"]}px)')
            check(abs(m['ratio'] - 4 / 3) < 0.06, f'휴대폰 그림 칸이 4:3이 아님 ({m["ratio"]:.2f})')
            check(m['btn'], '휴대폰에서 크게 보기 버튼이 없음')
            check(not m['cover'], '휴대폰에서 크게 보기 버튼이 그림을 가림 (그림 아래 칸에 둬요)')
            # 휴대폰 세로 화면은 장면마다 M 배치로 그린다: 같은 그림 검사에 글자 크기까지
            fonts = []
            for i, (sid, _) in enumerate(scenes):
                tag = f'휴대폰 {i + 1}번 질문({sid})'
                if ev(mob, PICK, i, tag) is None:
                    continue
                mm = mob.evaluate(MOB)
                check(mm['mob'], f'{tag}: 휴대폰 세로 배치(M)로 그려지지 않음')
                check(not mm['btnOut'], f'{tag}: 크게 보기 버튼이 화면 오른쪽 밖으로 나감')
                fonts.append(mm['font'])
                check(mm['font'] >= MIN_FONT, f'{tag}: 그림 글자가 너무 작음 ({mm["font"]:.1f}px, {MIN_FONT}px 이상으로. M에서 블록을 더 촘촘히)')
                for x in ev(mob, SCENE_CHECK, None, tag, []) + ev(mob, BUBBLE_CHECK, None, tag, []):
                    check(False, f'{tag}: {x}')
                cut = ev(mob, CUT_CHECK, None, tag, [])
                check(not cut, f'{tag}: 블록이 그림 밖으로 잘림 {cut}')
            if fonts:
                font[0] = f'{min(fonts):.1f}~{max(fonts):.1f}'
            ev(mob, PICK, 0, '휴대폰 1번 질문')
            if m['btn']:
                big_view(mob, n, font)
            mob.set_viewport_size({'width': 375, 'height': 812})
            mob.wait_for_timeout(300)
            m = mob.evaluate(MOB)
            check(m['sw'] <= m['iw'] + 1, f'크게 보기를 닫은 뒤 가로 스크롤 (폭 {m["sw"]}px)')
            for e in errs:
                check(False, f'스크립트 오류 {e[:160]}')
            b.close()
    finally:
        srv.terminate()
    print(f'\n휴대폰 그림 글자(가운데 값): 세로 {font[0]}px → 가로 크게 보기 {font[1]}px')
    print('통과' if not fails else f'실패 {len(fails)}개')
    ci_report('메인 검사')
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
