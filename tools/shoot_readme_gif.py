"""README에 넣을 움직이는 그림(GIF)을 docs/images/에 다시 만든다.
   python3 tools/shoot_readme_gif.py               세 개 모두 (lesson, main, blueprint)
   python3 tools/shoot_readme_gif.py lesson main   골라서
   (pip install playwright && playwright install chromium. Pillow·ffmpeg는 필요 없음)

   페이지의 시계(page.clock)를 멈춰 두고 50ms씩 넘기며 한 장면씩 찍기 때문에, 컴퓨터가 느려도 움직임이 고르다.
   (설치만 하면 시계가 실제 시간처럼 흘러서 찍는 동안에도 움직임이 지나가 버리니 pause_at으로 꼭 멈춘다.)
   찍은 장면은 브라우저 안에서 GIF로 묶는다: 전체 장면에서 색 255개를 고르고(median cut),
   앞 장면과 달라진 사각형만 담되 그 안에서 안 바뀐 점은 투명으로 둬서 파일을 작게 한다.
   마지막에 만든 GIF를 브라우저로 다시 풀어 찍은 장면과 비교한다(어긋나면 실패)."""
import base64
import os
import re
import subprocess
import sys
import time

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'docs', 'images')
PORT = 8769
BASE = f'http://localhost:{PORT}'
T0 = 1767225600000         # 2026-01-01, 멈춘 시계의 시작 시각(어느 날이든 상관없음)
STEP = 50                 # 한 장면 = 50ms (GIF 지연 5/100초)
LEG, HOLD = 900, 1300     # tpl_seq.html: 이동 하나 시간, 다 보여 준 뒤 멈춤. 이 한 바퀴가 지나면 단계가 처음부터 다시 재생돼요

# CSS 전환·애니메이션도 멈춘 시계에 맞춰 둔다(그림은 JS라 page.clock이 직접 움직임)
SYNC = """() => { const now = performance.now();
  for (const a of document.getAnimations()) {
    if (a.__t0 === undefined) a.__t0 = now - (a.currentTime || 0);
    a.pause(); a.currentTime = Math.max(0, now - a.__t0);
  } }"""

