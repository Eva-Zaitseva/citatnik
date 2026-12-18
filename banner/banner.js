/* banner/banner.js — генератор случайных пиксельных пейзажей для шапки.
   При каждой загрузке страницы (или по кнопке «другой пейзаж») выбирается
   новая сцена: город, снег, трасса, маяк, космос, лес, пустыня, поезд, дождь.
   Рисуем на canvas с низким разрешением и растягиваем без сглаживания —
   получается настоящая пиксельная графика. */

(function () {
  'use strict';

  const canvas = document.querySelector('.banner__art');
  if (!canvas || !canvas.getContext) return;

  const ctx = canvas.getContext('2d');
  const banner = canvas.closest('.banner') || canvas.parentElement;
  const rerollBtn = document.getElementById('bannerReroll');

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const PX = 3;          // размер «пикселя» в css-px
  const FPS = 12;        // частота кадров — ретро-дёрганье
  const FRAME = 1 / FPS;

  // Цветовые палитры: одна и та же сцена может рисоваться в шести темах
  const PALETTES = [
    {
      id: 'forest',
      label: 'лес',
      colors: {
        bg: '#070d06', deep: '#0c1509', dark: '#152310', mid: '#1e3016',
        line: '#2c421d', dim: '#3d5a28', base: '#4a6a2d', soft: '#628f37',
        green: '#7fb24a', lime: '#96c95c', glow: '#bfe28a', bright: '#d9ecbb',
      },
    },
    {
      id: 'midnight',
      label: 'ночь',
      colors: {
        bg: '#050a17', deep: '#0a1428', dark: '#112144', mid: '#19315f',
        line: '#24467f', dim: '#3562a6', base: '#4a82c4', soft: '#6fa9e0',
        green: '#8ed2f7', lime: '#b5e7ff', glow: '#dcf5ff', bright: '#f4fcff',
      },
    },
    {
      id: 'sunset',
      label: 'закат',
      colors: {
        bg: '#160711', deep: '#250d1d', dark: '#3c152b', mid: '#59203c',
        line: '#7b2b48', dim: '#a23c50', base: '#cc584f', soft: '#ef7d48',
        green: '#ff9d54', lime: '#ffc573', glow: '#ffe0a3', bright: '#fff6e6',
      },
    },
    {
      id: 'autumn',
      label: 'осень',
      colors: {
        bg: '#120c05', deep: '#1f1509', dark: '#342410', mid: '#4d3719',
        line: '#674b21', dim: '#8d672b', base: '#b88635', soft: '#dfa845',
        green: '#f3c35b', lime: '#ffdf8d', glow: '#ffefc4', bright: '#fffbe9',
      },
    },
    {
      id: 'ice',
      label: 'лёд',
      colors: {
        bg: '#061217', deep: '#0b1e27', dark: '#12313e', mid: '#1b4a5d',
        line: '#28687d', dim: '#3b8fa2', base: '#58b6bd', soft: '#7ed7d4',
        green: '#a8f1e6', lime: '#cdfbf2', glow: '#e8fffb', bright: '#ffffff',
      },
    },
    {
      id: 'neon',
      label: 'неон',
      colors: {
        bg: '#090615', deep: '#120a28', dark: '#1e1142', mid: '#301a68',
        line: '#47258e', dim: '#6b39bd', base: '#9949e3', soft: '#d24ee6',
        green: '#ff4fd0', lime: '#56f7ff', glow: '#bdfcff', bright: '#ffffff',
      },
    },
  ];

  // Текущая палитра; подменяется при сборке сцены и в каждом кадре
  let C = PALETTES[0].colors;

  /* ---------- утилиты ---------- */

  const rnd = (a, b) => a + Math.random() * (b - a);
  const irnd = (a, b) => Math.floor(rnd(a, b + 1));
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];

  function wrap(v, lo, hi) {
    const span = hi - lo;
    return ((v - lo) % span + span) % span + lo;
  }

  function R(c, x, y, w, h, col) {
    c.fillStyle = col;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function pxCircle(c, cx, cy, r, col) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    c.fillStyle = col;
    for (let dy = -r; dy <= r; dy++) {
      const half = Math.floor(Math.sqrt(r * r - dy * dy));
      c.fillRect(cx - half, cy + dy, half * 2 + 1, 1);
    }
  }

  function drawHill(c, W, H, baseY, amp, freq, phase, col) {
    for (let x = 0; x < W; x++) {
      const y = Math.max(0, Math.min(H, Math.round(baseY - amp * (0.5 + 0.5 * Math.sin(x * freq + phase)))));
      if (y < H) R(c, x, y, 1, H - y, col);
    }
  }

  function drawMountain(c, cx, baseY, w, h, col, snowCol) {
    for (let i = 0; i < h; i++) {
      const half = Math.round(((h - i) / h) * (w / 2));
      const snow = snowCol && i >= h - Math.max(2, Math.round(h * 0.22));
      R(c, cx - half, baseY - i, half * 2 + 1, 1, snow ? snowCol : col);
    }
  }

  /* ---------- небо ---------- */

  function makeStars(W, maxY, density) {
    const list = [];
    const n = Math.max(4, Math.round(W * density));
    for (let i = 0; i < n; i++) {
      list.push({
        x: irnd(0, W - 1),
        y: irnd(1, Math.max(2, maxY)),
        p: rnd(0, Math.PI * 2),
        s: rnd(0.6, 2.2),
        big: Math.random() < 0.09,
        c: pick([C.dim, C.base, C.soft, C.green]),
      });
    }
    return list;
  }

  function drawStars(c, stars, t) {
    for (const s of stars) {
      const v = Math.sin(t * s.s + s.p);
      if (v < -0.55) continue;
      const col = v > 0.6 ? C.bright : v > 0.1 ? C.soft : s.c;
      R(c, s.x, s.y, 1, 1, col);
      if (s.big && v > 0.35) {
        R(c, s.x - 1, s.y, 1, 1, C.base);
        R(c, s.x + 1, s.y, 1, 1, C.base);
        R(c, s.x, s.y - 1, 1, 1, C.base);
        R(c, s.x, s.y + 1, 1, 1, C.base);
      }
    }
  }

  function drawMoon(c, x, y, r, t) {
    c.globalAlpha = 0.1;
    pxCircle(c, x, y, r + 3, C.green);
    c.globalAlpha = 1;
    pxCircle(c, x, y, r, C.glow);
    if (r > 3) {
      R(c, x - Math.round(r * 0.45), y - 1, 1, 1, C.soft);
      R(c, x + 1, y + Math.round(r * 0.3), 2, 1, C.soft);
      R(c, x - 1, y + 2, 1, 1, C.soft);
    }
    if (Math.sin(t * 1.3) > 0.9) R(c, x - r + 1, y - r + 1, 1, 1, C.bright);
  }

  function drawSun(c, x, y, r, t) {
    const pulse = Math.round(Math.sin(t * 1.1));
    c.globalAlpha = 0.12;
    pxCircle(c, x, y, r + 3 + pulse, C.green);
    c.globalAlpha = 1;
    pxCircle(c, x, y, r, C.glow);
    R(c, x - Math.max(1, r - 2), y, Math.max(1, r - 1), 1, C.lime);
  }

  function drawCloud(c, x, y, s, col, top) {
    x = Math.round(x);
    y = Math.round(y);
    R(c, x + s, y, s * 3, s, col);
    R(c, x, y + s, s * 5, s * 2, col);
    R(c, x + s, y + s * 3, s * 3, s, col);
    R(c, x + s * 2, y - s, s * 2, s, top || C.mid);
  }

  function makeClouds(W, top, bottom, count) {
    const list = [];
    for (let i = 0; i < count; i++) {
      list.push({
        x: rnd(-24, W),
        y: irnd(top, Math.max(top, bottom)),
        s: irnd(1, 2),
        v: rnd(1.5, 4.5),
        p: rnd(0, 10),
        c: pick([C.deep, C.dark, C.dark]),
      });
    }
    return list;
  }

  function drawClouds(c, clouds, t, W) {
    for (const cl of clouds) {
      const x = wrap(cl.x + t * cl.v, -24, W + 24);
      const y = cl.y + Math.round(Math.sin(t * 0.25 + cl.p));
      drawCloud(c, x, y, cl.s, cl.c, C.mid);
    }
  }

  /* ---------- природа и мелочи ---------- */

  function drawPine(c, cx, baseY, h, col, snowCol) {
    cx = Math.round(cx);
    baseY = Math.round(baseY);
    const maxHalf = Math.min(6, Math.max(2, Math.round(h * 0.42)));
    for (let i = 0; i < h; i++) {
      const half = Math.max(0, Math.round(((h - i) / h) * maxHalf));
      R(c, cx - half, baseY - i, half * 2 + 1, 1, col);
      if (snowCol && (i === h - 2 || i === Math.round(h * 0.62) || i === Math.round(h * 0.34))) {
        R(c, cx - half + 1, baseY - i, Math.max(1, half), 1, snowCol);
      }
    }
    R(c, cx, baseY - 2, 1, 2, C.dark);
  }

  function drawBird(c, x, y, t, col) {
    const up = Math.sin(t * 8 + x * 0.3) > 0;
    if (up) {
      R(c, x - 2, y - 1, 2, 1, col);
      R(c, x + 1, y - 1, 2, 1, col);
      R(c, x, y, 1, 1, col);
    } else {
      R(c, x - 2, y, 1, 1, col);
      R(c, x - 1, y - 1, 1, 1, col);
      R(c, x + 1, y - 1, 1, 1, col);
      R(c, x + 2, y, 1, 1, col);
    }
  }

  function drawCar(c, x, y, dir, body) {
    x = Math.round(x);
    y = Math.round(y);
    R(c, x + 1, y, 7, 2, body);
    R(c, x + 2, y - 2, 4, 2, body);
    R(c, x + 3, y - 2, 1, 1, C.glow);
    R(c, x, y + 2, 2, 1, C.dim);
    R(c, x + 6, y + 2, 2, 1, C.dim);
    R(c, dir > 0 ? x + 8 : x - 1, y + 1, 1, 1, C.bright);
    R(c, dir > 0 ? x - 1 : x + 8, y + 1, 1, 1, C.soft);
  }

  /* ---------- город ---------- */

  function makeSkyline(W, horizon, maxH, gap, palette, lip) {
    const list = [];
    let x = -irnd(1, 6);
    while (x < W + 4) {
      const w = irnd(7, 17);
      const h = irnd(Math.max(4, Math.round(maxH * 0.35)), Math.max(5, maxH));
      const col = pick(palette);
      const win = [];
      for (let wy = horizon - h + 3; wy < horizon - 2; wy += 4) {
        for (let wx = x + 2; wx <= x + w - 3; wx += 3) {
          win.push({ x: wx, y: wy, on: Math.random() < 0.42, p: rnd(0, 6.28), s: rnd(0.4, 1.6) });
        }
      }
      list.push({
        x, w, h, col,
        lip: lip || C.dim,
        win,
        ant: Math.random() < 0.3 ? irnd(2, 5) : 0,
        roof: Math.random() < 0.25,
      });
      x += w + irnd(0, Math.max(0, gap));
    }
    return list;
  }

  function drawSkyline(c, list, t, horizon) {
    for (const b of list) {
      const top = horizon - b.h;
      R(c, b.x, top, b.w, b.h, b.col);
      R(c, b.x, top, b.w, 1, b.lip);
      if (b.roof) R(c, b.x + 1, top - 1, b.w - 2, 1, b.col);
      if (b.ant) {
        const ax = b.x + Math.floor(b.w / 2);
        R(c, ax, top - b.ant, 1, b.ant, b.col);
        R(c, ax, top - b.ant - 1, 1, 1, Math.sin(t * 2 + b.x) > 0 ? C.lime : C.dim);
      }
      for (const w of b.win) {
        if (w.on) {
          const v = Math.sin(t * w.s + w.p);
          R(c, w.x, w.y, 1, 1, v > 0.25 ? C.soft : C.dim);
        } else if (Math.sin(t * 0.7 + w.p) > 0.97) {
          R(c, w.x, w.y, 1, 1, C.base);
        }
      }
    }
  }

  function drawRoad(c, W, H, horizon, t, speed) {
    const roadTop = horizon + 1;
    R(c, 0, roadTop, W, H - roadTop, C.deep);
    R(c, 0, roadTop, W, 1, C.base);
    const laneY = roadTop + Math.round((H - roadTop) * 0.55);
    const off = wrap(t * speed, 0, 14);
    for (let x = -14 + off; x < W + 14; x += 14) R(c, x, laneY, 6, 1, C.dim);
    R(c, 0, H - 2, W, 1, C.line);
  }

  /* ---------- сцены ---------- */

  // Ночной город: окна мигают, по дороге едут машины, в небе самолёт.
  function city(W, H) {
    const horizon = Math.round(H * 0.74);
    const stars = makeStars(W, horizon - 8, 0.16);
    const clouds = makeClouds(W, 3, Math.max(4, Math.round(horizon * 0.3)), 3);
    const far = makeSkyline(W, horizon, Math.round(H * 0.3), 3, [C.deep, C.dark, C.dark]);
    const near = makeSkyline(W, horizon, Math.round(H * 0.46), 2, [C.dark, C.mid, C.mid]);
    const moonR = Math.max(3, Math.round(H * 0.08));
    const plane = {
      x: rnd(0, W),
      y: irnd(4, Math.max(5, horizon - 12)),
      v: rnd(4, 8),
    };
    const cars = [];
    for (let i = 0; i < 3; i++) {
      cars.push({
        x: rnd(0, W),
        v: rnd(14, 28),
        dir: i === 0 ? 1 : (Math.random() < 0.5 ? 1 : -1),
        c: pick([C.soft, C.green, C.base]),
      });
    }

    return {
      id: 'city',
      name: 'город',
      draw(c, t) {
        drawStars(c, stars, t);
        drawClouds(c, clouds, t, W);
        drawMoon(c, Math.round(W * 0.82), Math.max(7, Math.round(horizon * 0.24)), moonR, t);

        const px = wrap(plane.x + t * plane.v, -10, W + 10);
        R(c, px, plane.y, 3, 1, C.base);
        const blink = Math.sin(t * 3) > 0;
        R(c, px + 1, plane.y, 1, 1, blink ? C.bright : C.soft);
        if (blink) R(c, px - 2, plane.y, 1, 1, C.green);

        drawSkyline(c, far, t, horizon);
        drawSkyline(c, near, t, horizon);

        drawRoad(c, W, H, horizon, t, 22);
        const laneY = horizon + 1 + Math.round((H - horizon - 1) * 0.55);
        for (const car of cars) {
          const x = wrap(car.x + t * car.v * car.dir, -14, W + 14);
          drawCar(c, x, laneY - 5, car.dir, car.c);
        }
      },
    };
  }

  // Зимняя деревня: падает снег, из трубы идёт дым, в небе луна.
  function snow(W, H) {
    const horizon = Math.round(H * 0.76);
    const stars = makeStars(W, Math.round(horizon * 0.55), 0.1);
    const clouds = makeClouds(W, 2, Math.max(3, Math.round(horizon * 0.26)), 4);
    for (const cl of clouds) { cl.c = C.mid; }
    const moonR = Math.max(3, Math.round(H * 0.09));

    const flakes = [];
    const n = Math.max(30, Math.round(W * 0.45));
    for (let i = 0; i < n; i++) {
      flakes.push({
        x: rnd(-4, W + 4),
        y: rnd(-H, H),
        v: rnd(3, 8),
        amp: rnd(1, 4),
        p: rnd(0, 6.28),
        s: Math.random() < 0.2 ? 2 : 1,
        c: pick([C.soft, C.green, C.glow, C.bright]),
      });
    }

    const pines = [];
    for (let i = 0; i < Math.max(5, Math.round(W / 26)); i++) {
      pines.push({
        x: rnd(-4, W + 4),
        base: horizon + irnd(2, 5),
        h: irnd(7, 15),
        c: pick([C.dark, C.dark, C.mid]),
      });
    }
    pines.sort((a, b) => a.h - b.h);

    const cabinX = Math.round(W * 0.62);
    const cabinBase = horizon + 3;
    const snowmanX = Math.round(W * 0.84);

    return {
      id: 'snow',
      name: 'снег',
      draw(c, t) {
        drawStars(c, stars, t);
        drawMoon(c, Math.round(W * 0.2), Math.max(7, Math.round(horizon * 0.26)), moonR, t);
        drawClouds(c, clouds, t, W);

        drawHill(c, W, H, horizon, Math.round(H * 0.06), 0.025, 1.3, C.deep);
        drawHill(c, W, H, horizon + 3, Math.round(H * 0.05), 0.045, 3.4, C.dark);

        for (const p of pines) drawPine(c, p.x, p.base, p.h, p.c, C.base);
        drawCabin(c, cabinX, cabinBase, t);
        drawSnowman(c, snowmanX, H - 3);

        drawHill(c, W, H, horizon + 7, Math.round(H * 0.035), 0.06, 0.5, C.mid);
        R(c, 0, H - 2, W, 2, C.dark);

        for (const f of flakes) {
          const y = wrap(f.y + t * f.v, -4, H + 4);
          const x = wrap(f.x + Math.sin(t * 0.8 + f.p) * f.amp, -4, W + 4);
          R(c, x, y, f.s, f.s, f.c);
        }
      },
    };
  }

  function drawCabin(c, x, baseY, t) {
    const w = 15;
    const h = 7;
    const top = baseY - h;
    R(c, x, top, w, h, C.dim);
    R(c, x, top, 1, h, C.base);
    R(c, x + w - 1, top, 1, h, C.line);
    // крыша
    R(c, x - 1, top - 1, w + 2, 1, C.dim);
    R(c, x, top - 2, w, 1, C.base);
    R(c, x + 2, top - 3, w - 4, 1, C.base);
    R(c, x + 4, top - 4, w - 8, 1, C.base);
    R(c, x + 3, top - 4, w - 6, 1, C.glow);
    // окна и дверь
    R(c, x + 3, top + 2, 2, 2, C.bright);
    R(c, x + 10, top + 2, 2, 2, C.glow);
    R(c, x + 7, baseY - 4, 2, 4, C.deep);
    // труба и дым
    R(c, x + 2, top - 6, 2, 2, C.line);
    for (let i = 0; i < 5; i++) {
      const p = (t * 0.32 + i / 5) % 1;
      const sx = x + 2 + Math.round(Math.sin(p * 7 + i) * 2);
      const sy = top - 7 - Math.round(p * 11);
      const col = p < 0.3 ? C.soft : p < 0.6 ? C.base : C.line;
      R(c, sx, sy, 2, 2, col);
    }
  }

  function drawSnowman(c, x, baseY) {
    pxCircle(c, x, baseY - 2, 3, C.glow);
    pxCircle(c, x, baseY - 6, 2, C.glow);
    R(c, x - 1, baseY - 7, 1, 1, C.deep);
    R(c, x + 1, baseY - 7, 1, 1, C.deep);
    R(c, x, baseY - 5, 1, 1, C.base);
    R(c, x - 5, baseY - 7, 2, 1, C.dim);
    R(c, x + 4, baseY - 8, 2, 1, C.dim);
    R(c, x - 2, baseY - 1, 1, 1, C.dim);
    R(c, x + 2, baseY - 1, 1, 1, C.dim);
  }

  // Трасса: дорога летит навстречу, машины едут в обе стороны.
  function road(W, H) {
    const horizon = Math.round(H * 0.7);
    const stars = makeStars(W, horizon - 10, 0.07);
    const clouds = makeClouds(W, 3, Math.max(4, Math.round(horizon * 0.32)), 4);
    const birds = [];
    for (let i = 0; i < Math.max(2, Math.round(W / 90)); i++) {
      birds.push({ x: rnd(0, W), y: rnd(6, Math.max(7, horizon - 12)), v: rnd(3, 7), p: rnd(0, 6.28) });
    }
    const mountains = [];
    for (let i = -1; i < 6; i++) {
      mountains.push({
        cx: Math.round((i + 0.5) * (W / 4) + rnd(-12, 12)),
        w: rnd(26, 56),
        h: rnd(8, Math.min(22, horizon - 4)),
        c: pick([C.deep, C.dark]),
      });
    }
    const cars = [
      { x: rnd(0, W), v: rnd(60, 95), dir: -1, lane: 0, c: C.soft },
      { x: rnd(0, W), v: rnd(45, 70), dir: 1, lane: 1, c: C.green },
      { x: rnd(0, W), v: rnd(70, 110), dir: -1, lane: 0, c: C.base },
    ];

    return {
      id: 'road',
      name: 'трасса',
      draw(c, t) {
        drawStars(c, stars, t);
        drawSun(c, Math.round(W * 0.78), Math.max(6, horizon - Math.round(H * 0.22)), Math.max(3, Math.round(H * 0.08)), t);
        drawClouds(c, clouds, t, W);

        for (const m of mountains) drawMountain(c, m.cx, horizon + 1, m.w, m.h, m.c, C.mid);
        drawHill(c, W, H, horizon + 1, Math.round(H * 0.055), 0.03, 1.4, C.dark);

        for (const b of birds) {
          const x = wrap(b.x + t * b.v, -8, W + 8);
          drawBird(c, x, b.y + Math.round(Math.sin(t * 0.8 + b.p)), t, C.base);
        }

        // столбы ЛЭП проносятся мимо
        const poleOff = wrap(t * 85, 0, 62);
        for (let x = -62 + poleOff; x < W + 62; x += 62) {
          R(c, x, horizon - 9, 1, 12, C.line);
          R(c, x - 2, horizon - 9, 5, 1, C.line);
          R(c, x - 2, horizon - 10, 1, 1, C.dim);
          R(c, x + 2, horizon - 10, 1, 1, C.dim);
        }

        // дорога
        const roadTop = horizon + 1;
        R(c, 0, roadTop, W, H - roadTop, C.deep);
        R(c, 0, roadTop, W, 1, C.base);
        R(c, 0, H - 2, W, 1, C.line);
        const laneMid = roadTop + Math.round((H - roadTop) * 0.5);
        const dashOff = wrap(t * 65, 0, 17);
        for (let x = -17 + dashOff; x < W + 17; x += 17) R(c, x, laneMid, 7, 1, C.dim);

        const laneA = roadTop + 4;
        const laneB = H - 7;
        for (const car of cars) {
          const x = wrap(car.x + t * car.v * car.dir, -14, W + 14);
          drawCar(c, x, car.lane === 0 ? laneA : laneB, car.dir, car.c);
        }
      },
    };
  }

  // Море и маяк: волны катятся, луч маяка крутится, лодка качается.
  function sea(W, H) {
    const horizon = Math.round(H * 0.62);
    const stars = makeStars(W, horizon - 2, 0.18);
    const clouds = makeClouds(W, 2, Math.max(3, Math.round(horizon * 0.28)), 3);
    const moonR = Math.max(3, Math.round(H * 0.09));
    const moonX = Math.round(W * 0.24);
    const moonY = Math.max(7, Math.round(horizon * 0.32));

    const gulls = [];
    for (let i = 0; i < 3; i++) {
      gulls.push({ x: rnd(0, W), y: rnd(5, Math.max(6, horizon - 6)), v: rnd(4, 9), p: rnd(0, 6.28) });
    }

    const cliffW = Math.max(18, Math.round(W * 0.17));
    const cliffX = W - cliffW;
    const cliffTop = horizon - Math.max(6, Math.round(H * 0.13));
    const towerInset = Math.round(cliffW * 0.62);
    const towerX = cliffX + towerInset;
    const cliffEdge = (i) => cliffTop + Math.round((cliffW - i) * 0.26);
    const towerBase = cliffEdge(towerInset);
    const towerH = Math.max(9, Math.round(H * 0.24));
    const lampY = towerBase - towerH - 2;
    const boatX = Math.round(W * 0.36);
    const boatY = horizon + Math.round((H - horizon) * 0.4);
    const cliffRocks = [];
    for (let i = 0; i < 12; i++) {
      cliffRocks.push({ dx: irnd(2, Math.max(3, cliffW - 2)), dy: irnd(3, 9), w: irnd(1, 3) });
    }

    return {
      id: 'sea',
      name: 'маяк',
      draw(c, t) {
        drawStars(c, stars, t);
        drawMoon(c, moonX, moonY, moonR, t);
        drawClouds(c, clouds, t, W);

        // море
        R(c, 0, horizon, W, H - horizon, C.deep);
        R(c, 0, horizon, W, 1, C.dim);
        for (let band = 0; band < 4; band++) {
          const y0 = horizon + 2 + band * Math.max(2, Math.round((H - horizon - 3) / 4));
          const step = 10 + band * 4;
          const off = wrap(t * (6 + band * 3), 0, step);
          const len = 4 + band;
          const col = band % 2 ? C.dark : C.line;
          for (let x = -step + off; x < W + step; x += step) {
            const yy = y0 + Math.round(Math.sin(x * 0.2 + t * (1 + band * 0.4)));
            R(c, x, yy, len, 1, col);
          }
        }

        drawBoat(c, boatX, boatY, t);

        // скала
        for (let i = 0; i < cliffW + 2; i++) {
          const edge = cliffEdge(i);
          R(c, cliffX + i, edge, 1, H - edge, C.deep);
          R(c, cliffX + i, edge, 1, 2, C.dark);
        }
        R(c, cliffX, H - 2, cliffW + 2, 2, C.dark);
        for (const r of cliffRocks) {
          const edge = cliffEdge(r.dx);
          R(c, cliffX + r.dx, Math.min(H - 3, edge + r.dy), r.w, 1, C.line);
        }

        // луч маяка — расходящийся конус
        const sweep = (Math.sin(t * 0.55) + 1) / 2;
        const ang = Math.PI * (0.05 + sweep * 0.38);
        const beamLen = Math.round(W * 0.55);
        c.globalAlpha = 0.12;
        for (let spread = -1; spread <= 1; spread++) {
          const a = ang + spread * 0.05;
          for (let d = 6; d < beamLen; d += 3) {
            R(c, towerX - Math.cos(a) * d, lampY + Math.sin(a) * d * 0.14, 3, 2, C.green);
          }
        }
        c.globalAlpha = 1;
        for (let d = 6; d < beamLen; d += 3) {
          R(c, towerX - Math.cos(ang) * d, lampY + Math.sin(ang) * d * 0.14, 3, 1, C.soft);
        }

        drawLighthouse(c, towerX, towerBase, towerH, t);

        for (const g of gulls) {
          const x = wrap(g.x + t * g.v, -8, W + 8);
          drawBird(c, x, g.y + Math.round(Math.sin(t * 0.7 + g.p) * 2), t, C.dim);
        }
      },
    };
  }

  function drawBoat(c, x, y, t) {
    const bob = Math.round(Math.sin(t * 1.6));
    const by = y + bob;
    R(c, x, by, 11, 2, C.soft);
    R(c, x + 1, by - 1, 9, 1, C.base);
    R(c, x + 5, by - 11, 1, 11, C.base);
    for (let i = 0; i < 6; i++) {
      R(c, x + 6, by - 10 + i, 5 - Math.floor(i / 2), 1, C.green);
      R(c, x + 4 - Math.floor(i / 2), by - 10 + i, 2, 1, C.base);
    }
    R(c, x + 5, by - 13, 1, 1, Math.sin(t * 2.5) > 0 ? C.bright : C.green);
    R(c, x + 2, by + 3, 7, 1, C.line);
  }

  function drawLighthouse(c, x, baseY, h, t) {
    for (let i = 0; i < h; i++) {
      const w = 7 - Math.floor((i / h) * 2);
      const left = x - Math.floor(w / 2);
      R(c, left, baseY - h + i, w, 1, i % 4 < 2 ? C.base : C.green);
      R(c, left, baseY - h + i, 1, 1, i % 4 < 2 ? C.dim : C.soft);
    }
    R(c, x - 3, baseY - h - 1, 7, 1, C.dim);
    R(c, x - 2, baseY - h - 3, 5, 2, C.line);
    R(c, x - 1, baseY - h - 3, 3, 2, C.bright);
    R(c, x - 2, baseY - h - 5, 5, 1, C.dim);
    R(c, x - 1, baseY - h - 6, 3, 1, C.dim);
    R(c, x, baseY - h - 7, 1, 1, C.soft);
    const glow = 0.3 + 0.3 * Math.sin(t * 2);
    c.globalAlpha = glow;
    pxCircle(c, x, baseY - h - 2, Math.max(4, Math.round(h * 0.25)), C.green);
    c.globalAlpha = 1;
    R(c, x, baseY - h - 2, 1, 1, C.bright);
  }

  // Космос: планета с кольцами, летающая тарелка, метеоры.
  function space(W, H) {
    const stars = makeStars(W, H, 0.5);
    const p = {
      x: Math.round(W * 0.78),
      y: Math.round(H * 0.42),
      r: Math.max(5, Math.round(H * 0.2)),
    };
    const ufo = {
      x: rnd(0, W),
      y: irnd(3, Math.max(4, Math.round(H * 0.34))),
      v: rnd(3, 6),
      p: rnd(0, 6.28),
    };
    const sat = {
      x: rnd(0, W),
      y: irnd(3, Math.max(4, Math.round(H * 0.5))),
      v: rnd(5, 10),
    };
    const rocks = [];
    for (let i = 0; i < 5; i++) {
      rocks.push({ x: rnd(0, W), y: rnd(2, H - 2), v: rnd(1, 3), s: irnd(1, 2) });
    }
    const meteorP = rnd(0, 5);

    return {
      id: 'space',
      name: 'космос',
      draw(c, t) {
        drawStars(c, stars, t);

        // метеор
        const mt = (t + meteorP) % 5;
        if (mt < 0.55) {
          const q = mt / 0.55;
          const sx = Math.round(W * (0.9 - q * 0.45));
          const sy = Math.round(q * H * 0.55);
          for (let i = 0; i < 7; i++) {
            R(c, sx + i * 2, sy - i, 1, 1, i === 0 ? C.bright : i < 3 ? C.soft : C.dim);
          }
        }

        for (const r of rocks) {
          const x = wrap(r.x - t * r.v, -4, W + 4);
          R(c, x, r.y, r.s, r.s, C.mid);
        }

        drawPlanet(c, p);

        // спутник
        const sx = wrap(sat.x - t * sat.v, -10, W + 10);
        R(c, sx, sat.y, 3, 1, C.dim);
        R(c, sx + 1, sat.y - 1, 1, 3, C.dim);
        R(c, sx - 2, sat.y, 2, 1, C.base);
        R(c, sx + 3, sat.y, 2, 1, C.base);
        R(c, sx + 1, sat.y - 2, 1, 1, Math.sin(t * 4) > 0 ? C.bright : C.soft);

        // тарелка
        const ux = wrap(ufo.x + t * ufo.v, -20, W + 20);
        const uy = ufo.y + Math.round(Math.sin(t * 0.9 + ufo.p) * 2);
        R(c, ux + 2, uy, 8, 1, C.glow);
        R(c, ux, uy + 1, 12, 2, C.soft);
        R(c, ux + 1, uy + 3, 10, 1, C.base);
        R(c, ux + 4, uy - 2, 4, 2, C.green);
        R(c, ux + 5, uy - 3, 2, 1, C.glow);
        const blink = Math.floor(t * 4) % 3;
        for (let i = 0; i < 3; i++) {
          R(c, ux + 2 + i * 4, uy + 2, 1, 1, i === blink ? C.bright : C.dim);
        }
      },
    };
  }

  function drawPlanet(c, p) {
    c.globalAlpha = 0.1;
    pxCircle(c, p.x, p.y, p.r + 4, C.green);
    c.globalAlpha = 1;

    // кольцо сзади
    const rw = Math.round(p.r * 1.9);
    for (let dx = -rw; dx <= rw; dx++) {
      const q = dx / rw;
      const dy = Math.round(p.r * 0.42 * Math.sqrt(Math.max(0, 1 - q * q)));
      R(c, p.x + dx, p.y - dy, 1, 1, C.base);
      R(c, p.x + dx, p.y + dy, 1, 1, C.soft);
    }

    for (let dy = -p.r; dy <= p.r; dy++) {
      const half = Math.floor(Math.sqrt(p.r * p.r - dy * dy));
      if (half <= 0) continue;
      let col = C.base;
      if (dy < -p.r * 0.25) col = C.dim;
      else if (Math.floor((dy + p.r) / 3) % 2 === 0) col = C.soft;
      R(c, p.x - half, p.y + dy, half * 2 + 1, 1, col);
    }
    // тень на правом краю
    for (let dy = -p.r; dy <= p.r; dy++) {
      const half = Math.floor(Math.sqrt(p.r * p.r - dy * dy));
      if (half <= 1) continue;
      const shade = Math.round(half * 0.42);
      R(c, p.x + half - shade, p.y + dy, shade, 1, C.mid);
    }

    // кольцо спереди
    for (let dx = -rw; dx <= rw; dx++) {
      const q = dx / rw;
      const dy = Math.round(p.r * 0.42 * Math.sqrt(Math.max(0, 1 - q * q)));
      R(c, p.x + dx, p.y + dy, 1, 1, C.green);
    }
  }

  // Лес: светлячки, туман между деревьями, качается трава.
  function forest(W, H) {
    const horizon = Math.round(H * 0.72);
    const stars = makeStars(W, Math.round(horizon * 0.7), 0.14);
    const clouds = makeClouds(W, 2, Math.max(3, Math.round(horizon * 0.24)), 2);
    const moonR = Math.max(3, Math.round(H * 0.08));

    const back = [];
    for (let i = 0; i < Math.max(6, Math.round(W / 15)); i++) {
      back.push({ x: rnd(-4, W + 4), base: horizon + 2, h: irnd(5, 10), c: pick([C.deep, C.dark]) });
    }
    const front = [];
    for (let i = 0; i < Math.max(4, Math.round(W / 26)); i++) {
      front.push({ x: rnd(-4, W + 4), base: horizon + 7, h: irnd(10, 18), c: pick([C.dark, C.mid]) });
    }
    const flies = [];
    for (let i = 0; i < Math.max(8, Math.round(W / 13)); i++) {
      flies.push({
        x: rnd(0, W),
        y: rnd(Math.max(4, horizon - 12), H - 6),
        p: rnd(0, 6.28),
        s: rnd(0.5, 1.5),
        r: rnd(1, 3),
      });
    }
    const grass = [];
    for (let x = 2; x < W; x += 9) grass.push({ x, p: rnd(0, 6.28), h: irnd(2, 4) });
    const birds = [];
    for (let i = 0; i < 3; i++) {
      birds.push({ x: rnd(0, W), y: rnd(4, Math.max(5, horizon * 0.4)), v: rnd(3, 6), p: rnd(0, 6.28) });
    }
    const mist = [];
    for (let i = 0; i < 5; i++) {
      mist.push({ x: rnd(0, W), y: horizon - 4 + i * 2, v: rnd(2, 5), len: irnd(10, 22) });
    }

    return {
      id: 'forest',
      name: 'лес',
      draw(c, t) {
        drawStars(c, stars, t);
        drawMoon(c, Math.round(W * 0.18), Math.max(7, Math.round(horizon * 0.3)), moonR, t);
        drawClouds(c, clouds, t, W);

        for (const b of birds) {
          const x = wrap(b.x + t * b.v, -8, W + 8);
          drawBird(c, x, b.y + Math.round(Math.sin(t * 0.7 + b.p)), t, C.dim);
        }

        drawHill(c, W, H, horizon, Math.round(H * 0.05), 0.02, 2.2, C.deep);
        for (const p of back) drawPine(c, p.x, p.base, p.h, p.c);

        for (const m of mist) {
          c.globalAlpha = 0.1;
          const x = wrap(m.x + t * m.v, -30, W + 30);
          R(c, x, m.y, m.len, 1, C.green);
          c.globalAlpha = 1;
        }

        drawHill(c, W, H, horizon + 5, Math.round(H * 0.04), 0.035, 0.8, C.dark);
        for (const p of front) drawPine(c, p.x, p.base, p.h, p.c, C.base);

        for (const f of flies) {
          const x = wrap(f.x + Math.sin(t * f.s + f.p) * f.r * 2, -2, W + 2);
          const y = f.y + Math.cos(t * f.s * 0.7 + f.p) * 2;
          const glow = Math.sin(t * 2.2 * f.s + f.p);
          if (glow > 0.15) {
            R(c, x, y, 1, 1, C.bright);
            if (glow > 0.75) {
              R(c, x - 1, y, 1, 1, C.base);
              R(c, x + 1, y, 1, 1, C.base);
              R(c, x, y - 1, 1, 1, C.base);
              R(c, x, y + 1, 1, 1, C.base);
            }
          } else if (glow > -0.4) {
            R(c, x, y, 1, 1, C.soft);
          }
        }

        for (const g of grass) {
          const sway = Math.round(Math.sin(t * 1.5 + g.p));
          R(c, g.x + sway, H - g.h - 1, 1, g.h, C.mid);
          if (g.h > 2) R(c, g.x + sway - 1, H - g.h, 1, 1, C.mid);
        }
      },
    };
  }

  // Пустыня: катится перекати-поле, парит гриф, дрожит воздух.
  function desert(W, H) {
    const horizon = Math.round(H * 0.66);
    const stars = makeStars(W, Math.round(horizon * 0.45), 0.05);
    const sunR = Math.max(3, Math.round(H * 0.09));
    const sunX = Math.round(W * 0.8);
    const sunY = Math.max(7, Math.round(horizon * 0.3));

    const cacti = [];
    for (let i = 0; i < Math.max(3, Math.round(W / 80)); i++) {
      cacti.push({ x: rnd(4, W - 8), base: horizon + irnd(3, 7), h: irnd(6, 13) });
    }
    const rocks = [];
    for (let i = 0; i < 4; i++) rocks.push({ x: rnd(0, W), y: horizon + irnd(3, 10), w: irnd(2, 5) });

    const tumble = { x: rnd(0, W), v: rnd(10, 18), r: Math.max(2, Math.round(H * 0.07)) };
    const specks = [];
    for (let i = 0; i < 14; i++) {
      specks.push({ a: i * 0.45, r: rnd(0.35, 1), c: pick([C.dim, C.base, C.soft]) });
    }

    return {
      id: 'desert',
      name: 'пустыня',
      draw(c, t) {
        drawStars(c, stars, t);
        drawSun(c, sunX, sunY, sunR, t);

        drawHill(c, W, H, horizon - 2, Math.round(H * 0.08), 0.018, 1.1, C.deep);
        drawHill(c, W, H, horizon + 2, Math.round(H * 0.06), 0.03, 3.6, C.dark);
        drawHill(c, W, H, horizon + 7, Math.round(H * 0.045), 0.05, 0.4, C.mid);

        // дрожащий воздух
        for (let x = 0; x < W; x += 5) {
          const yy = horizon + 1 + Math.round(Math.sin(x * 0.6 + t * 5));
          R(c, x, yy, 2, 1, C.dark);
        }

        for (const r of rocks) R(c, r.x, r.y, r.w, 1, C.line);
        for (const ct of cacti) drawCactus(c, Math.round(ct.x), ct.base, ct.h);

        // перекати-поле
        const tx = wrap(tumble.x + t * tumble.v, -14, W + 14);
        const ty = H - 5 - Math.abs(Math.sin(t * 2.4)) * 5;
        for (const s of specks) {
          const a = s.a + t * 4;
          R(c, tx + Math.cos(a) * tumble.r * s.r, ty + Math.sin(a) * tumble.r * s.r, 1, 1, s.c);
        }

        // гриф
        const vx = Math.round(W * 0.3 + Math.cos(t * 0.3) * W * 0.13);
        const vy = Math.round(horizon * 0.26 + Math.sin(t * 0.3) * 3);
        R(c, vx - 4, vy, 3, 1, C.dim);
        R(c, vx + 2, vy, 3, 1, C.dim);
        R(c, vx - 1, vy - 1, 3, 1, C.dim);
      },
    };
  }

  function drawCactus(c, x, baseY, h) {
    R(c, x, baseY - h, 2, h, C.line);
    R(c, x, baseY - h, 1, h, C.dim);
    const armY = baseY - Math.round(h * 0.55);
    R(c, x - 3, armY, 3, 1, C.line);
    R(c, x - 3, armY - 3, 1, 4, C.line);
    const armY2 = baseY - Math.round(h * 0.4);
    R(c, x + 2, armY2, 3, 1, C.line);
    R(c, x + 4, armY2 - 3, 1, 4, C.line);
  }

  // Поезд: состав едет через равнину, из трубы валит дым.
  function train(W, H) {
    const horizon = Math.round(H * 0.68);
    const stars = makeStars(W, horizon - 8, 0.14);
    const clouds = makeClouds(W, 3, Math.max(4, Math.round(horizon * 0.3)), 3);
    const moonR = Math.max(3, Math.round(H * 0.07));
    const posts = [];
    for (let i = 0; i < 8; i++) posts.push({ x: rnd(0, W), h: irnd(3, 5) });

    const locoW = 23;
    const wagonW = 17;
    const gap = 3;
    const wagons = 3;
    const totalW = locoW + wagons * (wagonW + gap);
    const speed = 26;
    const period = (W + totalW + 90) / speed;

    return {
      id: 'train',
      name: 'поезд',
      draw(c, t) {
        drawStars(c, stars, t);
        drawMoon(c, Math.round(W * 0.24), Math.max(6, Math.round(horizon * 0.28)), moonR, t);
        drawClouds(c, clouds, t, W);

        drawHill(c, W, H, horizon - 1, Math.round(H * 0.08), 0.018, 1.1, C.deep);
        drawHill(c, W, H, horizon + 2, Math.round(H * 0.05), 0.042, 3, C.dark);
        R(c, 0, horizon + 4, W, H - horizon - 4, C.deep);

        for (const p of posts) R(c, p.x, horizon + 2 - p.h, 1, p.h, C.line);

        const railY = H - 6;
        for (let x = 0; x < W; x += 7) R(c, x, railY + 1, 4, 1, C.dark);
        R(c, 0, railY, W, 1, C.dim);
        R(c, 0, railY + 4, W, 1, C.dark);

        const sigX = Math.round(W * 0.1);
        R(c, sigX, railY - 12, 1, 12, C.dim);
        const sigOn = Math.sin(t * 2.4) > 0;
        R(c, sigX - 1, railY - 13, 3, 1, sigOn ? C.lime : C.line);
        if (sigOn) {
          c.globalAlpha = 0.25;
          pxCircle(c, sigX, railY - 13, 2, C.green);
          c.globalAlpha = 1;
        }

        const tx = -totalW + ((t + 9) % period) * speed;
        const baseY = railY - 1;
        for (let i = 0; i < wagons; i++) {
          drawWagon(c, tx + i * (wagonW + gap), baseY, wagonW, t, i);
        }
        drawLoco(c, tx + wagons * (wagonW + gap), baseY, locoW, t);
      },
    };
  }

  function wheel(c, cx, cy, r, t) {
    pxCircle(c, cx, cy, r, C.dim);
    pxCircle(c, cx, cy, Math.max(1, r - 1), C.deep);
    const a = t * 8;
    R(c, cx + Math.round(Math.cos(a) * (r - 1)), cy + Math.round(Math.sin(a) * (r - 1)), 1, 1, C.base);
  }

  function drawLoco(c, x, baseY, w, t) {
    const bodyH = 8;
    const y = baseY - bodyH;
    R(c, x, y, w, bodyH, C.mid);
    R(c, x, y, w, 1, C.dim);
    R(c, x + 2, y - 2, 5, 2, C.dim);
    R(c, x + 3, y - 3, 3, 1, C.base);
    R(c, x + w - 7, y - 3, 7, 3, C.mid);
    R(c, x + w - 1, y - 1, 1, 4, C.dim);
    R(c, x + w - 6, y + 1, 4, 3, C.lime);
    wheel(c, x + 4, baseY - 1, 2, t);
    wheel(c, x + 10, baseY - 1, 2, t);
    wheel(c, x + w - 5, baseY - 1, 3, t);
    for (let i = 0; i < 5; i++) {
      const p = (t * 0.4 + i / 5) % 1;
      const sx = x + 4 + Math.round(p * 12);
      const sy = y - 3 - Math.round(p * 10);
      const col = p < 0.3 ? C.green : p < 0.6 ? C.base : C.dim;
      R(c, sx, sy, 2, 2, col);
    }
  }

  function drawWagon(c, x, baseY, w, t, seed) {
    const h = 6;
    const y = baseY - h;
    R(c, x, y, w, h, C.dark);
    R(c, x, y, w, 1, C.line);
    R(c, x + 1, y + 2, w - 2, 2, C.deep);
    for (let i = 3; i < w - 2; i += 3) {
      const lit = Math.sin(t * 1.8 + i + seed) > -0.3;
      R(c, x + i, y + 2, 1, 1, lit ? C.green : C.mid);
    }
    wheel(c, x + 3, baseY - 1, 2, t + seed);
    wheel(c, x + w - 4, baseY - 1, 2, t + seed);
  }

  // Дождь: ливень, вспышки молний, человек под зонтом.
  function rain(W, H) {
    const horizon = Math.round(H * 0.72);
    const far = makeSkyline(W, horizon, Math.round(H * 0.34), 3, [C.deep, C.dark], C.dark);
    const near = makeSkyline(W, horizon, Math.round(H * 0.5), 2, [C.dark, C.mid], C.line);
    const drops = [];
    const n = Math.max(40, Math.round(W * 0.9));
    for (let i = 0; i < n; i++) {
      drops.push({
        x: rnd(-4, W + 4),
        y: rnd(-H, H),
        v: rnd(35, 70),
        len: irnd(2, 4),
        c: pick([C.line, C.dim, C.base]),
      });
    }
    const boltX = rnd(W * 0.25, W * 0.75);
    const boltY = rnd(3, Math.max(4, horizon * 0.3));
    const walker = { x: rnd(0, W), v: rnd(5, 9) };

    return {
      id: 'rain',
      name: 'дождь',
      draw(c, t) {
        drawSkyline(c, far, t, horizon);
        drawSkyline(c, near, t, horizon);

        // лужи
        const off = wrap(t * 8, 0, 11);
        for (let x = -11 + off; x < W + 11; x += 11) {
          R(c, x, H - 4, 5, 1, C.line);
          R(c, x + 3, H - 7, 3, 1, C.dark);
        }

        // молния
        const cyc = t % 7;
        if (cyc < 0.3) {
          let x = boltX;
          let y = boltY;
          for (let i = 0; i < 7; i++) {
            x += i % 2 ? 3 : -3;
            y += 3;
            R(c, x, y, 1, 2, C.glow);
          }
          c.globalAlpha = 0.06;
          R(c, 0, 0, W, horizon, C.green);
          c.globalAlpha = 1;
        }

        // дождь
        for (const d of drops) {
          const y = wrap(d.y + t * d.v, -4, H + 4);
          const x = wrap(d.x + t * 7, -6, W + 6);
          for (let i = 0; i < d.len; i++) {
            R(c, x - i * 0.5, y + i, 1, 1, d.c);
          }
        }

        const wx = wrap(walker.x - t * walker.v, -12, W + 12);
        drawWalker(c, Math.round(wx), t);
      },
    };
  }

  function drawWalker(c, x, t) {
    const y = H - 3;
    const step = Math.sin(t * 6) > 0 ? 1 : 0;
    R(c, x - 3, y - 9, 7, 1, C.base);
    R(c, x - 2, y - 10, 5, 1, C.base);
    R(c, x - 1, y - 11, 3, 1, C.dim);
    R(c, x, y - 8, 1, 3, C.dim);
    R(c, x - 1, y - 6, 2, 1, C.line);
    R(c, x - 1, y - 5, 2, 3, C.dark);
    R(c, x - 2 + step, y - 2, 1, 2, C.dark);
    R(c, x + 1 - step, y - 2, 1, 2, C.dark);
  }

  /* ---------- новые сцены ---------- */

  // Северное сияние: цветные ленты в небе, силуэты елей и огонёк лагеря.
  function aurora(W, H) {
    const horizon = Math.round(H * 0.74);
    const stars = makeStars(W, Math.max(4, horizon - 8), 0.16);
    const ribbons = [
      { y: Math.round(H * 0.14), amp: Math.max(4, Math.round(H * 0.12)), len: Math.max(10, Math.round(H * 0.48)), freq: 0.038, phase: 0.2, col: C.green, alpha: 0.26, speed: 0.9 },
      { y: Math.round(H * 0.20), amp: Math.max(3, Math.round(H * 0.16)), len: Math.max(8, Math.round(H * 0.38)), freq: 0.028, phase: 2.4, col: C.soft, alpha: 0.20, speed: 0.6 },
      { y: Math.round(H * 0.10), amp: Math.max(3, Math.round(H * 0.10)), len: Math.max(7, Math.round(H * 0.30)), freq: 0.05, phase: 4.1, col: C.lime, alpha: 0.14, speed: 1.2 },
    ];
    const pines = [];
    for (let i = 0; i < Math.max(5, Math.round(W / 34)); i++) {
      pines.push({ x: rnd(-4, W + 4), base: horizon + irnd(2, 5), h: irnd(5, Math.max(6, Math.round(H * 0.24))), c: pick([C.deep, C.dark]) });
    }
    const campX = Math.round(W * 0.16);

    return {
      id: 'aurora',
      name: 'сияние',
      draw(c, t) {
        drawStars(c, stars, t);

        for (const r of ribbons) {
          for (let x = 0; x < W; x += 2) {
            const y = r.y + Math.sin(x * r.freq + t * r.speed + r.phase) * r.amp + Math.sin(x * r.freq * 2.7 - t * 0.5) * 2;
            const len = r.len * (0.65 + 0.35 * Math.sin(x * r.freq * 1.8 + t * 0.4 + r.phase));
            c.globalAlpha = r.alpha * (0.55 + 0.45 * Math.sin(x * 0.07 + t * 0.7 + r.phase));
            R(c, x, Math.max(0, y), 2, Math.max(2, Math.round(len)), r.col);
          }
        }
        c.globalAlpha = 1;

        drawHill(c, W, H, horizon, Math.round(H * 0.05), 0.026, 1.2, C.deep);
        drawHill(c, W, H, horizon + 3, Math.round(H * 0.04), 0.045, 3.4, C.dark);
        for (const p of pines) drawPine(c, p.x, p.base, p.h, p.c);

        // лагерь у подножия холма
        R(c, campX - 3, H - 7, 7, 5, C.dark);
        R(c, campX - 2, H - 9, 5, 2, C.mid);
        R(c, campX - 1, H - 10, 3, 1, C.mid);
        R(c, campX, H - 7, 2, 4, C.deep);
        const flick = Math.sin(t * 5.2) > 0;
        R(c, campX + 9, H - 5 - (flick ? 3 : 2), 2, flick ? 3 : 2, C.base);
        R(c, campX + 8, H - 4, 1, 2, C.lime);
        R(c, campX + 11, H - 4, 1, 2, C.soft);
        c.globalAlpha = 0.1 + (flick ? 0.05 : 0);
        pxCircle(c, campX + 9, H - 5, 5, C.green);
        c.globalAlpha = 1;
        R(c, campX + 7, H - 2, 6, 1, C.line);
      },
    };
  }

  // Воздушные шары над холмами.
  function balloon(W, H) {
    const horizon = Math.round(H * 0.80);
    const stars = makeStars(W, Math.max(4, horizon - 8), 0.08);
    const clouds = makeClouds(W, 3, Math.max(4, Math.round(H * 0.26)), 4);
    const balloons = [
      { x: rnd(0, W * 0.5), y: irnd(6, Math.max(7, Math.round(H * 0.32))), v: rnd(2.5, 4.5), s: 2, col: C.soft, stripe: C.green, p: rnd(0, 6.28) },
      { x: rnd(W * 0.2, W * 0.8), y: irnd(4, Math.max(5, Math.round(H * 0.22))), v: rnd(1.5, 3), s: 3, col: C.green, stripe: C.lime, p: rnd(0, 6.28) },
      { x: rnd(W * 0.3, W), y: irnd(Math.round(H * 0.18), Math.max(8, Math.round(H * 0.4))), v: rnd(3, 5), s: 2, col: C.base, stripe: C.soft, p: rnd(0, 6.28) },
    ];
    const trees = [];
    for (let i = 0; i < Math.max(5, Math.round(W / 45)); i++) {
      trees.push({ x: Math.round((i + 0.5) * (W / Math.max(5, Math.round(W / 45))) + rnd(-5, 5)), h: irnd(4, 8) });
    }

    return {
      id: 'balloon',
      name: 'шары',
      draw(c, t) {
        drawStars(c, stars, t);
        drawSun(c, Math.round(W * 0.84), Math.max(6, Math.round(horizon * 0.26)), Math.max(3, Math.round(H * 0.08)), t);
        drawClouds(c, clouds, t, W);

        for (const b of balloons) {
          const x = wrap(b.x + t * b.v, -24, W + 24);
          const y = b.y + Math.round(Math.sin(t * 0.55 + b.p) * 2);
          drawBalloon(c, Math.round(x), y, b.s, b.col, b.stripe, t);
        }

        drawHill(c, W, H, horizon, Math.round(H * 0.05), 0.022, 1.5, C.deep);
        drawHill(c, W, H, horizon + 4, Math.round(H * 0.045), 0.038, 3.1, C.dark);
        for (const tr of trees) drawPine(c, tr.x, H - 2, tr.h, C.mid);
      },
    };
  }

  function drawBalloon(c, x, y, s, col, stripe, t) {
    const r = 4 + s;
    for (let dy = -r; dy <= r; dy++) {
      const q = dy / r;
      let half = Math.round(r * 0.82 * Math.sqrt(Math.max(0, 1 - q * q)));
      if (q > 0.55) half = Math.max(1, half - Math.round((q - 0.55) * r * 1.2));
      const isStripe = Math.abs(dy) < r * 0.6 && Math.round((dy + r) / 2) % 3 === 1;
      if (half <= 0) continue;
      R(c, x - half, y + dy, half * 2 + 1, 1, isStripe ? stripe : col);
      if (!isStripe && half > 2) R(c, x - half, y + dy, Math.max(1, Math.round(half * 0.45)), 1, C.glow);
    }
    R(c, x - 1, y + r - 1, 3, 1, C.soft);
    const by = y + r + 4;
    R(c, x - 2, by, 5, 4, C.dim);
    R(c, x - 2, by, 5, 1, C.base);
    R(c, x - 1, by - 1, 3, 1, C.line);
    R(c, x - 1, y + r + 1, 1, 2, C.dim);
    R(c, x + 1, y + r + 1, 1, 2, C.dim);
    R(c, x + 2, by + 4, 1, 1, Math.sin(t * 2 + x) > 0 ? C.bright : C.dim);
  }

  // Мельница: вращающиеся лопасти, полосы поля и тюльпаны.
  function windmill(W, H) {
    const horizon = Math.round(H * 0.76);
    const stars = makeStars(W, Math.max(4, horizon - 8), 0.06);
    const clouds = makeClouds(W, 3, Math.max(4, Math.round(H * 0.25)), 4);
    const birds = [];
    for (let i = 0; i < 3; i++) birds.push({ x: rnd(0, W), y: rnd(4, Math.max(5, Math.round(horizon * 0.35))), v: rnd(3, 6), p: rnd(0, 6.28) });
    const millX = Math.round(W * 0.7);
    const millBase = horizon + 4;
    const millH = Math.max(12, Math.round(H * 0.36));
    const tulips = [];
    for (let i = 0; i < Math.max(8, Math.round(W / 18)); i++) {
      tulips.push({ x: rnd(3, W - 3), y: H - irnd(2, 5), c: pick([C.soft, C.lime, C.bright]) });
    }

    return {
      id: 'windmill',
      name: 'мельница',
      draw(c, t) {
        drawStars(c, stars, t);
        drawSun(c, Math.round(W * 0.2), Math.max(6, Math.round(horizon * 0.3)), Math.max(3, Math.round(H * 0.08)), t);
        drawClouds(c, clouds, t, W);
        for (const b of birds) {
          const x = wrap(b.x + t * b.v, -8, W + 8);
          drawBird(c, x, b.y + Math.round(Math.sin(t * 0.8 + b.p)), t, C.base);
        }

        drawHill(c, W, H, horizon - 1, Math.round(H * 0.05), 0.022, 1.4, C.deep);
        drawHill(c, W, H, horizon + 2, Math.round(H * 0.04), 0.035, 3.2, C.dark);

        for (let band = 0; band < 3; band++) {
          const y0 = horizon + 5 + band * Math.max(2, Math.round((H - horizon - 6) / 3));
          const step = 13 + band * 3;
          const off = wrap(t * (4 + band * 2), 0, step);
          for (let x = -step + off; x < W + step; x += step) R(c, x, y0, 7 + band, 1, band % 2 ? C.line : C.mid);
        }

        drawWindmill(c, millX, millBase, millH, t);

        for (const tl of tulips) {
          const sway = Math.round(Math.sin(t * 2 + tl.x * 0.3));
          R(c, tl.x + sway, tl.y, 1, 2, C.mid);
          R(c, tl.x - 1 + sway, tl.y - 1, 2, 2, tl.c);
        }
      },
    };
  }

  function drawWindmill(c, x, baseY, h, t) {
    const top = baseY - h;
    for (let i = 0; i < h; i++) {
      const half = Math.round(2 + (i / h) * 3);
      R(c, x - half, top + i, half * 2 + 1, 1, i < 3 ? C.base : C.dim);
      R(c, x - half, top + i, 1, 1, i < 3 ? C.glow : C.line);
    }
    R(c, x - 4, top - 2, 9, 2, C.dark);
    R(c, x - 3, top - 3, 7, 1, C.mid);
    R(c, x - 2, top - 4, 5, 1, C.dark);
    R(c, x - 1, baseY - 4, 3, 4, C.deep);
    R(c, x, top + 3, 2, 2, C.bright);

    const cx = x;
    const cy = top - 1;
    const ang = t * 1.15;
    for (let b = 0; b < 4; b++) {
      const a = ang + (b * Math.PI) / 2;
      const maxD = Math.max(5, Math.round(h * 0.62));
      for (let d = 2; d < maxD; d++) {
        const px = Math.round(cx + Math.cos(a) * d);
        const py = Math.round(cy + Math.sin(a) * d * 0.9);
        if (d > maxD * 0.66) R(c, px, py, 2, 2, C.base);
        else R(c, px, py, 1, 2, C.dim);
        if (d % 4 === 0) R(c, px + 1, py + 1, 1, 1, C.soft);
      }
    }
    R(c, cx - 1, cy - 1, 3, 3, C.lime);
    R(c, cx, cy, 1, 1, C.bright);
  }

  // Водопад: струи, брызги, туман и горное озеро.
  function waterfall(W, H) {
    const poolY = Math.round(H * 0.72);
    const cliffX = Math.round(W * 0.6);
    const cliffTop = Math.round(H * 0.2);
    const fallX = cliffX + 5;
    const fallW = 10;
    const stars = makeStars(W, Math.max(4, cliffTop - 2), 0.1);
    const clouds = makeClouds(W, 3, Math.max(4, Math.round(cliffTop * 0.8)), 3);
    const pines = [];
    for (let i = 0; i < Math.max(3, Math.round(W / 70)); i++) {
      pines.push({ x: rnd(3, Math.max(4, cliffX - 10)), base: poolY + irnd(2, 4), h: irnd(6, 12) });
    }
    const streaks = [];
    for (let i = 0; i < 18; i++) streaks.push({ x: irnd(0, fallW - 1), off: rnd(0, H), len: irnd(2, 5) });
    const mist = [];
    for (let i = 0; i < 10; i++) mist.push({ x: rnd(-fallW, fallW * 2), p: rnd(0, 6.28) });

    return {
      id: 'waterfall',
      name: 'водопад',
      draw(c, t) {
        drawStars(c, stars, t);
        drawSun(c, Math.round(W * 0.16), Math.max(5, Math.round(cliffTop * 0.55)), Math.max(3, Math.round(H * 0.07)), t);
        drawClouds(c, clouds, t, W);

        drawHill(c, W, H, poolY - 3, Math.round(H * 0.07), 0.02, 1.2, C.deep);

        for (let x = cliffX; x < W; x++) {
          const edge = cliffTop + Math.round((x - cliffX) * 0.14) + Math.round(Math.sin(x * 0.35) * 2);
          R(c, x, edge, 1, H - edge, C.dark);
          R(c, x, edge, 1, Math.max(1, Math.round(H * 0.05)), C.mid);
          if (x % 3 === 0) R(c, x, edge + irnd(3, 10), 1, 1, C.line);
        }

        R(c, fallX - 2, cliffTop + 1, fallW + 4, 2, C.soft);
        R(c, fallX, cliffTop + 2, fallW, poolY - cliffTop, C.base);
        R(c, fallX, cliffTop + 2, 2, poolY - cliffTop, C.glow);
        R(c, fallX + fallW - 2, cliffTop + 2, 2, poolY - cliffTop, C.dim);
        for (const s of streaks) {
          const y = wrap(cliffTop + 2 + s.off + t * 26, cliffTop + 2, poolY);
          R(c, fallX + s.x, y, 1, s.len, s.x % 3 === 0 ? C.bright : C.glow);
        }

        R(c, 0, poolY, W, H - poolY, C.deep);
        R(c, 0, poolY, W, 1, C.base);
        for (let band = 0; band < 3; band++) {
          const y0 = poolY + 2 + band * Math.max(2, Math.round((H - poolY - 3) / 3));
          const step = 12 + band * 4;
          const off = wrap(t * (5 + band * 2), 0, step);
          const len = 3 + band * 2;
          for (let x = -step + off; x < W + step; x += step) {
            const yy = y0 + Math.round(Math.sin(x * 0.25 + t * (1 + band * 0.4)));
            R(c, x, yy, len, 1, band % 2 ? C.line : C.dim);
          }
        }
        for (let i = 0; i < Math.max(4, Math.round(fallW / 2)); i++) {
          const ph = (t * 2 + i / 5) % 1;
          const fx = fallX - 2 + Math.round(Math.sin(i * 2.1 + t * 2) * fallW);
          R(c, fx, poolY - 1 - Math.round(ph * 2), 2, 1, C.glow);
        }
        for (const m of mist) {
          const ph = (t * 0.5 + m.p) % 1;
          const mx = fallX + Math.round(m.x * ph);
          const my = poolY - 1 - Math.round(ph * (H * 0.18));
          c.globalAlpha = 0.25 * (1 - ph);
          R(c, mx, my, 2, 2, C.glow);
        }
        c.globalAlpha = 1;

        for (const p of pines) drawPine(c, Math.round(p.x), p.base, p.h, p.c);
      },
    };
  }

  // Замок: башни с окнами, летучие мыши и лунная дорожка.
  function castle(W, H) {
    const horizon = Math.round(H * 0.8);
    const stars = makeStars(W, Math.max(4, horizon - 6), 0.28);
    const moonR = Math.max(3, Math.round(H * 0.1));
    const moonX = Math.round(W * 0.2);
    const moonY = Math.max(6, Math.round(horizon * 0.3));
    const bats = [];
    for (let i = 0; i < 4; i++) {
      bats.push({ x: rnd(0, W), y: rnd(3, Math.max(4, Math.round(horizon * 0.65))), v: rnd(4, 9), p: rnd(0, 6.28) });
    }
    const castleX = Math.round(W * 0.66);
    const castleBase = horizon + 3;
    const keepH = Math.max(14, Math.round(H * 0.36));

    return {
      id: 'castle',
      name: 'замок',
      draw(c, t) {
        drawStars(c, stars, t);
        drawMoon(c, moonX, moonY, moonR, t);
        drawHill(c, W, H, horizon, Math.round(H * 0.06), 0.024, 1.4, C.deep);
        drawHill(c, W, H, horizon + 3, Math.round(H * 0.04), 0.04, 3.3, C.dark);

        for (let i = 0; i < 10; i++) {
          const p = i / 10;
          const px = Math.round(W * 0.05 + p * castleX * 0.82);
          const py = Math.round(H - 3 - p * (H - 3 - castleBase) + Math.sin(p * 6 + t * 0.2));
          R(c, px, py, 3, 1, C.line);
        }

        drawCastle(c, castleX, castleBase, keepH, t);

        for (const b of bats) {
          const x = wrap(b.x + t * b.v, -8, W + 8);
          const y = b.y + Math.round(Math.sin(t * 0.9 + b.p) * 2);
          drawBat(c, x, y, t, b.p);
        }
      },
    };
  }

  function drawCastle(c, x, baseY, h, t) {
    const wallH = Math.max(6, Math.round(h * 0.5));
    R(c, x - 14, baseY - wallH, 29, wallH, C.dark);
    R(c, x - 14, baseY - wallH, 29, 1, C.mid);
    for (let i = -14; i < 15; i += 4) R(c, x + i, baseY - wallH - 2, 2, 2, C.dark);

    const towers = [
      { dx: -15, w: 7, h: h },
      { dx: 8, w: 7, h: h - 2 },
      { dx: -4, w: 10, h: h + 2 },
    ];
    towers.forEach((tw, ti) => {
      const ty = baseY - tw.h;
      R(c, x + tw.dx, ty, tw.w, tw.h, C.dark);
      R(c, x + tw.dx, ty, tw.w, 1, C.mid);
      R(c, x + tw.dx - 1, ty - 1, tw.w + 2, 1, C.mid);
      for (let i = 0; i < Math.max(2, Math.round(tw.w / 2)); i++) {
        const half = Math.max(0, Math.round(tw.w / 2) - i);
        R(c, x + tw.dx + Math.round(tw.w / 2) - half, ty - 2 - i, half * 2 + 1, 1, C.dim);
      }
      const on = Math.sin(t * 1.6 + ti * 1.7) > -0.3;
      const wx = x + tw.dx + Math.round(tw.w / 2) - 1;
      const wy = ty + Math.round(tw.h * 0.35);
      R(c, wx, wy, 2, 3, on ? C.glow : C.deep);
      if (on) {
        c.globalAlpha = 0.18;
        pxCircle(c, wx + 1, wy + 1, 4, C.green);
        c.globalAlpha = 1;
      }
    });

    R(c, x - 3, baseY - Math.round(wallH * 0.55), 6, Math.round(wallH * 0.55), C.deep);
    R(c, x - 2, baseY - Math.round(wallH * 0.55), 4, 2, C.line);
    for (let i = -10; i <= 10; i += 5) {
      const lit = Math.sin(t * 1.9 + i) > 0.05;
      R(c, x + i, baseY - Math.round(wallH * 0.78), 2, 2, lit ? C.soft : C.deep);
    }
  }

  function drawBat(c, x, y, t, p) {
    const up = Math.sin(t * 9 + p) > 0;
    R(c, x, y, 1, 2, C.dark);
    if (up) {
      R(c, x - 3, y - 1, 2, 1, C.line);
      R(c, x - 2, y, 1, 1, C.dark);
      R(c, x + 2, y - 1, 2, 1, C.line);
      R(c, x + 1, y, 1, 1, C.dark);
    } else {
      R(c, x - 3, y + 1, 2, 1, C.line);
      R(c, x - 2, y, 1, 1, C.dark);
      R(c, x + 2, y + 1, 2, 1, C.line);
      R(c, x + 1, y, 1, 1, C.dark);
    }
  }

  /* ---------- движок ---------- */

  const SCENES = [
    { id: 'city', make: city },
    { id: 'snow', make: snow },
    { id: 'road', make: road },
    { id: 'sea', make: sea },
    { id: 'space', make: space },
    { id: 'forest', make: forest },
    { id: 'desert', make: desert },
    { id: 'train', make: train },
    { id: 'rain', make: rain },
    { id: 'aurora', make: aurora },
    { id: 'balloon', make: balloon },
    { id: 'windmill', make: windmill },
    { id: 'waterfall', make: waterfall },
    { id: 'castle', make: castle },
  ];

  let W = 0;
  let H = 0;
  let scene = null;
  let sceneIndex = -1;
  let paletteIndex = 0;
  let startedAt = 0;
  let lastPaint = -1;
  let raf = 0;
  let resizeTimer = 0;

  function measure() {
    const rect = banner.getBoundingClientRect();
    return {
      w: Math.max(100, Math.round((rect.width || 360) / PX)),
      h: Math.max(24, Math.round((rect.height || 156) / PX)),
    };
  }

  function paint(t) {
    C = PALETTES[paletteIndex].colors;
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);
    scene.draw(ctx, t);
  }

  function frame(now) {
    if (!scene) return;
    const t = (now - startedAt) / 1000;
    if (t - lastPaint >= FRAME) {
      lastPaint = t;
      paint(t);
    }
    raf = requestAnimationFrame(frame);
  }

  function build(index, nextPalette = 0) {
    const size = measure();
    W = size.w;
    H = size.h;
    canvas.width = W;
    canvas.height = H;
    ctx.imageSmoothingEnabled = false;

    sceneIndex = index;
    paletteIndex = Math.max(0, Math.min(PALETTES.length - 1, nextPalette));
    C = PALETTES[paletteIndex].colors;
    scene = SCENES[index].make(W, H);
    startedAt = performance.now();
    lastPaint = -1;

    if (rerollBtn) {
      rerollBtn.textContent = '↻ ' + scene.name + ' · ' + PALETTES[paletteIndex].label;
      rerollBtn.title = 'Другой пейзаж и палитра — без повторов последних обновлений';
    }

    if (reduced) {
      paint(2.4);
    } else {
      paint(0);
      if (!raf) raf = requestAnimationFrame(frame);
    }
  }

  /* ---------- память недавних сцен и палитр ---------- */

  const HISTORY_KEY = 'citatnik.banner.recent.v1';
  const SCENE_MEMORY = 6;      // не показывать последние 6 сцен
  const PALETTE_MEMORY = 3;    // не показывать последние 3 палитры
  const SCENE_HISTORY_MAX = 10;
  const PALETTE_HISTORY_MAX = 6;
  let recentScenes = [];
  let recentPalettes = [];

  function normalizeHistory(list, ids, max) {
    const result = [];
    if (!Array.isArray(ids)) return result;
    for (const id of ids) {
      if (typeof id !== 'string' || result.includes(id)) continue;
      if (!list.some((item) => item.id === id)) continue;
      result.push(id);
      if (result.length >= max) break;
    }
    return result;
  }

  function loadHistory() {
    try {
      const raw = window.localStorage.getItem(HISTORY_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      recentScenes = normalizeHistory(SCENES, data && data.scenes, SCENE_HISTORY_MAX);
      recentPalettes = normalizeHistory(PALETTES, data && data.palettes, PALETTE_HISTORY_MAX);
    } catch {
      recentScenes = [];
      recentPalettes = [];
    }
  }

  function saveHistory() {
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify({
        scenes: recentScenes.slice(0, SCENE_HISTORY_MAX),
        palettes: recentPalettes.slice(0, PALETTE_HISTORY_MAX),
      }));
    } catch { /* localStorage может быть недоступен */ }
  }

  function remember(sceneId, paletteId) {
    recentScenes = [sceneId, ...recentScenes.filter((id) => id !== sceneId)].slice(0, SCENE_HISTORY_MAX);
    recentPalettes = [paletteId, ...recentPalettes.filter((id) => id !== paletteId)].slice(0, PALETTE_HISTORY_MAX);
    saveHistory();
  }

  function recentIndices(list, ids, limit) {
    return ids.slice(0, limit)
      .map((id) => list.findIndex((item) => item.id === id))
      .filter((index) => index >= 0);
  }

  function pickFreshIndex(total, currentIndex, recentList) {
    if (total <= 1) return 0;
    const blocked = new Set(recentList);
    if (currentIndex >= 0) blocked.add(currentIndex);
    let pool = [];
    for (let i = 0; i < total; i++) {
      if (!blocked.has(i)) pool.push(i);
    }
    if (!pool.length) {
      for (let i = 0; i < total; i++) {
        if (i !== currentIndex) pool.push(i);
      }
    }
    if (!pool.length) pool = [0];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function chooseFreshPair() {
    const scenePool = recentIndices(SCENES, recentScenes, SCENE_MEMORY);
    const palettePool = recentIndices(PALETTES, recentPalettes, PALETTE_MEMORY);
    return [
      pickFreshIndex(SCENES.length, sceneIndex, scenePool),
      pickFreshIndex(PALETTES.length, paletteIndex, palettePool),
    ];
  }

  loadHistory();

  if (rerollBtn) {
    rerollBtn.addEventListener('click', () => {
      const [nextScene, nextPalette] = chooseFreshPair();
      build(nextScene, nextPalette);
      remember(SCENES[nextScene].id, PALETTES[nextPalette].id);
    });
  }

  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const size = measure();
      if (size.w !== W || size.h !== H) {
        if (sceneIndex < 0) {
          const [nextScene, nextPalette] = chooseFreshPair();
          build(nextScene, nextPalette);
          remember(SCENES[nextScene].id, PALETTES[nextPalette].id);
        } else {
          build(sceneIndex, paletteIndex);
        }
      }
    }, 160);
  });

  const params = new URLSearchParams(window.location.search);
  const wanted = params.get('scene') || window.location.hash.replace(/^#/, '');
  const wantedPalette = params.get('palette') || '';
  const explicitScene = wanted ? SCENES.findIndex((s) => s.id === wanted) : -1;
  const explicitPalette = wantedPalette ? PALETTES.findIndex((p) => p.id === wantedPalette) : -1;

  const startIndex = explicitScene >= 0
    ? explicitScene
    : pickFreshIndex(SCENES.length, -1, recentIndices(SCENES, recentScenes, SCENE_MEMORY));
  const startPalette = explicitPalette >= 0
    ? explicitPalette
    : pickFreshIndex(PALETTES.length, -1, recentIndices(PALETTES, recentPalettes, PALETTE_MEMORY));

  build(startIndex, startPalette);
  remember(SCENES[startIndex].id, PALETTES[startPalette].id);
})();
