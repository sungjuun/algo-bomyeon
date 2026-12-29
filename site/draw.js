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
  const NARROW = 640; // 이 너비보다 좁은 그림 칸은 휴대폰 배치
  // 블록 면은 다크 모드에서도 밝은 파스텔이라, 면 위의 글자와 아이콘은 늘 진한 색으로 (--ink를 그 묶음 안에서만 바꿈)
  const onFace = (E, g) => E('g', { style: '--ink:#2f3833' }, g);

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

  // 글자 폭: 그림과 같은 글꼴로 canvas에서 잰다(글자 수 추정은 영문·숫자·기호에서 어긋남)
  const SANS = 'Pretendard Variable, Pretendard, system-ui, sans-serif';
  const MONO = 'JetBrains Mono, Pretendard Variable, monospace';
  let CTX = null;
  function tw(text, size, weight, family) {
    if (!CTX) CTX = document.createElement('canvas').getContext('2d');
    CTX.font = `${weight || 700} ${size || 13}px ${family || SANS}`;
    return CTX.measureText(String(text)).width;
  }
  // 웹 글꼴이 늦게 도착하면 폭이 달라지므로, 그려 둔 이름표를 한 번 더 맞춘다
  let RELAY = [];
  function relay(fn) {
    RELAY.push(fn);
    if (RELAY.length === 1 && document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => { RELAY.forEach(f => f()); RELAY = [] });
    else if (document.fonts && document.fonts.status === 'loaded') RELAY = [];
  }

  // 이름표: 둥근 알약 + 아래 그림자 + 아이콘. left가 참이면 x는 왼쪽 끝
  function pill(E, T, g, x, y, text, icon, bad, left) {
    const pg = E('g', {}, g);
    const sh = E('rect', { y: y - 13, height: 23, rx: 11.5, fill: INK }, pg);
    const bg = E('rect', { y: y - 14.5, height: 23, rx: 11.5, fill: bad ? 'var(--redS)' : 'var(--card)', stroke: INK, 'stroke-width': 2 }, pg);
    let ig = null;
    if (icon) { ig = E('g', {}, pg); ICON[icon](E, ig, 16, y - 2.5, bad ? 'var(--red)' : INK) }
    const t = T(pg, x, y + 1, text, { 'font-weight': 700, 'font-size': 13 });
    const lay = () => {
      const w = DR.pillW(text, icon), cx = left ? x + w / 2 : x;
      sh.setAttribute('x', cx - w / 2 + 1.5); sh.setAttribute('width', w);
      bg.setAttribute('x', cx - w / 2); bg.setAttribute('width', w);
      if (ig) ig.setAttribute('transform', `translate(${cx - w / 2},0)`);
      t.setAttribute('x', cx + (icon ? 11 : 0));
    };
    lay(); relay(lay);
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
      // 화면이 기본 그림 영역보다 넓거나 높아도 빈 곳이 없게 넉넉히 (y -600 ~ 1400)
      const k = 1316 / 760, y1 = -600, y2 = 1400;
      for (let i = -110; i <= 130; i++) {
        E('line', { x1: i * 40 + k * y1, y1, x2: i * 40 + k * y2, y2, stroke: 'var(--grid)', 'stroke-width': .8 }, g);
        E('line', { x1: i * 40 - k * y1, y1, x2: i * 40 - k * y2, y2, stroke: 'var(--grid)', 'stroke-width': .8 }, g);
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
    // 블록 자리를 배경 격자의 교차점에 맞춰요(그림을 그리기 전에 한 번, N의 x·y를 바꿈).
    // 격자 교차점: x = 20i, y = 11.547j (i, j는 짝·홀이 같음). 연결된 두 블록이 거의 한 축(±30°, 세로) 위에 있으면
    // 정확히 그 축 위로 옮겨서 연결선이 블록 중심끼리 곧게 이어지게 해요. 한 블록은 최대 MOVE만큼만 움직여요.
    // 데이터 좌표는 대충 적어도 되고, 그림은 늘 격자에 맞아요.
    snap(N, LINKS, o) {
      o = o || {};
      const GX = 20, GY = 20 * Math.tan(Math.PI / 6), TOL = o.tol || 12, MOVE = o.move || 30;
      const near = (x, y) => {
        let best = null, bd = Infinity; const i0 = Math.round(x / GX), j0 = Math.round(y / GY);
        for (let i = i0 - 2; i <= i0 + 2; i++) for (let j = j0 - 2; j <= j0 + 2; j++) {
          if ((i - j) % 2) continue;
          const d = Math.hypot(i * GX - x, j * GY - y); if (d < bd) { bd = d; best = [i, j]; }
        }
        return best;
      };
      const AXES = [[1, 1], [1, -1], [0, 2], [-1, -1], [-1, 1], [0, -2]];
      const adj = {};
      (LINKS || []).forEach(([a, b]) => { if (N[a] && N[b]) { (adj[a] = adj[a] || []).push(b); (adj[b] = adj[b] || []).push(a); } });
      const keys = Object.keys(N), pos = {};
      // 연결이 많은 블록부터 자리를 정하고, 이웃을 따라 퍼져 나가요
      const order = keys.slice().sort((a, b) => (adj[b] || []).length - (adj[a] || []).length);
      for (const r of order) {
        if (pos[r]) continue;
        pos[r] = near(N[r].x, N[r].y);
        const q = [r];
        while (q.length) {
          const a = q.shift();
          for (const b of adj[a] || []) {
            if (pos[b]) continue;
            const dx = N[b].x - N[a].x, dy = N[b].y - N[a].y, th = Math.atan2(dy, dx);
            let put = null, pd = Infinity;
            for (const [ui, uj] of AXES) {
              const ax = ui * GX, ay = uj * GY, df = Math.abs(((th - Math.atan2(ay, ax)) * 180 / Math.PI % 360 + 540) % 360 - 180);
              if (df >= TOL) continue;
              // 원래 자리를 격자 위 A에서 축 방향으로 투영해 칸 수를 정해요(줄지어 놓인 칸이 밀리지 않게)
              const ox = N[b].x - pos[a][0] * GX, oy = N[b].y - pos[a][1] * GY, u2 = ax * ax + ay * ay;
              const k = Math.max(1, Math.round((ox * ax + oy * ay) / u2));
              const c = [pos[a][0] + ui * k, pos[a][1] + uj * k], d = Math.hypot(c[0] * GX - N[b].x, c[1] * GY - N[b].y);
              if (d <= MOVE && d < pd) { put = c; pd = d; }
            }
            pos[b] = put || near(N[b].x, N[b].y);
            q.push(b);
          }
        }
      }
      for (const k of keys) { N[k].x = +(pos[k][0] * GX).toFixed(1); N[k].y = +(pos[k][1] * GY).toFixed(1); }
      return N;
    },
    // 연결선은 아이소메트릭 격자의 세 축(오른쪽 아래 30°, 오른쪽 위 30°, 세로)만 따라가요. 가로선이나 비스듬한 곧은 선은 없어요.
    // - 두 블록이 한 축 위에 (거의) 있으면 곧은 선, 아니면 두 축을 골라 한 번만 꺾어요(다른 블록을 덜 지나는 쪽).
    // - 한 블록의 같은 면에서 나가거나 들어오는 선이 여럿이면 나란히 벌려서 겹치지 않게 하고,
    //   꺾이는 방향 쪽 선을 그쪽에 둬서 서로 엇갈리지 않게 해요. 양방향 연결은 진행 방향 오른쪽에 한 줄씩.
    // - 양 끝은 블록 외곽선(DR.outline)에 붙이고, 도착 쪽에만 화살표.
    // paths(N, LINKS[, obs]) → LINKS 순서대로 path d 문자열
    paths(N, LINKS, obs) {
      const C = 0.8660254, S = 0.5, f = v => v.toFixed(1);
      const DIRS = [[30, [C, S]], [90, [0, 1]], [150, [-C, S]], [210, [-C, -S]], [270, [0, -1]], [330, [C, -S]]];
      const AX = [[C, S], [C, -S], [0, 1]];
      const axisOf = e => Math.abs(e[0]) < 1e-6 ? 2 : (e[0] * e[1] > 0 ? 0 : 1);
      const perpOf = ax => [-AX[ax][1], AX[ax][0]];
      const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
      const SNAP = 30, GAP = 11, PAIR = 9, GA = 5, GB = 4, R = 12, MINSEG = 10;
      const all = obs || Object.values(N);
      const ray = (poly, o, d) => {
        let bt = Infinity;
        for (let i = 0; i < poly.length; i++) {
          const p = poly[i], q = poly[(i + 1) % poly.length], sx = q[0] - p[0], sy = q[1] - p[1], den = d[0] * sy - d[1] * sx;
          if (Math.abs(den) < 1e-9) continue;
          const t = ((p[0] - o[0]) * sy - (p[1] - o[1]) * sx) / den, u = ((p[0] - o[0]) * d[1] - (p[1] - o[1]) * d[0]) / den;
          if (t > 1e-6 && u >= 0 && u <= 1 && t < bt) bt = t;
        }
        return bt < Infinity ? [o[0] + d[0] * bt, o[1] + d[1] * bt] : null;
      };
      const hitsOf = (pts, A, B) => {
        // 다른 블록에 바짝 붙어 지나가도 그 블록에서 나온 선처럼 보여서, 외곽선을 25% 키워 여유를 둬요
        const polys = all.filter(n => n && n !== A && n !== B && !(n.x === A.x && n.y === A.y) && !(n.x === B.x && n.y === B.y))
          .map(n => DR.outline(n).map(([x, y]) => [n.x + (x - n.x) * 1.25, n.y + (y - n.y) * 1.25]));
        let h = 0;
        for (let i = 0; i < pts.length - 1; i++) {
          const L = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]), n = Math.max(2, Math.ceil(L / 8));
          for (let j = 0; j <= n; j++) { const t = j / n, q = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]; if (polys.some(pl => DR.inside(q, pl))) h++; }
        }
        return h;
      };
      // 꺾인 길에서 블록 밖으로 보이는 두 토막 중 짧은 쪽 길이 (꺾이는 점이 블록 안이면 0)
      const vis = (A, B, K, e1, e2) => {
        const pA = DR.outline(A), pB = DR.outline(B);
        if (DR.inside(K, pA) || DR.inside(K, pB)) return 0;
        const ha = ray(pA, K, [-e1[0], -e1[1]]), hb = ray(pB, K, e2);
        return ha && hb ? Math.min(Math.hypot(K[0] - ha[0], K[1] - ha[1]), Math.hypot(K[0] - hb[0], K[1] - hb[1])) : 0;
      };
      const MINVIS = 36;
      // 1) 링크마다 어느 축으로 갈지
      const plan1 = (a, b) => {
        const A = N[a], B = N[b];
        const d = [B.x - A.x, B.y - A.y];
        let th = Math.atan2(d[1], d[0]) * 180 / Math.PI; if (th < 30) th += 360;
        let i = DIRS.findIndex((x, k) => th >= x[0] && th < (k < 5 ? DIRS[k + 1][0] : 390));
        if (i < 0) i = 5;
        const e1 = DIRS[i][1], e2 = DIRS[(i + 1) % 6][1], den = e1[0] * e2[1] - e1[1] * e2[0];
        const p = (d[0] * e2[1] - d[1] * e2[0]) / den, q = (e1[0] * d[1] - e1[1] * d[0]) / den;
        const straight = [p >= q ? e1 : e2];
        if (Math.min(p, q) < SNAP) return straight;
        // 곧은 선이 블록을 못 맞히면 쓸 예비 꺾은 길 (조금 짧아도)
        const alt = l => Object.assign(straight, { alt: l });
        const c1 = [A.x + e1[0] * p, A.y + e1[1] * p], c2 = [A.x + e2[0] * q, A.y + e2[1] * q];
        const v1 = vis(A, B, c1, e1, e2), v2 = vis(A, B, c2, e2, e1), ok1 = v1 >= MINVIS, ok2 = v2 >= MINVIS;
        // 꺾이는 점이 블록 안에 들어가면(블록이 가까이 비스듬히 있을 때) 주된 축으로 곧게
        if (!ok1 && !ok2) return Math.max(v1, v2) > 2 * R ? alt(v1 >= v2 ? [e1, e2] : [e2, e1]) : straight;
        if (ok1 !== ok2) return ok1 ? [e1, e2] : [e2, e1];
        const h1 = hitsOf([[A.x, A.y], c1, [B.x, B.y]], A, B), h2 = hitsOf([[A.x, A.y], c2, [B.x, B.y]], A, B);
        // 다른 블록을 덜 지나는 쪽, 같으면 짧은 토막이 더 긴 쪽(꺾임이 블록에 바짝 붙지 않게)
        const pick = (h1 !== h2 ? h1 < h2 : v1 >= v2) ? [e1, e2] : [e2, e1];
        // 다른 선과 엇갈릴 때 바꿔 볼 수 있게, 반대 순서도 같은 만큼 괜찮으면(블록을 더 지나지 않으면) 기억해 둬요
        if (h1 === h2) pick.flip = pick[0] === e1 ? [e2, e1] : [e1, e2];
        return pick;
      };
      const plans = LINKS.map(([a, b], li) => {
        const A = N[a], B = N[b];
        const pi = LINKS.findIndex(([x, y]) => x === b && y === a), pair = pi >= 0;
        // 양방향 쌍은 먼저 나온 쪽의 길을 거꾸로 따라가서 두 줄이 나란히
        const segs = pair && pi < li ? plan1(b, a).slice().reverse().map(e => [-e[0], -e[1]]) : plan1(a, b);
        return { a, b, A, B, pair, segs, alt: segs.alt };
      });
      // 1-2) 선끼리 엇갈리면 꺾는 순서를 바꿔 봐요 (중심-꺾임점-중심 꺾은선 기준으로 교차 수를 줄이는 쪽)
      const poly = P => {
        if (P.segs.length === 1) return [[P.A.x, P.A.y], [P.B.x, P.B.y]];
        const [e1, e2] = P.segs, d = [P.B.x - P.A.x, P.B.y - P.A.y], den = e1[0] * e2[1] - e1[1] * e2[0];
        const t = (d[0] * e2[1] - d[1] * e2[0]) / den;
        return [[P.A.x, P.A.y], [P.A.x + e1[0] * t, P.A.y + e1[1] * t], [P.B.x, P.B.y]];
      };
      const segX = (p, q, r, u) => {
        const d = (q[0] - p[0]) * (u[1] - r[1]) - (q[1] - p[1]) * (u[0] - r[0]);
        if (Math.abs(d) < 1e-9) return false;
        const t = ((r[0] - p[0]) * (u[1] - r[1]) - (r[1] - p[1]) * (u[0] - r[0])) / d, v = ((r[0] - p[0]) * (q[1] - p[1]) - (r[1] - p[1]) * (q[0] - p[0])) / d;
        return t > 0.02 && t < 0.98 && v > 0.02 && v < 0.98;
      };
      const cross = (P, Q) => {
        if ((P.a === Q.b && P.b === Q.a)) return 0;
        const x = poly(P), y = poly(Q); let c = 0;
        for (let i = 0; i < x.length - 1; i++) for (let j = 0; j < y.length - 1; j++) if (segX(x[i], x[i + 1], y[j], y[j + 1])) c++;
        return c;
      };
      const crossAll = (P, i) => plans.reduce((c, Q, j) => c + (i === j ? 0 : cross(P, Q)), 0);
      for (let pass = 0; pass < 3; pass++) {
        let changed = false;
        plans.forEach((P, i) => {
          const fl = P.segs.flip;
          if (!fl || (P.pair && LINKS.findIndex(([x, y]) => x === P.b && y === P.a) < i)) return;
          const now = crossAll(P, i), alt = Object.assign({}, P, { segs: fl }), then = crossAll(alt, i);
          if (then < now) { const nf = P.segs; P.segs = fl; P.segs.flip = nf; changed = true; }
        });
        if (!changed) break;
      }
      // 양방향 쌍의 뒤쪽은 앞쪽 길을 다시 거꾸로 따라가요(앞쪽이 바뀌었을 수 있어서)
      plans.forEach((P, i) => {
        if (!P.pair) return;
        const pi = LINKS.findIndex(([x, y]) => x === P.b && y === P.a);
        if (pi < i) P.segs = plans[pi].segs.slice().reverse().map(e => [-e[0], -e[1]]);
      });
      // 2) 블록의 같은 면을 쓰는 선끼리 모아서 벌리기
      const groups = {};
      plans.forEach((P, li) => {
        const eA = P.segs[0], eB = P.segs[P.segs.length - 1];
        const ends = [[P.a, P.A, eA, eA, P.B], [P.b, P.B, [-eB[0], -eB[1]], eB, P.A]];
        P.off = [0, 0];
        ends.forEach(([key, n, out, travel, other], side) => {
          const ax = axisOf(out), k = key + '|' + ax + '|' + (dot(out, AX[ax]) > 0 ? 1 : 0), perp = perpOf(ax);
          const right = [-travel[1], travel[0]];
          (groups[k] = groups[k] || []).push({ li, side, key: dot([other.x - n.x, other.y - n.y], perp), tie: dot(right, perp), other: side ? P.a : P.b, perp });
        });
      });
      for (const k in groups) {
        const g = groups[k];
        g.sort((x, y) => Math.abs(x.key - y.key) > 1 ? x.key - y.key : x.tie - y.tie);
        // 같은 상대 블록과의 양방향 한 쌍만 있으면 조금 더 좁게
        const gap = g.length === 2 && g[0].other === g[1].other ? PAIR : GAP;
        g.forEach((m, i) => { plans[m.li].off[m.side] = (i - (g.length - 1) / 2) * gap; plans[m.li].n = plans[m.li].n || [0, 0]; plans[m.li].n[m.side] = g.length; });
      }
      // 3) 실제 좌표
      const draw = (P, again) => {
        const { A, B } = P, pA = DR.outline(A), pB = DR.outline(B);
        const fallback = () => {
          const ha = DR.hit(A, [B.x, B.y]) || [A.x, A.y], hb = DR.hit(B, [A.x, A.y]) || [B.x, B.y];
          return `M${f(ha[0])},${f(ha[1])}L${f(hb[0])},${f(hb[1])}`;
        };
        if (P.segs.length === 1) {
          const e = P.segs[0], ax = axisOf(e), perp = perpOf(ax);
          // 두 끝 중 선이 더 많이 모인 쪽의 자리를 따라요. 화살표가 꽂히는 도착 블록의 중심을 지나게(양방향 쌍은 두 중심의 가운데)
          const o = P.n[0] >= P.n[1] ? P.off[0] : P.off[1];
          const base = P.pair || P.mid ? [(A.x + B.x) / 2, (A.y + B.y) / 2] : [B.x, B.y];
          const m = [base[0] + perp[0] * o, base[1] + perp[1] * o];
          // 선 위에서 두 블록 사이의 점부터 양쪽으로 쏴서 외곽선에 붙여요
          const tA = dot([A.x - m[0], A.y - m[1]], e), tB = dot([B.x - m[0], B.y - m[1]], e), mid = [m[0] + e[0] * (tA + tB) / 2, m[1] + e[1] * (tA + tB) / 2];
          const ha = ray(pA, mid, [-e[0], -e[1]]), hb = ray(pB, mid, e);
          if (!ha || !hb || dot([hb[0] - ha[0], hb[1] - ha[1]], e) < MINSEG + GA + GB) return again ? again() : fallback();
          return `M${f(ha[0] + e[0] * GA)},${f(ha[1] + e[1] * GA)}L${f(hb[0] - e[0] * GB)},${f(hb[1] - e[1] * GB)}`;
        }
        const [e1, e2] = P.segs, n1 = perpOf(axisOf(e1)), n2 = perpOf(axisOf(e2));
        const s1 = [A.x + n1[0] * P.off[0], A.y + n1[1] * P.off[0]], s2 = [B.x + n2[0] * P.off[1], B.y + n2[1] * P.off[1]];
        // 두 직선의 교점이 꺾이는 점
        const den = e1[0] * e2[1] - e1[1] * e2[0], t = ((s2[0] - s1[0]) * e2[1] - (s2[1] - s1[1]) * e2[0]) / den;
        const K = [s1[0] + e1[0] * t, s1[1] + e1[1] * t];
        const ha = ray(pA, K, [-e1[0], -e1[1]]), hb = ray(pB, K, e2);
        if (!ha || !hb) return again ? again() : fallback();
        const st = [ha[0] + e1[0] * GA, ha[1] + e1[1] * GA], en = [hb[0] - e2[0] * GB, hb[1] - e2[1] * GB];
        const L1 = dot([K[0] - st[0], K[1] - st[1]], e1), L2 = dot([en[0] - K[0], en[1] - K[1]], e2);
        if (L1 < 2 * R || L2 < 2 * R) return again ? again() : fallback();
        const r = Math.min(R, L1 / 2, L2 / 2), c1 = [K[0] - e1[0] * r, K[1] - e1[1] * r], c2 = [K[0] + e2[0] * r, K[1] + e2[1] * r];
        return `M${f(st[0])},${f(st[1])}L${f(c1[0])},${f(c1[1])}Q${f(K[0])},${f(K[1])} ${f(c2[0])},${f(c2[1])}L${f(en[0])},${f(en[1])}`;
      };
      // 안 되면 차례로: 벌리지 않고 → (곧은 선이면) 두 중심의 가운데로 → 예비 꺾은 길 → 비스듬한 곧은 선
      const tries = P => [Object.assign({}, P, { off: [0, 0] })].concat(P.segs.length === 1 ? [Object.assign({}, P, { off: [0, 0], mid: true })] : [], P.alt ? [Object.assign({}, P, { off: [0, 0], segs: P.alt })] : []);
      return plans.map(P => { const T = tries(P); const go = i => draw(i < 0 ? P : T[i], i + 1 < T.length ? () => go(i + 1) : null); return go(-1); });
    },
    // 하나만 그릴 때 (예전 호출용). rev면 B→A로 그린 선을 뒤집어요
    route(A, B, rev, obs) {
      const d = DR.paths({ a: A, b: B }, [['a', 'b']], obs || [A, B])[0];
      return rev ? DR.reverse(d) : d;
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
      const out = {}, D = DR.paths(N, LINKS);
      LINKS.forEach(([a, b], i) => {
        const A = N[a], B = N[b];
        const g = E('g', { opacity: 0 }); g.style.transition = 'opacity .4s';
        const bad = A.k === 'eve' || B.k === 'eve';
        const p = E('path', bad
          ? { d: D[i], fill: 'none', stroke: 'var(--red)', 'stroke-width': 1.7, 'stroke-dasharray': '6 5', 'stroke-linejoin': 'round' }
          : { d: D[i], fill: 'none', stroke: INK, 'stroke-width': 2.1, 'stroke-linejoin': 'round', 'marker-end': 'url(#ab-arr)' }, g);
        g.path = p; g.len = p.getTotalLength(); out[a + b] = g;
      });
      return out;
    },
    // 연결선 위의 위치 (a→b 또는 b→a 역방향). 연결선이 없으면 null
    along(links, a, b, t) {
      const f = links[a + b], r = links[b + a];
      if (f) { const q = f.path.getPointAtLength(t * f.len); return [q.x, q.y]; }
      if (r) { const q = r.path.getPointAtLength((1 - t) * r.len); return [q.x, q.y]; }
      return null;
    },
    // 흐름이 지나가는 연결선 밝히기: a→b로 e(0~1)만큼 지나간 부분만 색칠해요. 연결선이 없으면 그리지 않아요
    trail(E, g, links, a, b, e, color, alpha) {
      const f = links[a + b], L = f || links[b + a]; if (!L) return false;
      const d = f ? L.path.getAttribute('d') : (L.rd || (L.rd = DR.reverse(L.path.getAttribute('d'))));
      E('path', { d, fill: 'none', stroke: color, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: alpha == null ? .3 : alpha, 'stroke-dasharray': `${L.len.toFixed(1)} ${(L.len + 2).toFixed(1)}`, 'stroke-dashoffset': (L.len * (1 - Math.max(0, Math.min(1, e)))).toFixed(1), class: 'dr-trail' }, g);
      return true;
    },
    // 도착 표시: a→b 연결선 끝(화살표 자리)에서 퍼지는 고리. k는 0~1. 연결선이 없으면 at 자리에서
    ripple(E, g, links, a, b, k, color, at) {
      const q = DR.along(links, a, b, 1) || at; if (!q) return;
      E('circle', { cx: q[0].toFixed(1), cy: q[1].toFixed(1), r: (6 + k * 18).toFixed(1), fill: 'none', stroke: color, 'stroke-width': (3.2 * (1 - k) + .6).toFixed(2), opacity: (1 - k).toFixed(2) }, g);
    },
    // 장애 표시: 블록 오른쪽 위에 빨간 ✕ 배지 (처음엔 숨김, opacity로 켜요)
    downMark(E, n) {
      const P = DR.outline(n), pe = n.k === 'person' || n.k === 'eve';
      const cx = pe ? n.x + 22 : Math.max(...P.map(p => p[0])) - 16, cy = pe ? n.y - 30 : Math.min(...P.map(p => p[1])) + 12;
      const g = E('g', { opacity: 0, 'aria-hidden': 'true' }); g.style.transition = 'opacity .4s';
      E('circle', { cx, cy: cy + 2, r: 14, fill: INK }, g);
      E('circle', { cx, cy, r: 14, fill: 'var(--red)', stroke: INK, 'stroke-width': 2 }, g);
      E('path', { d: `M${cx - 5.5},${cy - 5.5}L${cx + 5.5},${cy + 5.5}M${cx + 5.5},${cy - 5.5}L${cx - 5.5},${cy + 5.5}`, stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
      return g;
    },
    // 재생 속도: 모든 레슨이 같은 값을 써요 (localStorage 'ab.speed')
    SPEEDS: [1, .5, 2],
    speed() { try { const v = JSON.parse(localStorage.getItem('ab.speed')); return DR.SPEEDS.includes(v) ? v : 1; } catch (e) { return 1; } },
    setSpeed(v) { try { localStorage.setItem('ab.speed', JSON.stringify(v)); } catch (e) {} },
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
        const fg = onFace(E, g);
        ICON[n.icon || 'server'](E, fg, x, b.cy - 14);
        const lines = String(n.label).split('\n'), y0 = b.cy + 15;
        lines.forEach((ln, i) => T(fg, x, y0 + i * 19, ln, { 'font-weight': 800, 'font-size': 17 }));
        if (n.sub) T(fg, x, y0 + lines.length * 19 - 1, n.sub, { 'font-size': 12.5, 'font-weight': 600, fill: 'var(--ink)', opacity: .72 });
        if (n.count > 1) { const tx = x - 40, ty = b.cy - 21; E('rect', { x: tx - 16, y: ty - 10, width: 32, height: 20, rx: 10, fill: 'var(--ink)' }, g); T(g, tx, ty + 4.5, '×' + n.count, { 'font-size': 12.5, 'font-weight': 800, fill: 'var(--card)' }); }
        return top;
      }
      if (n.face && n.k === 'db') {
        const t = TONE[n.tone || 'lav'];
        E('path', { d: `M${x - 42},${y - 30} v48 a42,15 0 0 0 84,0 v-48`, fill: t.l, stroke: INK, 'stroke-width': 2.3 }, g);
        E('path', { d: `M${x},${y + 33} a42,15 0 0 0 42,-15 v-48 h-42z`, fill: t.r, opacity: .55 }, g);
        top = E('ellipse', { cx: x, cy: y - 30, rx: 42, ry: 15, fill: t.top, stroke: INK, 'stroke-width': 2.3 }, g);
        ICON[n.icon || 'db'](E, onFace(E, g), x, y + 2);
        pill(E, T, g, x + 50, y - 26, n.label, 'db', false, true);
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
        ICON[ic](E, onFace(E, g), b.cx, b.cy);
        if (n.count > 1) { const tx = x + 46, ty = y - 50; E('rect', { x: tx - 15, y: ty - 10, width: 30, height: 19, rx: 9.5, fill: 'var(--ink)' }, g); T(g, tx, ty + 4, '×' + n.count, { 'font-size': 11, 'font-weight': 700, fill: 'var(--card)' }); }
      }
      if (n.k === 'db') {
        const t = TONE[n.tone || 'lav'];
        E('path', { d: `M${x - 38},${y - 32} v42 a38,14 0 0 0 76,0 v-42`, fill: t.l, stroke: INK, 'stroke-width': 1.7 }, g);
        E('path', { d: `M${x},${y + 24} a38,14 0 0 0 38,-14 v-42 h-38z`, fill: t.r, opacity: .55 }, g);
        top = E('ellipse', { cx: x, cy: y - 32, rx: 38, ry: 14, fill: t.top, stroke: INK, 'stroke-width': 1.7 }, g);
        ICON[n.icon || 'user'](E, onFace(E, g), x, y - 4);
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
    // 보이는 것만 살짝 크게: viewBox를 내용에 맞춰 부드럽게 옮기고 확대
    // W×H: 기본 그림 영역, 화면 비율은 svg 실제 크기로 맞춰서 위아래 빈 띠가 생기지 않게.
    // 확대는 전체 보기의 최대 zoom배(기본 1.15)까지만: 블록 두세 개만 보여도 과하게 커지지 않아요.
    fit(svg, rects, o) {
      o = o || {}; svg._fit = [rects, o]; const W = o.W || 800, H = o.H || 480, r = svg.getBoundingClientRect();
      const A = r.width && r.height ? r.height / r.width : H / W;
      // 휴대폰처럼 좁은 칸에서는 그림이 작게 줄어드니 블록이 적은 단계는 더 크게(최대 2배, 크게 보기에서는 2.5배)
      const full = Math.max(W, H / A), minW = Math.max(o.minW || 0, full / (o.zoom || (svg._drx && svg._drx.big() ? 2.5 : r.width && r.width < NARROW ? 2 : 1.15)));
      let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
      rects.forEach(r => { if (!r) return; a = Math.min(a, r[0]); b = Math.min(b, r[1]); c = Math.max(c, r[2]); d = Math.max(d, r[3]); });
      if (!isFinite(a)) { a = 0; b = 0; c = W; d = H; }
      a -= 14; c += 14; b -= 40; d += 12;
      const w = Math.max(c - a, minW, (d - b) / A), h = w * A;
      const x = (a + c) / 2 - w / 2, y = (b + d) / 2 - h / 2;
      const to = [x, y, w, h], from = svg._vb || [0, 0, W, H];
      cancelAnimationFrame(svg._vbr); svg._vb = to;
      const set = v => svg.setAttribute('viewBox', v.map(n => n.toFixed(1)).join(' '));
      if (svg._drx) svg._drx.upd();
      if (o.instant || !svg._vbInit || matchMedia('(prefers-reduced-motion: reduce)').matches) { svg._vbInit = 1; set(to); return; }
      const t0 = performance.now(), D = 650;
      const step = now => { const p = Math.min(1, (now - t0) / D), e = p < .5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2; set(from.map((f, i) => f + (to[i] - f) * e)); if (p < 1) svg._vbr = requestAnimationFrame(step); };
      svg._vbr = requestAnimationFrame(step);
    },
    // 창 크기가 바뀌면 마지막으로 맞춘 내용을 새 비율로 바로 다시 맞춰요
    refit(svg) { if (svg._fit) DR.fit(svg, svg._fit[0], Object.assign({}, svg._fit[1], { instant: true })); },
    pill,
    pillW: (text, icon) => Math.ceil(tw(text, 13, 700)) + (icon ? 42 : 24),
    tw, relay, SANS, MONO
  };
  // 좁은 화면(휴대폰)용: 그림 칸을 가로 4:3으로 맞추고, "크게 보기"로 화면 가득(가능하면 가로로 돌려서),
  // 단계가 있는 화면은 그림을 좌우로 밀거나 크게 보기 위쪽 ◀ ▶로 넘겨요.
  // DR.expand(svg, {prev, next, label, tools, unit}): 첫 DR.fit 전에 부르면 처음부터 새 비율로 맞춰요.
  // unit은 ◀ ▶와 안내 문구에 쓰는 이름(기본 '단계', 메인 질문 그림은 '질문')
  // btn을 주면 "⤢ 크게 보기" 버튼을 그림 위가 아니라 그 요소 안에 둬요(그림 오른쪽 위 말풍선을 가리지 않게)
  let cssDone = 0;
  function mobileCss() {
    if (cssDone++) return;
    const st = document.createElement('style');
    st.textContent = `
@media(max-width:${NARROW}px){svg.dr-m{height:auto!important;flex:none!important;min-height:0!important;aspect-ratio:4/3}}
.dr-x{position:absolute;z-index:6;display:none;align-items:center;gap:5px;height:32px;padding:0 10px;border:1.5px solid var(--line);border-radius:6px;background:var(--card);color:var(--ink);font:700 12.5px/1 Pretendard,sans-serif;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.1)}
@media(max-width:${NARROW}px){.dr-x{display:inline-flex}}
.dr-bar,.dr-hint{display:none}
.dr-big{position:fixed!important;inset:0!important;z-index:2000!important;margin:0!important;border:0!important;border-radius:0!important;max-width:none!important;width:auto!important;height:auto!important;max-height:none!important;display:flex!important;flex-direction:column!important;overflow:hidden!important;background:var(--bg,#fff)!important;padding:6px 8px 8px!important}
.dr-big svg.dr-m{display:block;flex:1 1 0!important;height:auto!important;min-height:0!important;aspect-ratio:auto!important;width:100%!important}
.dr-big .dr-x{display:none!important}
.dr-x.dr-xi{position:static;flex:none;box-shadow:none}
.dr-big .dr-bar{display:flex;flex:none;order:-2;align-items:center;gap:8px;font:700 14px/1.3 Pretendard,sans-serif;color:var(--ink)}
.dr-big .dr-hint{display:block;flex:none;order:-1;font-size:12px;color:var(--mute);text-align:center;padding-top:4px}
@media(orientation:landscape){.dr-big .dr-hint{display:none}}
.dr-bar span{flex:1;min-width:0;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dr-bar>*{flex:none}.dr-bar .ctl{position:static!important;padding:0!important;display:flex;gap:6px}
.dr-bar button{flex:none;min-width:42px;height:36px;padding:0 10px;border:1.5px solid var(--line);border-radius:6px;background:var(--card);color:var(--ink);font:700 14px/1 Pretendard,sans-serif;cursor:pointer}
body.dr-lock{overflow:hidden}`;
    document.head.appendChild(st);
  }
  DR.expand = function (svg, o) {
    o = o || {}; mobileCss(); svg.classList.add('dr-m');
    const box = o.box || svg.parentElement;
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    const x = document.createElement('button');
    x.type = 'button'; x.className = 'dr-x'; x.textContent = '⤢ 크게 보기'; x.setAttribute('aria-label', '그림을 화면 가득 크게 보기');
    const bar = document.createElement('div'); bar.className = 'dr-bar';
    const U = o.unit || '단계', ga = (U.charCodeAt(U.length - 1) - 0xAC00) % 28 ? '이' : '가';  // 받침이 있으면 '이'
    bar.innerHTML = '<button type="button" data-a="close" aria-label="크게 보기 닫기">✕ 닫기</button>' +
      (o.next ? `<button type="button" data-a="prev" aria-label="이전 ${U}">◀</button><span></span><button type="button" data-a="next" aria-label="다음 ${U}">▶</button>` : '<span></span>');
    const hint = document.createElement('div'); hint.className = 'dr-hint';
    hint.textContent = '휴대폰을 가로로 돌리면 더 크게 보여요' + (o.next ? ` · 그림을 좌우로 밀면 ${U}${ga} 넘어가요` : '');
    box.appendChild(bar); box.appendChild(hint);
    if (o.btn) { x.classList.add('dr-xi'); o.btn.appendChild(x); } else box.appendChild(x);
    let big = false;
    // svg에는 offsetTop이 없어서 화면 좌표의 차이로 자리를 잡아요 (칸의 테두리 두께는 clientTop/Left로 빼요)
    const place = () => {
      if (o.btn) return;
      const a = box.getBoundingClientRect(), b = svg.getBoundingClientRect();
      x.style.top = Math.max(8, b.top - a.top - box.clientTop + 8) + 'px';
      x.style.right = Math.max(8, a.right - b.right - box.clientLeft + 8) + 'px';
    };
    // 가로 화면의 크게 보기에서는 그림 아래 버튼 묶음(o.tools)을 위쪽 막대로 옮겨 그림을 가리지 않게
    const home = o.tools && [o.tools.parentNode, o.tools.nextSibling];
    const dock = () => {
      if (!home) return; const up = big && innerWidth > innerHeight;
      if (up && o.tools.parentNode !== bar) bar.appendChild(o.tools);
      else if (!up && o.tools.parentNode === bar) home[0].insertBefore(o.tools, home[1]);
    };
    const upd = () => { if (o.label) bar.querySelector('span').textContent = o.label(); place(); };
    const set = v => {
      if (big === v) return; big = v;
      box.classList.toggle('dr-big', v); document.body.classList.toggle('dr-lock', v);
      if (v) {
        const fs = box.requestFullscreen || box.webkitRequestFullscreen;
        if (fs) Promise.resolve(fs.call(box)).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(() => {});
        bar.querySelector('button').focus();
      } else {
        try { screen.orientation && screen.orientation.unlock && screen.orientation.unlock(); } catch (e) {}
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        x.focus();
      }
      dock(); upd(); requestAnimationFrame(() => { DR.refit(svg); place(); });
    };
    const move = d => { if (d > 0) o.next(); else o.prev(); upd(); };
    x.onclick = () => set(true);
    bar.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'close') set(false); else move(b.dataset.a === 'next' ? 1 : -1); };
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && big) set(false); });
    addEventListener('keydown', e => { if (big && e.key === 'Escape') set(false); });
    addEventListener('resize', () => { dock(); place(); if (big) DR.refit(svg); });
    if (o.next) {
      let t0 = null;
      svg.addEventListener('touchstart', e => { const t = e.touches[0]; t0 = e.touches.length === 1 ? [t.clientX, t.clientY] : null; }, { passive: true });
      svg.addEventListener('touchend', e => {
        if (!t0) return; const t = e.changedTouches[0], dx = t.clientX - t0[0], dy = t.clientY - t0[1]; t0 = null;
        if (Math.abs(dx) > 50 && Math.abs(dy) < Math.abs(dx) * .6) move(dx < 0 ? 1 : -1);
      }, { passive: true });
    }
    svg._drx = { upd, set, big: () => big };
    requestAnimationFrame(place);
  };
  window.DR = DR;
})();