ENC = r"""
window.G = (() => {
  const B = 6, SH = 8 - B, NB = 1 << (3 * B);
  const cnt = new Float64Array(NB), sr = new Float64Array(NB), sg = new Float64Array(NB), sb = new Float64Array(NB);
  const frames = []; let W = 0, H = 0, pal = null, lut = null;
  const key = (d, i) => ((d[i] >> SH) << (2 * B)) | ((d[i + 1] >> SH) << B) | (d[i + 2] >> SH);
  const blobOf = b64 => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Blob([u]); };
  async function px(src) {
    const bm = src instanceof Blob ? await createImageBitmap(src) : src;
    const c = new OffscreenCanvas(bm.width, bm.height), x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(bm, 0, 0); W = bm.width; H = bm.height; if (bm.close) bm.close();
    return x.getImageData(0, 0, W, H).data;
  }
  async function add(b64, ms) {
    const blob = blobOf(b64), d = await px(blob);
    for (let i = 0; i < d.length; i += 4) { const k = key(d, i); cnt[k]++; sr[k] += d[i]; sg[k] += d[i + 1]; sb[k] += d[i + 2]; }
    frames.push({ blob, ms });
    return frames.length;
  }
  const hold = ms => { frames[frames.length - 1].ms += ms; };   // 마지막 장면을 더 오래
  // 색 고르기: 범위가 넓고 점이 많은 상자부터 가운데에서 자른다. 상자 색은 점 수로 가중 평균(화면의 실제 색이 그대로 남게)
  function palette(max) {
    const bins = []; for (let k = 0; k < NB; k++) if (cnt[k]) bins.push(k);
    const C = new Float64Array(NB * 3);
    for (const k of bins) { C[k * 3] = sr[k] / cnt[k]; C[k * 3 + 1] = sg[k] / cnt[k]; C[k * 3 + 2] = sb[k] / cnt[k]; }
    const box = list => {
      const lo = [255, 255, 255], hi = [0, 0, 0]; let n = 0;
      for (const k of list) { for (let c = 0; c < 3; c++) { const v = C[k * 3 + c]; if (v < lo[c]) lo[c] = v; if (v > hi[c]) hi[c] = v; } n += cnt[k]; }
      const r = [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]], ax = r[0] >= r[1] && r[0] >= r[2] ? 0 : r[1] >= r[2] ? 1 : 2;
      return { list, ax, mid: (lo[ax] + hi[ax]) / 2, score: list.length > 1 ? r[ax] * Math.log(1 + n) : -1 };
    };
    const boxes = [box(bins)];
    while (boxes.length < max) {
      let bi = 0; for (let i = 1; i < boxes.length; i++) if (boxes[i].score > boxes[bi].score) bi = i;
      const b = boxes[bi]; if (b.score <= 0) break;
      const L = [], R = []; for (const k of b.list) (C[k * 3 + b.ax] <= b.mid ? L : R).push(k);
      if (!L.length || !R.length) { b.score = -1; continue; }
      boxes.splice(bi, 1, box(L), box(R));
    }
    pal = boxes.map(b => { let n = 0, r = 0, g = 0, v = 0; for (const k of b.list) { n += cnt[k]; r += sr[k]; g += sg[k]; v += sb[k]; } return [Math.round(r / n), Math.round(g / n), Math.round(v / n)]; });
    lut = new Uint8Array(NB);
    for (const k of bins) {
      let best = Infinity, bi = 0; const r = C[k * 3], g = C[k * 3 + 1], v = C[k * 3 + 2];
      for (let i = 0; i < pal.length; i++) { const a = r - pal[i][0], b = g - pal[i][1], c = v - pal[i][2], dd = 3 * a * a + 4 * b * b + 2 * c * c; if (dd < best) { best = dd; bi = i; } }
      lut[k] = bi;
    }
  }
  class Wr {
    constructor() { this.a = new Uint8Array(1 << 20); this.n = 0; }
    need(k) { if (this.n + k <= this.a.length) return; let m = this.a.length * 2; while (m < this.n + k) m *= 2; const b = new Uint8Array(m); b.set(this.a.subarray(0, this.n)); this.a = b; }
    u8(v) { this.need(1); this.a[this.n++] = v & 255; }
    u16(v) { this.u8(v); this.u8(v >> 8); }
    str(s) { for (const ch of s) this.u8(ch.charCodeAt(0)); }
    put(arr, len) { this.need(len); this.a.set(arr.subarray(0, len), this.n); this.n += len; }
    b64() { let s = ''; const u = this.a.subarray(0, this.n); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
  }
  const dict = new Uint16Array(4096 * 256);   // (앞 코드 << 8 | 다음 색) → 코드. 코드는 258부터라 0은 '없음'
  function lzw(w, data) {
    const MIN = 8, CLEAR = 256, EOI = 257, blk = new Uint8Array(255);
    let size = MIN + 1, next = EOI + 1, cur = 0, bits = 0, bn = 0;
    const byte = b => { blk[bn++] = b; if (bn === 255) { w.u8(255); w.put(blk, 255); bn = 0; } };
    const emit = c => { cur |= c << bits; bits += size; while (bits >= 8) { byte(cur & 255); cur >>>= 8; bits -= 8; } };
    w.u8(MIN); dict.fill(0); emit(CLEAR);
    let pre = data[0];
    for (let i = 1; i < data.length; i++) {
      const k = data[i], kk = (pre << 8) | k, c = dict[kk];
      if (c) { pre = c; continue; }
      emit(pre);
      if (next === 4096) { emit(CLEAR); next = EOI + 1; size = MIN + 1; dict.fill(0); }
      else { if (next >= (1 << size)) size++; dict[kk] = next++; }
      pre = k;
    }
    emit(pre); emit(EOI);
    if (bits > 0) byte(cur & 255);
    if (bn) { w.u8(bn); w.put(blk, bn); }
    w.u8(0);
  }
  async function encode() {
    palette(255);
    const w = new Wr();
    w.str('GIF89a'); w.u16(W); w.u16(H); w.u8(0xF7); w.u8(0); w.u8(0);
    for (let i = 0; i < 256; i++) { const c = pal[i] || [0, 0, 0]; w.u8(c[0]); w.u8(c[1]); w.u8(c[2]); }
    w.u8(0x21); w.u8(0xFF); w.u8(11); w.str('NETSCAPE2.0'); w.u8(3); w.u8(1); w.u16(0); w.u8(0);   // 계속 반복
    let prev = null, pend = null, out = 0, ms = 0;
    const flush = () => {
      const cs = Math.max(2, Math.round(pend.ms / 10)); ms += cs * 10;
      w.u8(0x21); w.u8(0xF9); w.u8(4); w.u8((1 << 2) | (pend.tr ? 1 : 0)); w.u16(cs); w.u8(pend.tr ? 255 : 0); w.u8(0);
      w.u8(0x2C); w.u16(pend.x); w.u16(pend.y); w.u16(pend.w); w.u16(pend.h); w.u8(0);
      lzw(w, pend.data); out++;
    };
    for (const f of frames) {
      const d = await px(f.blob), n = W * H, idx = new Uint8Array(n);
      for (let p = 0, i = 0; p < n; p++, i += 4) idx[p] = lut[key(d, i)];
      f.idx = idx;
      if (!prev) { pend = { x: 0, y: 0, w: W, h: H, data: idx, ms: f.ms, tr: false }; prev = idx; continue; }
      let x0 = W, y0 = H, x1 = -1, y1 = -1;
      for (let y = 0; y < H; y++) { const o = y * W; for (let x = 0; x < W; x++) if (idx[o + x] !== prev[o + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; } }
      if (x1 < 0) { pend.ms += f.ms; continue; }
      flush();
      const sw = x1 - x0 + 1, shh = y1 - y0 + 1, sub = new Uint8Array(sw * shh);
      for (let y = 0; y < shh; y++) { const o = (y0 + y) * W + x0; for (let x = 0; x < sw; x++) { const v = idx[o + x]; sub[y * sw + x] = v === prev[o + x] ? 255 : v; } }
      pend = { x: x0, y: y0, w: sw, h: shh, data: sub, ms: f.ms, tr: true };
      prev = idx;
    }
    flush(); w.u8(0x3B);
    return { b64: w.b64(), frames: out, captured: frames.length, colors: pal.length, w: W, h: H, ms };
  }
  // 검증: 만든 GIF를 브라우저 디코더로 풀어, 장면마다 기대한 색(팔레트로 바꾼 찍은 장면)과 같은지 본다
  async function verify(b64) {
    const dec = new ImageDecoder({ data: await blobOf(b64).arrayBuffer(), type: 'image/gif' });
    await dec.tracks.ready; const n = dec.tracks.selectedTrack.frameCount;
    const want = []; let prev = null;
    for (const f of frames) { let same = prev; if (prev) { same = true; for (let p = 0; p < f.idx.length; p++) if (f.idx[p] !== prev[p]) { same = false; break; } } if (!prev || !same) want.push(f.idx); prev = f.idx; }
    let worst = 0, bad = 0;
    for (let i = 0; i < n; i++) {
      const { image } = await dec.decode({ frameIndex: i }); const bm = await createImageBitmap(image); image.close();
      const d = await px(bm), e = want[i]; let diff = 0;
      for (let p = 0, j = 0; p < e.length; p++, j += 4) { const c = pal[e[p]]; if (Math.abs(d[j] - c[0]) + Math.abs(d[j + 1] - c[1]) + Math.abs(d[j + 2] - c[2]) > 6) diff++; }
      worst = Math.max(worst, diff); if (diff) bad++;
    }
    return { frames: n, expected: want.length, badFrames: bad, worstPixels: worst };
  }
  return { add, hold, encode, verify };
})();
"""


