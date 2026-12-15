/* 알고 보면 · 다이어그램 공용 그리기 (둥근 아이소메트릭 블록) */
(function () {
  const TONE = {
    blue:   { top: '#dbe7f6', l: '#bcd0ec', r: '#a3bde2' },
    orange: { top: '#fbd9b8', l: '#f4bc8c', r: '#eaa46b' },
    amber:  { top: '#f7eab8', l: '#ecd78a', r: '#dfc46a' },
    kakao:  { top: '#fbeb8f', l: '#f2da55', r: '#e3c83a' },
    lav:    { top: '#ebe4f8', l: '#d4c8ef', r: '#c1b2e6' },
    green:  { top: '#d9ece3', l: '#b8dacb', r: '#9ccab6' },
    coral:  { top: '#f8d9d2', l: '#efb9ad', r: '#e49e8f' },
    cream:  { top: '#faf6ef', l: '#ece3d6', r: '#ddd1c0' },
    red:    { top: '#f6dcd5', l: '#eac2b8', r: '#dca99c' }
  };
  const INK = 'var(--ink)';

  // 꼭짓점을 둥글게 깎은 다각형 path
  function roundPoly(pts, r) {
    const n = pts.length; let d = '';
    for (let i = 0; i < n; i++) {
      const p = pts[i], a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
      const da = Math.hypot(a[0] - p[0], a[1] - p[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1]);
      const ra = Math.min(r, da / 2), rb = Math.min(r, db / 2);
      const s = [p[0] + (a[0] - p[0]) * ra / da, p[1] + (a[1] - p[1]) * ra / da];
      const e = [p[0] + (b[0] - p[0]) * rb / db, p[1] + (b[1] - p[1]) * rb / db];
      d += (i ? 'L' : 'M') + s[0].toFixed(1) + ',' + s[1].toFixed(1) + 'Q' + p[0] + ',' + p[1] + ' ' + e[0].toFixed(1) + ',' + e[1].toFixed(1);
    }
    return d + 'Z';
  }

  // 둥근 블록: (x,y) 중심, w 반폭, h 높이, lift 윗면 높이
  function block(E, g, x, y, w, h, tone, lift) {
    const t = TONE[tone] || TONE.blue, d = w / 2, ty = y - (lift ?? 22);
    const top = [[x, ty - d], [x + w, ty], [x, ty + d], [x - w, ty]];
    const sil = [[x, ty - d], [x + w, ty], [x + w, ty + h], [x, ty + d + h], [x - w, ty + h], [x - w, ty]];
    E('path', { d: roundPoly(sil, 9), fill: t.r }, g);
    E('path', { d: roundPoly([[x - w, ty], [x, ty + d], [x, ty + d + h], [x - w, ty + h]], 7), fill: t.l }, g);
    const tp = E('path', { d: roundPoly(top, 9), fill: t.top, stroke: INK, 'stroke-width': 1.2, 'stroke-opacity': .35 }, g);
    E('path', { d: roundPoly(sil, 9), fill: 'none', stroke: INK, 'stroke-width': 2.3, 'stroke-linejoin': 'round' }, g);
    return { top: tp, cx: x, cy: ty };
  }

  const ICON = {
    split: (E, g, x, y) => { E('path', { d: `M${x - 11},${y}h7M${x - 4},${y}l9,-7h6M${x - 4},${y}h15M${x - 4},${y}l9,7h6`, fill: 'none', stroke: INK, 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g); E('circle', { cx: x - 4, cy: y, r: 2.4, fill: INK }, g) },
    globe: (E, g, x, y) => { E('circle', { cx: x, cy: y, r: 9, fill: 'none', stroke: INK, 'stroke-width': 1.6 }, g); E('path', { d: `M${x - 9},${y}h18M${x},${y - 9}c-5,5-5,13 0,18M${x},${y - 9}c5,5 5,13 0,18`, fill: 'none', stroke: INK, 'stroke-width': 1.3 }, g) },
    image: (E, g, x, y) => { E('rect', { x: x - 10, y: y - 8, width: 20, height: 16, rx: 2, fill: 'none', stroke: INK, 'stroke-width': 1.6 }, g); E('path', { d: `M${x - 8},${y + 6}l5,-6l4,4l3,-3l4,5`, fill: 'none', stroke: INK, 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, g); E('circle', { cx: x + 4, cy: y - 3, r: 1.8, fill: INK }, g) },
    queue: (E, g, x, y) => { for (let i = 0; i < 3; i++) E('rect', { x: x - 11 + i * 8, y: y - 6, width: 6, height: 12, rx: 1.5, fill: i === 2 ? INK : 'none', stroke: INK, 'stroke-width': 1.5 }, g) },
    gear: (E, g, x, y) => { E('circle', { cx: x, cy: y, r: 4, fill: 'none', stroke: INK, 'stroke-width': 1.6 }, g); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; E('line', { x1: x + Math.cos(a) * 6.5, y1: y + Math.sin(a) * 6.5, x2: x + Math.cos(a) * 9.5, y2: y + Math.sin(a) * 9.5, stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round' }, g) } },
    chart: (E, g, x, y) => { E('path', { d: `M${x - 10},${y + 8}h20M${x - 8},${y + 4}l5,-6l4,3l7,-8`, fill: 'none', stroke: INK, 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g) },
    door: (E, g, x, y) => { E('path', { d: `M${x - 8},${y + 9}v-16a3,3 0 0 1 3,-3h10a3,3 0 0 1 3,3v16M${x - 11},${y + 9}h22`, fill: 'none', stroke: INK, 'stroke-width': 1.6, 'stroke-linecap': 'round' }, g); E('circle', { cx: x + 3, cy: y + 1, r: 1.4, fill: INK }, g) },
    server: (E, g, x, y) => { for (let i = 0; i < 2; i++) { E('rect', { x: x - 11, y: y - 9 + i * 9, width: 22, height: 7, rx: 2, fill: 'none', stroke: INK, 'stroke-width': 1.6 }, g); E('circle', { cx: x + 6, cy: y - 5.5 + i * 9, r: 1.3, fill: INK }, g) } },
    key: (E, g, x, y) => { E('circle', { cx: x - 5, cy: y, r: 5, fill: 'none', stroke: INK, 'stroke-width': 1.8 }, g); E('path', { d: `M${x},${y}h11M${x + 7},${y}v4M${x + 10},${y}v3`, stroke: INK, 'stroke-width': 1.8, fill: 'none', 'stroke-linecap': 'round' }, g) },
    shield: (E, g, x, y) => { E('path', { d: `M${x},${y - 10}l9,3v6c0,6-4,9-9,11c-5-2-9-5-9-11v-6z`, fill: 'none', stroke: INK, 'stroke-width': 1.7, 'stroke-linejoin': 'round' }, g); E('path', { d: `M${x - 4},${y}l3,3l5,-6`, fill: 'none', stroke: INK, 'stroke-width': 1.7, 'stroke-linecap': 'round' }, g) },
    chat: (E, g, x, y) => { E('path', { d: `M${x - 10},${y - 7}h20a2,2 0 0 1 2,2v9a2,2 0 0 1-2,2h-11l-5,4v-4h-4a2,2 0 0 1-2-2v-9a2,2 0 0 1 2-2z`, fill: 'none', stroke: INK, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, g) },
    bolt: (E, g, x, y) => { E('path', { d: `M${x + 2},${y - 11}l-8,12h6l-2,10l8,-12h-6z`, fill: 'none', stroke: INK, 'stroke-width': 1.7, 'stroke-linejoin': 'round' }, g) },
    api: (E, g, x, y) => { E('path', { d: `M${x - 6},${y - 7}l-6,7l6,7M${x + 6},${y - 7}l6,7l-6,7M${x + 2},${y - 9}l-4,18`, fill: 'none', stroke: INK, 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g) },
    user: (E, g, x, y, c) => { E('circle', { cx: x, cy: y - 4, r: 4, fill: 'none', stroke: c || INK, 'stroke-width': 1.6 }, g); E('path', { d: `M${x - 7},${y + 8}a7,6 0 0 1 14,0`, fill: 'none', stroke: c || INK, 'stroke-width': 1.6 }, g) },
    db: (E, g, x, y) => { E('ellipse', { cx: x, cy: y - 5, rx: 7, ry: 3, fill: 'none', stroke: INK, 'stroke-width': 1.5 }, g); E('path', { d: `M${x - 7},${y - 5}v9a7,3 0 0 0 14,0v-9M${x - 7},${y}a7,3 0 0 0 14,0`, fill: 'none', stroke: INK, 'stroke-width': 1.5 }, g) },
    store: (E, g, x, y) => { E('rect', { x: x - 10, y: y - 8, width: 20, height: 16, rx: 2, fill: 'none', stroke: INK, 'stroke-width': 1.6 }, g); E('path', { d: `M${x - 6},${y - 3}h12M${x - 6},${y + 2}h8`, stroke: INK, 'stroke-width': 1.5 }, g) }
  };

  // 이름표: 둥근 알약 + 아래 그림자 + 아이콘
  function pill(E, T, g, x, y, text, icon, bad) {
    const w = [...text].reduce((s, c) => s + (c.charCodeAt(0) > 255 ? 13 : 7.4), 0) + (icon ? 44 : 24);
    E('rect', { x: x - w / 2 + 1.5, y: y - 13, width: w, height: 23, rx: 11.5, fill: INK }, g);
    E('rect', { x: x - w / 2, y: y - 14.5, width: w, height: 23, rx: 11.5, fill: bad ? 'var(--redS)' : 'var(--card)', stroke: INK, 'stroke-width': 2 }, g);
    if (icon) ICON[icon](E, g, x - w / 2 + 16, y - 2.5, bad ? 'var(--red)' : INK);
    T(g, x + (icon ? 10 : 0), y + 1, text, { 'font-weight': 700, 'font-size': 13 });
  }

  function person(E, g, x, y, body, hair, platTone) {
    block(E, g, x, y + 30, 30, 8, platTone || 'cream', 0);
    E('path', { d: `M${x - 12},${y + 26} v-14 q0,-11 12,-11 q12,0 12,11 v14 z`, fill: body, stroke: INK, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, g);
    E('circle', { cx: x, cy: y - 12, r: 9.5, fill: '#f3d2b3', stroke: INK, 'stroke-width': 1.5 }, g);
    E('path', { d: `M${x - 9.5},${y - 12} q0,-11 9.5,-11 q9.5,0 9.5,11 q-3.5,-5.5 -9.5,-5.5 q-6,0 -9.5,5.5z`, fill: hair, stroke: INK, 'stroke-width': 1.5 }, g);
  }

  const DR = {
    TONE,
    grid(E, svg) {
      const g = E('g', { opacity: .55 });
      for (let i = -40; i <= 60; i++) {
        E('line', { x1: i * 40, y1: 0, x2: i * 40 + 1316, y2: 760, stroke: 'var(--grid)', 'stroke-width': .8 }, g);
        E('line', { x1: i * 40, y1: 0, x2: i * 40 - 1316, y2: 760, stroke: 'var(--grid)', 'stroke-width': .8 }, g);
      }
      return g;
    },
    // 노드 외곽선(그림과 같은 모양의 다각형). 연결선은 여기에 딱 붙여요
    outline(n) {
      // 모든 그림이 큰 블록(face)을 쓰고, 연결선은 노드보다 먼저 그려져서 face 표시와 상관없이 큰 모양 기준
      const x = n.x, y = n.y, k = n.k, P = pts => pts.map(([a, b]) => [x + a, y + b]);
      if (k === 'server' || k === 'store' || k === 'redis') return P([[0, -56], [68, -22], [68, 20], [0, 54], [-68, 20], [-68, -22]]);
      if (k === 'db') return P([[-42, -30], [-30, -42], [0, -45], [30, -42], [42, -30], [42, 18], [30, 29], [0, 33], [-30, 29], [-42, 18]]);
      if (k === 'laptop') return P([[-48, -39], [-4, -61], [0, -15], [58, 14], [58, 23], [0, 52], [-58, 23], [-58, 14]]);
      if (k === 'crowd') return P([[-30, -30], [30, -30], [92, 30], [92, 42], [0, 88], [-92, 42], [-92, 30]]);
      return P([[-12, -22], [0, -25], [12, -22], [12, 19], [30, 30], [30, 38], [0, 53], [-30, 38], [-30, 30], [-12, 19]]);
    },
    // 바깥 점 o에서 노드 중심 쪽으로 가다 처음 만나는 외곽선 위의 점 (못 만나면 null = o가 안쪽)
    hit(n, o) {
      const c = [n.x, n.y], poly = DR.outline(n); let best = null, bt = Infinity;
      for (let i = 0; i < poly.length; i++) {
        const p = poly[i], q = poly[(i + 1) % poly.length];
        const rx = c[0] - o[0], ry = c[1] - o[1], sx = q[0] - p[0], sy = q[1] - p[1], den = rx * sy - ry * sx;
        if (Math.abs(den) < 1e-9) continue;
        const t = ((p[0] - o[0]) * sy - (p[1] - o[1]) * sx) / den, u = ((p[0] - o[0]) * ry - (p[1] - o[1]) * rx) / den;
        if (t >= 0 && t <= 1 && u >= 0 && u <= 1 && t < bt) { bt = t; best = [o[0] + rx * t, o[1] + ry * t]; }
      }
      return bt > 1e-6 ? best : null;
    },
    // 연결선: 아이소메트릭 방향(±30°)으로 한 번 꺾고, 양 끝은 블록 외곽선에 붙여요. 도착 쪽에만 화살표
    // 점이 다각형 안에 있는지
    inside(pt, poly) {
      let c = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [xi, yi] = poly[i], [xj, yj] = poly[j];
        if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi) c = !c;
      }
      return c;
    },
    // 연결선: 아이소메트릭 방향(±30°)으로 한 번 꺾고, 양 끝은 블록 외곽선에 붙여요. 도착 쪽에만 화살표
    // obs: 피해야 할 다른 노드들. 곧은 선과 두 가지 꺾은 선 중 다른 블록을 덜 지나는 길을 골라요
    route(A, B, rev, obs) {
      if (rev) return DR.reverse(DR.route(B, A, false, obs));
      const f = v => v.toFixed(1), GA = 5, GB = 4, R = 16, MIN = 44;
      const seg = (p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]); return { L, u: L ? [(q[0] - p[0]) / L, (q[1] - p[1]) / L] : [0, 0] }; };
      const polys = (obs || []).filter(n => n && !(n.x === A.x && n.y === A.y) && !(n.x === B.x && n.y === B.y)).map(DR.outline);
      const hits = pts => {
        let h = 0;
        for (let i = 0; i < pts.length - 1; i++) {
          const L = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]), n = Math.max(2, Math.ceil(L / 8));
          for (let j = 0; j <= n; j++) { const t = j / n, q = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]; if (polys.some(pl => DR.inside(q, pl))) h++; }
        }
        return h;
      };
      const ends = P => {
        const ha = DR.hit(A, P), hb = DR.hit(B, P); if (!ha || !hb) return null;
        const s1 = seg(ha, P), s2 = seg(P, hb);
        if (s1.L - GA < MIN || s2.L - GB < MIN) return null;
        const st = [ha[0] + s1.u[0] * GA, ha[1] + s1.u[1] * GA], en = [hb[0] - s2.u[0] * GB, hb[1] - s2.u[1] * GB];
        return { P, st, en, s1, s2, k: Math.min(s1.L, s2.L), h: hits([st, P, en]) };
      };
      const dx = B.x - A.x, dy = B.y - A.y, a = (dx / 0.866 + dy / 0.5) / 2, b = (dx / 0.866 - dy / 0.5) / 2;
      // 곧은 선
      const ha = DR.hit(A, [B.x, B.y]) || [A.x, A.y], hb = DR.hit(B, [A.x, A.y]) || [B.x, B.y], s = seg(ha, hb);
      const sst = [ha[0] + s.u[0] * GA, ha[1] + s.u[1] * GA], sen = [hb[0] - s.u[0] * GB, hb[1] - s.u[1] * GB];
      const straight = `M${f(sst[0])},${f(sst[1])}L${f(sen[0])},${f(sen[1])}`, sh = hits([sst, sen]);
      // 세로·가로에 가까운 연결은 ±30°로 꺾으면 옆으로 크게 돌아가서, 다른 블록을 지나지 않으면 곧은 선
      const steep = Math.abs(dy) > Math.abs(dx) * 1.1, flat = Math.abs(dy) < Math.abs(dx) * 0.2;
      const all = [[A.x + 0.866 * a, A.y + 0.5 * a], [A.x + 0.866 * b, A.y - 0.5 * b]].map(ends), opts = all.filter(Boolean);
      const pref = opts.length === 2 && Math.abs(a) < Math.abs(b) ? 1 : 0;
      // 곧은 선은 세로·가로에 가까울 때만 후보 (비스듬한 곧은 선은 ±30° 스타일과 안 맞아서)
      if (!opts.length) return straight;
      let o;
      if (opts.length === 2 && opts[0].h !== opts[1].h) o = opts[0].h < opts[1].h ? opts[0] : opts[1];
      else if (opts.length === 2) o = Math.min(opts[0].k, opts[1].k) > 60 ? opts[pref] : opts[0].k >= opts[1].k ? opts[0] : opts[1];
      else o = opts[0];
      if ((steep || flat) && sh <= o.h) return straight;
      const r = Math.min(R, o.s1.L / 2, o.s2.L / 2), c1 = [o.P[0] - o.s1.u[0] * r, o.P[1] - o.s1.u[1] * r], c2 = [o.P[0] + o.s2.u[0] * r, o.P[1] + o.s2.u[1] * r];
      return `M${f(o.st[0])},${f(o.st[1])}L${f(c1[0])},${f(c1[1])}Q${f(o.P[0])},${f(o.P[1])} ${f(c2[0])},${f(c2[1])}L${f(o.en[0])},${f(o.en[1])}`;
    },
    // route가 만든 path(M L Q L 또는 M L)를 반대 방향으로
    reverse(d) {
      const n = d.match(/-?[\d.]+/g).map(Number), pt = i => n[i].toFixed(1) + ',' + n[i + 1].toFixed(1);
      if (d.includes('Q')) return `M${pt(8)}L${pt(6)}Q${pt(4)} ${pt(2)}L${pt(0)}`;
      return `M${pt(2)}L${pt(0)}`;
    },
    links(E, N, LINKS) {
      if (!document.getElementById('ab-arr')) {
        const defs = E('defs', {});
        const m = E('marker', { id: 'ab-arr', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' }, defs);
        E('path', { d: 'M1,1L9,5L1,9', fill: 'none', stroke: INK, 'stroke-width': 1.9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, m);
      }
      const out = {};
      const has = new Set(LINKS.map(([a, b]) => a + '>' + b)), seen = new Set(), obs = Object.values(N);
      for (const [a, b] of LINKS) {
        let A = N[a], B = N[b], rev = false;
        const g = E('g', { opacity: 0 }); g.style.transition = 'opacity .4s';
        // 양방향 연결은 같은 길을 나란히 두 줄로 (먼저 나온 방향 기준으로 계산하고 뒤집기)
        if (has.has(b + '>' + a)) {
          const first = !seen.has(b + '>' + a), F = first ? [A, B] : [B, A], L = Math.hypot(F[1].x - F[0].x, F[1].y - F[0].y) || 1;
          const o = first ? 4.5 : -4.5, ox = -(F[1].y - F[0].y) / L * o, oy = (F[1].x - F[0].x) / L * o, sh = n => Object.assign({}, n, { x: n.x + ox, y: n.y + oy });
          A = sh(A); B = sh(B); rev = !first;  // rev면 route가 b→a 방향으로 계산한 뒤 뒤집어요
        }
        seen.add(a + '>' + b);
        const bad = A.k === 'eve' || B.k === 'eve';
        const p = E('path', bad
          ? { d: DR.route(A, B, rev, obs), fill: 'none', stroke: 'var(--red)', 'stroke-width': 1.7, 'stroke-dasharray': '6 5', 'stroke-linejoin': 'round' }
          : { d: DR.route(A, B, rev, obs), fill: 'none', stroke: INK, 'stroke-width': 2.1, 'stroke-linejoin': 'round', 'marker-end': 'url(#ab-arr)' }, g);
        g.path = p; g.len = p.getTotalLength(); out[a + b] = g;
      }
      return out;
    },
    // 연결선 위의 위치 (a→b 또는 b→a 역방향). 연결선이 없으면 null
    along(links, a, b, t) {
      const f = links[a + b], r = links[b + a];
      if (f) { const q = f.path.getPointAtLength(t * f.len); return [q.x, q.y]; }
      if (r) { const q = r.path.getPointAtLength((1 - t) * r.len); return [q.x, q.y]; }
      return null;
    },
    // 노드 그리기. 반환값: 강조용 윗면
    node(E, T, n, g) {
      const x = n.x, y = n.y; let top = null;
      const ly = n.k === 'laptop' ? y + 66 : n.k === 'person' || n.k === 'eve' ? y + 56 : n.k === 'db' ? y + 38 : n.k === 'store' ? y + 56 : n.k === 'crowd' ? y + 52 : n.k === 'redis' ? y + 44 : y + 58;
      if (n.k === 'person') person(E, g, x, y, n.body || '#8fbfa6', '#3b2f2a');
      if (n.k === 'eve') { person(E, g, x, y, '#4b4458', '#4b4458', 'red'); E('path', { d: `M${x - 10},${y - 15} h20`, stroke: 'var(--red)', 'stroke-width': 3 }, g); }
      if (n.k === 'crowd' && !n.face) {
        block(E, g, x, y + 22, 58, 8, 'cream', 0);
        [[-26, -14, '#a9c4d8', '#4a3b33'], [26, -14, '#d9c08f', '#2f2a26'], [0, 2, '#8fbfa6', '#3b2f2a']].forEach(([dx, dy, b, h]) => {
          const px = x + dx, py = y + dy;
          E('path', { d: `M${px - 10},${py + 22} v-12 q0,-9 10,-9 q10,0 10,9 v12 z`, fill: b, stroke: INK, 'stroke-width': 1.4 }, g);
          E('circle', { cx: px, cy: py - 9, r: 8, fill: '#f3d2b3', stroke: INK, 'stroke-width': 1.4 }, g);
          E('path', { d: `M${px - 8},${py - 9} q0,-9 8,-9 q8,0 8,9 q-3,-4.5 -8,-4.5 q-5,0 -8,4.5z`, fill: h, stroke: INK, 'stroke-width': 1.4 }, g);
        });
      }
      if (n.k === 'laptop') {
        const K = 1.3, P = (dx, dy) => [x + dx * K, y + dy * K], D = pts => pts.map(([a, b]) => P(a, b));
        block(E, g, x, y + 14, 58, 9, 'cream', 0);
        // 본체 (두께 + 윗면)
        const base = D([[0, -7], [34, 10], [0, 27], [-34, 10]]);
        E('path', { d: roundPoly(base.map(([a, b]) => [a, b + 5]), 5), fill: '#cfc6b8', stroke: INK, 'stroke-width': 1.5 }, g);
        E('path', { d: roundPoly(base, 5), fill: '#f6f3ee', stroke: INK, 'stroke-width': 1.5 }, g);
        // 키보드 줄과 터치패드
        [[-20, 7], [-14, 10], [-8, 13]].forEach(([dx, dy]) => { const [p, q] = P(dx, dy), [r, t] = P(dx + 18, dy - 9); E('line', { x1: p, y1: q, x2: r, y2: t, stroke: INK, 'stroke-width': 1.1, opacity: .3, 'stroke-linecap': 'round' }, g); });
        E('path', { d: 'M' + D([[6, 16], [14, 12], [21, 15.5], [13, 19.5]]).map(p => p.join(',')).join('L') + 'Z', fill: 'none', stroke: INK, 'stroke-width': 1.1, opacity: .35 }, g);
        // 화면: 본체 뒤쪽 모서리에서 세움
        E('path', { d: roundPoly(D([[-34, 10], [0, -7], [-3, -47], [-37, -30]]), 5), fill: '#3b3632', stroke: INK, 'stroke-width': 1.6 }, g);
        top = E('path', { d: 'M' + D([[-31, 5], [-4, -8.5], [-6.5, -41], [-33.5, -27.5]]).map(p => p.join(',')).join('L') + 'Z', fill: '#e4dcf5' }, g);
        [[-29, -25, 20], [-28.5, -18, 16], [-28, -11, 12]].forEach(([dx, dy, l]) => { const [p, q] = P(dx, dy), [r, t] = P(dx + l, dy - l / 2); E('line', { x1: p, y1: q, x2: r, y2: t, stroke: '#a796d8', 'stroke-width': 3, 'stroke-linecap': 'round' }, g); });
      }
      if (n.face && (n.k === 'server' || n.k === 'store' || n.k === 'redis')) {
        const tone = n.tone || (n.k === 'store' ? 'amber' : n.k === 'redis' ? 'coral' : 'blue');
        const b = block(E, g, x, y + 12, 68, 42, tone, 34); top = b.top;
        ICON[n.icon || 'server'](E, g, x, b.cy - 14);
        const lines = String(n.label).split('\n'), y0 = b.cy + 15;
        lines.forEach((ln, i) => T(g, x, y0 + i * 19, ln, { 'font-weight': 800, 'font-size': 17 }));
        if (n.sub) T(g, x, y0 + lines.length * 19 - 1, n.sub, { 'font-size': 12.5, 'font-weight': 600, fill: 'var(--ink)', opacity: .72 });
        if (n.count > 1) { const tx = x - 40, ty = b.cy - 21; E('rect', { x: tx - 16, y: ty - 10, width: 32, height: 20, rx: 10, fill: 'var(--ink)' }, g); T(g, tx, ty + 4.5, '×' + n.count, { 'font-size': 12.5, 'font-weight': 800, fill: 'var(--card)' }); }
        return top;
      }
      if (n.face && n.k === 'db') {
        const t = TONE[n.tone || 'lav'];
        E('path', { d: `M${x - 42},${y - 30} v48 a42,15 0 0 0 84,0 v-48`, fill: t.l, stroke: INK, 'stroke-width': 2.3 }, g);
        E('path', { d: `M${x},${y + 33} a42,15 0 0 0 42,-15 v-48 h-42z`, fill: t.r, opacity: .55 }, g);
        top = E('ellipse', { cx: x, cy: y - 30, rx: 42, ry: 15, fill: t.top, stroke: INK, 'stroke-width': 2.3 }, g);
        ICON[n.icon || 'db'](E, g, x, y + 2);
        const w = DR.pillW(n.label, 'db');
        pill(E, T, g, x + 50 + w / 2, y - 26, n.label, 'db');
        if (n.sub) T(g, x + 52, y - 2, n.sub, { 'text-anchor': 'start', 'font-size': 12.5, 'font-weight': 600, opacity: .7 });
        return top;
      }
      if (n.face && n.k === 'crowd') {
        block(E, g, x, y + 30, 92, 12, 'cream', 0);
        const cols = ['#a9c4d8', '#8fbfa6', '#d9c08f', '#c9b6e4', '#e8a36b'], ppl = [];
        for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) ppl.push([x + (c - r) * 19 - 9, y + 4 + (c + r) * 9.5 - 14, cols[(r * 4 + c) % 5]]);
        ppl.sort((p, q) => p[1] - q[1]).forEach(([px, py, col]) => {
          E('rect', { x: px - 6, y: py - 4, width: 12, height: 16, rx: 5, fill: col, stroke: INK, 'stroke-width': 1.2 }, g);
          E('circle', { cx: px, cy: py - 9, r: 5, fill: '#faf6ef', stroke: INK, 'stroke-width': 1.2 }, g);
        });
        pill(E, T, g, x, y + 92, n.label, 'user');
        return top;
      }
      if (n.k === 'server' || n.k === 'store' || n.k === 'redis') {
        const tone = n.tone || (n.k === 'store' ? 'amber' : n.k === 'redis' ? 'coral' : 'blue');
        const b = block(E, g, x, y + 6, 46, 30, tone, 22); top = b.top;
        const ic = n.icon || (n.k === 'store' ? 'store' : n.k === 'redis' ? 'bolt' : 'server');
        ICON[ic](E, g, b.cx, b.cy);
        if (n.count > 1) { const tx = x + 46, ty = y - 50; E('rect', { x: tx - 15, y: ty - 10, width: 30, height: 19, rx: 9.5, fill: 'var(--ink)' }, g); T(g, tx, ty + 4, '×' + n.count, { 'font-size': 11, 'font-weight': 700, fill: 'var(--card)' }); }
      }
      if (n.k === 'db') {
        const t = TONE[n.tone || 'lav'];
        E('path', { d: `M${x - 38},${y - 32} v42 a38,14 0 0 0 76,0 v-42`, fill: t.l, stroke: INK, 'stroke-width': 1.7 }, g);
        E('path', { d: `M${x},${y + 24} a38,14 0 0 0 38,-14 v-42 h-38z`, fill: t.r, opacity: .55 }, g);
        top = E('ellipse', { cx: x, cy: y - 32, rx: 38, ry: 14, fill: t.top, stroke: INK, 'stroke-width': 1.7 }, g);
        ICON[n.icon || 'user'](E, g, x, y - 4);
      }
      const icon = n.k === 'person' || n.k === 'eve' || n.k === 'crowd' ? 'user' : n.k === 'db' ? 'db' : null;
      pill(E, T, g, x, ly, n.label, icon, n.k === 'eve');
      return top;
    },
    // 노드가 차지하는 영역(말풍선·이름표 포함) [x0,y0,x1,y1]
    box(n) {
      const x = n.x, y = n.y, k = n.k;
      if (k === 'crowd') return [x - 100, y - 108, x + 100, y + 112];
      if (k === 'db') return n.face ? [x - 95, y - 118, Math.max(x + 95, x + 58 + DR.pillW(n.label, 'db')), y + 50] : [x - 95, y - 110, x + 95, y + 62];
      if (k === 'laptop') return [x - 95, y - 126, x + 95, y + 88];
      if (k === 'person' || k === 'eve') return [x - 95, y - 108, x + 95, y + 78];
      const ln = String(n.label).split('\n').length;
      return n.face ? [x - 95, y - 146, x + 95, y + 58 + ln * 19] : [x - 95, y - 146, x + 95, y + 74];
    },
    // 보이는 것만 크게: viewBox를 내용에 맞춰 부드럽게 확대
    fit(svg, rects, o) {
      o = o || {}; const W = o.W || 800, H = o.H || 480, minW = o.minW || 520;
      let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
      rects.forEach(r => { if (!r) return; a = Math.min(a, r[0]); b = Math.min(b, r[1]); c = Math.max(c, r[2]); d = Math.max(d, r[3]); });
      if (!isFinite(a)) { a = 0; b = 0; c = W; d = H; }
      a -= 14; c += 14; b -= 40; d += 12;
      let w = Math.max(c - a, minW, (d - b) * W / H), h = w * H / W;
      let x = (a + c) / 2 - w / 2, y = (b + d) / 2 - h / 2;
      if (w <= W) x = Math.min(Math.max(x, 0), W - w); else x = (a + c) / 2 - w / 2;
      if (h <= H) y = Math.min(Math.max(y, 0), H - h);
      const to = [x, y, w, h], from = svg._vb || [0, 0, W, H];
      cancelAnimationFrame(svg._vbr); svg._vb = to;
      const set = v => svg.setAttribute('viewBox', v.map(n => n.toFixed(1)).join(' '));
      if (o.instant || !svg._vbInit || matchMedia('(prefers-reduced-motion: reduce)').matches) { svg._vbInit = 1; set(to); return; }
      const t0 = performance.now(), D = 650;
      const step = now => { const p = Math.min(1, (now - t0) / D), e = p < .5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2; set(from.map((f, i) => f + (to[i] - f) * e)); if (p < 1) svg._vbr = requestAnimationFrame(step); };
      svg._vbr = requestAnimationFrame(step);
    },
    pill,
    pillW: (text, icon) => [...text].reduce((s, c) => s + (c.charCodeAt(0) > 255 ? 14 : 8), 0) + (icon ? 44 : 24)
  };
  window.DR = DR;
})();
