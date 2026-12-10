/* Procedural art: satellite imagery (canvas) and audit photos (SVG). */
(function () {
  /* ---------- seeded value noise ---------- */
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function noise2(seed) {
    const r = rng(seed); const v = new Float32Array(256); const p = new Uint8Array(512);
    for (let i = 0; i < 256; i++) { v[i] = r(); p[i] = i; }
    for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = p[i]; p[i] = p[j]; p[j] = t; }
    for (let i = 0; i < 256; i++) p[i + 256] = p[i];
    const f = (t) => t * t * (3 - 2 * t);
    const n = (x, y) => {
      const xi = Math.floor(x) & 255, yi = Math.floor(y) & 255, xf = x - Math.floor(x), yf = y - Math.floor(y);
      const a = v[p[p[xi] + yi]], b = v[p[p[xi + 1] + yi]], c = v[p[p[xi] + yi + 1]], d = v[p[p[xi + 1] + yi + 1]];
      const u = f(xf), w = f(yf);
      return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w;
    };
    return (x, y, oct) => { let s = 0, amp = 0.5, fr = 1, norm = 0; for (let o = 0; o < (oct || 4); o++) { s += n(x * fr, y * fr) * amp; norm += amp; amp *= 0.5; fr *= 2; } return s / norm; };
  }
  const mix = (a, b, t) => a + (b - a) * t;

  DD.rng = rng;
  DD.pointInPoly = (x, y, poly) => {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  };

  /* ---------- satellite plot generator ----------
     Imagery is drawn at K× the game's 600×420 coordinates for a sharper picture.
     The base scene is cached per plot; "after" adds the real change (inside the plot)
     and, from the second plot on, decoy changes outside the plot that the player should ignore. */
  const K = 2; DD.SAT_K = K;
  const inPlot = (P, x, y) => DD.pointInPoly(x, y, P.plot);
  const blob = (r, cx, cy, rad, n, sx) => { const pts = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const rr = rad * (0.68 + r() * 0.5); pts.push([cx + Math.cos(a) * rr * (sx || 1.3), cy + Math.sin(a) * rr]); } return pts; };
  // find a spot whose whole blob sits outside the plot (and away from other spots)
  const outsideSpot = (P, r, rad, avoid) => {
    for (let k = 0; k < 80; k++) {
      const x = 50 + r() * 500, y = 45 + r() * 330;
      const ok = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]].every(([a, b]) => !inPlot(P, x + a * rad * 1.6, y + b * rad * 1.3));
      if (ok && avoid.every((q) => Math.hypot(q[0] - x, q[1] - y) > q[2] + rad + 24)) return [x, y];
    }
    return null;
  };
  DD.makePlot = (terrain, seed, hasAnomaly, cloudy, flavor, decoys) => {
    const r = rng(seed);
    const W = 600, H = 420;
    const cx = 300 + (r() - 0.5) * 60, cy = 200 + (r() - 0.5) * 40;
    const plot = [[cx - 150 - r() * 30, cy - 110 + r() * 20], [cx + 140 + r() * 30, cy - 120 + r() * 20], [cx + 160 + r() * 20, cy + 90 + r() * 20], [cx - 140 - r() * 20, cy + 110 - r() * 20]];
    let anomaly = null;
    if (hasAnomaly) {
      const ax = cx + 20 + r() * 90, ay = cy - 50 + r() * 100, rad = 28 + r() * 22;
      anomaly = { poly: blob(r, ax, ay, rad, 9), cx: ax, cy: ay, rad: rad * 1.4 };
    }
    const P = { terrain, seed, plot, anomaly, cloudy, W, H, flavor: flavor || '', decoys: [], context: [] };
    const avoid = [];
    // stable context outside the plot (small farms, villages, ships) present in both images
    for (let k = 0; k < 3; k++) { const rad = 16 + r() * 14, s = outsideSpot(P, r, rad, avoid); if (s) { avoid.push([s[0], s[1], rad]); P.context.push({ poly: blob(r, s[0], s[1], rad, 7, 1.5), cx: s[0], cy: s[1], rad, kind: k }); } }
    for (let k = 0; k < (decoys || 0); k++) { const rad = 20 + r() * 14, s = outsideSpot(P, r, rad, avoid); if (s) { avoid.push([s[0], s[1], rad]); P.decoys.push({ poly: blob(r, s[0], s[1], rad, 9), cx: s[0], cy: s[1], rad: rad * 1.4 }); } }
    return P;
  };

  const path = (ctx, poly) => { ctx.beginPath(); poly.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); };
  // per-pixel texture inside a polygon (game coordinates), drawn at full resolution
  const texture = (ctx, poly, cx, cy, rad, fn) => {
    const x0 = Math.floor(cx - rad * 2), y0 = Math.floor(cy - rad * 1.8), w = Math.ceil(rad * 4), h = Math.ceil(rad * 3.6);
    const t = document.createElement('canvas'); t.width = w * K; t.height = h * K;
    const tc = t.getContext('2d'), im = tc.createImageData(t.width, t.height), d = im.data;
    for (let py = 0; py < t.height; py++) for (let px = 0; px < t.width; px++) { const c = fn(x0 + px / K, y0 + py / K), i = (py * t.width + px) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; }
    tc.putImageData(im, 0, 0);
    // feathered edge: keep the texture only where a blurred copy of the shape is
    const m = document.createElement('canvas'); m.width = t.width; m.height = t.height;
    const mc = m.getContext('2d'); mc.filter = `blur(${1.4 * K}px)`; mc.scale(K, K); mc.translate(-x0, -y0); path(mc, poly); mc.fillStyle = '#000'; mc.fill();
    tc.globalCompositeOperation = 'destination-in'; tc.drawImage(m, 0, 0);
    ctx.drawImage(t, x0, y0, w, h);
  };

  function basePixels(P, phase) {
    const W = P.W * K, H = P.H * K;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d'); const img = ctx.createImageData(W, H); const d = img.data;
    const N = noise2(P.seed), N2 = noise2(P.seed + 7), N3 = noise2(P.seed + 13);
    const r = rng(P.seed + 5);
    const ang = (P.seed % 7) * 0.12 - 0.35, ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = 0; y < H; y++) {
      const gy = y / K;
      for (let x = 0; x < W; x++) {
        const gx = x / K, i = (y * W + x) * 4;
        let R, G, B;
        const grain = (r() - 0.5) * 7;
        if (P.terrain === 'forest') {
          const tone = N(gx * 0.006, gy * 0.006, 3), sp = N2(gx * 0.022, gy * 0.022, 2);
          const c1 = N(gx * 0.17, gy * 0.17, 3), c2 = N(gx * 0.17 + 0.2, gy * 0.17 + 0.2, 3);
          const shade = (c1 - c2) * 4.4, gap = c1 < 0.36 ? (0.36 - c1) * 2.6 : 0;
          const l = 0.82 + shade + (tone - 0.5) * 0.5 - gap;
          R = (mix(20, 44, sp) + c1 * 22) * l; G = (mix(58, 84, sp) + c1 * 50) * l; B = (mix(30, 40, sp) + c1 * 16) * l;
        } else if (P.terrain === 'cropland') {
          const u = gx * ca + gy * sa, v = -gx * sa + gy * ca;
          const fw = 64, fh = 52, fx = Math.floor((u + N3(gx * 0.01, gy * 0.01, 2) * 30) / fw), fy = Math.floor((v + N3(gy * 0.01, gx * 0.01, 2) * 26) / fh);
          const id = Math.abs((fx * 31 + fy * 17 + P.seed) % 7);
          const lu = (u + N3(gx * 0.01, gy * 0.01, 2) * 30) % fw, lv = (v + N3(gy * 0.01, gx * 0.01, 2) * 26) % fh;
          const edge = lu < 1.6 || lv < 1.6 || lu > fw - 1 || lv > fh - 1;
          const rows = Math.sin((id % 2 ? u : v) * 1.7) * 0.5 + 0.5, det = N(gx * 0.09, gy * 0.09, 3);
          const soil = [[150, 112, 78], [128, 96, 70], [168, 132, 96]][id % 3];
          const crop = [[96, 132, 64], [120, 150, 78], [214, 212, 204], [140, 150, 90], [86, 120, 58], [228, 226, 218], [150, 140, 96]][id];
          const k = phase === 'after' ? (id === 3 || id === 6 ? 0.35 : 0.92) : 0.08;
          const m = (a, b) => mix(a, b, k) * (0.88 + rows * 0.12 * (1 - k * 0.5)) * (0.9 + det * 0.2);
          R = m(soil[0], crop[0]); G = m(soil[1], crop[1]); B = m(soil[2], crop[2]);
          if (edge) { const t = N2(gx * 0.3, gy * 0.3, 2); R = 70 + t * 40; G = 92 + t * 40; B = 52 + t * 20; }
        } else if (P.terrain === 'mining') {
          const h = N(gx * 0.008, gy * 0.008, 3), det = N(gx * 0.09, gy * 0.09, 4), sh = det - N(gx * 0.09 + 0.2, gy * 0.09 + 0.2, 4);
          const vg = N2(gx * 0.018, gy * 0.018, 4), bush = N3(gx * 0.2, gy * 0.2, 2);
          const l = 0.86 + sh * 2.6;
          if (vg > 0.56) { const t = Math.min(1, (vg - 0.56) * 8); R = mix(150, 48 + bush * 26, t) * l; G = mix(92, 86 + bush * 40, t) * l; B = mix(60, 40, t) * l; }
          else { R = mix(160, 204, det) * l; G = mix(88, 124, det) * l; B = mix(56, 80, det) * l; }
          R *= 0.9 + h * 0.2;
        } else { // radar (SAR): grey speckle; water is dark, land and ships are bright
          const coast = 70 + N2(0, gy * 0.008, 4) * 110;
          const land = gx < coast;
          const sp = -Math.log(1 - r() * 0.999) * 0.5; // exponential speckle
          if (land) { const t = N(gx * 0.05, gy * 0.05, 4), rid = N3(gx * 0.02, gy * 0.02, 3); const g = (90 + t * 70 + rid * 40) * (0.7 + sp * 0.6); R = G = B = g; }
          else { const wind = N(gx * 0.004 + gy * 0.002, gy * 0.01, 3); const g = (14 + wind * 26) * (0.5 + sp); R = G = B = g; }
        }
        d[i] = R + grain; d[i + 1] = G + grain; d[i + 2] = B + grain; d[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    ctx.scale(K, K); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const N4 = noise2(P.seed + 21);
    if (P.terrain === 'forest') {
      // river with sandy banks, then a laterite track
      const river = () => { ctx.beginPath(); ctx.moveTo(-10, 352); ctx.bezierCurveTo(120, 312, 220, 384, 340, 346); ctx.bezierCurveTo(460, 310, 540, 344, 612, 326); };
      river(); ctx.strokeStyle = 'rgba(176,156,112,.85)'; ctx.lineWidth = 19; ctx.stroke();
      river(); ctx.strokeStyle = '#3f5a52'; ctx.lineWidth = 12; ctx.stroke();
      river(); ctx.strokeStyle = 'rgba(120,150,140,.35)'; ctx.lineWidth = 4; ctx.stroke();
      const road = () => { ctx.beginPath(); ctx.moveTo(40, 422); ctx.bezierCurveTo(90, 300, 130, 240, 160, 160); ctx.bezierCurveTo(200, 80, 260, 50, 340, 28); ctx.bezierCurveTo(420, 8, 500, 20, 612, 6); };
      road(); ctx.strokeStyle = 'rgba(70,50,30,.5)'; ctx.lineWidth = 5; ctx.stroke();
      road(); ctx.strokeStyle = '#c08048'; ctx.lineWidth = 2.6; ctx.stroke();
    }
    if (P.terrain === 'mining') {
      ctx.strokeStyle = '#d8a274'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-10, 60); ctx.bezierCurveTo(140, 90, 300, 30, 470, 330); ctx.stroke();
      ctx.strokeStyle = 'rgba(90,50,30,.4)'; ctx.lineWidth = 1; ctx.stroke();
      const px = 500, py = 350;
      for (let k = 7; k > 0; k--) { ctx.fillStyle = k % 2 ? '#8a5432' : '#b07448'; ctx.beginPath(); ctx.ellipse(px, py, 26 + k * 14, 16 + k * 9, -0.3, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#2e5a6e'; ctx.beginPath(); ctx.ellipse(px, py, 24, 13, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(160,200,210,.25)'; ctx.beginPath(); ctx.ellipse(px - 6, py - 3, 10, 4, -0.3, 0, Math.PI * 2); ctx.fill();
    }
    if (P.terrain === 'cropland') {
      ctx.strokeStyle = 'rgba(200,190,170,.8)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-10, 395); ctx.lineTo(610, 330); ctx.stroke();
    }
    // context: small farms / village / older pits / anchored ships, unchanged between images
    P.context.forEach((c, k) => {
      if (P.terrain === 'ocean') { for (let j = 0; j < 2; j++) vessel(ctx, c.cx + (j - 0.5) * 18, c.cy + j * 9, 0.4); return; }
      if (P.terrain === 'cropland') return;
      if (P.terrain === 'mining') { pits(ctx, rng(P.seed + 40 + k), c.cx, c.cy, c.rad * 0.6, 6, true); return; }
      texture(ctx, c.poly, c.cx, c.cy, c.rad, (x, y) => { const t = N4(x * 0.2, y * 0.2, 2), row = Math.sin((x + y * 0.4) * 1.6) * 0.5 + 0.5; return c.kind === 1 ? [120 + t * 30, 140 + t * 30, 70 + row * 16] : [110 + t * 26 + row * 14, 120 + t * 30, 64 + t * 16]; });
      if (c.kind === 0) { ctx.fillStyle = '#d8d2c6'; for (let j = 0; j < 5; j++) ctx.fillRect(c.cx - 10 + j * 5, c.cy - 4 + (j % 2) * 6, 3, 2.4); ctx.fillStyle = '#9a4a32'; ctx.fillRect(c.cx + 6, c.cy + 6, 3, 2.4); }
    });
    if (P.terrain === 'ocean') { // a few vessels already there, outside the zone
      const rr = rng(P.seed + 77);
      for (let k = 0; k < 4; k++) { for (let t = 0; t < 30; t++) { const x = 140 + rr() * 440, y = 30 + rr() * 360; if (!inPlot(P, x, y)) { vessel(ctx, x, y, rr() * 3); break; } } }
    }
    return c;
  }
  function pits(ctx, r, cx, cy, rad, n, old) {
    for (let k = 0; k < n; k++) {
      const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * rad, x = cx + Math.cos(a) * rr * 1.3, y = cy + Math.sin(a) * rr;
      ctx.fillStyle = old ? 'rgba(150,110,80,.9)' : '#e8c09a'; ctx.beginPath(); ctx.ellipse(x, y, 4.6, 3.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = old ? '#4a3020' : '#24160e'; ctx.beginPath(); ctx.ellipse(x, y, 2.4, 2, 0, 0, Math.PI * 2); ctx.fill();
      if (!old && k % 4 === 0) { ctx.fillStyle = '#3a6ad8'; ctx.fillRect(x + 4, y - 3, 3.4, 2.4); } // blue tarps are a common sign of hand-dug sites
    }
  }
  // a change drawn into the "after" image: the real one (inside the plot) or a decoy (outside it)
  function change(ctx, P, A, seed) {
    const r = rng(seed), N = noise2(seed);
    if (P.terrain === 'forest') {
      const pal = P.flavor === 'cattle' ? (t) => [150 + t * 40, 150 + t * 34, 84 + t * 18] : (t, x, y) => { const burnt = N(x * 0.05, y * 0.05, 2) > 0.62; return burnt ? [64 + t * 30, 56 + t * 24, 48 + t * 20] : [150 + t * 46, 96 + t * 34, 58 + t * 22]; };
      texture(ctx, A.poly, A.cx, A.cy, A.rad / 1.4, (x, y) => pal(N(x * 0.22, y * 0.22, 3), x, y));
      ctx.save(); path(ctx, A.poly); ctx.clip();
      if (P.flavor === 'palm') { ctx.fillStyle = 'rgba(70,120,50,.9)'; for (let y = A.cy - A.rad; y < A.cy + A.rad; y += 7) for (let x = A.cx - A.rad * 1.4; x < A.cx + A.rad * 1.4; x += 8) { ctx.beginPath(); ctx.arc(x + ((y / 7) % 2 ? 4 : 0), y, 1.6, 0, Math.PI * 2); ctx.fill(); } }
      else if (P.flavor === 'cocoa') { ctx.strokeStyle = 'rgba(80,130,60,.8)'; ctx.lineWidth = 1.2; for (let y = A.cy - A.rad; y < A.cy + A.rad; y += 5) { ctx.beginPath(); ctx.moveTo(A.cx - A.rad * 1.5, y); ctx.lineTo(A.cx + A.rad * 1.5, y + 3); ctx.stroke(); } }
      ctx.fillStyle = 'rgba(32,70,34,.95)'; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(A.cx + (r() - 0.5) * A.rad, A.cy + (r() - 0.5) * A.rad * 0.8, 2.2 + r() * 2, 0, Math.PI * 2); ctx.fill(); } // a few trees left standing
      ctx.restore();
    } else if (P.terrain === 'cropland') {
      texture(ctx, A.poly, A.cx, A.cy, A.rad / 1.4, (x, y) => { const t = N(x * 0.25, y * 0.25, 2), row = Math.sin((x * 0.9 + y * 0.3) * 1.8) * 0.5 + 0.5; return [150 + t * 26 - row * 16, 112 + t * 20 - row * 12, 78 + t * 14 - row * 8]; });
    } else if (P.terrain === 'mining') {
      ctx.save(); path(ctx, A.poly); ctx.clip(); ctx.fillStyle = 'rgba(210,150,100,.35)'; ctx.fillRect(A.cx - A.rad * 2, A.cy - A.rad * 2, A.rad * 4, A.rad * 4); ctx.restore();
      pits(ctx, r, A.cx, A.cy, A.rad * 0.62, 20, false);
      ctx.strokeStyle = 'rgba(230,190,150,.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(A.cx - A.rad, A.cy + A.rad * 0.6); ctx.quadraticCurveTo(A.cx, A.cy + A.rad, A.cx + A.rad * 1.2, A.cy + A.rad * 0.2); ctx.stroke();
    } else {
      for (let k = 0; k < 4; k++) vessel(ctx, A.cx + (r() - 0.5) * A.rad * 1.4, A.cy + (r() - 0.5) * A.rad, r() * 3);
    }
  }

  DD.renderSat = (canvas, P, phase, sharp) => {
    const W = P.W, H = P.H;
    const key = P.terrain === 'cropland' ? '_base_' + phase : '_base';
    if (!P[key]) P[key] = basePixels(P, phase);
    const full = document.createElement('canvas'); full.width = W * K; full.height = H * K;
    const ctx = full.getContext('2d');
    ctx.drawImage(P[key], 0, 0);
    ctx.scale(K, K);
    if (phase === 'after') {
      if (P.anomaly) change(ctx, P, P.anomaly, P.seed + 101);
      P.decoys.forEach((A, k) => change(ctx, P, A, P.seed + 211 + k * 17));
    }
    // output: 10 m imagery is soft; the sharper (50 cm) image shows every detail
    if (canvas.width !== W * K) { canvas.width = W * K; canvas.height = H * K; }
    const out = canvas.getContext('2d');
    out.imageSmoothingEnabled = true; out.imageSmoothingQuality = 'high';
    if (sharp) out.drawImage(full, 0, 0);
    else { const t = document.createElement('canvas'); t.width = W / 3; t.height = H / 3; const tc = t.getContext('2d'); tc.imageSmoothingQuality = 'high'; tc.drawImage(full, 0, 0, W / 3, H / 3); out.drawImage(t, 0, 0, W * K, H * K); }
  };
  DD.prepSat = (P) => { const key = P.terrain === 'cropland' ? '_base_before' : '_base'; if (!P[key]) P[key] = basePixels(P, 'before'); if (P.terrain === 'cropland' && !P._base_after) P._base_after = basePixels(P, 'after'); };
  function vessel(ctx, x, y, rot) {
    // in radar a ship is a bright point with a faint cross (side lobes) and a dark wake
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(-30, 0); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = 'rgba(235,240,255,.35)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x - 9, y); ctx.lineTo(x + 9, y); ctx.moveTo(x, y - 7); ctx.lineTo(x, y + 7); ctx.stroke();
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = '#fbfdff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 4; ctx.beginPath(); ctx.ellipse(0, 0, 5.5, 2.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  DD.renderClouds = (canvas, seed) => {
    const ctx = canvas.getContext('2d'); const r = rng(seed + 99);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let k = 0; k < 9; k++) {
      const x = 200 + r() * 360, y = 60 + r() * 260, rad = 50 + r() * 70;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, 'rgba(245,248,252,.95)'); g.addColorStop(0.6, 'rgba(235,240,246,.75)'); g.addColorStop(1, 'rgba(235,240,246,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
    }
  };

  /* ---------- audit photo generator (SVG) ---------- */
  const SKIN = ['#e0a984', '#c98e6b', '#a86d4c', '#8a5a3c', '#f1c7a5'];
  const UNI = { mill: ['#3f7cc4', '#2f9a8a', '#c4503f'], farm: ['#6b8f3a', '#b5762f', '#3f6ec4'], mine: ['#e0a020', '#d35400', '#3f7cc4'], dock: ['#e05a2a', '#e0c020', '#2f6ec4'], plantation: ['#2f7a4a', '#c47a2f', '#4a4ac4'], ranch: ['#8a5a2a', '#3f6ec4', '#a03f3f'] };
  function person(x, y, s, uni, skin, pose, id) {
    const arms = [ 'M-12 22 L-18 40 L-14 41 L-9 28 M12 22 L18 40 L14 41 L9 28', 'M-12 22 L-20 14 L-17 11 L-9 20 M12 22 L18 40 L14 41 L9 28', 'M-12 22 L-6 34 L-2 32 L-6 24 M12 22 L6 34 L2 32 L6 24' ][pose % 3];
    return `<g transform="translate(${x},${y}) scale(${s})" ${id ? `id="${id}"` : ''}>
      <path d="M-12 20 Q-13 8 0 6 Q13 8 12 20 L13 46 L5 46 L4 60 L-4 60 L-5 46 L-13 46 Z" fill="${uni}"/>
      <path d="M-12 20 Q-13 8 0 6 Q13 8 12 20 L13 46 L5 46 L4 60 L-4 60 L-5 46 L-13 46 Z" fill="url(#shade)"/>
      <path d="${arms}" fill="${uni}" stroke="${uni}" stroke-width="2"/>
      <ellipse cx="0" cy="-2" rx="7" ry="8.5" fill="${skin}"/>
      <path d="M-7.5 -4 Q-7 -12 0 -12 Q7 -12 7.5 -4 Q4 -8 0 -8 Q-4 -8 -7.5 -4 Z" fill="#1d1612"/>
    </g>`;
  }
  function bg(scene) {
    switch (scene) {
      case 'mill': return `<rect width="316" height="200" fill="url(#wall)"/>
        <rect x="104" y="56" width="108" height="48" fill="#3c424c"/><g filter="url(#b1)"><rect x="112" y="60" width="24" height="16" fill="#d7e6f2"/><rect x="146" y="60" width="24" height="16" fill="#d7e6f2"/><rect x="180" y="60" width="24" height="16" fill="#d7e6f2"/></g>
        <polygon points="0,200 316,200 212,104 104,104" fill="url(#floorg)"/><path d="M120 104 L40 200 M196 104 L276 200" stroke="#d9b23a" stroke-width="2.5" opacity=".8"/>
        <polygon points="0,62 104,96 104,118 0,176" fill="url(#metal)"/><polygon points="316,62 212,96 212,118 316,176" fill="url(#metal)"/>
        <g filter="url(#bl)" fill="#fffbe8"><rect x="60" y="6" width="50" height="6" rx="3"/><rect x="206" y="6" width="50" height="6" rx="3"/><rect x="96" y="30" width="34" height="4" rx="2"/><rect x="186" y="30" width="34" height="4" rx="2"/></g>`;
      case 'farm': return `<rect width="316" height="200" fill="url(#sky)"/><g fill="#1f4a24"><circle cx="20" cy="70" r="40"/><circle cx="80" cy="60" r="44"/><circle cx="150" cy="66" r="40"/><circle cx="220" cy="58" r="46"/><circle cx="295" cy="68" r="42"/></g>
        <g fill="#2d6b33" opacity=".85"><circle cx="50" cy="84" r="30"/><circle cx="190" cy="82" r="34"/><circle cx="270" cy="88" r="28"/></g>
        <rect y="100" width="316" height="100" fill="url(#soilg)"/><g fill="#5a3a1c"><rect x="40" y="70" width="6" height="44"/><rect x="250" y="66" width="7" height="48"/></g><g fill="#c0782a"><ellipse cx="48" cy="96" rx="4" ry="7"/><ellipse cx="248" cy="92" rx="4" ry="7"/><ellipse cx="259" cy="100" rx="4" ry="7"/></g>`;
      case 'mine': return `<rect width="316" height="200" fill="url(#haze)"/><polygon points="0,80 80,70 160,84 240,66 316,78 316,200 0,200" fill="#9a5a34"/><polygon points="0,120 316,110 316,200 0,200" fill="#7a4428"/><ellipse cx="200" cy="150" rx="80" ry="22" fill="#4a2a18"/><g fill="#d8cfc0"><rect x="30" y="130" width="18" height="12" rx="3"/><rect x="50" y="134" width="18" height="12" rx="3"/></g>`;
      case 'dock': return `<rect width="316" height="110" fill="url(#seasky)"/><rect y="70" width="316" height="40" fill="#1e4a6a"/><polygon points="0,200 316,200 260,100 56,100" fill="url(#deck)"/><path d="M56 100 L0 160 M260 100 L316 160" stroke="#c9d4ff" stroke-width="2"/><g stroke="#e0e8f0" stroke-width="2"><path d="M0 120 L56 96 M316 120 L260 96"/></g><rect x="230" y="120" width="40" height="28" fill="#a05a2a"/><rect x="240" y="104" width="30" height="20" fill="#c06a32"/>`;
      case 'plantation': return `<rect width="316" height="200" fill="url(#sky)"/><rect y="96" width="316" height="104" fill="#a8622c"/>${[20, 70, 120, 200, 250, 300].map((x, i) => `<g transform="translate(${x},${100 - (i % 3) * 4})"><rect x="-3" y="0" width="6" height="40" fill="#5a3a1c"/><path d="M0 0 C-20 -10 -30 0 -34 8 M0 0 C20 -10 30 0 34 8 M0 0 C-10 -20 -20 -22 -26 -20 M0 0 C10 -20 20 -22 26 -20" stroke="#2f7a3a" stroke-width="5" fill="none"/></g>`).join('')}`;
      case 'ranch': return `<rect width="316" height="200" fill="url(#dusk)"/><rect y="104" width="316" height="96" fill="#6a8a3a"/><g stroke="#8a6a4a" stroke-width="3"><path d="M0 120 H316 M0 132 H316"/>${[20, 80, 140, 200, 260].map((x) => `<path d="M${x} 112 V140"/>`).join('')}</g><g fill="#3a2a20"><ellipse cx="60" cy="112" rx="14" ry="7"/><ellipse cx="270" cy="114" rx="12" ry="6"/></g>`;
      default: return '';
    }
  }
  const SIGNPOS = { mill: [124, 82], farm: [110, 104], mine: [120, 92], dock: [110, 82], plantation: [110, 110], ranch: [120, 92] };
  DD.makePhoto = (scene, card, signs, seed) => {
    const r = rng(seed);
    const uni = UNI[scene] || UNI.mill;
    const outdoor = scene !== 'mill';
    const fake = !card.real;
    const tells = [];
    const spots = [[70, 128, 1.05], [158, 104, 0.78], [246, 130, 1.0]];
    let people = '';
    const clone = card.tells.includes('clone');
    const pose0 = Math.floor(r() * 3), skin0 = DD.pick(SKIN);
    spots.forEach(([x, y, s], i) => {
      const scale = clone ? 1.0 : s;
      const pose = clone ? pose0 : (pose0 + i) % 3;
      const skin = clone ? skin0 : SKIN[(i * 2 + Math.floor(r() * 5)) % SKIN.length];
      const u = clone ? uni[0] : uni[i % uni.length];
      if (outdoor) {
        const wrong = card.tells.includes('shadow') && i === 2;
        const dx = wrong ? -18 : 14;
        people += `<ellipse cx="${x + dx * scale}" cy="${y + 60 * scale}" rx="${(wrong ? 22 : 16) * scale}" ry="${4 * scale}" fill="#000" opacity=".35"/>`;
        if (wrong) tells.push({ x: x + dx, y: y + 58, label: 'Shadow points the wrong way' });
      }
      people += person(x, y, scale, u, skin, pose);
    });
    if (clone) { tells.push({ x: 158, y: 92, label: 'Same person copied 3 times' }); tells.push({ x: 70, y: 118, label: 'Same size at different distances' }); }
    const garbled = card.tells.includes('sign');
    const sp = SIGNPOS[scene] || [120, 90];
    const signTxt = garbled ? signs[1] : signs[0];
    const sign = `<rect x="${sp[0]}" y="${sp[1] - 10}" width="76" height="13" fill="#e6c34a"/><text x="${sp[0] + 38}" y="${sp[1] - 0.5}" text-anchor="middle" fill="#2a2a2a" font-family="Arial" font-size="7" font-weight="700">${DD.esc(signTxt)}</text>`;
    if (garbled) tells.push({ x: sp[0] + 38, y: sp[1] - 4, label: 'Garbled sign text' });
    const svg = `<svg width="316" height="200" viewBox="0 0 316 200" role="img" aria-label="Audit photo: ${DD.esc(card.claim)}">
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1d24"/><stop offset="1" stop-color="#4a505b"/></linearGradient>
        <linearGradient id="floorg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b6f74"/><stop offset="1" stop-color="#26282c"/></linearGradient>
        <linearGradient id="metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa3ad"/><stop offset=".5" stop-color="#5b636d"/><stop offset="1" stop-color="#2a2f36"/></linearGradient>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9cc8e8"/><stop offset="1" stop-color="#e8f0e0"/></linearGradient>
        <linearGradient id="soilg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a5a32"/><stop offset="1" stop-color="#3e3220"/></linearGradient>
        <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8c8a8"/><stop offset="1" stop-color="#e8d8b8"/></linearGradient>
        <linearGradient id="seasky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ab0d8"/><stop offset="1" stop-color="#cfe4f2"/></linearGradient>
        <linearGradient id="deck" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a8f96"/><stop offset="1" stop-color="#3a3e44"/></linearGradient>
        <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2a07a"/><stop offset="1" stop-color="#f8d8a8"/></linearGradient>
        <linearGradient id="shade" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".2"/><stop offset=".6" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>
        <radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient>
        <filter id="bl"><feGaussianBlur stdDeviation="3"/></filter><filter id="b1"><feGaussianBlur stdDeviation=".9"/></filter>
        <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".95" numOctaves="2" seed="${seed % 97}"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .2 0"/></filter>
      </defs>
      ${bg(scene)}${sign}${people}
      <rect width="316" height="200" filter="url(#grain)"/><rect width="316" height="200" fill="url(#vig)"/>
    </svg>`;
    void fake;
    return { svg, tells };
  };
})();