def frames(pg, enc, ms, clip, step=STEP):
    """지금 장면부터 ms 동안 step마다 찍어 인코더에 넣는다."""
    for _ in range(max(1, round(ms / step))):
        pg.evaluate(SYNC)
        png = pg.screenshot(clip=clip, type='png')
        enc.evaluate('a => G.add(a[0], a[1])', [base64.b64encode(png).decode(), step])
        pg.clock.run_for(step)


def ready(pg):
    """글꼴을 기다리고 CSS 애니메이션을 가짜 시계에 묶는다. 시계는 페이지를 열기 전에 멈춰 두었으니, run_for로 넘긴 만큼만 시간이 흐른다.
    묶기는 가짜 requestAnimationFrame마다 돈다: 클릭으로 시작한 전환(블록이 나타나는 페이드 등)을 그 순간에 알아채야
    첫 장면에서 처음부터 다시 재생되지 않는다."""
    pg.evaluate('document.fonts.ready.then(() => 1)')
    pg.evaluate('() => { const sync = ' + SYNC + '; const tick = () => { sync(); requestAnimationFrame(tick); }; requestAnimationFrame(tick); }')


def hero_legs():
    """메인 질문 그림의 이동 수와 시간(index.html의 SC·LEG·HOLD는 블록 안이라 페이지 밖에서 읽을 수 없어 소스에서 센다)."""
    src = open(os.path.join(ROOT, 'site', 'index.html'), encoding='utf-8').read()
    leg, hold = map(int, re.search(r'const LEG = (\d+), HOLD = (\d+)', src).groups())
    counts = []
    for m in re.finditer(r'legs: \[', src):
        i, depth, n, q = m.end(), 1, 0, None
        while depth:
            c = src[i]
            if q:
                q = None if c == q and src[i - 1] != '\\' else q
            elif c in '\'"`':
                q = c
            elif c == '[':
                n += depth == 1
                depth += 1
            elif c == ']':
                depth -= 1
            i += 1
        counts.append(n)
    return counts, leg, hold


