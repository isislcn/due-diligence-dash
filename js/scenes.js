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

  /* ---------- satellite plot generator ---------- */
  DD.makePlot = (terrain, seed, hasAnomaly, cloudy) => {
    const r = rng(seed);
    const W = 600, H = 420;
    const cx = 300 + (r() - 0.5) * 60, cy = 200 + (r() - 0.5) * 40;
    const plot = [[cx - 150 - r() * 30, cy - 110 + r() * 20], [cx + 140 + r() * 30, cy - 120 + r() * 20], [cx + 160 + r() * 20, cy + 90 + r() * 20], [cx - 140 - r() * 20, cy + 110 - r() * 20]];
    let anomaly = null;
    if (hasAnomaly) {
      const ax = cx + 20 + r() * 90, ay = cy - 50 + r() * 100, rad = 28 + r() * 22;
      const pts = []; const n = 7;
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const rr = rad * (0.7 + r() * 0.5); pts.push([ax + Math.cos(a) * rr * 1.3, ay + Math.sin(a) * rr]); }
      anomaly = { poly: pts, cx: ax, cy: ay, rad: rad * 1.4 };
    }
    return { terrain, seed, plot, anomaly, cloudy, W, H };
  };

  DD.renderSat = (canvas, P, phase, sharp) => {
    const W = P.W, H = P.H;
    const full = document.createElement('canvas'); full.width = W; full.height = H;
    const ctx = full.getContext('2d');
    const img = ctx.createImageData(W, H); const d = img.data;
    const N = noise2(P.seed), N2 = noise2(P.seed + 7);
    const r = rng(P.seed + 3);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4;
        let R, G, B;
        if (P.terrain === 'forest') {
          const h = N(x * 0.012, y * 0.012, 3), det = N(x * 0.11, y * 0.11, 4), sh = det - N(x * 0.11 + 0.15, y * 0.11 + 0.15, 4);
          const l = 0.75 + sh * 3.2 + (h - 0.5) * 0.5;
          R = mix(18, 52, det) * l; G = mix(62, 128, det) * l; B = mix(28, 48, det) * l;
        } else if (P.terrain === 'cropland') {
          const cs = 72, gx = Math.floor((x + y * 0.25) / cs), gy = Math.floor(y / 58);
          const id = (gx * 31 + gy * 17 + P.seed) % 7;
          const stripe = Math.sin((x + y * 0.25) * 0.9) * 0.5 + 0.5;
          const det = N(x * 0.08, y * 0.08, 3);
          const ripe = phase === 'after' ? 1 : 0.25;
          const base = [[120, 150, 70], [150, 170, 90], [200, 200, 190], [170, 140, 100], [110, 140, 60], [215, 210, 200], [140, 120, 80]][id];
          const soil = [150, 115, 80];
          const k = (id === 2 || id === 5) ? ripe : (id === 3 || id === 6) ? 0.1 : ripe * 0.9 + 0.1;
          R = mix(soil[0], base[0], k) * (0.85 + stripe * 0.15) * (0.9 + det * 0.2);
          G = mix(soil[1], base[1], k) * (0.85 + stripe * 0.15) * (0.9 + det * 0.2);
          B = mix(soil[2], base[2], k) * (0.85 + stripe * 0.15) * (0.9 + det * 0.2);
          const edgeX = ((x + y * 0.25) % cs) < 2, edgeY = (y % 58) < 2;
          if (edgeX || edgeY) { R = 120; G = 105; B = 80; }
        } else if (P.terrain === 'mining') {
          const h = N(x * 0.01, y * 0.01, 3), det = N(x * 0.09, y * 0.09, 4), sh = det - N(x * 0.09 + 0.2, y * 0.09 + 0.2, 4);
          const veg = N2(x * 0.02, y * 0.02, 3) > 0.58;
          const l = 0.85 + sh * 2.5;
          if (veg) { R = 50 * l; G = 95 * l; B = 45 * l; } else { R = mix(150, 196, det) * l; G = mix(85, 120, det) * l; B = mix(55, 75, det) * l; }
          R *= 0.9 + h * 0.2;
        } else { // ocean
          const det = N(x * 0.03, y * 0.03, 4), w = Math.sin(x * 0.25 + det * 6) * 0.5 + 0.5;
          const land = x < 90 + N2(0, y * 0.01, 3) * 80;
          if (land) { const l2 = N(x * 0.1, y * 0.1, 3); R = 60 * (0.8 + l2 * 0.4); G = 90 * (0.8 + l2 * 0.4); B = 55; }
          else { R = 10 + det * 14 + w * 6; G = 34 + det * 24 + w * 8; B = 62 + det * 40 + w * 10; }
        }
        d[i] = R; d[i + 1] = G; d[i + 2] = B; d[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    // features
    ctx.lineCap = 'round';
    if (P.terrain === 'forest') {
      ctx.strokeStyle = '#1d3a40'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-10, 350); ctx.bezierCurveTo(120, 310, 220, 380, 340, 345); ctx.bezierCurveTo(460, 310, 540, 340, 610, 325); ctx.stroke();
      ctx.strokeStyle = '#3a6670'; ctx.lineWidth = 6; ctx.stroke();
      ctx.strokeStyle = 'rgba(180,140,98,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(40, 420); ctx.bezierCurveTo(90, 300, 130, 240, 160, 160); ctx.bezierCurveTo(200, 80, 260, 50, 340, 30); ctx.stroke();
    }
    if (P.terrain === 'mining') {
      const px = 470, py = 330;
      for (let k = 6; k > 0; k--) { ctx.fillStyle = k % 2 ? '#7a4a2c' : '#9a6440'; ctx.beginPath(); ctx.ellipse(px, py, 30 + k * 14, 18 + k * 9, -0.3, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#3d5f78'; ctx.beginPath(); ctx.ellipse(px, py, 26, 14, -0.3, 0, Math.PI * 2); ctx.fill();
    }
    if (P.terrain === 'ocean') {
      for (let k = 0; k < 3; k++) { const vx = 120 + r() * 120, vy = 40 + r() * 340; vessel(ctx, vx, vy, r() * 3); }
    }
    // anomaly (after only)
    if (phase === 'after' && P.anomaly) {
      const A = P.anomaly;
      if (P.terrain === 'forest') {
        ctx.save(); ctx.beginPath(); A.poly.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.clip();
        const g = ctx.createImageData(1, 1);
        for (let y = A.cy - A.rad * 1.6; y < A.cy + A.rad * 1.6; y += 2) for (let x = A.cx - A.rad * 1.8; x < A.cx + A.rad * 1.8; x += 2) {
          const t = N(x * 0.2, y * 0.2, 3); ctx.fillStyle = `rgb(${130 + t * 50},${90 + t * 35},${55 + t * 20})`; ctx.fillRect(x, y, 2, 2);
        }
        ctx.fillStyle = 'rgba(60,100,40,.85)';
        for (let y = A.cy - A.rad * 1.6; y < A.cy + A.rad * 1.6; y += 7) for (let x = A.cx - A.rad * 1.8; x < A.cx + A.rad * 1.8; x += 7) { ctx.beginPath(); ctx.arc(x + (y % 14 ? 3 : 0), y, 1.4, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore(); void g;
      } else if (P.terrain === 'cropland') {
        ctx.save(); ctx.beginPath(); A.poly.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.clip();
        for (let y = A.cy - A.rad * 1.6; y < A.cy + A.rad * 1.6; y += 2) for (let x = A.cx - A.rad * 1.8; x < A.cx + A.rad * 1.8; x += 2) { const t = N(x * 0.25, y * 0.25, 2); ctx.fillStyle = `rgb(${158 + t * 30},${118 + t * 22},${80 + t * 16})`; ctx.fillRect(x, y, 2, 2); }
        ctx.restore();
      } else if (P.terrain === 'mining') {
        for (let k = 0; k < 18; k++) { const a = r() * Math.PI * 2, rr = r() * A.rad * 0.9; const x = A.cx + Math.cos(a) * rr * 1.2, y = A.cy + Math.sin(a) * rr; ctx.fillStyle = '#e2b48a'; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#2a1a12'; ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill(); }
      } else {
        for (let k = 0; k < 4; k++) vessel(ctx, A.cx + (r() - 0.5) * A.rad * 1.4, A.cy + (r() - 0.5) * A.rad, r() * 3);
      }
    }
    // output: blurry (10 m) or sharp
    const out = canvas.getContext('2d');
    out.imageSmoothingEnabled = true;
    if (sharp) out.drawImage(full, 0, 0);
    else { const t = document.createElement('canvas'); t.width = 150; t.height = 105; t.getContext('2d').drawImage(full, 0, 0, 150, 105); out.drawImage(t, 0, 0, W, H); }
  };
  function vessel(ctx, x, y, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.strokeStyle = 'rgba(220,240,255,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-26, -4); ctx.moveTo(-6, 0); ctx.lineTo(-26, 4); ctx.stroke();
    ctx.fillStyle = '#f0f6ff'; ctx.beginPath(); ctx.ellipse(0, 0, 6, 2.4, 0, 0, Math.PI * 2); ctx.fill();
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
