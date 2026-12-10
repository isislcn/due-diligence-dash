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

  /* ---------- audit photo generator (SVG) ----------
     Drawn to read like a phone photo: layered scenes with texture, depth haze and light, workers in
     the kit their site would use, then grading, grain and a vignette. Ids are prefixed per photo so
     cards never borrow each other's gradients. The tells (cloned people, wrong shadow, garbled sign)
     sit at the same places as before, so the lens clues still line up. */
  const SKIN = ['#e0a984', '#c98e6b', '#a86d4c', '#8a5a3c', '#f1c7a5'];
  const UNI = { mill: ['#3f7cc4', '#2f9a8a', '#c4503f'], farm: ['#6b8f3a', '#b5762f', '#3f6ec4'], mine: ['#e0a020', '#d35400', '#3f7cc4'], dock: ['#e05a2a', '#e0c020', '#2f6ec4'], plantation: ['#2f7a4a', '#c47a2f', '#4a4ac4'], ranch: ['#8a5a2a', '#3f6ec4', '#a03f3f'] };
  // trousers, headwear choices, hat colours, and an optional vest per site
  const KIT = {
    mill: { pants: ['#2a3040', '#3a3a44'], hats: ['hair', 'wrap', 'hair'], hc: ['#d84a6a', '#3a8ad8', '#e0b030'] },
    farm: { pants: ['#3a3a30', '#4a3a2a'], hats: ['cap', 'wrap', 'hair'], hc: ['#c43a2a', '#e0a020', '#2a5ac4'] },
    mine: { pants: ['#2e3a4a', '#3a3030'], hats: ['helmet'], hc: ['#f4f4f0', '#f0c020', '#f07020'], vest: 'hivis' },
    dock: { pants: ['#23344a', '#2a2a2a'], hats: ['beanie', 'hair', 'beanie'], hc: ['#1a2a4a', '#c43a2a', '#e0a020'], vest: 'life' },
    plantation: { pants: ['#33302a', '#2a3040'], hats: ['helmet', 'cap', 'helmet'], hc: ['#f0c020', '#2a7a3a', '#f4f4f0'] },
    ranch: { pants: ['#2f3a5a', '#3a3a3a'], hats: ['brim'], hc: ['#c8b080', '#5a3a22', '#e8dcc0'] }
  };
  function person(x, y, s, o, I) {
    const { shirt, pants, skin, pose, hat, hc, vest, fem } = o;
    const hairC = o.hairC || '#1d1612';
    // women: long hair or a bun under open headwear, a ponytail under hats and helmets, slimmer shoulders
    const behind = !fem ? '' : hat === 'hair' ? `<path d="M-7.2 -5 Q-8.6 4 -7.6 12 Q-4 14 0 13.6 Q4 14 7.6 12 Q8.6 4 7.2 -5 Z" fill="${hairC}"/>`
      : hat === 'wrap' ? '' : `<path d="M4.6 -7 Q11.5 -4 10.4 8 Q9.4 4 6.6 1.4 Q5 -2 4.2 -4 Z" fill="${hairC}"/>`;
    const arm = (p) => `<path d="M${p.map((q) => q.join(' ')).join(' L')}" fill="none" stroke="${shirt}" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M${p.map((q) => q.join(' ')).join(' L')}" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="2" stroke-linecap="round" transform="translate(1.2,0)"/>`;
    const hand = (p) => `<circle cx="${p[0]}" cy="${p[1]}" r="2.4" fill="${skin}"/><circle cx="${p[0] + 0.6}" cy="${p[1] + 0.5}" r="2.4" fill="#000" opacity=".12"/>`;
    let la = [[-10.5, 12], [-13.2, 24], [-12.2, 34]], ra = [[10.5, 12], [13.2, 24], [12.2, 34]], board = '';
    if (pose === 1) la = [[-10.5, 12], [-18.5, 3], [-20, -8]];
    if (pose === 2) { la = [[-10.5, 12], [-12.5, 23], [-4.5, 27.5]]; ra = [[10.5, 12], [12.5, 23], [4.5, 26.5]]; board = '<g transform="rotate(-8)"><rect x="-6.5" y="20" width="13" height="12" rx="1" fill="#efe9d8" stroke="#7a6040" stroke-width=".9"/><path d="M-4 24h8M-4 27h6" stroke="#8a8a8a" stroke-width=".7"/></g>'; }
    const vestSVG = vest === 'hivis' ? '<path d="M-10.6 11 L-4 7 L-3.2 35.5 L-10.2 35.5 Z M10.6 11 L4 7 L3.2 35.5 L10.2 35.5 Z" fill="#d6f23a"/><path d="M-10.3 25h7.2M3.1 25h7.2M-10.3 29.5h7.2M3.1 29.5h7.2" stroke="#eef3f6" stroke-width="1.4"/>'
      : vest === 'life' ? '<path d="M-10.8 11 L-3 6.8 L-2.6 31 L-10.4 31 Z M10.8 11 L3 6.8 L2.6 31 L10.4 31 Z" fill="#ff6a1a"/><path d="M-10.4 21h20.8" stroke="#1a1a1a" stroke-width="1.3"/><path d="M-9.5 13l5-3" stroke="#fff" stroke-opacity=".4" stroke-width="1"/>' : '';
    const hair = fem ? `<path d="M-6.9 -1.6 Q-7.6 -12.4 0 -12.5 Q7.6 -12.4 6.9 -1.6 Q6.3 -7.2 2.4 -9.2 Q-1.5 -7.6 -6.2 -6.4 Q-6.6 -4 -6.9 -1.6 Z" fill="${hairC}"/>`
      : `<path d="M-6.7 -4.2 Q-7.1 -11.8 0 -11.9 Q7.1 -11.8 6.7 -4.2 Q5 -8.8 0 -8.9 Q-5 -8.8 -6.7 -4.2 Z" fill="${hairC}"/>`;
    const head = {
      hair,
      wrap: `<path d="M-7.1 -4.6 Q-7.4 -13.4 0 -13.4 Q7.4 -13.4 7.1 -4.6 Q3.5 -8 0 -8 Q-3.5 -8 -7.1 -4.6 Z" fill="${hc}"/><path d="M-5 -12 Q0 -9 5 -12" stroke="#000" stroke-opacity=".2" fill="none"/><circle cx="5.6" cy="-11" r="2" fill="${hc}"/>`,
      cap: `${hair}<path d="M-6.9 -5.2 Q-6.9 -12.8 0 -12.8 Q6.9 -12.8 6.9 -5.2 Z" fill="${hc}"/><path d="M3.5 -6.2 Q9 -6.8 11.5 -5.2" stroke="${hc}" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M-6.9 -5.6 h13.8" stroke="#000" stroke-opacity=".25"/>`,
      helmet: `<path d="M-7.4 -5.4 Q-7.4 -14 0 -14 Q7.4 -14 7.4 -5.4 Z" fill="${hc}"/><rect x="-9" y="-6.3" width="18" height="2" rx="1" fill="${hc}"/><rect x="-9" y="-5.2" width="18" height=".9" fill="#000" opacity=".2"/><path d="M0 -13.8 V-5.6" stroke="#000" stroke-opacity=".14" stroke-width="1.6"/><path d="M-5.2 -11.2 Q-3 -13 0 -13.2" stroke="#fff" stroke-opacity=".6" stroke-width="1.1" fill="none"/>`,
      beanie: `<path d="M-6.9 -4.6 Q-7.1 -13.4 0 -13.4 Q7.1 -13.4 6.9 -4.6 Z" fill="${hc}"/><rect x="-7.2" y="-6.4" width="14.4" height="2.6" rx="1.2" fill="${hc}"/><rect x="-7.2" y="-4.6" width="14.4" height=".9" fill="#000" opacity=".25"/>`,
      brim: `${hair}<ellipse cx="0" cy="-6.6" rx="11.5" ry="2.3" fill="${hc}"/><path d="M-5.6 -6.6 Q-5.6 -14 0 -14 Q5.6 -14 5.6 -6.6 Z" fill="${hc}"/><path d="M-5.6 -8.2 h11.2" stroke="#2a1a10" stroke-width="1.3"/><ellipse cx="0" cy="-6.2" rx="11.5" ry="1.2" fill="#000" opacity=".18"/>`
    }[hat] || hair;
    const torso = fem ? 'M-10.2 11 Q-10.4 6.8 -5.6 6.4 L5.6 6.4 Q10.4 6.8 10.2 11 L9.4 37 L-9.4 37 Z' : 'M-11.2 11 Q-11.2 6.8 -6 6.4 L6 6.4 Q11.2 6.8 11.2 11 L10.2 37 L-10.2 37 Z';
    return `<g transform="translate(${x},${y}) scale(${s})">${behind}
      <path d="M-8.6 34 L-7.6 56.5 L-2.4 56.5 L-0.9 39 L0.9 39 L2.4 56.5 L7.6 56.5 L8.6 34 Z" fill="${pants}"/>
      <path d="M-8.6 34 L-7.6 56.5 L-2.4 56.5 L-0.9 39 L0.9 39 L2.4 56.5 L7.6 56.5 L8.6 34 Z" fill="url(#${I('shade')})"/>
      <path d="M-8.8 55.6 h7 v3.2 q0 1.2 -1.3 1.2 h-6.6 q-1.2 0 -.6 -1.6 Z M1.8 55.6 h7 l.6 3.2 q.2 1.2 -1.2 1.2 h-5.9 q-1 0 -1 -1.2 Z" fill="#1c1916"/>
      <path d="${torso}" fill="${shirt}"/>
      <path d="${torso}" fill="url(#${I('shade')})"/>
      <path d="M-3 6.6 L0 11 L3 6.6" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="1"/>
      <rect x="-10.2" y="34" width="20.4" height="2.6" fill="#1f1a16" opacity=".75"/>
      ${vestSVG}${arm(la)}${arm(ra)}${board}${hand(la[2])}${hand(ra[2])}
      <rect x="-2.7" y="1.6" width="5.4" height="6" fill="${skin}"/><rect x="-2.7" y="1.6" width="5.4" height="2.6" fill="#000" opacity=".2"/>
      <ellipse cx="-6.2" cy="-2.6" rx="1.3" ry="2.1" fill="${skin}"/><ellipse cx="6.2" cy="-2.6" rx="1.3" ry="2.1" fill="${skin}"/>
      <ellipse cx="0" cy="-3" rx="6.3" ry="7.7" fill="${skin}"/><ellipse cx="0" cy="-3" rx="6.3" ry="7.7" fill="url(#${I('face')})"/>
      <g fill="#1a1410" opacity=".8"><ellipse cx="-2.4" cy="-3.4" rx=".8" ry=".7"/><ellipse cx="2.4" cy="-3.4" rx=".8" ry=".7"/></g>
      <path d="M-3.4 -5.2 h2M1.4 -5.2 h2" stroke="#1a1410" stroke-opacity=".55" stroke-width=".7"/>
      <path d="M0 -2.6 L-.7 .2 H.6" fill="none" stroke="#000" stroke-opacity=".22" stroke-width=".6"/><path d="M-1.8 2 q1.8 .9 3.6 0" stroke="#5a2a1a" stroke-opacity=".55" stroke-width=".7" fill="none"/>
      ${head}
    </g>`;
  }
  // a floor point at lateral X and depth factor f (1 = bottom edge, 0 = horizon) seen from a fixed eye
  const VP = [158, 102];
  const fx = (X, f) => VP[0] + X * f, fy = (f, h) => VP[1] + (98 - (h || 0)) * f;
  function bg(scene, r, I) {
    const tex = (shape, op, k) => `<g filter="url(#${I(k || 'tex')})" style="mix-blend-mode:overlay" opacity="${op}">${shape}</g>`;
    switch (scene) {
      case 'mill': {
        let s = `<rect width="316" height="200" fill="url(#${I('wall')})"/>`;
        for (let k = 0; k <= 8; k++) s += `<path d="M${k * 39.5} 0 L${fx((k - 4) * 40, 0.28)} ${fy(0.28, 206)}" stroke="#14171c" stroke-width="2.4" opacity=".7"/>`;
        // back wall with bright windows
        const bx0 = fx(-170, 0.28), bx1 = fx(170, 0.28), by0 = fy(0.28, 206), by1 = fy(0.28);
        s += `<rect x="${bx0}" y="${by0}" width="${bx1 - bx0}" height="${by1 - by0}" fill="#5a606a"/>`;
        for (let k = 0; k < 4; k++) { const wx = bx0 + 6 + k * ((bx1 - bx0 - 12) / 4); s += `<rect x="${wx}" y="${by0 + 6}" width="${(bx1 - bx0 - 12) / 4 - 4}" height="12" fill="#eef6fb"/>`; }
        s += `<g filter="url(#${I('bl')})" opacity=".8"><rect x="${bx0}" y="${by0 + 2}" width="${bx1 - bx0}" height="20" fill="#dfeef8"/></g>`;
        // floor
        s += `<polygon points="0,200 316,200 ${bx1},${by1} ${bx0},${by1}" fill="url(#${I('floorg')})"/>${tex(`<polygon points="0,200 316,200 ${bx1},${by1} ${bx0},${by1}" fill="#888"/>`, 0.5)}`;
        s += `<path d="M${fx(-96, 1)} 200 L${fx(-96, 0.28)} ${by1} M${fx(96, 1)} 200 L${fx(96, 0.28)} ${by1}" stroke="#d9b23a" stroke-width="2.6" opacity=".85"/>`;
        // ceiling lights and their reflections on the floor
        [0.95, 0.68, 0.5, 0.38].forEach((f) => [-50, 50].forEach((X) => {
          const lx = fx(X, f), ly = fy(f, 186), w = 44 * f;
          s += `<rect x="${lx - w / 2}" y="${ly}" width="${w}" height="${2 + 3 * f}" rx="1.5" fill="#fffbea"/><g filter="url(#${I('bl')})"><ellipse cx="${lx}" cy="${ly + 2}" rx="${w * 0.7}" ry="${5 * f + 2}" fill="#fff6d0" opacity=".55"/><ellipse cx="${lx}" cy="${fy(f) - 8 * f}" rx="${w * 0.5}" ry="${3 * f + 1}" fill="#fff8e0" opacity=".22"/></g>`;
        }));
        // rows of machines along both sides, drawn back to front
        const thread = ['#e04a4a', '#f0d040', '#4a8ae0', '#f4f4f4', '#3ac07a'];
        for (let k = 4; k >= 0; k--) {
          const z1 = 0.12 + k * 0.62, z2 = z1 + 0.42, f1 = 1 / (1 + z1), f2 = 1 / (1 + z2);
          [-1, 1].forEach((side) => {
            const xi1 = fx(side * 112, f1), xi2 = fx(side * 112, f2), xo1 = fx(side * 190, f1), xo2 = fx(side * 190, f2);
            const yb1 = fy(f1), yb2 = fy(f2), yt1 = fy(f1, 48), yt2 = fy(f2, 48);
            s += `<polygon points="${xi1},${yb1} ${xi2},${yb2} ${xi2},${yt2} ${xi1},${yt1}" fill="${side < 0 ? '#5d6670' : '#4e5660'}"/>`;
            s += `<polygon points="${xi1},${yt1} ${xi2},${yt2} ${xo2},${yt2} ${xo1},${yt1}" fill="#8a949e"/>`;
            s += `<path d="M${xi1} ${(yb1 + yt1) / 2} L${xi2} ${(yb2 + yt2) / 2}" stroke="#2a3038" stroke-width="${1.5 * f1}"/>`;
            s += `<rect x="${Math.min(xi1, xi2) + Math.abs(xi1 - xi2) * 0.35}" y="${(yb1 * 0.25 + yt1 * 0.75)}" width="${6 * f1}" height="${4 * f1}" fill="#7CFF6B" opacity=".8"/>`;
            for (let q = 0; q < 3; q++) { const t = (q + 0.5) / 3, cx = xi1 + (xo1 - xi1) * 0.45 + (xi2 - xi1) * t, cy = yt1 + (yt2 - yt1) * t - 3 * f1; s += `<path d="M${cx - 2.4 * f1} ${cy} L${cx} ${cy - 9 * f1} L${cx + 2.4 * f1} ${cy} Z" fill="${thread[(k + q) % thread.length]}"/>`; }
          });
        }
        s += `<rect width="316" height="200" fill="url(#${I('glow')})"/>`;
        return s;
      }
      case 'farm': {
        let s = `<rect width="316" height="200" fill="url(#${I('canopysky')})"/>`;
        let far = '', mid = '', leaves = '', litter = '';
        for (let k = 0; k < 16; k++) far += `<circle cx="${k * 21 + r() * 10}" cy="${30 + r() * 40}" r="${24 + r() * 18}" fill="${['#7fa86a', '#8ab474', '#6e985c'][k % 3]}"/>`;
        for (let k = 0; k < 11; k++) mid += `<circle cx="${k * 31 + r() * 14}" cy="${8 + r() * 34}" r="${26 + r() * 16}" fill="${['#2f5a2a', '#3a6a30', '#284e24'][k % 3]}"/>`;
        s += `<g filter="url(#${I('soft')})" opacity=".95">${far}</g><g filter="url(#${I('leaf')})">${mid}</g>${tex(`<rect width="316" height="80" fill="#888"/>`, 0.35, 'tex2')}`;
        s += `<g filter="url(#${I('bl')})" opacity=".18" fill="#fffbe0"><polygon points="70,0 96,0 150,120 110,120"/><polygon points="200,0 216,0 250,110 226,110"/></g>`;
        // ground: leaf litter with a trodden path
        s += `<rect y="96" width="316" height="104" fill="url(#${I('soilg')})"/>${tex('<rect y="96" width="316" height="104" fill="#888"/>', 0.7)}`;
        s += `<polygon points="120,200 210,200 170,98 150,98" fill="#8a6a44" opacity=".35"/>`;
        for (let k = 0; k < 90; k++) { const f = 0.1 + r() * 0.9, x = r() * 316, y = 96 + f * 104; litter += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(1 + 3 * f).toFixed(1)}" ry="${(0.5 + 1.2 * f).toFixed(1)}" transform="rotate(${(r() * 180).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${['#7a4a22', '#a86a2a', '#5a3a1a', '#c08a3a'][k % 4]}" opacity=".8"/>`; }
        s += litter;
        // trunks: tall shade trees behind, cocoa trees in front with pods on the trunk
        [[14, 8, 102, '#3e2a1c'], [104, 5, 99, '#4a3220'], [196, 6, 100, '#43301e'], [296, 9, 104, '#3a281a']].forEach(([x, w, yb, c]) => { s += `<rect x="${x}" y="0" width="${w}" height="${yb}" fill="${c}"/><rect x="${x}" y="0" width="${w * 0.35}" height="${yb}" fill="#fff" opacity=".08"/>`; });
        [[44, 6, 116], [252, 7, 118]].forEach(([x, w, yb]) => {
          s += `<path d="M${x} ${yb} L${x + 1} 58 L${x - 10} 40 M${x + 1} 64 L${x + 14} 44" stroke="#5a3e26" stroke-width="${w}" stroke-linecap="round" fill="none"/><path d="M${x - 1.5} ${yb} L${x - 0.5} 60" stroke="#8a6a4a" stroke-width="1.6" opacity=".5"/>`;
          [[-4, 84, '#d8a02a'], [5, 92, '#c0602a'], [-3, 100, '#e0b830'], [6, 76, '#a8402a']].forEach(([dx, py, pc]) => { s += `<g transform="translate(${x + dx},${py}) rotate(${dx > 0 ? -12 : 12})"><ellipse rx="3.4" ry="6.6" fill="${pc}"/><path d="M-1.2 -6 V6 M1.2 -6 V6" stroke="#000" stroke-opacity=".18" stroke-width=".7"/><ellipse cx="-1.2" cy="-2" rx="1" ry="3" fill="#fff" opacity=".25"/></g>`; });
          for (let q = 0; q < 16; q++) { const a = r() * Math.PI * 2, d = 8 + r() * 20, lx = x + Math.cos(a) * d * 1.3, ly = 46 + Math.sin(a) * d * 0.7; leaves += `<ellipse cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" rx="7" ry="2.4" transform="rotate(${(a * 57).toFixed(0)} ${lx.toFixed(1)} ${ly.toFixed(1)})" fill="${['#3e7a34', '#5b9a44', '#2f6a2a', '#9a4a2a'][q % 4]}"/>`; }
        });
        return s + leaves + `<rect width="316" height="200" fill="url(#${I('warm')})"/>`;
      }
      case 'mine': {
        let s = `<rect width="316" height="200" fill="url(#${I('haze')})"/><circle cx="262" cy="20" r="46" fill="url(#${I('sun')})"/>`;
        s += `<polygon points="0,74 50,64 110,72 170,58 230,66 280,56 316,62 316,96 0,96" fill="#c9a888" opacity=".8"/><polygon points="0,86 70,76 140,86 200,74 260,82 316,76 316,104 0,104" fill="#b07a52"/>`;
        s += `<rect y="100" width="316" height="100" fill="url(#${I('earth')})"/>${tex('<rect y="94" width="316" height="106" fill="#888"/>', 0.8)}`;
        // terraced pit with a muddy pool at the bottom
        [[206, 150, 112, 36, '#8a4a2a'], [206, 152, 94, 30, '#a0582f'], [206, 154, 76, 24, '#7a3e22'], [206, 156, 58, 18, '#94502c'], [206, 158, 40, 12, '#6a3420'], [206, 159, 24, 7, '#4a5a48']].forEach(([cx, cy, rx, ry, c]) => { s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}"/><path d="M${cx - rx} ${cy} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}" stroke="#000" stroke-opacity=".15" fill="none"/>`; });
        s += `<ellipse cx="200" cy="157" rx="10" ry="2" fill="#a8c0c0" opacity=".5"/>`;
        // tarps, sacks, a shovel and small hand-dug holes
        s += `<polygon points="10,112 52,104 66,122 18,130" fill="#2a6ad8"/><polygon points="10,112 52,104 56,110 14,118" fill="#6aa0f0" opacity=".7"/><path d="M52 104 L52 92 M10 112 L10 100" stroke="#5a3a22" stroke-width="2"/>`;
        [[24, 134], [36, 136], [30, 128], [276, 116], [288, 118]].forEach(([x, y]) => { s += `<g transform="translate(${x},${y})"><path d="M-6 6 Q-7 -4 0 -6 Q7 -4 6 6 Z" fill="#e8e2d4"/><path d="M-6 6 Q-7 -4 0 -6 Q7 -4 6 6 Z" fill="url(#${I('shade')})"/><path d="M-2 -5 L2 -5" stroke="#8a7a5a"/></g>`; });
        s += `<path d="M298 96 L284 140" stroke="#6a4a2a" stroke-width="2"/><path d="M280 138 l6 4 l-2 4 l-7 -3 Z" fill="#8a9098"/>`;
        [[92, 186], [140, 176], [40, 170]].forEach(([x, y]) => { s += `<ellipse cx="${x}" cy="${y}" rx="11" ry="3.4" fill="#3a1e10"/><ellipse cx="${x}" cy="${y - 1}" rx="13" ry="4" fill="none" stroke="#c08a5a" stroke-opacity=".6"/>`; });
        return s + `<rect width="316" height="200" fill="url(#${I('dust')})"/>`;
      }
      case 'dock': {
        let s = `<rect width="316" height="110" fill="url(#${I('seasky')})"/><g filter="url(#${I('soft')})" fill="#fff" opacity=".85"><ellipse cx="60" cy="22" rx="40" ry="9"/><ellipse cx="90" cy="18" rx="26" ry="8"/><ellipse cx="250" cy="30" rx="44" ry="8"/></g>`;
        s += `<rect y="66" width="316" height="40" fill="url(#${I('sea')})"/>`;
        for (let k = 0; k < 40; k++) { const y = 68 + r() * 36, x = r() * 316, w = 4 + (y - 66) * 0.35; s += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} h${w.toFixed(1)}" stroke="#cfe8f6" stroke-opacity="${(0.25 + r() * 0.35).toFixed(2)}" stroke-width=".9"/>`; }
        s += `<path d="M232 70 l8 -3 l6 3 Z" fill="#7a8a9a"/>`;
        // wheelhouse at the back of the deck
        s += `<rect x="86" y="44" width="144" height="60" fill="#e4e8ee"/><rect x="86" y="44" width="144" height="60" fill="url(#${I('shade')})"/><rect x="80" y="38" width="156" height="7" fill="#c43a2a"/><g fill="#1e3a5a"><rect x="96" y="50" width="22" height="12"/><rect x="198" y="50" width="22" height="12"/></g><rect x="96" y="50" width="22" height="5" fill="#9ac8e8" opacity=".5"/><rect x="198" y="50" width="22" height="5" fill="#9ac8e8" opacity=".5"/>`;
        // wet deck planks converging to the horizon
        s += `<polygon points="0,200 316,200 262,104 54,104" fill="url(#${I('deck')})"/>`;
        for (let k = 1; k < 12; k++) { const xb = k * 316 / 12, xt = 54 + k * 208 / 12; s += `<path d="M${xb} 200 L${xt} 104" stroke="#2a2e34" stroke-opacity=".45" stroke-width=".9"/>`; }
        s += `${tex('<polygon points="0,200 316,200 262,104 54,104" fill="#888"/>', 0.55)}<ellipse cx="160" cy="170" rx="90" ry="14" fill="#fff" opacity=".1"/>`;
        s += `<g stroke="#e0e8f0" stroke-width="2.2"><path d="M54 104 L0 156 M54 92 L0 140 M262 104 L316 156 M262 92 L316 140"/></g><g stroke="#c8d0d8" stroke-width="2.4">${[0, 1, 2, 3].map((k) => { const t = k / 3, xl = 54 - 54 * t, yl = 92 + 48 * t; return `<path d="M${xl} ${yl} V${yl + 14 + 8 * t}"/><path d="M${316 - xl} ${yl} V${yl + 14 + 8 * t}"/>`; }).join('')}</g>`;
        // fish crates, buoys, a coiled rope and a net pile
        [[258, 150], [282, 150], [270, 136]].forEach(([x, y]) => { s += `<g transform="translate(${x},${y})"><rect x="-12" y="-8" width="24" height="15" fill="#2a6ac8"/><path d="M-12 -3 h24 M-12 2 h24 M-4 -8 v15 M4 -8 v15" stroke="#1a4a98" stroke-width="1"/><rect x="-12" y="-8" width="24" height="3" fill="#6aa0f0"/></g>`; });
        s += `<circle cx="244" cy="120" r="6" fill="#ff6a1a"/><circle cx="242" cy="118" r="2" fill="#fff" opacity=".5"/><circle cx="72" cy="118" r="5" fill="#ff6a1a"/>`;
        s += `<g fill="none" stroke="#c8a060" stroke-width="1.6"><ellipse cx="34" cy="178" rx="20" ry="7"/><ellipse cx="34" cy="177" rx="14" ry="4.6"/><ellipse cx="34" cy="176.5" rx="8" ry="2.6"/></g>`;
        s += `<path d="M60 128 Q74 112 96 120 Q104 132 84 136 Q66 138 60 128 Z" fill="#2f7a5a"/><path d="M64 126 L92 132 M68 120 L84 134 M78 116 L76 136" stroke="#1a4a34" stroke-width=".8"/>`;
        return s;
      }
      case 'plantation': {
        let s = `<rect width="316" height="200" fill="url(#${I('sky')})"/><rect y="98" width="316" height="102" fill="url(#${I('earth')})"/>${tex('<rect y="98" width="316" height="102" fill="#888"/>', 0.7)}`;
        for (let k = 0; k < 50; k++) { const f = 0.15 + r() * 0.85, x = r() * 316, y = 98 + f * 100; s += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} l${(8 * f).toFixed(1)} ${(-2 * f).toFixed(1)}" stroke="${['#6a7a2a', '#8a6a2a', '#4a5a22'][k % 3]}" stroke-width="${(1 + f).toFixed(1)}" stroke-dasharray="1 .8"/>`; }
        const palm = (X, f) => {
          const x = fx(X, f), yb = fy(f), h = 118 * f, w = 6.5 * f + 1;
          let p = `<path d="M${x} ${yb} Q${x + 3 * f} ${yb - h / 2} ${x} ${yb - h}" stroke="url(#${I('trunk')})" stroke-width="${w}" fill="none"/><path d="M${x} ${yb} Q${x + 3 * f} ${yb - h / 2} ${x} ${yb - h}" stroke="#2a1a10" stroke-width="${w}" stroke-dasharray="${(1.2 * f).toFixed(2)} ${(2.4 * f).toFixed(2)}" stroke-opacity=".4" fill="none"/>`;
          for (let q = 0; q < 10; q++) {
            const a = -Math.PI / 2 + (q - 4.5) * 0.36, len = (34 + (q % 3) * 6) * f, ex = x + Math.cos(a) * len * 1.5, ey = yb - h + Math.sin(a) * len * 0.5 + len * 0.55, cx = x + Math.cos(a) * len * 0.8, cy = yb - h + Math.sin(a) * len * 0.9;
            p += `<path d="M${x} ${yb - h} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" stroke="${q % 2 ? '#2f6a2a' : '#3e7a32'}" stroke-width="${(8 * f).toFixed(1)}" stroke-dasharray="${(0.8 * f + 0.3).toFixed(2)} ${(0.9 * f + 0.3).toFixed(2)}" fill="none"/><path d="M${x} ${yb - h} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" stroke="#1e4a1c" stroke-width="${(0.9 * f).toFixed(2)}" fill="none"/>`;
          }
          return p + `<circle cx="${x - 2 * f}" cy="${yb - h + 5 * f}" r="${3.6 * f}" fill="#8a2a14"/><circle cx="${x + 2.4 * f}" cy="${yb - h + 6 * f}" r="${3 * f}" fill="#c04a1a"/>`;
        };
        [0.3, 0.42, 0.58, 0.8, 1.06].forEach((f, k) => {
          s += [-150, -95, 95, 150].map((X) => palm(X + (k % 2) * 12, f)).join('');
          if (k < 2) s += `<rect width="316" height="${fy(f)}" fill="url(#${I('sky')})" opacity=".28"/>`;
        });
        return s + `<rect width="316" height="200" fill="url(#${I('warm')})"/>`;
      }
      case 'ranch': {
        let s = `<rect width="316" height="200" fill="url(#${I('dusk')})"/><circle cx="252" cy="92" r="60" fill="url(#${I('sun')})"/>`;
        let trees = ''; for (let k = 0; k < 26; k++) trees += `<circle cx="${k * 12.5 + r() * 6}" cy="${98 + r() * 4}" r="${5 + r() * 6}"/>`;
        s += `<g fill="#3a4a3a" filter="url(#${I('soft')})" opacity=".85">${trees}</g>`;
        s += `<rect y="100" width="316" height="100" fill="url(#${I('grass')})"/>${tex('<rect y="100" width="316" height="100" fill="#888"/>', 0.75)}`;
        for (let k = 0; k < 120; k++) { const f = 0.2 + r() * 0.8, x = r() * 316, y = 100 + f * 100; s += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} l${((r() - 0.5) * 2).toFixed(1)} ${(-5 * f).toFixed(1)}" stroke="${['#8ab04a', '#5a7a2a', '#a8c060'][k % 3]}" stroke-width=".8" opacity=".7"/>`; }
        // white Nelore cattle with a hump, at mid distance
        [[52, 116, 0.8, 1], [96, 110, 0.6, -1], [228, 114, 0.7, 1], [276, 120, 0.9, -1]].forEach(([x, y, k, d]) => {
          s += `<g transform="translate(${x},${y}) scale(${k * d},${k})"><ellipse cx="0" cy="8" rx="15" ry="2.4" fill="#000" opacity=".25"/><path d="M-12 -6 Q-12 -12 -4 -12 Q-2 -16 3 -12 L10 -11 Q14 -10 13 -4 L12 2 L-12 2 Z" fill="#e8e4dc"/><path d="M-12 -6 Q-12 -12 -4 -12 Q-2 -16 3 -12 L10 -11 Q14 -10 13 -4 L12 2 L-12 2 Z" fill="url(#${I('shade')})"/><path d="M-10 1v7M-6 2v6M7 2v6M11 1v7" stroke="#5a5048" stroke-width="2"/><path d="M12 -10 l7 2 l1 6 l-5 1 Z" fill="#d8d2c8"/><path d="M14 -9 l-2 -3" stroke="#3a3028" stroke-width="1"/><path d="M17 -8 l3 2" stroke="#b8b0a4" stroke-width="2"/><path d="M-12 -5 q-3 4 -2 9" stroke="#8a8278" stroke-width="1" fill="none"/></g>`;
        });
        // fence running back towards the horizon
        s += `<g stroke="#6a4a2e" stroke-width="2.6" stroke-linecap="round">`;
        for (let k = 0; k < 7; k++) { const f = 1.05 - k * 0.12, x = fx(-150, f), y = fy(f); s += `<path d="M${x} ${y} V${y - 26 * f}"/>`; }
        s += `</g><path d="M${fx(-150, 1.05)} ${fy(1.05) - 22} L${fx(-150, 0.33)} ${fy(0.33) - 7} M${fx(-150, 1.05)} ${fy(1.05) - 12} L${fx(-150, 0.33)} ${fy(0.33) - 4}" stroke="#8a6a46" stroke-width="1.8"/>`;
        return s + `<rect width="316" height="200" fill="url(#${I('warm')})"/>`;
      }
      default: return '';
    }
  }
  // signs sit on a wall or on posts, above head height
  const SIGNPOS = { mill: [124, 70], farm: [104, 74], mine: [112, 74], dock: [120, 72], plantation: [110, 76], ranch: [120, 82] };
  DD.makePhoto = (scene, card, signs, seed) => {
    const r = rng(seed);
    const pid = 'ph' + (seed >>> 0).toString(36), I = (n) => pid + n;
    const uni = UNI[scene] || UNI.mill, kit = KIT[scene] || KIT.mill;
    const outdoor = scene !== 'mill';
    const tells = [];
    const spots = [[70, 128, 1.05], [158, 104, 0.78], [246, 130, 1.0]];
    let people = '';
    const clone = card.tells.includes('clone');
    const look = (i) => ({ pose: Math.floor(r() * 3), skin: SKIN[(i * 2 + Math.floor(r() * 5)) % SKIN.length], shirt: uni[i % uni.length], pants: kit.pants[i % kit.pants.length], hat: kit.hats[i % kit.hats.length], hc: kit.hc[(i + Math.floor(r() * 3)) % kit.hc.length], vest: kit.vest, fem: i === 1 || r() < 0.4, hairC: ['#1d1612', '#2a1a10', '#3a2416'][Math.floor(r() * 3)] });
    const first = look(0);
    spots.forEach(([x, y, s], i) => {
      const scale = clone ? 1.0 : s;
      const o = clone ? first : Object.assign(look(i), { pose: (first.pose + i) % 3 });
      if (outdoor) {
        const wrong = card.tells.includes('shadow') && i === 2;
        const dx = wrong ? -18 : 14;
        people += `<ellipse cx="${x + dx * scale}" cy="${y + 60 * scale}" rx="${(wrong ? 22 : 16) * scale}" ry="${4 * scale}" fill="#000" opacity=".35" filter="url(#${I('b1')})"/>`;
        if (wrong) tells.push({ x: x + dx, y: y + 58, label: 'Shadow points the wrong way' });
      }
      people += `<ellipse cx="${x}" cy="${y + 59.5 * scale}" rx="${9 * scale}" ry="${2 * scale}" fill="#000" opacity=".4"/>`;
      people += person(x, y, scale, o, I);
    });
    if (clone) { tells.push({ x: 158, y: 92, label: 'Same person copied 3 times' }); tells.push({ x: 70, y: 118, label: 'Same size at different distances' }); }
    const garbled = card.tells.includes('sign');
    const sp = SIGNPOS[scene] || [120, 76];
    const signTxt = garbled ? signs[1] : signs[0];
    const sw = Math.max(64, signTxt.length * 4.15 + 12), scx = sp[0] + 38, sx = scx - sw / 2;
    const posts = outdoor && scene !== 'dock' ? `<path d="M${sx + 6} ${sp[1] + 3} V${sp[1] + 30} M${sx + sw - 6} ${sp[1] + 3} V${sp[1] + 30}" stroke="#5a4632" stroke-width="2.2"/>` : '';
    const sign = `${posts}<rect x="${sx + 1}" y="${sp[1] - 9}" width="${sw}" height="14" fill="#000" opacity=".3"/><rect x="${sx}" y="${sp[1] - 10}" width="${sw}" height="14" rx="1" fill="#e6c34a" stroke="#8a6a1a" stroke-width=".6"/><text x="${scx}" y="${sp[1] - 0.5}" text-anchor="middle" fill="#2a2418" font-family="Arial, Helvetica, sans-serif" font-size="7" font-weight="700">${DD.esc(signTxt)}</text>`;
    if (garbled) tells.push({ x: scx, y: sp[1] - 4, label: 'Garbled sign text' });
    const lg = (id, a, b, c) => `<linearGradient id="${I(id)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/>${c ? `<stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>` : `<stop offset="1" stop-color="${b}"/>`}</linearGradient>`;
    const svg = `<svg width="316" height="200" viewBox="0 0 316 200" role="img" aria-label="Audit photo: ${DD.esc(card.claim || '')}" style="display:block;filter:contrast(1.06) saturate(1.08)">
      <defs>
        ${lg('wall', '#14171d', '#3c424c', '#4c525c')}${lg('floorg', '#7a7e84', '#3a3d42', '#202226')}${lg('sky', '#8cc0e8', '#e6eee0')}${lg('canopysky', '#d8ead0', '#a8c890')}
        ${lg('soilg', '#7a5a32', '#4e3820', '#3a2818')}${lg('haze', '#dccaa6', '#efe0c0')}${lg('earth', '#b06a3a', '#8a4a26', '#6a3820')}${lg('seasky', '#6aa4d4', '#d4e6f2')}
        ${lg('sea', '#3a7a9a', '#1a4a6a')}${lg('deck', '#9a9ea4', '#5a5e64', '#34373c')}${lg('dusk', '#e8906a', '#f4c48e', '#f8dcae')}${lg('grass', '#8aa84a', '#5a7a2e', '#3e5a20')}
        ${lg('dust', 'rgba(240,220,190,0)', 'rgba(240,220,190,.22)')}
        <linearGradient id="${I('trunk')}" x1="0" x2="1"><stop offset="0" stop-color="#3a2a1a"/><stop offset=".4" stop-color="#6a5038"/><stop offset="1" stop-color="#2a1e14"/></linearGradient>
        <linearGradient id="${I('shade')}" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient>
        <radialGradient id="${I('face')}" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></radialGradient>
        <radialGradient id="${I('sun')}"><stop offset="0" stop-color="#fff8e0" stop-opacity=".95"/><stop offset=".35" stop-color="#fff0c8" stop-opacity=".45"/><stop offset="1" stop-color="#fff0c8" stop-opacity="0"/></radialGradient>
        <radialGradient id="${I('glow')}" cx=".5" cy=".35" r=".6"><stop offset="0" stop-color="#fff6dc" stop-opacity=".16"/><stop offset="1" stop-color="#fff6dc" stop-opacity="0"/></radialGradient>
        <linearGradient id="${I('warm')}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd890" stop-opacity=".14"/><stop offset=".5" stop-color="#ffd890" stop-opacity="0"/><stop offset="1" stop-color="#402010" stop-opacity=".12"/></linearGradient>
        <radialGradient id="${I('vig')}" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
        <filter id="${I('bl')}" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
        <filter id="${I('b1')}" x="-20%" y="-100%" width="140%" height="300%"><feGaussianBlur stdDeviation="1.2"/></filter>
        <filter id="${I('soft')}" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="1.4"/></filter>
        <filter id="${I('leaf')}" x="-10%" y="-10%" width="120%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".11" numOctaves="2" seed="${seed % 53}"/><feDisplacementMap in="SourceGraphic" scale="10" xChannelSelector="R" yChannelSelector="G"/></filter>
        <filter id="${I('tex')}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="${seed % 89}"/><feColorMatrix type="saturate" values="0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
        <filter id="${I('tex2')}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="3" seed="${seed % 71}"/><feColorMatrix type="saturate" values="0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
        <filter id="${I('grain')}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="${seed % 97}"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .16 0"/></filter>
      </defs>
      ${bg(scene, r, I)}${sign}${people}
      <rect width="316" height="200" filter="url(#${I('grain')})"/><rect width="316" height="200" fill="url(#${I('vig')})"/>
    </svg>`;
    return { svg, tells };
  };
})();