def box(pg, sel, pad=0):
    r = pg.evaluate("s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }", sel)
    return {'x': r[0] - pad, 'y': r[1] - pad, 'width': r[2] + 2 * pad, 'height': r[3] + 2 * pad}


def click(pg, sel, nth=0):
    """누른 뒤 한 프레임(20ms)을 넘긴다. 그림은 requestAnimationFrame에서 다시 그려지니, 바로 찍으면 누르기 전 장면이 한 장 섞인다."""
    pg.evaluate("a => document.querySelectorAll(a[0])[a[1] < 0 ? document.querySelectorAll(a[0]).length + a[1] : a[1]].click()", [sel, nth])
    pg.clock.run_for(20)


def lesson(pg, enc):
    """레슨: 요청의 흐름(HTTP) 6단계(DB 조회) → 7단계(응답). 같은 블록이라 화면이 흔들리지 않는다."""
    pg.goto(f'{BASE}/http-flow.html'); ready(pg)
    pg.clock.run_for(3000)
    clip = {'x': 0, 'y': 0, 'width': 1440, 'height': 860}
    click(pg, '.dots button', 5); pg.clock.run_for(1000)   # 6단계로 가서 화면 맞춤(0.65초)이 끝난 뒤
    click(pg, '#replay')                                   # 다시 보기: 6단계 첫 장면부터
    frames(pg, enc, 3 * LEG + HOLD - STEP, clip)           # 한 바퀴 안에서 끝내야 같은 단계가 다시 시작되는 장면이 안 섞여요
    click(pg, '#next')
    frames(pg, enc, 2 * LEG + HOLD - STEP, clip)
    enc.evaluate('ms => G.hold(ms)', 1500)


