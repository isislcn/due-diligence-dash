/* Phone layouts for the four games (only when the phone version is on).
   The stage files keep all the game rules; on phones they call these hooks, which rearrange the
   screen and add phone controls. Most phone buttons simply press the laptop button they stand in for
   (still in the page, hidden), so every rule, cost and sound stays the same. */
(function () {
  if (!DD.phone) return;
  const calm = () => DD.settings.motion || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const press = (root, sel) => { const b = root.querySelector(sel); if (b) b.click(); };
  // round icon button with a small caption underneath
  const rb = (id, icon, col, label, cost, aria, side) => `<button class="pround${side ? ' side' : ''}" id="${id}" style="--c:${col}" aria-label="${aria}"><span class="pround-i">${DD.icon(icon, col, 28, 2.2)}</span><span class="orb pround-l">${label}${cost ? `<b>${cost}</b>` : ''}</span></button>`;
  // keep a phone control in step with the hidden laptop one while the stage is on screen
  const every = (root, ms, fn) => { const iv = setInterval(() => { if (!root.isConnected) { clearInterval(iv); return; } fn(); }, ms); fn(); };
  const ICO = {
    leaf: 'M5 19c0-8 6-14 15-14 0 9-6 15-14 15M5 19l7-7',
    radar: 'M12 12l6-6M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5',
    ping: 'M12 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4M7 7a7 7 0 0 0 0 10M17 7a7 7 0 0 1 0 10M4 4a11 11 0 0 0 0 16M20 4a11 11 0 0 1 0 16',
    box: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
    scan: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 12h8M12 8v8',
    search: 'M10 4a6 6 0 1 0 0 12a6 6 0 1 0 0-12M15 15l6 6',
    talk: 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',
    check: 'M4 12l5 5L20 6'
  };
  const G = DD.phoneGame = {};

  /* ---------- Stage 1 · map: scaled up to full height, round tools and a big ✓ on the right ---------- */
  G.s1 = (root) => {
    // the map fills the height, unless that leaves less than 360 px for the rail (16:9 phones): then it shrinks and centres
    const map = root.querySelector('#map'), k = Math.min(DD.H / 420, (DD.W - 360) / 600), mw = Math.round(600 * k);
    // map and button rail sit together in the middle of wide screens, with no gap between them
    const rw = Math.min(420, Math.max(360, DD.W - mw)), off = Math.max(0, Math.round((DD.W - mw - rw) / 2));
    map.style.transform = `scale(${k})`;
    map.style.left = off + 'px';
    map.style.top = Math.max(0, Math.round((DD.H - 420 * k) / 2)) + 'px';
    const rail = el('div', 'p1rail');
    rail.style.left = (off + mw) + 'px'; rail.style.width = rw + 'px';
    rail.innerHTML = `<div class="p1tip" id="p1tip"></div>
      <div class="p1tools" id="p1tools">
        ${rb('p1view', ICO.leaf, '#7CFF6B', 'PLANT<br>HEALTH', '', 'Switch to the plant health layer', 1)}
        ${rb('p1radar', ICO.radar, '#2EF2FF', 'RADAR', '<span id="p1rc">−$200</span>', 'Radar pass, sees through cloud', 1)}
        ${rb('p1sharp', DD.ICON.lens, '#C49BFF', 'SHARPER', '−$500', 'Sharper image, 50 centimetre detail', 1)}
        ${rb('p1field', DD.ICON.pin, '#FFC23D', 'AUDITOR', '−$2,000', 'Field auditor, circles any change', 1)}
      </div>
      <button class="p1pass" id="p1pass" aria-label="No change: pass this plot">${DD.icon(ICO.check, '#7CFF6B', 34, 3)}<span class="orb">NO CHANGE</span></button>`;
    root.appendChild(rail);
    let ndvi = false;
    rail.querySelector('#p1view').onclick = () => { ndvi = !ndvi; press(root, `[data-view="${ndvi ? 'ndvi' : 'true'}"]`); rail.querySelector('#p1view').classList.toggle('on', ndvi); };
    rail.querySelector('#p1radar').onclick = () => press(root, '[data-tool="radar"]');
    rail.querySelector('#p1sharp').onclick = () => press(root, '[data-tool="sharp"]');
    rail.querySelector('#p1field').onclick = () => press(root, '[data-tool="field"]');
    rail.querySelector('#p1pass').onclick = () => press(root, '[data-pass]');
    // plot labels sit on the map; the tip box (cloud cover, first-plot help) is mirrored into the rail
    every(root, 300, () => {
      const w = root.querySelector('#wild'), t = rail.querySelector('#p1tip');
      if (w && t.innerHTML !== w.innerHTML) t.innerHTML = w.innerHTML;
      const want = root.querySelector('[data-tool="radar"]'); rail.querySelector('#p1radar').classList.toggle('want', !!(want && want.classList.contains('want')));
      const rc = root.querySelector('#radar-cost'); if (rc) rail.querySelector('#p1rc').textContent = rc.textContent;
      // a new plot resets the layer to true colour
      const tv = root.querySelector('[data-view="true"]'); if (tv && tv.style.color === 'rgb(13, 10, 48)' && ndvi) { ndvi = false; rail.querySelector('#p1view').classList.remove('on'); }
    });
  };

  /* ---------- Stage 2 · transit: two hexes, a route and a truck or ship ---------- */
  const PORT = 'M4 28h32M8 28V14h10v14M22 28V8h8v20M26 8V2M18 14l4-6';
  const MILL = 'M4 28V12l8 5v-5l8 5v-5l8 5v11zM30 28V4h5v24';
  const TRUCK = 'M2 4h26v16H2zM28 10h9l5 6v4H28zM10 26a4 4 0 1 0 0-8a4 4 0 1 0 0 8M34 26a4 4 0 1 0 0-8a4 4 0 1 0 0 8';
  const SHIP = 'M2 18h40l-6 9H8zM10 18V9h14v9M24 13h9v5M15 9V4';
  G.s2 = (root, S, pack) => {
    const pl = root.querySelector('#pl'), W = pl.clientWidth, H = pl.clientHeight;
    const name = (s) => String(s || '').split('·')[0].trim();
    const toIcon = /PORT|HUB|TERMINAL/i.test(S.to) ? PORT : MILL;
    const y = H - 78, x0 = 150, x1 = W - 150;
    const sc = el('div', 'p2scene');
    sc.setAttribute('aria-hidden', 'true');
    sc.innerHTML = `${S.sea ? `<div class="p2sea" style="top:${y - 34}px"></div>` : ''}
      <svg class="p2route" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><path d="M${x0} ${y}C${x0 + 160} ${y - 50} ${x1 - 160} ${y + 50} ${x1} ${y}" fill="none" stroke="#2EF2FF" stroke-width="4" stroke-dasharray="14 10" opacity=".8"/></svg>
      <div class="p2hex" style="left:20px;top:${y - 52}px;--c:${pack.c1}"><span><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${pack.d}" stroke="${pack.c1}"/><path d="${pack.d2}" stroke="${pack.c2}"/></svg><b class="orb">${name(S.from)}</b></span></div>
      <div class="p2hex" style="right:20px;top:${y - 52}px;--c:#2EF2FF"><span><svg width="44" height="33" viewBox="0 0 40 30" fill="none" stroke="#2EF2FF" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="${toIcon}"/></svg><b class="orb">${name(S.to)}</b></span></div>
      <div class="p2veh" style="top:${y - 20}px;--x0:${x0}px;--x1:${x1 - 50}px"><svg width="50" height="34" viewBox="0 0 44 30" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round" style="filter:drop-shadow(0 0 6px #2EF2FF)"><path d="${S.sea ? SHIP : TRUCK}"/></svg></div>
      <div class="p2top">Swipe <b>tampered or impossible</b> readings.</div>`;
    pl.insertBefore(sc, pl.firstChild);
    const tools = el('div', 'p2tools', rb('p2ping', ICO.ping, '#2EF2FF', 'RE-PING', '−$150', 'Re-ping sensors, 150 dollars', 1) + rb('p2open', ICO.box, '#FFC23D', 'OPEN', '−$800', 'Open the container, 800 dollars', 1));
    tools.id = 'p2tools';
    pl.appendChild(tools);
    tools.querySelector('#p2ping').onclick = (e) => { e.stopPropagation(); press(root, '[data-tool="ping"]'); };
    tools.querySelector('#p2open').onclick = (e) => { e.stopPropagation(); press(root, '[data-tool="open"]'); };
    tools.addEventListener('pointerdown', (e) => e.stopPropagation());
  };

  // first seconds of stage 2: a finger slices a tampered chip in two, to show the move
  G.s2demo = (pl) => {
    const d = el('div', 'p2demo');
    d.setAttribute('aria-hidden', 'true');
    d.style.left = Math.round(pl.clientWidth / 2 - 60) + 'px'; d.style.top = Math.round(pl.clientHeight * 0.44) + 'px';
    const chip = '<span class="orb p2dk">SEAL SENSOR</span><span class="orb p2dv">OPENED · 03:12</span>';
    d.innerHTML = `<div class="p2dchip a">${chip}</div><div class="p2dchip b">${chip}</div>
      <svg class="p2dcut" width="340" height="150" viewBox="0 0 340 150"><path d="M10 122L330 28" stroke="#FFD0EA" stroke-width="7" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" style="filter:drop-shadow(0 0 8px #FF2E9A)"/></svg>
      <i class="p2dfinger"></i><span class="orb p2dtag">SWIPE ✂ TAMPERED READINGS</span>`;
    pl.appendChild(d);
    const q = (s) => d.querySelector(s);
    if (calm() || !d.animate) { q('.b').remove(); setTimeout(() => d.remove(), 2600); return; }
    const A = (e, k, o) => e.animate(k, Object.assign({ fill: 'both', easing: 'ease-out' }, o));
    A(d, [{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.88 }, { opacity: 0 }], { duration: 2600, easing: 'linear' });
    A(q('.p2dfinger'), [{ transform: 'translate(10px,122px)', opacity: 0 }, { transform: 'translate(10px,122px)', opacity: 1, offset: 0.22 }, { transform: 'translate(330px,28px)', opacity: 1, offset: 0.78 }, { transform: 'translate(330px,28px)', opacity: 0 }], { duration: 1300, delay: 150, easing: 'linear' });
    A(q('.p2dcut path'), [{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1 }], { duration: 700, delay: 450, easing: 'cubic-bezier(.5,0,.6,1)' });
    A(q('.p2dcut'), [{ opacity: 1 }, { opacity: 0 }], { duration: 400, delay: 1200 });
    A(q('.a'), [{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(-46px,-34px) rotate(-12deg)', opacity: 0 }], { duration: 800, delay: 1150 });
    A(q('.b'), [{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(46px,34px) rotate(12deg)', opacity: 0 }], { duration: 800, delay: 1150 });
    setTimeout(() => { if (d.isConnected) DD.audio.sfx('slice'); }, 1150);
    setTimeout(() => d.remove(), 2700);
  };

  // decision banner: slanted, rounded, wraps between words only (stages 3 and 4)
  G.verdict = (host, target, text, col, size, ms, fx, fy) => {
    const hr = host.getBoundingClientRect(), tr = target.getBoundingClientRect(), z = hr.width / host.offsetWidth || 1;
    const e = el('div', 'pop pverdict');
    e.style.left = Math.round((tr.left - hr.left + tr.width * fx) / z) + 'px'; e.style.top = Math.round((tr.top - hr.top + tr.height * fy) / z) + 'px';
    e.style.animationDuration = ms + 'ms'; e.style.borderColor = col; e.style.boxShadow = `0 0 26px ${col}`;
    e.innerHTML = String(text).split(' ').map((w) => DD.neon(w, col, '#fff', size)).join('');
    host.appendChild(e); setTimeout(() => e.remove(), ms + 100);
  };

  /* ---------- Stage 3 · audit: full-height photo, ✕ and ✓, and a MORE sheet ---------- */
  G.s3 = (root) => {
    // the top of each photo is sky or ceiling (signs and clues sit lower), so it is cropped to give the claim bar room
    const crop = 36, k = Math.min((DD.W - 430) / 316, (DD.H - 44 - 92) / (200 - crop));
    root.style.setProperty('--pk', k.toFixed(3)); root.style.setProperty('--crop', crop);
    // the card is exactly as wide as the scaled photo
    root.querySelector('#card').style.setProperty('width', Math.floor(316 * k) + 'px', 'important');
    const fake = root.querySelector('[data-ans="fake"]'), real = root.querySelector('[data-ans="real"]');
    fake.innerHTML = `<span class="p3ans" style="--c:#FF2E9A">${DD.icon('M6 6l12 12M18 6L6 18', '#FF5AB4', 44, 3.2)}</span><span class="orb p3ans-l">FAKE</span>`;
    real.innerHTML = `<span class="p3ans" style="--c:#7CFF6B">${DD.icon(ICO.check, '#7CFF6B', 44, 3.2)}</span><span class="orb p3ans-l">REAL</span>`;
    const tl = el('div', 'p3tools left', rb('p3ai', ICO.scan, '#C9A6FF', 'AI SCAN', '<span id="p3aic">−$50</span>', 'AI detector scan'));
    const tr = el('div', 'p3tools right', rb('p3rev', ICO.search, '#2EF2FF', 'SEARCH', '−$100', 'Reverse image search, 100 dollars') + rb('p3int', ICO.talk, '#FFC23D', 'INTERVIEW', '−$1,000', 'Worker interview, 1000 dollars'));
    tl.id = 'p3toolsL'; tr.id = 'p3toolsR';
    root.append(tl, tr);
    // ✕ / ✓ and the tools sit in the middle of the space between the screen edge and the photo
    const mid = Math.round((DD.W - 316 * k) / 4);
    fake.style.left = real.style.right = Math.max(4, mid - 75) + 'px';
    tl.style.left = tr.style.right = Math.max(96, mid) + 'px';
    tl.querySelector('#p3ai').onclick = () => press(root, '[data-tool="ai"]');
    tr.querySelector('#p3rev').onclick = () => press(root, '[data-tool="rev"]');
    tr.querySelector('#p3int').onclick = () => press(root, '[data-tool="int"]');
    every(root, 400, () => { const c = root.querySelector('#aicost'); if (c) tl.querySelector('#p3aic').textContent = c.textContent; });
  };
  // each new photo card: claim bar over the photo, proof lines and findings in a sheet
  G.card = (root, card, c) => {
    const kids = [...card.children];
    const claim = kids[2], proofs = kids[3], finds = card.querySelector('#finds'), note = card.querySelector('#c2note');
    if (kids[0]) kids[0].remove();
    if (note) note.remove();
    const bar = el('div', 'p3bar', `<span class="p3claim">${claim ? claim.innerHTML : ''}</span><button type="button" class="p3more orb" aria-expanded="false" aria-label="Read the claim, proof lines and findings">${DD.icon('M12 2.5a9.5 9.5 0 1 0 0 19a9.5 9.5 0 1 0 0-19M12 11v6M12 7.5h.01', '#2EF2FF', 20, 2.4)}MORE</button>`);
    if (claim) claim.remove();
    const sheet = el('div', 'p3sheet', `<button type="button" class="p3x" aria-label="Close">✕</button>
      <span class="orb p3lbl">SUPPLIER CLAIM</span><div class="p3txt">"${DD.esc(c.claim)}"</div>
      <span class="orb p3lbl" style="color:#FFC23D">PROOF LINES · FINDINGS</span>`);
    sheet.hidden = true;
    if (proofs) sheet.appendChild(proofs);
    if (finds) sheet.appendChild(finds);
    card.append(bar, sheet);
    const more = bar.querySelector('.p3more');
    const open = (on) => { sheet.hidden = !on; more.setAttribute('aria-expanded', on); };
    [more, sheet].forEach((b) => b.addEventListener('pointerdown', (e) => e.stopPropagation()));
    more.onclick = () => open(sheet.hidden);
    sheet.querySelector('.p3x').onclick = () => open(false);
    if (finds) new MutationObserver(() => open(true)).observe(finds, { childList: true });
  };

  /* ---------- Stage 4 · border: container dossier, padlock seal, crane, port lights ---------- */
  const STATUS = { valid: '#7CFF6B', revoked: '#FF2E9A', unknown: '#FFC23D' };
  const mark = (c) => (c === '#7CFF6B' ? '✓' : c === '#FF2E9A' ? '✕' : '!');
  G.s4 = (root, n) => {
    root._p4 = { res: [], n };
    // port lighting: crane beam, legs, lamps, a moving trolley, soft light pools
    const port = el('div', 'p4port', `<i class="g1"></i><i class="g2"></i><i class="g3"></i><i class="leg l"></i><i class="leg r"></i><i class="beam"></i><i class="trolley"></i>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<i class="lamp" style="left:${8 + i * 12}%;--c:${i % 2 ? '#FF5AB4' : '#D4FF4D'};animation-delay:${(i * 0.4).toFixed(1)}s"></i>`).join('')}`);
    port.setAttribute('aria-hidden', 'true');
    root.insertBefore(port, root.firstChild);
    // shipment progress: one container icon per shipment in the HUD pill
    const sub = root.querySelector('.phud-sub');
    if (sub) sub.innerHTML = `<span class="p4boxes" role="img" aria-label="Shipment progress">${Array.from({ length: n }, (_, i) => `<i data-i="${i}"></i>`).join('')}</span><span hidden>${sub.innerHTML}</span>`;
    // evidence bar under the cargo boxes: the seal, MORE EVIDENCE and the tokens from stages 1–3
    const dos = root.querySelector('#dos'), desk = root.querySelector('#deskc');
    const bar = el('div', 'p4bar');
    const more = desk.querySelector('[data-more]'), tk = root.querySelector('#tok');
    if (tk && tk.parentElement) { const g = tk.parentElement, l = g.querySelector('.lbl'); g.classList.add('p4toks'); if (l) l.textContent = 'VERIFICATION TOKENS'; bar.appendChild(g); }
    if (more) { more.classList.add('p4more'); bar.appendChild(more); }
    bar.appendChild(el('div', 'p4sealslot'));
    dos.parentElement.appendChild(bar);
    // wildcard bar becomes a LIVE ticker
    const wild = root.querySelector('#wild'), wt = root.querySelector('#wtxt');
    if (wild && wt) { wild.firstElementChild.innerHTML = '<i class="p4rec"></i>LIVE'; const win = el('div', 'p4tick'); wt.parentNode.insertBefore(win, wt); win.appendChild(wt); }
  };
  const boxes = (root, cur) => {
    const S = root._p4; if (!S) return;
    DD.$$('.p4boxes i', root).forEach((b) => {
      const i = +b.dataset.i, r = S.res[i];
      b.className = r ? 'r-' + r : i === cur ? 'cur' : '';
      b.textContent = r === 'detain' ? '✕' : r === 'late' ? '·' : r ? '✓' : '';
    });
  };
  // largest text that still fits the container (36px headline at most)
  const fit = (d) => {
    let f = 1;
    d.style.setProperty('--f', f);
    while (f > 0.5 && d.scrollHeight > d.clientHeight + 1) { f -= 0.04; d.style.setProperty('--f', f.toFixed(2)); }
  };
  const hook = (dos) => { const h = el('div', 'p4hook'); h.setAttribute('aria-hidden', 'true'); dos.appendChild(h); return h; };
  G.dossier = (root, s, sea, idx) => {
    const dos = root.querySelector('#dos'), S = root._p4 || { res: [] };
    for (let i = 0; i < idx; i++) if (!S.res[i]) S.res[i] = 'late';
    const zc = s.zk.ok === true ? '#7CFF6B' : s.zk.ok === false ? '#FF2E9A' : '#FFC23D';
    const tc = !s.track.gap ? '#7CFF6B' : s.track.gap > 4 ? '#FF2E9A' : '#FFC23D';
    const cc = STATUS[s.cred.status] || '#FFC23D';
    const box = (title, c, ic, line, small, extra) => `<div class="p4doc" style="--c:${c}"><i class="cc tl"></i><i class="cc tr"></i><i class="cc bl"></i><i class="cc br"></i>
      <div class="p4doc-h"><span class="orb p4ic">${ic}</span><span class="orb">${title}</span></div>
      <div class="p4line">${line}</div><div class="p4small">${small}</div>${extra || ''}</div>`;
    const code = 'CI-' + (2200 + ((idx * 37 + s.goods.length * 13) % 700));
    dos.innerHTML = `<div class="p4grid">
        ${box('SHIPMENT', '#2EF2FF', '▣', `${DD.esc(s.goods)} · ${DD.esc(s.qty)}`, `from ${DD.esc(s.origin)}`, '<div id="v-origin"></div>')}
        ${box('CREDENTIAL', cc, mark(cc), DD.esc(s.cred.name), `<b style="color:${cc}">${s.cred.status.toUpperCase()}</b> · ${DD.esc(String(s.cred.issuer).replace(/^did:web:/, ''))}`, '<div id="v-audit"></div>')}
        ${box('PROOF', zc, mark(zc), `"${DD.esc(s.zk.claim)}"`, s.zk.ok === true ? 'ZK proof: proven ✓' : s.zk.ok === false ? 'ZK proof: failed ✗' : 'No proof supplied')}
        ${box(sea ? 'SHIP TRACKING' : 'TRUCK GPS', tc, mark(tc), s.track.gap ? `${s.track.gap} hours dark` : 'No gaps', DD.esc(s.track.note), '<div id="v-log"></div>')}
      </div>

      <div id="morebox"></div>`;
    const slot = root.querySelector('.p4sealslot');
    if (slot) slot.innerHTML = `<div class="p4seal" data-st="sealed"><svg width="30" height="34" viewBox="0 0 34 38" aria-hidden="true"><g class="shackle"><path d="M9 17V11a8 8 0 0 1 16 0v6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></g><rect x="4" y="16" width="26" height="19" rx="4" fill="currentColor"/><path class="face" d="M17 22v6" fill="none" stroke="#0D0A30" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <span><b class="orb">SEALED</b><small>${code}</small></span></div>`;
    boxes(root, idx);
    DD.$$('.p4doc', dos).forEach((d) => { fit(d); const v = d.querySelector('[id^="v-"]'); if (v) new MutationObserver(() => fit(d)).observe(v, { childList: true }); });
    dos.getAnimations().forEach((a) => a.cancel());
    // the crane lowers each new shipment in (the first one is already on the quay)
    if (idx > 0 && !calm() && dos.animate) {
      const h = hook(dos);
      dos.animate([{ transform: 'translateY(-115%)' }, { transform: 'translateY(0)' }], { duration: 750, easing: 'cubic-bezier(.3,.7,.4,1)' });
      setTimeout(() => h.remove(), 900);
    }
  };
  G.stamped = (root, idx, dec) => {
    const S = root._p4; if (S) S.res[idx] = dec;
    boxes(root, -1);
    const b = root.querySelector(`.p4boxes i[data-i="${idx}"]`);
    if (b && b.animate && !calm()) b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.6)', offset: 0.3 }, { transform: 'scale(1.1)', offset: 0.6 }, { transform: 'scale(1)' }], { duration: 700, iterations: 2 });
    const seal = root.querySelector('.p4seal');
    if (seal) {
      const cut = dec === 'detain';
      seal.dataset.st = cut ? 'cut' : 'ok';
      seal.querySelector('.face').setAttribute('d', cut ? 'M12 21l10 9M22 21l-10 9' : 'M11 25l4 4 8-8');
      seal.querySelector('b').textContent = cut ? 'SEAL CUT' : 'SEAL OK';
      seal.querySelector('small').textContent = cut ? 'Opened' : 'Intact';
    }
    // after the stamp, the crane lifts the dossier away
    const dos = root.querySelector('#dos');
    if (!calm() && dos.animate) setTimeout(() => { if (!dos.isConnected) return; hook(dos); dos.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-115%)' }], { duration: 700, easing: 'ease-in', fill: 'forwards' }); }, 1050);
  };
  // the reporter's questions: a see-through pop-up with big answer buttons
  G.question = (q, qi, n) => `<div class="p4q" role="document">
      <div class="p4q-h"><span class="p4mic">${DD.icon('M9 3h6v11H9zM5 11a7 7 0 0 0 14 0M12 18v3', '#fff', 26, 2.4)}</span><span class="orb" style="font-size:18px;font-weight:700;letter-spacing:1px;color:#FF8AC6">REPORTER · QUESTION ${qi + 1} OF ${n}</span><span class="orb p4live"><i class="p4rec"></i>LIVE</span></div>
      <div class="p4q-bar" style="height:6px;background:rgba(255,194,61,.15);border-radius:3px"><div id="bq" style="height:100%;width:100%;background:#FFC23D;border-radius:3px"></div></div>
      <p class="p4q-q">"${DD.esc(q.q)}"</p>
      ${q.a.map((a, i) => `<button class="p4q-a" data-a="${i}"><span class="orb">${'ABC'[i]}</span>${DD.esc(a)}</button>`).join('')}
    </div>`;

  /* ---------- screen guides on phones: point at the phone controls ---------- */
  G.guide2 = (R, tag, box, root) => {
    const p = R('#pl'), tl = R('#p2tools'), tm = R('#hud-time-l');
    return `${tag(p.x + p.w / 2, p.y + p.h - 150, 'THE SHIPMENT ROUTE<br><small>sensor readings fly up from here</small>', '#7CFF6B', 'up')}
      <div class="gchips" style="left:${p.x + p.w / 2}px;top:${p.y + 46}px">
        <div class="gchip" style="--c:#FF2E9A"><span>SEAL OPENED · 03:12</span><b>✂ SWIPE IT</b></div>
        <div class="gchip" style="--c:#2EF2FF"><span>TEMP 4 °C · NORMAL</span><b>LEAVE IT</b></div>
        <div class="gchip" style="--c:#8A93B8"><span>NO SIGNAL…</span><b>LEAVE IT · NOT GUILT</b></div></div>
      ${box(tl, '#FFC23D')}${tag(tl.x - 12, tl.y + tl.h / 2, 'RE-CHECK READINGS<br><small>costs budget</small>', '#FFC23D', 'lt')}
      ${tag(tm.x + 40, tm.y + 26, 'TIMER STARTS AFTER THIS', '#2EF2FF')}`;
  };
  G.guide3 = (R, tag, box) => {
    const ph = R('#photo'), f = R('[data-ans="fake"]'), r = R('[data-ans="real"]'), ai = R('#p3toolsL'), src = R('#p3toolsR'), mo = R('.p3more'), tm = R('#hud-time-l');
    return `${box(ph, '#2EF2FF')}${tag(ph.x + ph.w / 2, ph.y + ph.h / 2 - 40, 'TOUCH THE PHOTO<br><small>hidden clues light up</small>', '#2EF2FF')}
      ${tag(f.x + f.w / 2, f.y + f.h + 10, 'FAKE OR STAGED<br><small>or drag the photo left</small>', '#FF2E9A')}
      ${tag(r.x + r.w / 2, r.y + r.h + 10, 'REAL<br><small>or drag it right</small>', '#7CFF6B')}
      ${box(mo, '#FFC23D')}${tag(mo.x + mo.w / 2, mo.y - 34, 'CLAIM + PROOF LINES', '#FFC23D')}
      ${box(ai, '#C9A6FF')}${tag(ai.x + ai.w / 2, ai.y - 34, 'AI SCAN · CAN BE WRONG', '#C9A6FF')}
      ${box(src, '#2EF2FF')}${tag(src.x + src.w / 2, src.y - 34, 'CHECK THE SOURCE', '#2EF2FF')}
      ${tag(tm.x + 40, tm.y + 26, 'TIMER STARTS AFTER THIS', '#2EF2FF')}`;
  };
  G.guide4 = (R, tag, box, root) => {
    const dos = root.querySelector('#dos'), d = [...dos.querySelectorAll('.p4doc')].map(R), rl = R('[data-dec="release"]'), dt = R('[data-dec="detain"]'), tk = R(root.querySelector('#tok').parentElement), wl = R('#wild');
    const at = (c, text, col) => tag(c.x + c.w / 2, c.y + c.h - 16, text, col);
    return `${at(d[0], 'WHAT IS SHIPPED, AND FROM WHERE', '#2EF2FF')}
      ${at(d[1], 'DIGITAL CERTIFICATE<br><small>valid · revoked · unknown issuer</small>', '#FF8ACB')}
      ${at(d[2], 'PROVES A CLAIM<br><small>without showing private data</small>', '#FFC23D')}
      ${at(d[3], 'TRACKING<br><small>hours dark = hidden stops?</small>', '#2EF2D0')}
      ${box({ x: rl.x, y: rl.y, w: rl.w, h: dt.y + dt.h - rl.y }, '#7CFF6B', 6)}${tag(rl.x - 12, rl.y + 30, 'HOLD TO STAMP', '#7CFF6B', 'lt')}
      ${box(tk, '#A15CFF')}${tag(tk.x + tk.w / 2, tk.y - 30, 'VERIFICATION TOKENS FROM STAGES 1–3', '#C9A0FF')}
      ${box(wl, '#FFC23D', 2)}${tag(wl.x + wl.w * 0.62, wl.y + 1, 'NEWS · NEW RULES · A REPORTER QUESTIONS YOU AT THE END', '#FFC23D')}`;
  };
})();
