/* ============================================================================
   INSULA CHARTARUM - Illustrations des créatures
   Chaque créature a ses propres tête, silhouette et palette (plus de têtes jumelles).
   Repère de dessin : x de -50 à 50, y de -32 à 32.
============================================================================ */
const CreatureArt = (() => {
  const TAU = Math.PI * 2;
  const OUT = 'rgba(18,8,10,0.85)';

  /* ---------- Primitives ---------- */
  function ell(c, x, y, rx, ry, fill, stroke = true, rot = 0) {
    c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.lineWidth = 1.1; c.strokeStyle = OUT; c.stroke(); }
  }
  function poly(c, pts, fill, stroke = true) {
    c.beginPath();
    pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.lineWidth = 1.1; c.strokeStyle = OUT; c.stroke(); }
  }
  function limb(c, x1, y1, x2, y2, w, col, cx, cy) {
    c.lineCap = 'round';
    for (const [lw, st] of [[w + 2, OUT], [w, col]]) {
      c.beginPath(); c.moveTo(x1, y1);
      if (cx !== undefined) c.quadraticCurveTo(cx, cy, x2, y2); else c.lineTo(x2, y2);
      c.lineWidth = lw; c.strokeStyle = st; c.stroke();
    }
  }
  function curve(c, pts, w, col) {
    // pts : suite de points ; courbe lisse par points milieux
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [lw, st] of [[w + 2, OUT], [w, col]]) {
      c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
        c.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
      }
      const l = pts[pts.length - 1]; c.lineTo(l[0], l[1]);
      c.lineWidth = lw; c.strokeStyle = st; c.stroke();
    }
  }
  function eyes(c, P, x, y, gap, r = 2.3, st = 'round') {
    for (const s of [-1, 1]) {
      const ex = x + s * gap;
      if (st === 'glow') {
        ell(c, ex, y, r, r, P.e || '#fde047', false);
        c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(ex - 0.5, y - 0.5, 1, 1);
      } else if (st === 'slit') {
        ell(c, ex, y, r * 1.25, r, P.e || '#fde047', true);
        c.fillStyle = '#111'; c.fillRect(ex - 0.6, y - r, 1.2, r * 2);
      } else if (st === 'angry') {
        ell(c, ex, y, r, r * 0.85, '#fff'); ell(c, ex - s * 0.3, y + 0.3, r * 0.5, r * 0.5, '#111', false);
        c.strokeStyle = '#111'; c.lineWidth = 1.4; c.beginPath();
        c.moveTo(ex + s * r * 1.4, y - r * 1.7); c.lineTo(ex - s * r * 1.2, y - r * 0.5); c.stroke();
      } else if (st === 'hollow') {
        ell(c, ex, y, r * 1.1, r * 1.5, '#0b0614', false);
        c.fillStyle = P.e || '#e9d5ff'; c.fillRect(ex - 0.7, y - 0.5, 1.4, 1.4);
      } else if (st === 'cute') {
        ell(c, ex, y, r, r * 1.15, '#111', false);
        c.fillStyle = '#fff'; c.fillRect(ex - 0.2, y - r * 0.7, 1.1, 1.1);
      } else if (st === 'dot') {
        ell(c, ex, y, r * 0.6, r * 0.6, '#111', false);
      } else {
        ell(c, ex, y, r, r, '#fff'); ell(c, ex, y, r * 0.55, r * 0.55, '#111', false);
      }
    }
  }
  function flame(c, x, y, s, col1 = '#f97316', col2 = '#fde047') {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.moveTo(0, 6);
    c.bezierCurveTo(-7, 2, -5, -8, -1, -12); c.bezierCurveTo(0, -7, 4, -6, 5, -1);
    c.bezierCurveTo(7, 3, 4, 6, 0, 6);
    c.fillStyle = col1; c.fill(); c.lineWidth = 0.9; c.strokeStyle = OUT; c.stroke();
    c.beginPath(); c.moveTo(0, 5); c.bezierCurveTo(-3, 2, -2, -3, 0, -6); c.bezierCurveTo(1, -3, 3, -1, 2.5, 2); c.bezierCurveTo(2, 4, 1, 5, 0, 5);
    c.fillStyle = col2; c.fill();
    c.restore();
  }
  function bolt(c, x, y, s, col = '#fde047') {
    c.save(); c.translate(x, y); c.scale(s, s);
    poly(c, [[2, -10], [-5, 1], [-0.5, 1], [-3, 10], [5, -2], [0.5, -2]], col);
    c.restore();
  }
  function leaf(c, x, y, s, rot, col) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(7, -6, 0, -14); c.quadraticCurveTo(-7, -6, 0, 0);
    c.fillStyle = col; c.fill(); c.lineWidth = 0.9; c.strokeStyle = OUT; c.stroke();
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -12); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 0.6; c.stroke();
    c.restore();
  }
  function star(c, x, y, r, col) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath(); c.fillStyle = col; c.fill();
  }
  function teeth(c, x, y, n, gap, len, col = '#fff') {
    c.fillStyle = col;
    for (let i = 0; i < n; i++) {
      const tx = x + (i - (n - 1) / 2) * gap;
      c.beginPath(); c.moveTo(tx - gap * 0.4, y); c.lineTo(tx, y + len); c.lineTo(tx + gap * 0.4, y); c.fill();
    }
  }

  /* ---------- Têtes (vue de face, centre = 0,0, rayon ~11) ---------- */
  const HEADS = {
    fox(c, P) {
      poly(c, [[-9, -3], [-13, -19], [-2, -9]], P.a); poly(c, [[9, -3], [13, -19], [2, -9]], P.a);
      poly(c, [[-9, -6], [-11, -14], [-5, -9]], P.d, false); poly(c, [[9, -6], [11, -14], [5, -9]], P.d, false);
      poly(c, [[-12, -5], [12, -5], [9, 5], [0, 12], [-9, 5]], P.a);
      poly(c, [[-12, -1], [-3, 5], [0, 12], [-9, 5]], P.b, false); poly(c, [[12, -1], [3, 5], [0, 12], [9, 5]], P.b, false);
      eyes(c, P, 0, -1, 5, 2, 'slit'); ell(c, 0, 10, 2.2, 1.5, '#111', false);
    },
    wolf(c, P) {
      poly(c, [[-9, -4], [-11, -20], [-2, -8]], P.d); poly(c, [[9, -4], [11, -20], [2, -8]], P.d);
      ell(c, 0, -2, 11, 10, P.a);
      poly(c, [[-6, 2], [6, 2], [4, 13], [-4, 13]], P.b);
      ell(c, 0, 12, 3, 1.8, '#111', false); eyes(c, P, 0, -3, 5.2, 2, 'angry');
      c.strokeStyle = '#111'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 13); c.lineTo(0, 15); c.stroke();
      teeth(c, 0, 14, 2, 5, 3);
    },
    hound(c, P) { // chien de forge : oreilles tombantes, museau carré, lave
      ell(c, -11, -2, 4, 9, P.d, true, 0.3); ell(c, 11, -2, 4, 9, P.d, true, -0.3);
      c.beginPath(); c.roundRect(-10, -9, 20, 19, 7); c.fillStyle = P.a; c.fill(); c.lineWidth = 1.1; c.strokeStyle = OUT; c.stroke();
      c.beginPath(); c.roundRect(-6, 1, 12, 10, 4); c.fillStyle = P.b; c.fill(); c.stroke();
      ell(c, 0, 3, 3, 2, '#111', false); eyes(c, P, 0, -3, 5, 2, 'glow');
      c.strokeStyle = '#fbbf24'; c.lineWidth = 1; c.beginPath(); c.moveTo(-3, -9); c.lineTo(-1, -5); c.moveTo(4, -9); c.lineTo(2, -6); c.stroke();
    },
    cat(c, P) {
      poly(c, [[-11, -5], [-10, -17], [-3, -9]], P.a); poly(c, [[11, -5], [10, -17], [3, -9]], P.a);
      ell(c, 0, 0, 12.5, 10.5, P.a);
      c.strokeStyle = P.d; c.lineWidth = 1.6; c.beginPath();
      c.moveTo(-3, -10); c.lineTo(-2, -5); c.moveTo(0, -10.5); c.lineTo(0, -5); c.moveTo(3, -10); c.lineTo(2, -5);
      c.moveTo(-12, 0); c.lineTo(-8, 1); c.moveTo(12, 0); c.lineTo(8, 1); c.stroke();
      ell(c, 0, 5, 6, 4.2, P.b, false); eyes(c, P, 0, -2, 5.2, 2.1, 'slit');
      poly(c, [[-1.8, 3.2], [1.8, 3.2], [0, 5.2]], '#be185d', false);
      c.strokeStyle = '#111'; c.lineWidth = 0.7; c.beginPath();
      c.moveTo(-16, 3); c.lineTo(-7, 4.5); c.moveTo(-16, 6); c.lineTo(-7, 6); c.moveTo(16, 3); c.lineTo(7, 4.5); c.moveTo(16, 6); c.lineTo(7, 6); c.stroke();
    },
    lion(c, P) {
      for (let i = 0; i < 12; i++) { const a = i * TAU / 12; poly(c, [[Math.cos(a - .26) * 11, Math.sin(a - .26) * 11], [Math.cos(a) * 19, Math.sin(a) * 19], [Math.cos(a + .26) * 11, Math.sin(a + .26) * 11]], P.d); }
      ell(c, 0, 0, 11.5, 10.5, P.a);
      ell(c, -8.5, -8, 3, 3, P.a); ell(c, 8.5, -8, 3, 3, P.a);
      ell(c, 0, 5, 6, 4.5, P.b, false); poly(c, [[-2, 2], [2, 2], [0, 4.5]], '#7c2d12', false);
      eyes(c, P, 0, -2.5, 5, 2, 'angry');
    },
    dragon(c, P) {
      poly(c, [[-8, -7], [-15, -19], [-4, -11]], P.b); poly(c, [[8, -7], [15, -19], [4, -11]], P.b);
      poly(c, [[-9, -9], [0, -17], [9, -9], [11, 2], [5, 12], [-5, 12], [-11, 2]], P.a);
      poly(c, [[-5, 3], [5, 3], [4, 12], [-4, 12]], P.b, false);
      ell(c, -2, 8, 0.9, 0.9, '#111', false); ell(c, 2, 8, 0.9, 0.9, '#111', false);
      eyes(c, P, 0, -3, 5.2, 2, 'slit'); teeth(c, 0, 11.5, 3, 3, 2.2);
      c.strokeStyle = P.d; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -17); c.lineTo(0, -9); c.stroke();
    },
    seadragon(c, P) { // leviathan : crête-nageoire, barbillons
      poly(c, [[-9, -8], [-4, -21], [0, -10], [4, -21], [9, -8]], P.b);
      ell(c, 0, 0, 12, 11, P.a); ell(c, 0, 6, 8, 6, P.b, false);
      limb(c, -10, 4, -17, 12, 2, P.b); limb(c, 10, 4, 17, 12, 2, P.b);
      eyes(c, P, 0, -2, 5.5, 2.2, 'glow'); teeth(c, 0, 9, 4, 2.6, 2.4);
      c.strokeStyle = P.d; c.lineWidth = 1; c.beginPath(); c.arc(0, -1, 8, 0.2, Math.PI - 0.2); c.stroke();
    },
    lizard(c, P) {
      ell(c, 0, -1, 10, 9, P.a); ell(c, 0, 5, 8, 5.5, P.b, false);
      poly(c, [[-4, -9], [0, -16], [4, -9]], P.d);
      eyes(c, P, 0, -3, 7.5, 2.2, 'round'); ell(c, -2.5, 6, 0.8, 0.8, '#111', false); ell(c, 2.5, 6, 0.8, 0.8, '#111', false);
      c.strokeStyle = OUT; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-5, 9); c.quadraticCurveTo(0, 11.5, 5, 9); c.stroke();
    },
    bull(c, P) {
      c.lineCap = 'round';
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 9, -6); c.quadraticCurveTo(s * 20, -7, s * 16, -19); c.lineWidth = 4.5; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 2.7; c.strokeStyle = '#fef3c7'; c.stroke(); }
      ell(c, -11, -3, 4, 2.5, P.d, true, 0.3); ell(c, 11, -3, 4, 2.5, P.d, true, -0.3);
      c.beginPath(); c.roundRect(-9.5, -9, 19, 20, 7); c.fillStyle = P.a; c.fill(); c.lineWidth = 1.1; c.strokeStyle = OUT; c.stroke();
      ell(c, 0, 6, 7.5, 5, P.b); ell(c, -2.6, 6, 1, 1.4, '#111', false); ell(c, 2.6, 6, 1, 1.4, '#111', false);
      c.strokeStyle = '#fbbf24'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 9, 3, 0.2, Math.PI - 0.2); c.stroke();
      eyes(c, P, 0, -3, 5, 2, 'angry');
    },
    minotaur(c, P) {
      HEADS.bull(c, { ...P, b: '#e5e7eb' }); bolt(c, 0, -13, 0.7);
    },
    raptor(c, P) {
      poly(c, [[-4, -10], [0, -19], [4, -10]], P.d); poly(c, [[-7, -7], [-12, -15], [-3, -9]], P.d);
      poly(c, [[-10, -4], [8, -9], [14, 2], [10, 8], [-9, 9]], P.a);
      poly(c, [[-9, 3], [12, 3], [8, 9], [-9, 9]], P.b, false);
      teeth(c, 2, 3, 5, 3, 2.4); eyes(c, P, -2, -3, 5.5, 2, 'slit');
    },
    toad(c, P) {
      ell(c, 0, 0, 13, 9.5, P.a); ell(c, -7, -8, 4.5, 4.5, P.a); ell(c, 7, -8, 4.5, 4.5, P.a);
      eyes(c, P, 0, -8, 7, 2.6, 'round');
      ell(c, 0, 5, 8, 3.5, P.b, false);
      c.strokeStyle = OUT; c.lineWidth = 1; c.beginPath(); c.moveTo(-8, 3.5); c.quadraticCurveTo(0, 8, 8, 3.5); c.stroke();
      ell(c, -2, 0, 0.9, 0.9, '#111', false); ell(c, 2, 0, 0.9, 0.9, '#111', false);
      ell(c, -8, -2, 1.4, 1.4, P.d, false); ell(c, 9, 1, 1.2, 1.2, P.d, false);
    },
    stag(c, P) {
      for (const s of [-1, 1]) {
        limb(c, s * 6, -8, s * 10, -17, 2, '#a16207'); limb(c, s * 10, -17, s * 8, -26, 1.8, '#a16207');
        limb(c, s * 10, -17, s * 15, -22, 1.6, '#a16207'); limb(c, s * 8, -21, s * 3, -25, 1.4, '#a16207');
      }
      ell(c, -11, -4, 5, 2.6, P.a, true, 0.4); ell(c, 11, -4, 5, 2.6, P.a, true, -0.4);
      poly(c, [[-9, -9], [9, -9], [8, 3], [4, 12], [-4, 12], [-8, 3]], P.a);
      poly(c, [[-4, 4], [4, 4], [3, 12], [-3, 12]], P.b, false);
      ell(c, 0, 11, 2.4, 1.6, '#111', false); eyes(c, P, 0, -2, 5, 2, 'cute');
    },
    treant(c, P) {
      for (const s of [-1, 1]) { limb(c, s * 8, -9, s * 14, -21, 3, P.d); leaf(c, s * 14, -21, 0.7, s * 0.6, P.b); limb(c, s * 11, -14, s * 17, -16, 2, P.d); leaf(c, s * 17, -16, 0.6, s * 1.3, '#4ade80'); }
      c.beginPath(); c.roundRect(-10, -10, 20, 22, 4); c.fillStyle = P.a; c.fill(); c.lineWidth = 1.1; c.strokeStyle = OUT; c.stroke();
      c.strokeStyle = P.d; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-6, -8); c.lineTo(-6, 10); c.moveTo(5, -9); c.lineTo(6, 9); c.moveTo(-1, -6); c.lineTo(0, 3); c.stroke();
      eyes(c, P, 0, -3, 5, 2.3, 'glow'); c.fillStyle = '#1c0f06'; c.beginPath(); c.ellipse(0, 6, 3.5, 2.5, 0, 0, TAU); c.fill();
      leaf(c, 0, -10, 0.8, 0, '#22c55e');
    },
    bramble(c, P) {
      for (let i = 0; i < 9; i++) { const a = Math.PI + i * Math.PI / 8; poly(c, [[Math.cos(a - .12) * 10, Math.sin(a - .12) * 10], [Math.cos(a) * 18, Math.sin(a) * 18], [Math.cos(a + .12) * 10, Math.sin(a + .12) * 10]], '#a16207'); }
      ell(c, 0, 0, 11, 10.5, P.a); ell(c, -4, -5, 3, 2, P.b, false); ell(c, 5, 3, 3.5, 2.2, P.b, false);
      eyes(c, P, 0, -1, 5, 2.2, 'angry'); c.strokeStyle = '#111'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-4, 6); c.lineTo(-2, 5); c.lineTo(0, 6.5); c.lineTo(2, 5); c.lineTo(4, 6); c.stroke();
      for (const [x, y] of [[-9, 4], [9, 5], [0, -10]]) ell(c, x, y, 1.6, 1.6, '#ef4444', false);
    },
    dryad(c, P) {
      ell(c, 0, 4, 14, 14, P.d, false);
      ell(c, 0, 0, 8.5, 10, '#fed7aa'); ell(c, 0, -5, 10.5, 7, P.a);
      for (const [x, y, r] of [[-9, -8, 0.6], [9, -8, -0.6], [0, -15, 0], [-5, -13, -0.3], [5, -13, 0.3]]) leaf(c, x, y, 0.7, r, P.b);
      eyes(c, P, 0, -1, 3.6, 1.7, 'cute'); c.strokeStyle = '#9f1239'; c.lineWidth = 1; c.beginPath(); c.moveTo(-2, 5); c.quadraticCurveTo(0, 7, 2, 5); c.stroke();
      ell(c, 0, -9, 2, 2, '#f472b6', false);
    },
    snake(c, P) {
      poly(c, [[0, -13], [10, -2], [6, 9], [0, 12], [-6, 9], [-10, -2]], P.a);
      poly(c, [[-3, 4], [3, 4], [2, 11], [-2, 11]], P.b, false);
      eyes(c, P, 0, -3, 5, 2.2, 'slit'); c.strokeStyle = '#be123c'; c.lineWidth = 1.3; c.beginPath();
      c.moveTo(0, 12); c.lineTo(0, 17); c.lineTo(-2.2, 20); c.moveTo(0, 17); c.lineTo(2.2, 20); c.stroke();
      c.strokeStyle = P.d; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-3, -8); c.lineTo(0, -4); c.lineTo(3, -8); c.stroke();
    },
    mermaid(c, P) {
      ell(c, 0, 6, 15, 16, P.a); ell(c, 0, 0, 8.5, 10, '#fecaca'); ell(c, 0, -5, 10, 6.5, P.a);
      poly(c, [[-4, -11], [0, -17], [4, -11]], '#fde047'); poly(c, [[-2, -10], [0, -14], [2, -10]], '#fff', false);
      eyes(c, P, 0, -1, 3.6, 1.7, 'cute'); c.strokeStyle = '#be123c'; c.lineWidth = 1; c.beginPath(); c.moveTo(-2, 5); c.quadraticCurveTo(0, 7, 2, 5); c.stroke();
      ell(c, -8, 3, 2, 3.5, P.b, true, 0.3); ell(c, 8, 3, 2, 3.5, P.b, true, -0.3);
    },
    mouse(c, P) {
      ell(c, -9, -8, 6, 6, P.a); ell(c, 9, -8, 6, 6, P.a); ell(c, -9, -8, 3.5, 3.5, P.b, false); ell(c, 9, -8, 3.5, 3.5, P.b, false);
      ell(c, 0, 1, 11, 10, P.a); ell(c, -7, 5, 3.4, 3.4, '#ef4444', false); ell(c, 7, 5, 3.4, 3.4, '#ef4444', false);
      ell(c, 0, 5, 5, 3.8, P.b, false); ell(c, 0, 3.5, 1.4, 1, '#111', false); eyes(c, P, 0, -2, 4.5, 2, 'cute');
      c.fillStyle = '#fff'; c.fillRect(-1.6, 5.5, 1.4, 2.4); c.fillRect(0.2, 5.5, 1.4, 2.4);
    },
    eagle(c, P) {
      poly(c, [[-4, -10], [0, -19], [4, -10]], P.d); poly(c, [[-8, -7], [-12, -15], [-3, -9]], P.d); poly(c, [[8, -7], [12, -15], [3, -9]], P.d);
      ell(c, 0, -1, 11, 10.5, '#f8fafc');
      poly(c, [[-9, -5], [0, -3], [9, -5], [11, -1], [-11, -1]], P.a, false);
      poly(c, [[-5, 2], [5, 2], [0, 14]], P.b); c.strokeStyle = OUT; c.beginPath(); c.moveTo(-5, 5); c.lineTo(5, 5); c.stroke();
      eyes(c, P, 0, -3.5, 6, 2, 'angry');
    },
    phoenix(c, P) {
      flame(c, 0, -14, 1.3, '#f97316', '#fde047'); flame(c, -7, -11, 0.9, '#ef4444', '#fb923c'); flame(c, 7, -11, 0.9, '#ef4444', '#fb923c');
      ell(c, 0, 0, 10, 9.5, P.a); poly(c, [[-4, 1], [4, 1], [0, 11]], '#fde047'); c.strokeStyle = OUT; c.beginPath(); c.moveTo(-4, 4); c.lineTo(4, 4); c.stroke();
      eyes(c, P, 0, -3, 5, 2, 'cute');
    },
    imp(c, P) {
      poly(c, [[-9, -5], [-17, -9], [-8, -1]], P.a); poly(c, [[9, -5], [17, -9], [8, -1]], P.a);
      poly(c, [[-6, -8], [-9, -17], [-2, -10]], '#fef3c7'); poly(c, [[6, -8], [9, -17], [2, -10]], '#fef3c7');
      ell(c, 0, 0, 10.5, 10, P.a); bolt(c, 0, -9, 0.45, '#fff');
      eyes(c, P, 0, -2, 4.6, 2.3, 'angry');
      c.beginPath(); c.moveTo(-6, 4); c.quadraticCurveTo(0, 12, 6, 4); c.fillStyle = '#450a0a'; c.fill(); c.lineWidth = 1; c.strokeStyle = OUT; c.stroke();
      teeth(c, 0, 4.4, 4, 3, 2.4);
    },
    oni(c, P) {
      for (const s of [-1, 1]) poly(c, [[s * 6, -9], [s * 11, -21], [s * 3, -11]], '#fef3c7');
      c.beginPath(); c.roundRect(-11, -10, 22, 22, 6); c.fillStyle = P.a; c.fill(); c.lineWidth = 1.1; c.strokeStyle = OUT; c.stroke();
      for (const s of [-1, 1]) ell(c, s * 12, 0, 2.6, 3.6, P.a, true);
      c.strokeStyle = '#111'; c.lineWidth = 2; c.beginPath(); c.moveTo(-9, -6); c.lineTo(-2, -3); c.moveTo(9, -6); c.lineTo(2, -3); c.stroke();
      eyes(c, P, 0, -1.5, 5, 2, 'glow');
      ell(c, 0, 7, 6.5, 3.2, '#450a0a', false); teeth(c, 0, 4.6, 5, 2.6, 2.5); poly(c, [[-5, 9.5], [-4, 6.5], [-3, 9.5]], '#fff', false); poly(c, [[5, 9.5], [4, 6.5], [3, 9.5]], '#fff', false);
      c.strokeStyle = P.e || '#fde047'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-3, -11); c.lineTo(0, -7); c.lineTo(3, -11); c.stroke();
    },
    ram(c, P) {
      c.lineCap = 'round';
      for (const s of [-1, 1]) {
        c.beginPath(); c.arc(s * 11, -2, 7.5, s > 0 ? -0.4 : Math.PI - 0.1, s > 0 ? Math.PI * 1.45 : Math.PI * -0.45, s < 0);
        c.lineWidth = 5.5; c.strokeStyle = OUT; c.stroke(); c.lineWidth = 3.6; c.strokeStyle = '#f5e1a4'; c.stroke();
      }
      ell(c, 0, -5, 9, 5.5, '#f1f5f9'); poly(c, [[-7, -3], [7, -3], [6, 7], [3, 13], [-3, 13], [-6, 7]], P.a);
      ell(c, 0, 12, 2.4, 1.5, '#111', false); eyes(c, P, 0, 0, 4.5, 1.8, 'slit'); bolt(c, 0, -7, 0.4);
    },
    owl(c, P) {
      poly(c, [[-10, -6], [-9, -17], [-3, -9]], P.d); poly(c, [[10, -6], [9, -17], [3, -9]], P.d);
      ell(c, 0, 0, 12.5, 11.5, P.a);
      ell(c, -5.5, -1, 5.5, 5.5, P.b); ell(c, 5.5, -1, 5.5, 5.5, P.b);
      for (const s of [-1, 1]) { ell(c, s * 5.5, -1, 3.6, 3.6, '#fde68a', false); ell(c, s * 5.5, -1, 1.8, 1.8, '#111', false); }
      poly(c, [[-2.2, 2], [2.2, 2], [0, 7.5]], '#f59e0b');
      c.strokeStyle = P.d; c.lineWidth = 1; c.beginPath(); c.moveTo(-3, 9); c.lineTo(-1, 11); c.moveTo(3, 9); c.lineTo(1, 11); c.stroke();
    },
    crystal(c, P) {
      poly(c, [[-4, -10], [0, -22], [4, -10]], P.b); poly(c, [[-9, -8], [-14, -17], [-4, -11]], P.b); poly(c, [[9, -8], [14, -17], [4, -11]], P.b);
      poly(c, [[-9, -9], [0, -12], [9, -9], [11, 3], [0, 13], [-11, 3]], P.a);
      poly(c, [[0, -12], [9, -9], [11, 3], [0, 3]], 'rgba(255,255,255,.2)', false); poly(c, [[-9, -9], [0, -12], [0, 3], [-11, 3]], 'rgba(0,0,0,.18)', false);
      eyes(c, P, 0, -3, 4.8, 2.1, 'glow');
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-5, 5); c.lineTo(0, 9); c.lineTo(5, 5); c.stroke();
    },
    bear(c, P) {
      ell(c, -9, -8, 5, 5, P.a); ell(c, 9, -8, 5, 5, P.a); ell(c, -9, -8, 2.5, 2.5, P.d, false); ell(c, 9, -8, 2.5, 2.5, P.d, false);
      ell(c, 0, 0, 13, 11.5, P.a); ell(c, 0, 5, 6.5, 5, P.b); ell(c, 0, 3, 2.4, 1.7, '#111', false);
      c.strokeStyle = '#111'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(0, 4.5); c.lineTo(0, 7); c.moveTo(-2.4, 8); c.quadraticCurveTo(0, 9.4, 2.4, 8); c.stroke();
      eyes(c, P, 0, -3, 5.2, 1.6, 'dot'); star(c, 0, -8, 2.6, '#fde047');
    },
    golem(c, P) {
      c.beginPath(); c.roundRect(-11, -10, 22, 21, 3); c.fillStyle = P.a; c.fill(); c.lineWidth = 1.1; c.strokeStyle = OUT; c.stroke();
      c.fillStyle = P.b; c.fillRect(-11, -10, 22, 5); c.fillRect(-11, 8, 22, 3);
      for (const [x, y] of [[-8, -7.5], [8, -7.5], [-8, 9.5], [8, 9.5]]) ell(c, x, y, 1, 1, '#1f2937', false);
      c.fillStyle = '#0f172a'; c.fillRect(-8, -2.5, 16, 4.5); eyes(c, P, 0, -0.3, 4, 1.7, 'glow');
      c.strokeStyle = '#111'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-5, 6.5); c.lineTo(5, 6.5); c.stroke();
    },
    imperator(c, P) {
      poly(c, [[-9, -9], [-9, -19], [-4.5, -13], [0, -21], [4.5, -13], [9, -19], [9, -9]], '#fbbf24');
      ell(c, 0, -13, 1.4, 1.4, '#ef4444', false); ell(c, -6, -11, 1, 1, '#38bdf8', false); ell(c, 6, -11, 1, 1, '#38bdf8', false);
      poly(c, [[-10, -9], [10, -9], [11, 3], [5, 12], [-5, 12], [-11, 3]], P.a);
      poly(c, [[-10, -9], [10, -9], [9, -2], [-9, -2]], '#1e1b4b', false); eyes(c, P, 0, -5.5, 4.5, 2, 'glow');
      c.strokeStyle = '#fbbf24'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-4, 7); c.quadraticCurveTo(0, 9.5, 4, 7); c.stroke();
      c.strokeStyle = P.b; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-6, 3); c.lineTo(-2, 5); c.moveTo(6, 3); c.lineTo(2, 5); c.stroke();
    },
    ghost(c, P) {
      c.beginPath(); c.moveTo(-11, 12); c.lineTo(-11, -2); c.bezierCurveTo(-11, -16, 11, -16, 11, -2); c.lineTo(11, 12);
      c.lineTo(7, 8.5); c.lineTo(3.5, 12); c.lineTo(0, 8.5); c.lineTo(-3.5, 12); c.lineTo(-7, 8.5); c.closePath();
      c.fillStyle = P.a; c.fill(); c.lineWidth = 1.1; c.strokeStyle = OUT; c.stroke();
      eyes(c, P, 0, -3, 4.6, 2.3, 'hollow'); ell(c, 0, 4, 2.6, 3, '#0b0614', false);
    },
    sphinxhead(c, P) {
      poly(c, [[-13, -8], [-9, -13], [9, -13], [13, -8], [14, 14], [8, 10], [8, -3], [-8, -3], [-8, 10], [-14, 14]], P.b);
      for (let i = -2; i <= 2; i++) { c.strokeStyle = P.a; c.lineWidth = 1.2; c.beginPath(); c.moveTo(i * 4, -13); c.lineTo(i * 4, -4); c.stroke(); }
      ell(c, 0, 0, 7, 8.5, '#d6a96b'); eyes(c, P, 0, -2, 3.2, 1.6, 'cute');
      poly(c, [[-2.4, -17], [0, -13.5], [2.4, -17]], '#ef4444'); ell(c, 0, 6, 2.2, 1.2, '#7c2d12', false);
    }
  };

  /* ---------- Corps génériques ---------- */
  const BODIES = {
    quad(c, P, o = {}) {
      const L = o.len || 18, H = o.h || 11, tl = o.tail === undefined ? 1 : o.tail;
      if (tl) limb(c, -L + 2, 0, -L - 12, -10, 5, P.a, -L - 6, 6);
      if (o.tailFx) o.tailFx(c, -L - 12, -10);
      limb(c, -L + 6, 8, -L + 6, 21, 5.5, P.d); limb(c, L - 12, 8, L - 12, 21, 5.5, P.d);
      ell(c, 0, 3, L + 3, H, P.a); ell(c, 2, 8, L - 4, H - 6, P.b, false);
      if (o.pattern) o.pattern(c);
      limb(c, -L + 12, 9, -L + 12, 22, 6, P.a); limb(c, L - 4, 9, L - 4, 22, 6, P.a);
      ell(c, -L + 12, 22.5, 4, 2.2, P.d); ell(c, L - 4, 22.5, 4, 2.2, P.d);
      return { hx: L + 5, hy: -5, hs: o.hs || 1 };
    },
    biped(c, P, o = {}) {
      const bw = o.bw || 11;
      if (o.tail) limb(c, -3, 14, -26, 18, 5, P.a, -16, 24);
      if (o.tailFx) o.tailFx(c, -26, 18);
      limb(c, -6, 14, -7, 29, 6, P.a); limb(c, 6, 14, 7, 29, 6, P.a);
      ell(c, -8, 30, 5, 2.4, P.d); ell(c, 8, 30, 5, 2.4, P.d);
      ell(c, 0, 5, bw, 14, P.a); ell(c, 0, 8, bw - 4.5, 10, P.b, false);
      if (o.pattern) o.pattern(c);
      limb(c, -bw + 1, -2, -bw - 8, 11, 4.5, P.a); limb(c, bw - 1, -2, bw + 8, 11, 4.5, P.a);
      if (o.arms) o.arms(c);
      return { hx: 0, hy: -17, hs: o.hs || 1 };
    },
    serpent(c, P, o = {}) {
      const pts = o.pts || [[-34, 22], [-24, 26], [-10, 18], [-6, 6], [8, -2], [14, -10], [10, -18]];
      curve(c, pts, o.w || 9, P.a);
      c.save(); c.lineCap = 'round'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; c.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); }
      c.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); c.setLineDash([2, 5]); c.lineWidth = (o.w || 9) * 0.4; c.strokeStyle = P.b; c.stroke(); c.restore();
      const l = pts[pts.length - 1];
      return { hx: l[0], hy: l[1] - 5, hs: o.hs || 1 };
    },
    bird(c, P, o = {}) {
      const wc = o.wing || P.b;
      limb(c, -4, 14, -5, 25, 2.4, '#f59e0b'); limb(c, 4, 14, 5, 25, 2.4, '#f59e0b');
      for (const s of [-1, 1]) poly(c, [[s * 3, 14], [s * 12, 27], [s * 6, 25], [s * 2, 24]], P.d, false);
      poly(c, [[-4, 12], [-16, 28], [-6, 24], [0, 28], [6, 24], [16, 28], [4, 12]], P.d);
      ell(c, 0, 5, 12, 13, P.a); ell(c, 0, 9, 8, 8, P.b, false);
      if (o.wings !== false) {
        poly(c, [[-9, 0], [-34, -10], [-30, 4], [-34, 14], [-24, 14], [-12, 16]], wc);
        poly(c, [[9, 0], [34, -10], [30, 4], [34, 14], [24, 14], [12, 16]], wc);
        c.strokeStyle = P.d; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-26, 0); c.lineTo(-26, 12); c.moveTo(-18, 2); c.lineTo(-19, 14); c.moveTo(26, 0); c.lineTo(26, 12); c.moveTo(18, 2); c.lineTo(19, 14); c.stroke();
      }
      return { hx: 0, hy: -12, hs: o.hs || 1 };
    },
    dragon(c, P, o = {}) {
      const wc = o.wing || P.d;
      // ailes
      for (const s of [-1, 1]) {
        poly(c, [[s * 2, -2], [s * 20, -28], [s * 30, -26], [s * 36, -12], [s * 26, -14], [s * 30, 0], [s * 18, -4], [s * 14, 8]], wc);
        c.strokeStyle = P.a; c.lineWidth = 1.1; c.beginPath(); c.moveTo(s * 4, 0); c.lineTo(s * 20, -26); c.moveTo(s * 8, 2); c.lineTo(s * 30, -12); c.stroke();
      }
      limb(c, -8, 14, -14, 20, 5, P.a, -16, 20); limb(c, -6, 8, -34, 18, 6, P.a, -22, 24);
      poly(c, [[-34, 14], [-42, 20], [-36, 22], [-31, 21]], P.b);
      limb(c, -9, 14, -9, 28, 6, P.d); limb(c, 9, 14, 9, 28, 6, P.a);
      ell(c, -9, 29, 5, 2.4, P.d); ell(c, 9, 29, 5, 2.4, P.d);
      ell(c, 0, 4, 12, 15, P.a); ell(c, 0, 7, 7, 12, P.b, false);
      if (o.crest) for (let i = 0; i < 4; i++) poly(c, [[-2.5, -6 + i * 6], [0, -10 + i * 6], [2.5, -6 + i * 6]], o.crest);
      limb(c, 0, -9, 0, -15, 6, P.a);
      return { hx: 0, hy: -22, hs: o.hs || 1 };
    },
    golem(c, P, o = {}) {
      limb(c, -7, 14, -7, 29, 8, P.d); limb(c, 7, 14, 7, 29, 8, P.d);
      ell(c, -7, 30, 6, 2.5, P.d); ell(c, 7, 30, 6, 2.5, P.d);
      c.beginPath(); c.roundRect(-14, -8, 28, 28, 5); c.fillStyle = P.a; c.fill(); c.lineWidth = 1.1; c.strokeStyle = OUT; c.stroke();
      c.fillStyle = P.b; c.fillRect(-9, -3, 18, 14);
      if (o.pattern) o.pattern(c);
      for (const s of [-1, 1]) { ell(c, s * 17, -4, 6.5, 6.5, P.a); limb(c, s * 19, -2, s * 24, 16, 8, P.a); ell(c, s * 24, 19, 6, 5, P.d); }
      return { hx: 0, hy: -18, hs: o.hs || 1 };
    }
  };

  /* ---------- Créatures sur mesure ---------- */
  const CUSTOM = {
    scorpion(c, P) {
      curve(c, [[-8, 12], [-24, 8], [-30, -6], [-22, -18], [-10, -20]], 7, P.a);
      poly(c, [[-12, -24], [-6, -20], [-12, -15]], '#fef3c7'); flame(c, -12, -27, 0.5);
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) limb(c, -4 + i * 7, 14, -8 + i * 8 + s * 0, 26, 2, P.d);
      ell(c, 4, 10, 17, 10, P.a); ell(c, 4, 12, 11, 6, P.b, false);
      for (let i = -1; i <= 1; i++) { c.strokeStyle = P.d; c.lineWidth = 1; c.beginPath(); c.moveTo(4 + i * 7, 3); c.lineTo(4 + i * 7, 16); c.stroke(); }
      limb(c, 16, 6, 30, -2, 3.5, P.a); limb(c, 16, 14, 30, 18, 3.5, P.a);
      poly(c, [[30, -2], [40, -8], [38, 2], [32, 4]], P.d); poly(c, [[30, 18], [40, 12], [40, 22], [33, 22]], P.d);
      ell(c, 20, 10, 6, 6, P.a); eyes(c, P, 20, 8, 2.6, 1.5, 'glow');
    },
    mantis(c, P) {
      limb(c, 0, 16, -12, 28, 3, P.d); limb(c, 0, 16, 12, 28, 3, P.d); limb(c, -2, 10, -20, 22, 3, P.d); limb(c, 2, 10, 20, 22, 3, P.d);
      poly(c, [[-4, 8], [-24, 4], [-30, 14], [-6, 16]], 'rgba(187,247,208,.55)'); poly(c, [[4, 8], [24, 4], [30, 14], [6, 16]], 'rgba(187,247,208,.55)');
      ell(c, 0, 8, 8, 14, P.a, true, 0.15); ell(c, 0, 10, 4.5, 9, P.b, false);
      for (const s of [-1, 1]) { limb(c, s * 6, -2, s * 20, -8, 3.5, P.a, s * 16, 0); limb(c, s * 20, -8, s * 28, -22, 3, P.a); for (let i = 0; i < 3; i++) poly(c, [[s * (22 + i * 2), -10 - i * 4], [s * (17 + i * 2), -11 - i * 4], [s * (21 + i * 2), -13 - i * 4]], '#fef3c7', false); }
      poly(c, [[-10, -22], [10, -22], [5, -8], [-5, -8]], P.a); poly(c, [[-5, -8], [5, -8], [0, -3]], P.b);
      ell(c, -6, -17, 3.6, 4.6, '#fde047'); ell(c, 6, -17, 3.6, 4.6, '#fde047'); ell(c, -6, -17, 1.4, 2, '#111', false); ell(c, 6, -17, 1.4, 2, '#111', false);
      c.strokeStyle = P.d; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-3, -22); c.quadraticCurveTo(-8, -30, -14, -29); c.moveTo(3, -22); c.quadraticCurveTo(8, -30, 14, -29); c.stroke();
    },
    mushroom(c, P) {
      limb(c, -3, 18, -10, 28, 3, P.d); limb(c, 3, 18, 10, 28, 3, P.d);
      ell(c, 0, 12, 9, 13, '#fef3c7'); ell(c, 0, 14, 5, 9, '#fde68a', false);
      eyes(c, P, 0, 10, 4, 1.8, 'cute'); ell(c, -6, 14, 2, 1.2, '#fda4af', false); ell(c, 6, 14, 2, 1.2, '#fda4af', false);
      c.beginPath(); c.arc(0, 2, 24, Math.PI, 0); c.quadraticCurveTo(0, 8, -24, 2); c.fillStyle = P.a; c.fill(); c.lineWidth = 1.1; c.strokeStyle = OUT; c.stroke();
      for (const [x, y, r] of [[-12, -8, 4.5], [5, -14, 5], [14, -4, 3.5], [-2, -3, 3], [-18, 0, 2.5]]) ell(c, x, y, r, r, P.b, false);
      for (let i = 0; i < 4; i++) ell(c, -22 + i * 15, 24 - (i % 2) * 4, 1.4, 1.4, 'rgba(255,255,255,.65)', false);
    },
    flytrap(c, P) {
      limb(c, 0, 30, 0, 6, 5, P.d); leaf(c, 3, 26, 1.3, 0.9, P.d); leaf(c, -3, 22, 1.2, -0.9, P.d);
      c.beginPath(); c.ellipse(0, -4, 19, 15, 0, 0, TAU); c.fillStyle = '#7f1d1d'; c.fill(); c.lineWidth = 1.1; c.strokeStyle = OUT; c.stroke();
      c.beginPath(); c.moveTo(-22, -4); c.bezierCurveTo(-24, -26, 24, -26, 22, -4); c.bezierCurveTo(14, -14, -14, -14, -22, -4); c.fillStyle = P.a; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-22, -2); c.bezierCurveTo(-16, 18, 16, 18, 22, -2); c.bezierCurveTo(12, 6, -12, 6, -22, -2); c.fillStyle = P.b; c.fill(); c.stroke();
      for (let i = 0; i < 7; i++) { const tx = -17 + i * 5.7; poly(c, [[tx - 2, -5 - Math.abs(i - 3) * 0.2], [tx, 2], [tx + 2, -5 - Math.abs(i - 3) * 0.2]], '#fff', false); poly(c, [[tx - 2, 1], [tx, -5], [tx + 2, 1]], '#fff', false); }
      ell(c, -7, -13, 1.9, 1.9, P.e || '#fde047'); ell(c, 7, -13, 1.9, 1.9, P.e || '#fde047');
      ell(c, 0, -1, 5, 3, '#fb7185', false);
    },
    caterpillar(c, P) {
      for (let i = 0; i < 5; i++) { const x = -26 + i * 9, y = 14 - Math.sin(i * 0.9) * 7; limb(c, x, y + 5, x, y + 14, 2.2, P.d); ell(c, x, y, 8.5, 8.5, i % 2 ? P.b : P.a); }
      const hx = 20, hy = 4;
      ell(c, hx, hy, 11, 10.5, P.a); limb(c, hx - 4, hy - 9, hx - 8, hy - 18, 1.6, P.d); ell(c, hx - 8, hy - 19, 2, 2, '#ef4444'); limb(c, hx + 4, hy - 9, hx + 8, hy - 18, 1.6, P.d); ell(c, hx + 8, hy - 19, 2, 2, '#ef4444');
      eyes(c, P, hx, hy - 2, 4.6, 2.6, 'cute'); c.strokeStyle = '#111'; c.lineWidth = 1; c.beginPath(); c.arc(hx, hy + 3, 3, 0.2, Math.PI - 0.2); c.stroke();
      ell(c, hx - 7, hy + 4, 2, 1.3, '#fda4af', false); ell(c, hx + 7, hy + 4, 2, 1.3, '#fda4af', false);
    },
    butterfly(c, P) {
      for (const s of [-1, 1]) {
        poly(c, [[s * 3, 0], [s * 30, -22], [s * 40, -6], [s * 22, 8]], P.a); poly(c, [[s * 3, 4], [s * 24, 8], [s * 30, 24], [s * 6, 16]], P.b);
        ell(c, s * 25, -9, 4, 4, '#fff', true); ell(c, s * 25, -9, 2, 2, '#4c1d95', false); ell(c, s * 20, 14, 3, 3, '#fff', false);
      }
      ell(c, 0, 8, 3.5, 15, P.d); for (let i = 0; i < 4; i++) { c.strokeStyle = P.b; c.lineWidth = 1; c.beginPath(); c.moveTo(-3.3, 2 + i * 4); c.lineTo(3.3, 2 + i * 4); c.stroke(); }
      ell(c, 0, -10, 6.5, 6.5, P.d); eyes(c, P, 0, -10.5, 3, 1.8, 'glow');
      c.strokeStyle = P.d; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-2, -15); c.quadraticCurveTo(-6, -24, -12, -22); c.moveTo(2, -15); c.quadraticCurveTo(6, -24, 12, -22); c.stroke(); ell(c, -12, -22, 1.6, 1.6, P.b, false); ell(c, 12, -22, 1.6, 1.6, P.b, false);
    },
    turtle(c, P) {
      for (const [x, y] of [[-17, 18], [14, 18]]) { ell(c, x, y, 5.5, 7, P.d); }
      limb(c, -24, 6, -34, 12, 4, P.d);
      ell(c, 0, 8, 26, 20, P.b); c.beginPath(); c.ellipse(0, 6, 25, 19, 0, Math.PI, 0); c.closePath(); c.fillStyle = P.a; c.fill(); c.lineWidth = 1.1; c.strokeStyle = OUT; c.stroke();
      c.strokeStyle = P.d; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-8, -12); c.lineTo(-12, 6); c.moveTo(8, -12); c.lineTo(12, 6); c.moveTo(-18, -3); c.lineTo(18, -3); c.moveTo(0, -13); c.lineTo(0, 6); c.stroke();
      ell(c, 0, -5, 5, 4, 'rgba(255,255,255,.18)', false);
      ell(c, 26, 3, 11, 9.5, P.b); eyes(c, P, 28, 0, 4.2, 2.1, 'cute'); c.strokeStyle = '#111'; c.lineWidth = 1; c.beginPath(); c.moveTo(24, 8); c.quadraticCurveTo(30, 11, 35, 7); c.stroke();
      ell(c, 22, 20, 5, 6, P.b);
    },
    crab(c, P) {
      for (let i = 0; i < 3; i++) { limb(c, -10 - i * 2, 12, -26 - i * 3, 14 + i * 4, 2.5, P.d, -20, 10 + i * 2); limb(c, 10 + i * 2, 12, 26 + i * 3, 14 + i * 4, 2.5, P.d, 20, 10 + i * 2); }
      for (const s of [-1, 1]) {
        limb(c, s * 12, 2, s * 26, -8, 4.5, P.a, s * 24, 4); ell(c, s * 30, -14, 9, 8, P.a, true, s * 0.4);
        poly(c, [[s * 36, -18], [s * 42, -26], [s * 38, -12]], P.b); poly(c, [[s * 30, -18], [s * 32, -28], [s * 36, -17]], P.b);
      }
      ell(c, 0, 10, 20, 13, P.a); ell(c, 0, 13, 13, 7, P.b, false);
      for (let i = -2; i <= 2; i++) ell(c, i * 5, 3 + Math.abs(i) * 0.6, 1, 1, P.d, false);
      limb(c, -5, -2, -6, -9, 2, P.d); limb(c, 5, -2, 6, -9, 2, P.d); ell(c, -6, -11, 3, 3, '#fff'); ell(c, 6, -11, 3, 3, '#fff'); ell(c, -6, -11, 1.3, 1.3, '#111', false); ell(c, 6, -11, 1.3, 1.3, '#111', false);
      c.strokeStyle = '#111'; c.lineWidth = 1; c.beginPath(); c.moveTo(-5, 14); c.quadraticCurveTo(0, 18, 5, 14); c.stroke();
    },
    nautilus(c, P) {
      for (let i = 0; i < 6; i++) limb(c, -6 + i * 3, 16, -12 + i * 5, 28, 2.2, P.b, -10 + i * 5, 24);
      ell(c, -4, 6, 21, 21, P.a); c.save(); c.beginPath(); c.arc(-4, 6, 21, 0, TAU); c.clip();
      c.strokeStyle = P.d; c.lineWidth = 1.5; c.beginPath(); c.arc(-4, 6, 3, 0, TAU * 0.9); c.moveTo(-4, 6);
      for (let t = 0; t < 4.2 * Math.PI; t += 0.2) c.lineTo(-4 + Math.cos(t) * (2 + t * 1.5), 6 + Math.sin(t) * (2 + t * 1.5)); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-4, 6); c.lineTo(-4 + Math.cos(i * 1.05) * 22, 6 + Math.sin(i * 1.05) * 22); c.stroke(); }
      c.restore();
      ell(c, 14, 14, 11, 9, P.b); eyes(c, P, 16, 12, 3.4, 2, 'round'); limb(c, 8, 20, 4, 27, 2, P.b);
    },
    dolphin(c, P) {
      poly(c, [[-26, 6], [-40, -6], [-34, 4], [-40, 16], [-24, 12]], P.a);
      poly(c, [[-4, -14], [2, -26], [8, -12]], P.a);
      c.beginPath(); c.moveTo(-26, 8); c.bezierCurveTo(-18, -18, 12, -18, 26, -2); c.lineTo(40, 0); c.quadraticCurveTo(42, 5, 36, 6); c.lineTo(26, 8);
      c.bezierCurveTo(14, 22, -14, 22, -26, 8); c.fillStyle = P.a; c.fill(); c.lineWidth = 1.1; c.strokeStyle = OUT; c.stroke();
      c.beginPath(); c.moveTo(-22, 10); c.bezierCurveTo(-8, 22, 14, 20, 26, 8); c.lineTo(36, 6); c.bezierCurveTo(22, 13, 8, 12, -22, 10); c.fillStyle = P.b; c.fill();
      poly(c, [[-2, 10], [6, 22], [10, 11]], P.d); eyes(c, P, 20, -2, 0, 2, 'cute'); c.fillStyle = P.b; for (const [x, y] of [[-8, 0], [0, 4], [-14, 6]]) ell(c, x, y, 1.4, 1.4, P.b, false);
    },
    seahorse(c, P) {
      curve(c, [[-2, 30], [-14, 26], [-16, 14], [-6, 10], [0, 0], [-2, -10]], 8, P.a);
      c.strokeStyle = P.b; c.lineWidth = 1.4; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-8 + i * 0.5, 10 - i * 4.4); c.lineTo(-1 + i * 0.5, 10 - i * 4.4); c.stroke(); }
      poly(c, [[-4, -2], [-16, -6], [-12, 8]], P.b); ell(c, 0, -14, 10, 11, P.a);
      c.beginPath(); c.moveTo(7, -14); c.lineTo(26, -11); c.quadraticCurveTo(28, -8, 25, -7); c.lineTo(8, -7); c.fillStyle = P.a; c.fill(); c.lineWidth = 1.1; c.strokeStyle = OUT; c.stroke();
      poly(c, [[-4, -24], [-1, -33], [3, -25], [6, -31], [8, -22]], P.b); eyes(c, P, 2, -16, 0, 2.3, 'cute');
      ell(c, -3, -10, 2.4, 1.6, '#fda4af', false);
    },
    jellyfish(c, P) {
      for (let i = 0; i < 5; i++) { const x = -14 + i * 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, 8); c.bezierCurveTo(x - 6, 16, x + 6, 22, x - 2, 30); c.lineWidth = 3; c.strokeStyle = P.b; c.stroke(); }
      c.beginPath(); c.moveTo(-24, 8); c.bezierCurveTo(-26, -28, 26, -28, 24, 8); c.quadraticCurveTo(16, 4, 8, 9); c.quadraticCurveTo(0, 4, -8, 9); c.quadraticCurveTo(-16, 4, -24, 8);
      c.fillStyle = P.a; c.globalAlpha = 0.9; c.fill(); c.globalAlpha = 1; c.lineWidth = 1.1; c.strokeStyle = OUT; c.stroke();
      ell(c, -8, -12, 7, 3.5, 'rgba(255,255,255,.35)', false, -0.4);
      for (const [x, y] of [[8, -10], [14, -2], [-2, -4]]) ell(c, x, y, 1.8, 1.8, P.e || '#f0abfc', false);
      eyes(c, P, 0, -2, 7, 2.2, 'cute'); c.strokeStyle = '#111'; c.lineWidth = 1; c.beginPath(); c.arc(0, 0, 2.2, 0.2, Math.PI - 0.2); c.stroke();
    },
    shark(c, P) {
      poly(c, [[-26, 6], [-42, -8], [-36, 6], [-42, 20], [-24, 12]], P.a); poly(c, [[-4, -9], [4, -26], [12, -9]], P.a);
      c.beginPath(); c.moveTo(-26, 8); c.bezierCurveTo(-14, -16, 18, -16, 32, -2); c.quadraticCurveTo(40, 2, 40, 6); c.lineTo(30, 10);
      c.bezierCurveTo(14, 22, -14, 22, -26, 8); c.fillStyle = P.a; c.fill(); c.lineWidth = 1.1; c.strokeStyle = OUT; c.stroke();
      c.beginPath(); c.moveTo(-20, 11); c.bezierCurveTo(-4, 21, 16, 20, 30, 10); c.bezierCurveTo(14, 14, -4, 14, -20, 11); c.fillStyle = P.b; c.fill();
      poly(c, [[4, 11], [14, 24], [16, 12]], P.d);
      c.strokeStyle = '#111'; c.lineWidth = 1; c.beginPath(); c.moveTo(22, 8); c.lineTo(38, 7); c.stroke(); teeth(c, 29, 8, 5, 2.6, 2.8);
      for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(14 - i * 2, 0); c.lineTo(12 - i * 2, 6); c.stroke(); }
      eyes(c, P, 26, 0, 0, 2, 'angry');
    },
    octopus(c, P) {
      for (let i = 0; i < 6; i++) { const x = -16 + i * 6.4; curve(c, [[x, 10], [x + (i % 2 ? 6 : -6), 20], [x + (i % 2 ? -4 : 4), 28], [x + (i % 2 ? 5 : -5), 33]], 4.2, P.a); ell(c, x + (i % 2 ? 5 : -5), 33, 1.6, 1.6, P.b, false); }
      c.beginPath(); c.ellipse(0, -6, 19, 21, 0, 0, TAU); c.fillStyle = P.a; c.fill(); c.lineWidth = 1.1; c.strokeStyle = OUT; c.stroke();
      ell(c, -7, -16, 5, 3, 'rgba(255,255,255,.3)', false, -0.5);
      for (const [x, y] of [[8, -14], [12, -5], [-12, -4]]) ell(c, x, y, 2, 2, P.b, false);
      eyes(c, P, 0, -2, 7, 3.6, 'round'); c.strokeStyle = '#111'; c.lineWidth = 1; c.beginPath(); c.arc(0, 4, 3, 0.3, Math.PI - 0.3); c.stroke();
      c.strokeStyle = P.d; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-10, -4); c.lineTo(-4, -6); c.moveTo(10, -4); c.lineTo(4, -6); c.stroke();
    },
    magnet(c, P) {
      limb(c, -6, 20, -8, 30, 4, P.d); limb(c, 6, 20, 8, 30, 4, P.d);
      c.lineCap = 'butt'; c.beginPath(); c.arc(0, 2, 18, Math.PI, 0); c.lineTo(18, 20); c.lineTo(8, 20); c.lineTo(8, 4); c.arc(0, 4, 8, 0, Math.PI, true); c.lineTo(-8, 20); c.lineTo(-18, 20); c.closePath();
      c.fillStyle = P.a; c.fill(); c.lineWidth = 1.1; c.strokeStyle = OUT; c.stroke();
      poly(c, [[-18, 14], [-8, 14], [-8, 20], [-18, 20]], '#e5e7eb'); poly(c, [[18, 14], [8, 14], [8, 20], [18, 20]], '#e5e7eb');
      c.fillStyle = '#ef4444'; c.fillRect(-18, 8, 10, 6); c.fillStyle = '#38bdf8'; c.fillRect(8, 8, 10, 6);
      eyes(c, P, 0, -8, 5.5, 2.6, 'angry'); bolt(c, -26, -2, 0.8); bolt(c, 26, -2, 0.8);
      c.strokeStyle = '#fde047'; c.lineWidth = 1; c.setLineDash([2, 3]); c.beginPath(); c.arc(0, 4, 27, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.setLineDash([]);
    },
    sheep(c, P) {
      limb(c, -9, 18, -9, 30, 4.5, P.d); limb(c, 9, 18, 9, 30, 4.5, P.d);
      for (const [x, y, r] of [[-12, 8, 11], [0, 4, 12], [12, 8, 11], [-6, 14, 9], [7, 14, 9], [0, 14, 8]]) ell(c, x, y, r, r, '#f8fafc');
      for (const [x, y] of [[-10, 2], [8, 0], [-2, 10]]) bolt(c, x, y, 0.35, '#fde047');
      ell(c, 0, -10, 9, 9.5, P.a); ell(c, -10, -10, 4, 2.2, P.a, true, 0.3); ell(c, 10, -10, 4, 2.2, P.a, true, -0.3);
      ell(c, 0, -17, 7, 3.5, '#f8fafc'); eyes(c, P, 0, -10, 4, 1.7, 'cute'); ell(c, 0, -5, 3, 2, P.b, false); ell(c, 0, -5.5, 1.2, 0.8, '#111', false);
    },
    ghostbody(c, P) {
      c.save(); c.globalAlpha = 0.9;
      c.beginPath(); c.moveTo(-18, 28); c.bezierCurveTo(-26, 0, -22, -22, 0, -22); c.bezierCurveTo(22, -22, 26, 0, 18, 28);
      c.lineTo(11, 21); c.lineTo(5, 29); c.lineTo(0, 21); c.lineTo(-5, 29); c.lineTo(-11, 21); c.closePath();
      c.fillStyle = P.a; c.fill(); c.lineWidth = 1.1; c.strokeStyle = OUT; c.stroke(); c.restore();
      limb(c, -18, 0, -32, -8, 4, P.a); limb(c, 18, 0, 32, -8, 4, P.a);
      ell(c, -34, -9, 4, 4, P.b); ell(c, 34, -9, 4, 4, P.b);
      eyes(c, P, 0, -7, 7, 4, 'hollow'); ell(c, 0, 7, 3.4, 4.6, '#0b0614', false);
      ell(c, -10, 2, 3, 1.8, 'rgba(244,114,182,.5)', false); ell(c, 10, 2, 3, 1.8, 'rgba(244,114,182,.5)', false);
    },
    bat(c, P) {
      for (const s of [-1, 1]) {
        poly(c, [[s * 5, -4], [s * 22, -22], [s * 28, -10], [s * 38, -16], [s * 36, 4], [s * 28, 0], [s * 22, 12], [s * 12, 4], [s * 8, 12]], P.d);
        c.strokeStyle = P.a; c.lineWidth = 1; c.beginPath(); c.moveTo(s * 5, -2); c.lineTo(s * 38, -16); c.moveTo(s * 7, 0); c.lineTo(s * 28, 0); c.moveTo(s * 8, 2); c.lineTo(s * 22, 12); c.stroke();
      }
      limb(c, -4, 14, -6, 24, 2.4, P.d); limb(c, 4, 14, 6, 24, 2.4, P.d);
      ell(c, 0, 4, 9, 13, P.a); ell(c, 0, 7, 5.5, 9, P.b, false);
      poly(c, [[-7, -8], [-10, -26], [-1, -12]], P.a); poly(c, [[7, -8], [10, -26], [1, -12]], P.a);
      poly(c, [[-6, -10], [-8, -21], [-2, -12]], '#f9a8d4', false); poly(c, [[6, -10], [8, -21], [2, -12]], '#f9a8d4', false);
      ell(c, 0, -8, 8.5, 7.5, P.a); eyes(c, P, 0, -9, 3.4, 1.9, 'glow');
      ell(c, 0, -5, 1.2, 0.9, '#111', false); teeth(c, 0, -3.5, 2, 3.4, 2.4);
    },
    sphinx(c, P) {
      for (const s of [-1, 1]) poly(c, [[s * 8, -6], [s * 36, -26], [s * 34, -8], [s * 22, 2]], P.d);
      poly(c, [[-40, 22], [-30, 4], [-6, 2], [10, 4], [28, 6], [36, 22]], P.a); poly(c, [[-40, 22], [-30, 12], [-26, 22]], P.d);
      limb(c, 26, 12, 40, 20, 6, P.a); limb(c, 20, 16, 34, 24, 6, P.b);
      limb(c, -36, 22, -46, 12, 3.5, P.a); curve(c, [[-34, 18], [-44, 24], [-48, 16]], 3, P.a);
      for (let i = 0; i < 3; i++) { c.strokeStyle = P.d; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-20 + i * 14, 6); c.lineTo(-22 + i * 14, 18); c.stroke(); }
      c.save(); c.translate(10, -8); c.scale(1.1, 1.1); HEADS.sphinxhead(c, P); c.restore();
    },
    mermaidbody(c, P) {
      curve(c, [[-2, 14], [-6, 24], [-16, 30], [-26, 26]], 9, P.b); poly(c, [[-26, 26], [-38, 20], [-34, 30], [-40, 34], [-26, 32]], P.b);
      curve(c, [[2, 14], [8, 24], [18, 28], [28, 24]], 7, P.b); poly(c, [[28, 24], [38, 17], [34, 28], [41, 31], [27, 31]], P.b);
      ell(c, 0, 4, 11, 14, '#fecaca'); poly(c, [[-11, 4], [-8, -4], [8, -4], [11, 4], [10, 14], [-10, 14]], P.a, false);
      limb(c, -10, 0, -22, 8, 4, '#fecaca'); limb(c, 10, 0, 22, 8, 4, '#fecaca');
      ell(c, 0, 10, 12, 7, P.b, false);
    }
  };

  /* ---------- Table des créatures ---------- */
  const SPEC = {
    // Ignis
    ig_salamandrax: { body: 'quad', head: 'lizard', pal: ['#f97316', '#fde68a', '#9a3412'], opt: { len: 15, hs: 1.05, tailFx: (c, x, y) => flame(c, x, y - 4, 1.2) } },
    ig_ignisaur: { body: 'biped', head: 'dragon', pal: ['#dc2626', '#fbbf24', '#7f1d1d'], opt: { tail: true, hs: 0.95, bw: 12, tailFx: (c, x, y) => flame(c, x - 2, y - 4, 1.4) }, ex: ['spikes'] },
    ig_pyrodraco: { body: 'dragon', head: 'dragon', pal: ['#b91c1c', '#fb923c', '#450a0a'], opt: { wing: '#f97316', crest: '#fde047' }, ex: ['embers'] },
    ig_vulcanochs: { body: 'quad', head: 'bull', pal: ['#57534e', '#a8a29e', '#292524'], opt: { len: 20, h: 12, hs: 1.1, pattern: c => { c.strokeStyle = '#f97316'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-14, -2); c.lineTo(-8, 4); c.lineTo(-12, 10); c.moveTo(4, -6); c.lineTo(10, 2); c.lineTo(6, 8); c.stroke(); } }, ex: ['embers'] },
    ig_cineraptor: { body: 'biped', head: 'raptor', pal: ['#78716c', '#fcd34d', '#44403c'], opt: { tail: true, hs: 1.05 }, ex: ['ash'] },
    ig_flammifer: { body: 'quad', head: 'fox', pal: ['#fb923c', '#fff7ed', '#9a3412'], opt: { len: 14, hs: 1.05, tailFx: (c, x, y) => { flame(c, x - 2, y - 6, 1.7, '#ef4444', '#fde047'); } } },
    ig_pyrotigris: { body: 'quad', head: 'cat', pal: ['#ea580c', '#fef3c7', '#431407'], opt: { len: 21, h: 12, hs: 1.15, pattern: c => { c.strokeStyle = '#431407'; c.lineWidth = 2; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 8, -8); c.lineTo(i * 8 + 3, 2); c.stroke(); } } }, ex: ['embers'] },
    ig_phoenixsolis: { body: 'bird', head: 'phoenix', pal: ['#ef4444', '#fbbf24', '#7f1d1d'], opt: { wing: '#f97316', hs: 1.1 }, ex: ['sun', 'embers'] },
    ig_magmacanis: { body: 'quad', head: 'hound', pal: ['#44403c', '#f97316', '#1c1917'], opt: { len: 18, hs: 1.05, pattern: c => { c.strokeStyle = '#fb923c'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-10, -4); c.lineTo(-4, 2); c.lineTo(-9, 9); c.moveTo(6, -5); c.lineTo(12, 3); c.stroke(); } }, ex: ['embers'] },
    ig_scorpyrus: { custom: 'scorpion', pal: ['#b45309', '#fcd34d', '#431407'], ex: ['embers'] },
    // Natura
    na_bulbosauris: { body: 'quad', head: 'toad', pal: ['#4ade80', '#bbf7d0', '#166534'], opt: { len: 15, hs: 1.05, tail: 0, pattern: c => { for (const [x, y] of [[-8, -2], [2, 0], [-2, 6]]) ell(c, x, y, 2, 2, '#15803d', false); ell(c, -2, -12, 11, 8, '#16a34a'); leaf(c, -2, -17, 1.2, 0, '#22c55e'); leaf(c, -8, -15, 1, -0.7, '#4ade80'); leaf(c, 4, -15, 1, 0.7, '#4ade80'); } } },
    na_floramantis: { custom: 'mantis', pal: ['#16a34a', '#bbf7d0', '#14532d'], ex: ['petals'] },
    na_arborius: { body: 'golem', head: 'treant', pal: ['#92400e', '#78350f', '#451a03'], opt: { hs: 1.1, pattern: c => { c.strokeStyle = '#451a03'; c.lineWidth = 1; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-6 + i * 6, -2); c.lineTo(-6 + i * 6, 10); c.stroke(); } leaf(c, -4, 4, 1, -0.8, '#22c55e'); leaf(c, 6, 8, 1, 0.8, '#4ade80'); } }, ex: ['petals'] },
    na_sylvaceros: { body: 'quad', head: 'stag', pal: ['#a16207', '#fde68a', '#713f12'], opt: { len: 19, h: 11, hs: 1.05, pattern: c => { for (const [x, y] of [[-8, -4], [0, -6], [8, -3], [-4, 2]]) ell(c, x, y, 1.6, 1.6, '#fef3c7', false); } }, ex: ['petals'] },
    na_bramblex: { body: 'golem', head: 'bramble', pal: ['#65a30d', '#a3e635', '#3f6212'], opt: { hs: 1.05, pattern: c => { for (const [x, y] of [[-9, -4], [9, -2], [-4, 8], [6, 9], [0, 2]]) { poly(c, [[x - 2, y + 2], [x, y - 4], [x + 2, y + 2]], '#a16207'); } } } },
    na_muscora: { custom: 'mushroom', pal: ['#dc2626', '#fef3c7', '#7f1d1d'], ex: ['spores'] },
    na_veneflora: { custom: 'flytrap', pal: ['#16a34a', '#facc15', '#14532d'], ex: ['spores'] },
    na_dryadex: { body: 'biped', head: 'dryad', pal: ['#4d7c0f', '#86efac', '#14532d'], opt: { hs: 1.05, bw: 10, pattern: c => { leaf(c, -5, 8, 1, 2.2, '#4ade80'); leaf(c, 5, 12, 1, 4, '#22c55e'); leaf(c, 0, 15, 1, 3.1, '#86efac'); } }, ex: ['petals'] },
    na_larvula: { custom: 'caterpillar', pal: ['#84cc16', '#d9f99d', '#3f6212'] },
    na_lepidopta: { custom: 'butterfly', pal: ['#34d399', '#fde047', '#064e3b'], ex: ['spores'] },
    // Aqua
    aq_testudina: { custom: 'turtle', pal: ['#0ea5e9', '#fde68a', '#075985'], ex: ['bubbles'] },
    aq_crustalex: { custom: 'crab', pal: ['#f43f5e', '#fecdd3', '#881337'], ex: ['bubbles'] },
    aq_leviathanus: { body: 'serpent', head: 'seadragon', pal: ['#1d4ed8', '#7dd3fc', '#172554'], opt: { w: 12, hs: 1.25, pts: [[-40, 24], [-26, 28], [-12, 20], [-10, 6], [6, -2], [14, -12], [10, -20]] }, ex: ['bubbles', 'waves'] },
    aq_nautilux: { custom: 'nautilus', pal: ['#fda4af', '#fef3c7', '#9f1239'], ex: ['bubbles'] },
    aq_delphinor: { custom: 'dolphin', pal: ['#38bdf8', '#e0f2fe', '#0c4a6e'], ex: ['waves'] },
    aq_corallia: { custom: 'seahorse', pal: ['#fb7185', '#fed7aa', '#9f1239'], ex: ['bubbles'] },
    aq_hydroserpens: { body: 'serpent', head: 'snake', pal: ['#06b6d4', '#cffafe', '#155e75'], opt: { w: 9, hs: 1.05 }, ex: ['bubbles', 'waves'] },
    aq_undina: { custom: 'mermaidbody', head: 'mermaid', pal: ['#0891b2', '#2dd4bf', '#134e4a'], headPos: [0, -14, 1.05], ex: ['bubbles'] },
    aq_medusalis: { custom: 'jellyfish', pal: ['#c084fc', '#f0abfc', '#581c87'], ex: ['bubbles'] },
    aq_squalus: { custom: 'shark', pal: ['#64748b', '#f1f5f9', '#1e293b'], ex: ['waves'] },
    aq_octopina: { custom: 'octopus', pal: ['#a855f7', '#e9d5ff', '#581c87'], ex: ['bubbles'] },
    // Fulmen
    fu_fulmimys: { body: 'biped', head: 'mouse', pal: ['#facc15', '#fef9c3', '#a16207'], opt: { hs: 1.2, bw: 8, tail: true, tailFx: (c, x, y) => bolt(c, x - 4, y - 2, 1.1) }, ex: ['sparks'] },
    fu_voltcanis: { body: 'quad', head: 'wolf', pal: ['#fbbf24', '#fffbeb', '#78350f'], opt: { len: 18, hs: 1.1, tailFx: (c, x, y) => bolt(c, x - 2, y - 4, 1.2) }, ex: ['sparks'] },
    fu_fulgurdraco: { body: 'dragon', head: 'dragon', pal: ['#eab308', '#fef9c3', '#713f12'], opt: { wing: '#facc15', crest: '#fff' }, ex: ['sparks', 'bolts'] },
    fu_magnetor: { custom: 'magnet', pal: ['#94a3b8', '#e2e8f0', '#334155'], ex: ['sparks'] },
    fu_tonitrux: { body: 'bird', head: 'eagle', pal: ['#ca8a04', '#fef3c7', '#422006'], opt: { wing: '#fbbf24', hs: 1.15 }, ex: ['bolts'] },
    fu_sparkimp: { body: 'biped', head: 'imp', pal: ['#fde047', '#fef9c3', '#a16207'], opt: { hs: 1.1, bw: 8, tail: true, tailFx: (c, x, y) => poly(c, [[x, y - 5], [x - 7, y], [x, y + 5]], '#fde047') }, ex: ['sparks'] },
    fu_electraurus: { body: 'golem', head: 'minotaur', pal: ['#b45309', '#fcd34d', '#451a03'], opt: { hs: 1.1, pattern: c => { bolt(c, 0, 4, 1.4); } }, ex: ['sparks'] },
    fu_raijinox: { body: 'biped', head: 'oni', pal: ['#6366f1', '#fde047', '#312e81'], opt: { hs: 1.15, bw: 13, pattern: c => { c.strokeStyle = '#fde047'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 4, 8, 0, TAU); c.stroke(); bolt(c, 0, 4, 0.7); } }, ex: ['bolts', 'sparks'] },
    fu_felitonus: { body: 'quad', head: 'lion', pal: ['#f59e0b', '#fde68a', '#78350f'], opt: { len: 20, h: 12, hs: 1.0, tailFx: (c, x, y) => bolt(c, x - 2, y - 4, 1.0) }, ex: ['sparks'] },
    fu_ovibolt: { custom: 'sheep', pal: ['#facc15', '#fef9c3', '#78350f'], ex: ['sparks'] },
    fu_ovifulgur: { body: 'quad', head: 'ram', pal: ['#d6d3d1', '#fef9c3', '#57534e'], opt: { len: 20, h: 13, hs: 1.15, pattern: c => { for (const [x, y] of [[-10, -4], [-2, -7], [8, -4], [-6, 2], [4, 2]]) ell(c, x, y, 4.5, 4, '#f8fafc', false); } }, ex: ['bolts'] },
    // Umbra
    um_umbragast: { custom: 'ghostbody', pal: ['#a78bfa', '#ddd6fe', '#4c1d95'], ex: ['wisps'] },
    um_noctowlis: { body: 'bird', head: 'owl', pal: ['#6d28d9', '#c4b5fd', '#2e1065'], opt: { wing: '#7c3aed', hs: 1.15 }, ex: ['stars'] },
    um_dracorex: { body: 'dragon', head: 'dragon', pal: ['#4c1d95', '#a855f7', '#1e1b4b'], opt: { wing: '#6d28d9', crest: '#e879f9' }, ex: ['stars', 'wisps'] },
    um_aetherfox: { body: 'quad', head: 'fox', pal: ['#8b5cf6', '#f5f3ff', '#4c1d95'], opt: { len: 14, hs: 1.05, tailFx: (c, x, y) => { limb(c, x + 2, y + 2, x - 8, y - 12, 5, '#a78bfa', x - 10, y); limb(c, x + 2, y + 6, x - 14, y - 4, 5, '#c4b5fd', x - 10, y + 6); ell(c, x - 8, y - 13, 2, 2, '#e879f9'); ell(c, x - 15, y - 4, 2, 2, '#38bdf8'); } }, ex: ['wisps', 'stars'] },
    um_crystallon: { body: 'golem', head: 'crystal', pal: ['#c084fc', '#f5d0fe', '#581c87'], opt: { hs: 1.1, pattern: c => { poly(c, [[-6, -2], [0, -8], [6, -2], [6, 8], [0, 12], [-6, 8]], 'rgba(255,255,255,.28)'); } }, ex: ['stars'] },
    um_ursamajor: { body: 'quad', head: 'bear', pal: ['#312e81', '#6366f1', '#1e1b4b'], opt: { len: 21, h: 13, hs: 1.15, pattern: c => { for (const [x, y] of [[-12, -4], [-4, -8], [4, -5], [10, 1], [2, 3]]) star(c, x, y, 2.4, '#fde047'); } }, ex: ['stars'] },
    um_ferrumgolem: { body: 'golem', head: 'golem', pal: ['#64748b', '#94a3b8', '#1e293b'], opt: { hs: 1.1, pattern: c => { c.strokeStyle = '#1e293b'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-9, 4); c.lineTo(9, 4); c.moveTo(0, -3); c.lineTo(0, 11); c.stroke(); for (const [x, y] of [[-7, -1], [7, -1], [-7, 8], [7, 8]]) ell(c, x, y, 1, 1, '#cbd5e1', false); } } },
    um_reximperator: { body: 'biped', head: 'imperator', pal: ['#4338ca', '#fbbf24', '#1e1b4b'], opt: { hs: 1.15, bw: 13, pattern: c => { poly(c, [[-13, -2], [13, -2], [16, 24], [-16, 24]], '#7f1d1d'); poly(c, [[-6, -2], [6, -2], [0, 14]], '#fbbf24', false); } }, ex: ['stars', 'wisps'] },
    um_vespertilio: { custom: 'bat', pal: ['#7e22ce', '#e9d5ff', '#3b0764'], ex: ['stars'] },
    um_serpentumbra: { body: 'serpent', head: 'snake', pal: ['#581c87', '#c084fc', '#2e1065'], opt: { w: 10, hs: 1.05, pts: [[-36, 22], [-20, 28], [-8, 16], [-12, 2], [6, -4], [14, -12], [8, -20]] }, ex: ['wisps'] },
    um_sphinxus: { custom: 'sphinx', pal: ['#c2410c', '#fbbf24', '#7c2d12'], ex: ['stars'] }
  };

  /* ---------- Effets d'ambiance ---------- */
  function ambience(c, kind, P, t) {
    const pr = n => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
    for (let i = 0; i < 9; i++) {
      const x = -44 + pr(i + 1) * 88, y = -28 + pr(i + 7) * 40;
      if (kind === 'embers') ell(c, x, y, 1.1, 1.1, i % 2 ? '#fbbf24' : '#fb923c', false);
      else if (kind === 'bubbles') { c.beginPath(); c.arc(x, y, 1.6 + pr(i) * 2, 0, TAU); c.strokeStyle = 'rgba(224,242,254,.7)'; c.lineWidth = 0.7; c.stroke(); }
      else if (kind === 'sparks') { c.strokeStyle = '#fef08a'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(x - 2, y); c.lineTo(x + 2, y); c.moveTo(x, y - 2); c.lineTo(x, y + 2); c.stroke(); }
      else if (kind === 'stars') star(c, x, y, 1.9, i % 2 ? '#fde68a' : '#e9d5ff');
      else if (kind === 'petals') leaf(c, x, y + 8, 0.35, pr(i) * 6, '#86efac');
      else if (kind === 'spores') ell(c, x, y, 1.2, 1.2, 'rgba(253,230,138,.8)', false);
      else if (kind === 'wisps') ell(c, x, y, 2.4, 1.2, 'rgba(216,180,254,.5)', false, pr(i) * 3);
      else if (kind === 'ash') ell(c, x, y, 1.1, 1.1, 'rgba(214,211,209,.7)', false);
    }
    if (kind === 'waves') { c.strokeStyle = 'rgba(186,230,253,.55)'; c.lineWidth = 1.3; for (let r = 0; r < 3; r++) { c.beginPath(); for (let x = -50; x <= 50; x += 4) c.lineTo(x, 27 + r * 3 + Math.sin(x * 0.25 + r) * 1.6); c.stroke(); } }
    if (kind === 'sun') { const g = c.createRadialGradient(0, -8, 4, 0, -8, 34); g.addColorStop(0, 'rgba(253,224,71,.5)'); g.addColorStop(1, 'rgba(253,224,71,0)'); c.fillStyle = g; c.fillRect(-50, -32, 100, 64); }
    if (kind === 'bolts') { bolt(c, -40, -12, 1.4); bolt(c, 40, -14, 1.2); }
    if (kind === 'spikes') { /* dessinés avec le corps */ }
  }

  function draw(ctx, card, x, y, w, h) {
    const spec = SPEC[card.id];
    if (!spec) return false;
    const [a, b, d] = spec.pal;
    const P = { a, b, d, e: card.element === 'Umbra' ? '#f5d0fe' : '#fde047' };
    const sc = Math.min(w / 100, h / 66) * 0.98;
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2 + 1);
    ctx.scale(sc, sc);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // sol / ombre
    ell(ctx, 0, 30, 30, 3.4, 'rgba(0,0,0,.35)', false);
    (spec.ex || []).filter(k => ['sun', 'waves'].includes(k)).forEach(k => ambience(ctx, k, P));
    let anchor;
    if (spec.custom) {
      CUSTOM[spec.custom](ctx, P);
      if (spec.head) {
        const hp = spec.headPos || [0, -14, 1];
        ctx.save(); ctx.translate(hp[0], hp[1]); ctx.scale(hp[2], hp[2]); HEADS[spec.head](ctx, P); ctx.restore();
      }
    } else {
      anchor = BODIES[spec.body](ctx, P, spec.opt || {});
      if ((spec.ex || []).includes('spikes') && spec.body === 'biped') {
        for (let i = 0; i < 4; i++) poly(ctx, [[-14 - i * 0, 4 + i * 5], [-19, 7 + i * 5], [-13, 9 + i * 5]], '#fbbf24');
      }
      ctx.save(); ctx.translate(anchor.hx, anchor.hy); ctx.scale(anchor.hs, anchor.hs); HEADS[spec.head](ctx, P); ctx.restore();
    }
    (spec.ex || []).filter(k => !['sun', 'waves'].includes(k)).forEach(k => ambience(ctx, k, P));
    ctx.restore();
    return true;
  }

  return { draw, SPEC };
})();