def main_page(pg, enc):
    """메인: 첫 질문(로그인하면 서버는 나를 어떻게 기억할까) 그림이 끝까지 재생되고, 다음 질문(선착순)으로 넘어가 끝날 때까지."""
    pg.goto(f'{BASE}/index.html'); ready(pg)              # 시계가 멈춘 채 열려서 첫 질문은 아직 첫 장면
    clip = box(pg, '.card.demo')
    legs, leg, hold = hero_legs()
    frames(pg, enc, legs[0] * leg + hold + legs[1] * leg + hold - STEP, clip)


def blueprint(pg, enc):
    """설계도: 쇼핑몰이 사용자 100명에서 1,000만 명으로 자라는 6단계.
    요청 점이 그림 전체에서 계속 움직여 장면마다 바뀌는 곳이 넓으니, 80ms(초당 12.5장)로 찍어 파일을 줄인다."""
    pg.goto(f'{BASE}/bp-shop.html#s1'); ready(pg)
    pg.clock.run_for(1500)
    top, bottom = pg.evaluate("[document.querySelector('header').getBoundingClientRect().bottom, document.querySelector('.left').getBoundingClientRect().bottom + 18]")
    clip = {'x': 0, 'y': top, 'width': 1440, 'height': bottom - top}   # 머리글 아래 전체 폭: 오른쪽 단계 설명도 함께 바뀌어요
    for i in range(6):
        frames(pg, enc, 1360 + 640 if i < 5 else 2400, clip, 80)
        if i < 5:
            click(pg, '#n-next')


SCENES = {
    # 이름: (함수, 화면 크기, 배율, 설명)
    'lesson': (lesson, (1440, 860), 1, '레슨 화면: 요청의 흐름(HTTP) 6~7단계'),
    'main': (main_page, (1440, 1000), 0.75, '메인: 질문 그림'),
    'blueprint': (blueprint, (1440, 900), 0.6, '설계도: 쇼핑몰 1~6단계'),
}


def main():
    names = sys.argv[1:] or list(SCENES)
    os.makedirs(OUT, exist_ok=True)
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=os.path.join(ROOT, 'site'),
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    failed = False
    try:
        with sync_playwright() as p:
            b = p.chromium.launch()
            for name in names:
                fn, (w, h), dsf, desc = SCENES[name]
                ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dsf, reduced_motion='no-preference')
                ctx.add_init_script("try{localStorage.setItem('lt', JSON.stringify('light'))}catch(e){}")
                enc = ctx.new_page()
                enc.goto(f'{BASE}/robots.txt')          # 같은 출처의 빈 페이지에서 인코딩
                enc.evaluate(ENC)
                pg = ctx.new_page()
                pg.clock.install(time=T0)                # 페이지를 열기 전에 멈춰 두기(설치만 하면 실제 시간처럼 흐름)
                pg.clock.pause_at(T0 + 1000)
                fn(pg, enc)
                r = enc.evaluate('G.encode()')
                path = os.path.join(OUT, name + '.gif')
                with open(path, 'wb') as f:
                    f.write(base64.b64decode(r['b64']))
                v = enc.evaluate('b => G.verify(b)', r['b64'])
                ok = v['frames'] == v['expected'] == r['frames'] and v['badFrames'] == 0
                failed |= not ok
                print(f"{'saved' if ok else 'BAD  '} {name}.gif  {r['w']}x{r['h']}  {os.path.getsize(path) / 1024:,.0f}KB  "
                      f"장면 {r['captured']}개 → GIF {r['frames']}개, {r['ms'] / 1000:.1f}초, 색 {r['colors']}개  "
                      f"검증 {v}  ({desc})")
                ctx.close()
            b.close()
    finally:
        srv.terminate()
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()
