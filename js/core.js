/* Due Diligence Dash — core engine (no build step, plain scripts). */
window.DD = (function () {
  const DD = { W: 960, H: 600, screens: {}, scale: 1, paused: false };

  /* ---------- storage (safe) ---------- */
  DD.store = {
    get(k, d) { try { const v = localStorage.getItem('dd_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('dd_' + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };

  DD.settings = Object.assign({
    motion: false, contrast: false, captions: true, reader: false, keys: false,
    sysCursor: false, tap: false, music: true, sfx: true, timer: 1, text: 0, colour: 0
  }, DD.store.get('settings', {}));
  DD.player = Object.assign({ name: 'NOVA_7', avatar: 1, role: 0, made: false }, DD.store.get('player', {}));
  DD.state = { packId: DD.store.get('pack', 'cocoa'), mode: DD.store.get('mode', 'arcade') };
  DD.unlocked = DD.store.get('casefiles', []);

  DD.saveSettings = () => { DD.store.set('settings', DD.settings); DD.applySettings(); };
  DD.savePlayer = () => DD.store.set('player', DD.player);

  /* ---------- helpers ---------- */
  DD.$ = (s, r) => (r || document).querySelector(s);
  DD.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  DD.esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  DD.rand = (a, b) => a + Math.random() * (b - a);
  DD.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  DD.shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  DD.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  DD.money = (n) => '$' + Math.round(n).toLocaleString('en-US');
  DD.pack = () => DD.PACKS.find((p) => p.id === DD.state.packId) || DD.PACKS[0];
  DD.HEX = '30,2 90,2 118,52 90,102 30,102 2,52';

  /* convert a pointer event to coordinates inside an element, in game pixels */
  // the scale is measured on the element itself, so it also works inside extra CSS transforms (phone layouts)
  DD.local = (e, el) => {
    const r = el.getBoundingClientRect();
    const k = el.offsetWidth ? r.width / el.offsetWidth : DD.scale;
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
  };

  /* broken-tube neon text */
  const MA = [0, 90, 30, 120, 60, 150, 15, 105], MP = [34, 58, 46, 26, 64, 40, 52, 30, 62, 44];
  DD.neon = (text, color, core, size, extra) => {
    const letters = String(text).split('').map((ch, i) => {
      if (ch === ' ') return '<span style="width:.3em">&nbsp;</span>';
      const a = MA[i % 8], b = MA[(i + 3) % 8], p = MP[i % 10], q = MP[(i + 5) % 10];
      const m = `linear-gradient(${a}deg,#000 ${p}%,transparent ${p}%,transparent ${p + 7}%,#000 ${p + 7}%),linear-gradient(${b}deg,#000 ${q}%,transparent ${q}%,transparent ${q + 6}%,#000 ${q + 6}%)`;
      return `<span style="-webkit-mask-image:${m};mask-image:${m};-webkit-mask-composite:source-in;mask-composite:intersect">${DD.esc(ch)}</span>`;
    }).join('');
    return `<span class="neon ${extra || ''}" style="--c:${color};--core:${core || '#fff'};font-size:${size || 32}px">${letters}</span>`;
  };

  /* icons */
  DD.icon = (d, color, size, sw) => `<svg width="${size || 20}" height="${size || 20}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw || 1.8}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"></path></svg>`;
  DD.ICON = {
    acc: 'M12 1.5a10.5 10.5 0 1 0 0 21a10.5 10.5 0 1 0 0-21M12 5a1.6 1.6 0 1 0 0 3.2a1.6 1.6 0 1 0 0-3.2M6.5 9.5l5.5 1.2 5.5-1.2M12 10.7v4M12 14.7l-3 4.3M12 14.7l3 4.3',
    sat: 'M3 9l4-4 4 4-4 4zM13 15l4-4 4 4-4 4zM9 11l4 4M14 5a5 5 0 0 1 5 5',
    ship: 'M3 15h18l-2 5H5zM6 15V9h5v6M11 11h6v4M8 6v3',
    lens: 'M10 4a6 6 0 1 0 0 12a6 6 0 1 0 0-12M15 15l6 6',
    stamp: 'M10 3h4v8h-4zM8 11h8v3H8zM5 14h14v4H5zM3 21h18',
    radar: 'M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16M12 12L17 7M12 4v2',
    pin: 'M12 21s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10zM12 9a2 2 0 1 0 0 4a2 2 0 1 0 0-4',
    trophy: 'M7 4h10v4a5 5 0 0 1-10 0zM12 13v4M8 20h8M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4',
    folder: 'M3 6h7l2 2h9v11H3z', book: 'M4 5h7v14H4zM13 5h7v14h-7z',
    gear: 'M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M5 19l3-3M16 8l3-3'
  };
  DD.hexIcon = (pack, w, h, sw) => `<svg width="${w || 46}" height="${h || 40}" viewBox="0 0 120 104" aria-hidden="true" style="filter:drop-shadow(0 0 6px ${pack.c1})"><polygon points="${DD.HEX}" fill="rgba(255,255,255,.05)" stroke="${pack.c1}" stroke-width="${sw || 4}" stroke-dasharray="58 4 40 4"></polygon><g transform="translate(28,20) scale(2.6)"><path d="${pack.d}" fill="none" stroke="${pack.c1}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"></path><path d="${pack.d2}" fill="none" stroke="${pack.c2}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"></path></g></svg>`;
  DD.packBadge = (pack) => `<div class="packbadge">${DD.hexIcon(pack)}<div style="display:flex;flex-direction:column;line-height:1"><span class="orb" style="font-size:8px;letter-spacing:2px;color:var(--muted)">PACK</span><span class="tilt" style="font-size:20px;white-space:nowrap;color:${pack.c1};text-shadow:0 0 6px ${pack.c1},0 0 16px ${pack.c1}">${pack.name}</span></div></div>`;

  /* ---------- settings → DOM ---------- */
  DD.applySettings = () => {
    const app = DD.$('#app'); const s = DD.settings;
    app.classList.toggle('reduce-motion', !!s.motion);
    app.classList.toggle('contrast', !!s.contrast);
    app.classList.toggle('keys', !!s.keys);
    app.classList.toggle('sys-cursor', !!s.sysCursor);
    app.classList.toggle('cb', s.colour > 0);
    app.style.setProperty('--ts', [1, 1.12, 1.25][s.text] || 1);
    if (DD.audio) DD.audio.applySettings();
    if (DD.current && DD.current.refit) DD.current.refit(); // e.g. results page re-fits after a text-size change
  };
  DD.setCursor = (kind) => {
    const app = DD.$('#app');
    app.className = app.className.replace(/\bcur-\w+/g, '').trim();
    app.classList.add('cur-' + (kind || 'pointer'));
  };
  DD.timerMult = () => [1.5, 1, Infinity][DD.settings.timer] * (DD.state.mode === 'analyst' ? 1.25 : 1);
  DD.practice = () => DD.settings.timer === 2;

  /* ---------- screen fit ---------- */
  DD.fit = () => {
    const s = Math.min(window.innerWidth / DD.W, window.innerHeight / DD.H);
    DD.scale = s;
    DD.$('#stage-wrap').style.transform = `scale(${s})`;
  };

  /* ---------- router ---------- */
  DD.go = (name, params) => {
    if (DD.current && DD.current.unmount) { try { DD.current.unmount(); } catch (e) { console.error(e); } }
    DD.clearOverlays();
    DD.paused = false;
    const root = DD.$('#screen');
    root.innerHTML = '';
    root.className = 'screen scr-' + name;
    const scr = DD.screens[name];
    DD.current = scr; DD.currentName = name;
    // remember budget and tokens at the start of each stage, for the STAGE CLEAR animation
    if (DD.run && /^stage\d$/.test(name)) { DD.run.stageStart = { budget: DD.run.budget, tokens: Object.assign({}, DD.run.tokens) }; DD.histMark(); }
    DD.setCursor(scr.cursor || 'pointer');
    scr.mount(root, params || {});
    DD.announce(scr.title || name);
    if (DD.audio) DD.audio.music.play(scr.music || 'menu');
  };

  /* ---------- loop (pause aware) ---------- */
  DD.loop = (fn) => {
    let last = performance.now(), run = true;
    const f = (t) => {
      if (!run) return;
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      if (!DD.paused) fn(dt);
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
    return () => { run = false; };
  };

  /* ---------- run state ---------- */
  DD.newRun = () => {
    const analyst = DD.state.mode === 'analyst';
    const b = analyst ? 5000 : 6000;
    DD.run = {
      score: 0, trust: 70, harm: 0, budget: b, budgetStart: b,
      tokens: { sat: 0, sensor: 0, audit: 0 }, combo: 0, bestCombo: 0, start: Date.now(),
      stats: { s1: [0, 0], s2: [0, 0], s3: [0, 0], s4: [0, 0], boss: [0, 0] },
      perkUsed: {}, expose: 0, memo: [], hist: [{ st: 0, t: 70, h: 0 }]
    };
  };
  // trust/harm history for the results sparkline: one point per change, tagged with the stage (5 = boss)
  DD.histMark = () => { const R = DD.run; if (!R || !R.hist) return; const m = /^stage(\d)$/.exec(DD.currentName || ''); R.hist.push({ st: R.boss ? 5 : m ? +m[1] : 0, t: R.trust, h: R.harm }); };
  DD.addScore = (n) => { DD.run.score = Math.max(0, DD.run.score + Math.round(n)); DD.updateHud(); };
  DD.addTrust = (n) => { DD.run.trust = DD.clamp(DD.run.trust + n, 0, 100); DD.histMark(); DD.updateHud(); };
  DD.addHarm = (n) => { DD.run.harm = DD.clamp(DD.run.harm + n, 0, 10); DD.histMark(); DD.updateHud(); };
  DD.stat = (k, ok) => { DD.run.stats[k][1]++; if (ok) DD.run.stats[k][0]++; };
  DD.spend = (amount, label) => {
    if (DD.run.budget < amount) { DD.toast('Not enough budget', '#FF8ACB'); DD.audio.sfx('bad'); return false; }
    DD.run.budget -= amount; DD.updateHud(); DD.audio.sfx('coin');
    DD.announce(`${label}: spent ${DD.money(amount)}. ${DD.money(DD.run.budget)} left.`);
    return true;
  };

  /* ---------- HUD ---------- */
  DD.hudHTML = (o) => {
    const p = DD.pack();
    return `<div class="glass hud">
      <button class="pausebtn" data-pause aria-label="Pause, accessibility and sound settings (P or Esc)" title="Pause · Accessibility (P / Esc)">
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><rect x="2" y="1" width="3.5" height="12" rx="1" fill="#2EF2FF"/><rect x="8.5" y="1" width="3.5" height="12" rx="1" fill="#2EF2FF"/></svg>
        <span class="acc">${DD.icon(DD.ICON.acc, '#2EF2FF', 15)}</span></button>
      <div style="display:flex;align-items:center;gap:10px">
        <svg width="40" height="35" viewBox="0 0 120 104" aria-hidden="true" style="filter:drop-shadow(0 0 6px ${o.color})"><polygon points="${DD.HEX}" fill="${o.color}1F" stroke="${o.color}" stroke-width="6"/><text x="60" y="68" text-anchor="middle" fill="${o.color}" font-family="Orbitron" font-size="44" font-weight="700">${o.num}</text></svg>
        <div style="display:flex;flex-direction:column;line-height:1.05"><span class="orb" style="font-size:11px;font-weight:700;color:${o.color}">${o.title}</span><span style="font-size:15px;color:#B9C8FF">${o.sub || ''}</span></div>
      </div>
      <div class="meter"><div class="top"><span style="color:var(--time)">TIME</span><span id="hud-time-l" style="color:var(--time)">—</span></div><div class="bar"><div class="fill" id="hud-time" style="width:100%;background:var(--time);box-shadow:0 0 10px var(--time)"></div></div></div>
      <div class="meter"><div class="top"><span style="color:var(--trust)"><span class="cbshape">●</span>TRUST</span><span id="hud-trust-l">70%</span></div><div class="bar"><div class="fill" id="hud-trust" style="width:70%;background:var(--trust);box-shadow:0 0 10px var(--trust)"></div></div></div>
      <div class="meter"><div class="top"><span style="color:var(--harm)"><span class="cbshape">▲</span>HARM</span><span id="hud-harm-l">0</span></div><div class="bar"><div class="fill" id="hud-harm" style="width:0%;background:var(--harm);box-shadow:0 0 10px var(--harm)"></div></div></div>
      <div class="score"><span class="orb" style="font-size:9px;color:var(--cyan)">SCORE</span><span class="orb" id="hud-score" style="font-size:17px;font-weight:700">0</span><span class="orb" id="hud-budget" style="font-size:9px;color:#FFE08A">BUDGET $0</span></div>
      ${DD.packBadge(p)}
    </div>`;
  };
  DD.updateHud = () => {
    if (!DD.run) return;
    const set = (id, prop, v) => { const e = document.getElementById(id); if (e) e.style[prop] = v; };
    const txt = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('hud-trust', 'width', DD.run.trust + '%'); txt('hud-trust-l', Math.round(DD.run.trust) + '%');
    set('hud-harm', 'width', DD.run.harm * 10 + '%'); txt('hud-harm-l', DD.run.harm + ' / 10');
    txt('hud-score', DD.run.score.toLocaleString('en-US'));
    txt('hud-budget', 'BUDGET ' + DD.money(DD.run.budget));
  };
  DD.setTime = (frac, label) => {
    const f = document.getElementById('hud-time'); const l = document.getElementById('hud-time-l');
    if (f) { f.style.width = Math.max(0, Math.min(1, frac)) * 100 + '%'; f.style.background = frac < 0.25 ? 'var(--harm)' : 'var(--time)'; }
    if (l) l.textContent = label;
  };
  DD.bindHud = (root) => { const b = root.querySelector('[data-pause]'); if (b) b.onclick = () => DD.openPause(); };

  /* ---------- feedback ---------- */
  DD.pop = (parent, x, y, text, color, size, ms) => {
    const e = document.createElement('div');
    e.className = 'pop';
    e.style.left = x + 'px'; e.style.top = y + 'px';
    if (ms) e.style.animationDuration = ms + 'ms';
    e.innerHTML = DD.neon(text, color, '#fff', size || (DD.phone ? 28 : 22));
    parent.appendChild(e);
    setTimeout(() => e.remove(), (ms || 1200) + 100);
  };
  DD.toast = (text, color) => {
    const e = document.createElement('div');
    e.className = 'toast glass';
    e.style.borderColor = color || '#2EF2FF'; e.style.color = color || '#E6F6FF';
    e.textContent = text;
    DD.$('#app').appendChild(e);
    setTimeout(() => e.remove(), 3700);
    DD.announce(text);
  };
  let capT = null;
  DD.caption = (text) => {
    if (!DD.settings.captions) return;
    const c = DD.$('#caption'); c.textContent = text; c.classList.add('on');
    clearTimeout(capT); capT = setTimeout(() => c.classList.remove('on'), 1600);
  };
  DD.announce = (text) => { const l = DD.$('#sr-live'); if (l) { l.textContent = ''; setTimeout(() => { l.textContent = text; }, 30); } };
  DD.shake = (el) => { if (DD.settings.motion || !el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };

  /* cursor-following action hint */
  DD.hint = (root, area, text, color) => {
    const h = document.createElement('div');
    h.className = 'hint'; h.textContent = text;
    h.style.background = color; h.style.boxShadow = `0 0 12px ${color}`;
    h.style.opacity = '0';
    root.appendChild(h);
    let shown = true, good = 0, misses = 0, idle = 0, held = false;
    const move = (e) => {
      const p = DD.local(e, root);
      h.style.left = Math.min(p.x + 22, root.clientWidth - h.offsetWidth - 6) + 'px'; h.style.top = Math.min(p.y + 18, root.clientHeight - 26) + 'px';
      if (shown && !held) h.style.opacity = '1';
      idle = 0;
    };
    area.addEventListener('pointermove', move);
    const iv = setInterval(() => { idle += 1; if (idle > 6 && !shown) { shown = true; if (!held) h.style.opacity = '1'; } }, 1000);
    return {
      success() { good++; misses = 0; if (good >= 2) { shown = false; h.style.opacity = '0'; } },
      miss() { misses++; if (misses >= 2) { shown = true; if (!held) h.style.opacity = '1'; } },
      hold(on) { held = on; if (on) h.style.opacity = '0'; },
      destroy() { clearInterval(iv); area.removeEventListener('pointermove', move); h.remove(); }
    };
  };

  /* ---------- overlays ---------- */
  DD.overlay = (html, opts) => {
    if (DD.overlayEl) { DD.overlayEl.remove(); DD.overlayEl = null; } // replace the top overlay only; a stashed one stays stashed
    const o = document.createElement('div');
    o.className = 'ovl'; o.innerHTML = html;
    if (opts && opts.label) { o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', opts.label); }
    DD.$('#overlay-root').appendChild(o);
    DD.overlayEl = o;
    const f = o.querySelector('button, input, [tabindex]'); if (f) setTimeout(() => f.focus(), 30);
    return o;
  };
  /* Closing the top overlay brings back one hidden underneath (e.g. a stage intro under the settings panel). */
  DD.closeOverlay = () => {
    if (DD.overlayEl) { DD.overlayEl.remove(); DD.overlayEl = null; }
    if (DD.stashedOverlay) { DD.overlayEl = DD.stashedOverlay; DD.stashedOverlay = null; DD.overlayEl.style.display = ''; const f = DD.overlayEl.querySelector('[data-acc]'); if (f) f.focus(); }
  };
  DD.clearOverlays = () => { if (DD.stashedOverlay) { DD.stashedOverlay.remove(); DD.stashedOverlay = null; } DD.closeOverlay(); };

  /* One accessibility button, same look and top-left place on every screen. */
  DD.accBtn = (extra) => `<button class="accbtn" data-acc aria-label="Accessibility, text size and sound settings" title="Accessibility · text size · sound"${extra ? ' style="' + extra + '"' : ''}>${DD.icon(DD.ICON.acc, '#2EF2FF', 20)}</button>`;
  // small link pinned to the bottom-right corner of a screen (landing and results)
  DD.methodLink = (kind) => `<a class="methodlink${kind ? ' ' + kind : ''}" href="methodology.html" target="_blank" rel="noopener" aria-label="Methodology, sources and limitations (opens in a new tab)">${DD.icon(DD.ICON.book, '#2EF2FF', kind ? 16 : 12)}METHODOLOGY &amp; SOURCES ↗</a>`;
  // build month and author, lower-left of the landing page
  DD.credit = () => `<div class="credit">Dec 2026 · by <a href="https://www.linkedin.com/in/isis-li/" target="_blank" rel="noopener" aria-label="I. Li on LinkedIn (opens a new tab)">I. LI</a></div>`;
  // each sector's full Case File lives on the methodology page (risk, law, stages, trade data, sources)
  DD.caseFile = (k, label) => `<a class="cflink orb" href="methodology.html#sector-${k.id}" target="_blank" rel="noopener" style="--c:${k.c1}" aria-label="${label || 'Read the case file'}: ${k.name} (opens a new tab)">${label || 'READ THE CASE FILE'} ↗</a>`;
  DD.bindAcc = (root, paused) => { DD.$$('[data-acc]', root).forEach((b) => { b.onclick = () => { DD.audio.sfx('click'); DD.openPause(!paused); }; }); };
  DD.modal = (title, body) => {
    const o = DD.overlay(`<div class="glass panel" style="width:640px;max-height:520px;overflow:auto">
      <div style="display:flex;justify-content:space-between;align-items:center"><h2 class="orb" style="font-size:16px;letter-spacing:3px">${title}</h2><button class="btn" data-close>CLOSE ✕</button></div>${body}</div>`, { label: title });
    o.querySelector('[data-close]').onclick = DD.closeOverlay;
    o.addEventListener('pointerdown', (e) => { if (e.target === o) DD.closeOverlay(); });
    return o;
  };

  /* Leaderboard: one popup used by the menu and the results page; hi = row to highlight (this run). */
  const MEDAL = ['#FFC23D', '#C9D4FF', '#FF8A3D'];
  DD.showLeaderboard = (hi) => {
    const lb = DD.store.get('leaderboard', []);
    const row = (e, k) => {
      const av = DD.AVATARS[e.avatar] || DD.AVATARS[0];
      const pk = DD.PACKS.find((p) => p.name === e.pack); const pc = pk ? pk.c1 : '#9FB6FF';
      const mine = k === hi, mc = MEDAL[k] || '#6F7BB0';
      return `<div style="display:grid;grid-template-columns:34px 34px 1fr 110px 74px 86px;align-items:center;gap:8px;padding:6px 10px;border:1px solid ${mine ? '#FF2E9A' : 'rgba(255,255,255,.1)'};background:${mine ? 'rgba(255,46,154,.14)' : k < 3 ? 'rgba(255,255,255,.04)' : 'transparent'}">
        <span class="orb" style="width:28px;height:24px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;color:${k < 3 ? '#0D0A30' : mc};background:${k < 3 ? mc : 'transparent'};clip-path:polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)">${k + 1}</span>
        ${DD.avatarSVG(av, 30, 26)}
        <span class="orb" style="font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;${mine ? 'color:#FF8ACB' : ''}">${DD.esc(e.name)}${mine ? ' · YOU' : ''}</span>
        <span class="orb" style="font-size:10px;color:${pc};text-shadow:0 0 6px ${pc}">${DD.esc(e.pack)}</span>
        <span style="font-size:15px;color:${e.mode === 'analyst' ? '#C9A6FF' : '#9FF8FF'}">${e.mode === 'analyst' ? 'Analyst' : 'Arcade'}</span>
        <span class="orb" style="font-size:15px;font-weight:700;text-align:right">${e.score.toLocaleString('en-US')}</span></div>`;
    };
    DD.modal('LEADERBOARD · THIS DEVICE', lb.length
      ? `<div style="display:flex;flex-direction:column;gap:5px">${lb.map(row).join('')}</div><p class="muted" style="margin:0;font-size:15px">Top 10 runs on this device. Practice runs are not ranked. A class or school board needs a small server; see the README.</p>`
      : '<p style="font-size:18px;margin:0">No runs yet. Finish a run to get on the board!</p>');
  };
  /* small top-3 window that opens the popup */
  DD.lbMini = () => {
    const lb = DD.store.get('leaderboard', []).slice(0, 3);
    const items = lb.length ? lb.map((e, k) => `<span style="display:flex;align-items:center;gap:6px;min-width:0"><span class="orb" style="width:16px;height:14px;display:inline-flex;align-items:center;justify-content:center;font-size:8px;font-weight:900;color:#0D0A30;background:${MEDAL[k]};clip-path:polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)">${k + 1}</span><span class="orb" style="font-size:9px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:70px">${DD.esc(e.name)}</span><span class="orb" style="font-size:9px;color:#FFE08A">${e.score.toLocaleString('en-US')}</span></span>`).join('')
      : '<span style="font-size:14px;color:var(--soft)">No runs yet · finish one to rank</span>';
    return `<button class="glass lbmini" data-lb aria-label="Leaderboard: top runs on this device. Open full board" style="display:flex;flex-direction:column;gap:4px;padding:6px 12px;border-radius:4px;border-color:rgba(255,194,61,.6);box-shadow:0 0 14px rgba(255,194,61,.2);text-align:left">
      <span style="display:flex;align-items:center;justify-content:space-between;gap:10px"><span class="orb" style="display:flex;align-items:center;gap:6px;font-size:8px;letter-spacing:2px;color:var(--amber)">${DD.icon(DD.ICON.trophy, '#FFC23D', 13)}TOP RUNS</span><span class="orb" style="font-size:8px;color:var(--soft)">VIEW ALL ▸</span></span>
      <span style="display:flex;gap:12px">${items}</span></button>`;
  };

  /* Case File collection: what the next reward is, and a row of hex dots (one per pack). */
  DD.nextReward = () => {
    const n = DD.unlocked.length;
    const next = DD.AVATARS.filter((a) => a.unlock && a.unlock > n).sort((a, b) => a.unlock - b.unlock)[0];
    if (next) return { more: next.unlock - n, text: `${next.unlock - n} more → ${next.name} avatar`, short: `${next.unlock - n} more → ${next.name}` };
    return n >= DD.PACKS.length ? { more: 0, text: 'Collection complete!', short: 'Complete!' } : { more: DD.PACKS.length - n, text: `${DD.PACKS.length - n} more to complete the set`, short: `${DD.PACKS.length - n} more to go` };
  };
  DD.cfDots = (size) => `<span style="display:inline-flex;gap:2px" aria-hidden="true">${DD.PACKS.map((k) => { const on = DD.unlocked.includes(k.id); return `<svg width="${size}" height="${Math.round(size * 0.78)}" viewBox="2 5 20 15.5"><path d="M3 6.5h6.5l2 2H21v11H3z" fill="${on ? k.c1 : 'none'}" stroke="${on ? k.c1 : 'rgba(201,212,255,.5)'}" stroke-width="1.6" stroke-linejoin="round" style="${on ? `filter:drop-shadow(0 0 2px ${k.c1})` : ''}"/></svg>`; }).join('')}</span>`;

  /* stage intro: instructions + ghost demo, then 3-2-1 */
  /* Screen guide: a short labelled overlay shown after a stage intro and before its clock starts.
     o.html(R, tag, box) returns the labels; R(el) gives el's box inside root, tag() a pointer label,
     box() an outlined region. It stays o.ms (default 8 s); SKIP, Esc or Enter ends it sooner. */
  // the guide plays automatically the first time a player reaches each stage on this device;
  // after that the intro card offers it as a link (?guide=1 always shows it)
  DD.guideSeen = () => DD.store.get('guidesSeen', []).includes(DD.currentName) && !/[?&]guide=1/.test(location.search);
  DD.screenGuide = (root, o) => new Promise((resolve) => {
    if (!root.isConnected) { resolve(); return; }
    if (DD.phone) { DD.forceGuide = false; resolve(); const cue = DD.phoneGame && DD.phoneGame['cue' + String(DD.currentName).slice(5)]; if (cue) setTimeout(() => { if (root.isConnected) cue(root); }, 150); return; }
    const forced = DD.forceGuide; DD.forceGuide = false;
    if (DD.guideSeen() && !forced) { resolve(); return; }
    const seen = DD.store.get('guidesSeen', []); if (!seen.includes(DD.currentName)) { seen.push(DD.currentName); DD.store.set('guidesSeen', seen); }
    const ms = o.ms || 8000;
    // measured on screen (so transforms count), then mapped back into root's unscaled coordinates
    const rb = root.getBoundingClientRect(), sc = rb.width / (root.offsetWidth || rb.width || 1);
    const R = (el) => { if (typeof el === 'string') el = root.querySelector(el); if (!el) return { x: 0, y: 0, w: 0, h: 0 }; const b = el.getBoundingClientRect(); return { x: (b.left - rb.left) / sc, y: (b.top - rb.top) / sc, w: b.width / sc, h: b.height / sc }; };
    const tag = (x, y, text, col, dir) => `<div class="gtag ${dir || ''}" style="left:${x}px;top:${y}px;--c:${col}">${text}</div>`;
    const box = (r, col, pad) => { const p = pad == null ? 4 : pad; return `<div class="gbox" style="left:${r.x - p}px;top:${r.y - p}px;width:${r.w + p * 2}px;height:${r.h + p * 2}px;--c:${col}"></div>`; };
    const g = document.createElement('div'); g.className = 'guide'; g.setAttribute('role', 'note'); g.setAttribute('aria-label', 'Screen guide. ' + (o.label || ''));
    const f = o.foot || { x: root.offsetWidth / 2, y: root.offsetHeight - 30 };
    g.innerHTML = o.html(R, tag, box) + `<div class="gfoot" style="left:${f.x}px;top:${f.y}px"><span class="orb">SCREEN GUIDE</span><div class="gbar"><span style="animation-duration:${ms}ms"></span></div><button class="btn gskip" type="button">SKIP ▸<span class="kbd">ESC</span></button></div>`;
    let over = false, tm = null;
    const end = () => { if (over) return; over = true; clearTimeout(tm); window.removeEventListener('keydown', key, true); g.classList.add('out'); setTimeout(() => g.remove(), 300); resolve(); };
    const key = (e) => { if (!g.isConnected) { end(); return; } if (DD.overlayEl) return; e.stopPropagation(); if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); DD.audio.sfx('click'); end(); } };
    window.addEventListener('keydown', key, true);
    g.querySelector('.gskip').onclick = (e) => { e.stopPropagation(); DD.audio.sfx('click'); end(); };
    root.appendChild(g);
    if (o.label) DD.announce('Screen guide. ' + o.label + ' Press Escape to skip.');
    g.querySelector('.gskip').focus({ preventScroll: true });
    tm = setTimeout(end, ms);
  });

  DD.intro = (o) => new Promise((resolve) => {
    const ov = DD.overlay(`${DD.accBtn('position:absolute;left:24px;top:18px')}<div class="glass panel" style="width:auto;min-width:420px;max-width:560px;padding:18px 30px 16px;gap:10px;align-items:center;text-align:center;border-color:${o.color}">
      <span class="lbl" style="color:${o.color}">STAGE ${o.num} · ${o.step}</span>
      ${DD.neon(o.title, o.color, '#fff', 40)}
      <div style="position:relative;width:260px;height:70px;margin:0">
        <div style="position:absolute;inset:4px 50px;border:1px dashed ${o.color}88;border-radius:6px"></div>
        <img class="ghost ${o.gesture}" src="assets/cursors/${o.cursor}.svg" alt="" style="left:110px;top:15px">
      </div>
      ${o.steps ? `<ol style="list-style:none;margin:2px 0;padding:0;display:flex;flex-direction:column;gap:7px;text-align:left;width:auto;align-self:center">${o.steps.map((st, k) => `<li style="display:flex;align-items:center;gap:12px;font-size:17px;line-height:1.2"><span class="orb" aria-hidden="true" style="flex-shrink:0;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:900;color:#0D0A30;background:${o.color};box-shadow:0 0 10px ${o.color}">${k + 1}</span><span>${st}</span></li>`).join('')}</ol>` : `<p style="margin:0;font-size:18px;line-height:1.25">${o.how}</p>`}
      ${o.tip ? `<p class="muted" style="margin:0;font-size:15px">${o.tip}</p>` : ''}
      <button class="btn go" data-go style="width:240px">READY ▷</button>
      ${DD.guideSeen() ? '<button class="guidelink" data-guide type="button">▸ Show the screen guide first</button>' : ''}
    </div>`, { label: 'Stage ' + o.num + ' instructions' });
    DD.bindAcc(ov, false);
    const goBtn = ov.querySelector('[data-go]'); setTimeout(() => goBtn.focus(), 40);
    // no countdown: READY goes straight to the screen guide (first visit) or into play
    goBtn.onclick = () => { DD.audio.sfx('click'); DD.closeOverlay(); resolve(); };
    const gl = ov.querySelector('[data-guide]'); if (gl) gl.onclick = () => { DD.forceGuide = true; goBtn.onclick(); };
  });

  /* stage clear interstitial */
  /* STAGE CLEAR kit: the evidence tokens earned this stage pop up, then fly into the evidence kit
     next to the budget, which counts down from what you had at the start of the stage. */
  DD.TOKENS = [['sat', 'SATELLITE', '#7CFF6B', 'M4 14l6-6 4 4 6-6M14 6h6v6'], ['sensor', 'SENSOR', '#2EF2FF', 'M12 20V9M8 5a6 6 0 0 1 8 0M5.5 2.5a10 10 0 0 1 13 0'], ['audit', 'AUDIT', '#FFC23D', 'M4 7h16v12H4zM9 7l1.5-3h3L15 7M12 10a3 3 0 1 0 0 6 3 3 0 0 0 0-6']];
  DD.tokenHex = (c, path, s) => `<svg width="${s}" height="${Math.round(s * 0.88)}" viewBox="0 0 100 88" aria-hidden="true"><polygon points="25,2 75,2 98,44 75,86 25,86 2,44" fill="rgba(13,10,48,.9)" stroke="${c}" stroke-width="5"/><g transform="translate(26,20) scale(2)" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></g></svg>`;
  DD.clearKit = () => {
    const R = DD.run, S = R.stageStart || { budget: R.budget, tokens: R.tokens };
    const earned = []; DD.TOKENS.forEach(([k, l, c, p]) => { for (let i = 0; i < (R.tokens[k] || 0) - (S.tokens[k] || 0); i++) earned.push([k, c, p]); });
    return `<div class="kit" data-b0="${S.budget}" data-b1="${R.budget}">
      <div class="kit-earn"><span class="lbl" style="color:#C9A0FF">${earned.length ? 'EVIDENCE EARNED' : 'NO NEW EVIDENCE THIS STAGE'}</span>
        <div class="kit-row">${earned.map(([k, c, p]) => `<span class="kit-tok" data-k="${k}">${DD.tokenHex(c, p, 40)}</span>`).join('')}</div></div>
      <div class="kit-bag"><span class="lbl" style="color:#C9A0FF">EVIDENCE KIT · FOR THE BORDER</span>
        <div class="kit-row">${DD.TOKENS.map(([k, l, c, p]) => `<span class="kit-slot" data-slot="${k}">${DD.tokenHex(c, p, 30)}<b data-n="${k}">×${(S.tokens[k] || 0)}</b></span>`).join('')}</div></div>
      <div class="kit-bud"><span class="lbl" style="color:var(--amber)">BUDGET</span><span class="orb" data-bud>${DD.money(S.budget)}</span>${S.budget !== R.budget ? `<small>spent ${DD.money(S.budget - R.budget)}</small>` : ''}</div>
    </div>`;
  };
  DD.playKit = (ov) => {
    const kit = ov.querySelector('.kit'); if (!kit) return;
    const R = DD.run, calm = DD.settings.motion || matchMedia('(prefers-reduced-motion: reduce)').matches;
    const setN = (k) => { const n = kit.querySelector(`[data-n="${k}"]`); if (n) n.textContent = '×' + R.tokens[k]; };
    const b0 = +kit.dataset.b0, b1 = +kit.dataset.b1, bud = kit.querySelector('[data-bud]');
    if (calm || !kit.animate) { DD.TOKENS.forEach(([k]) => setN(k)); bud.textContent = DD.money(b1); DD.$$('.kit-tok', kit).forEach((t) => { t.style.opacity = '.35'; }); return; }
    // budget ticks down
    const t0 = performance.now(), tick = () => { if (!kit.isConnected) return; const p = Math.min(1, (performance.now() - t0) / 900); bud.textContent = DD.money(b0 + (b1 - b0) * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
    setTimeout(() => requestAnimationFrame(tick), 300);
    const shown = {};
    DD.$$('.kit-tok', kit).forEach((t, i) => {
      t.animate([{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.25)', opacity: 1, offset: 0.7 }, { transform: 'scale(1)', opacity: 1 }], { duration: 320, delay: 200 + i * 140, fill: 'backwards', easing: 'ease-out' });
      setTimeout(() => {
        if (!kit.isConnected) return;
        const k = t.dataset.k, slot = kit.querySelector(`[data-slot="${k}"]`), a = t.getBoundingClientRect(), b = slot.getBoundingClientRect(), sc = a.width / (t.offsetWidth || a.width);
        const dx = (b.left + b.width / 2 - (a.left + a.width / 2)) / sc, dy = (b.top + b.height / 2 - (a.top + a.height / 2)) / sc;
        const fly = t.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 40}px) scale(.9) rotate(180deg)`, opacity: 1, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) scale(.6) rotate(360deg)`, opacity: 0.2 }], { duration: 620, easing: 'ease-in-out', fill: 'forwards' });
        fly.onfinish = () => { fly.cancel(); t.style.opacity = '.28'; shown[k] = (shown[k] || 0) + 1; const n = kit.querySelector(`[data-n="${k}"]`); if (n) n.textContent = '×' + ((DD.run.stageStart ? DD.run.stageStart.tokens[k] : 0) + shown[k]); slot.animate([{ transform: 'scale(1.35)', filter: 'brightness(2)' }, { transform: 'scale(1)', filter: 'none' }], { duration: 360, easing: 'ease-out' }); DD.audio.sfx('coin'); };
      }, 750 + i * 260);
    });
  };
  DD.stageClear = (o) => {
    DD.audio.sfx('clear');
    const ov = DD.overlay(`${DD.accBtn('position:absolute;left:24px;top:18px')}<div class="glass panel" style="width:520px;align-items:center;text-align:center;border-color:${o.color}">
      ${DD.neon('STAGE CLEAR!', o.color, '#fff', 44, 'flick')}
      <div style="display:flex;flex-direction:column;gap:4px;font-size:17px">${o.lines.map((l) => `<span>${l}</span>`).join('')}</div>
      ${DD.clearKit()}
      <div class="orb" style="font-size:12px;color:#FFE08A">SCORE ${DD.run.score.toLocaleString('en-US')}</div>
      <button class="btn go" data-next style="width:260px">${o.nextLabel || 'NEXT STAGE ▷'}</button>
    </div>`, { label: 'Stage clear' });
    DD.bindAcc(ov, false);
    const nb = ov.querySelector('[data-next]'); setTimeout(() => nb.focus(), 40);
    nb.onclick = () => { DD.audio.sfx('click'); DD.go(o.next); };
    DD.playKit(ov);
  };

  /* pause */
  DD.openPause = (fromMenu) => {
    if (DD.overlayEl && DD.overlayEl.dataset.pause) return;
    // Keep any open card (stage intro, stage clear) underneath; it comes back when settings close.
    if (DD.overlayEl) { DD.stashedOverlay = DD.overlayEl; DD.overlayEl.style.display = 'none'; DD.overlayEl = null; }
    DD.paused = !fromMenu;
    DD.audio.music.pause(true);
    DD.screens.pause.open(!!fromMenu);
  };
  DD.resume = () => { DD.closeOverlay(); DD.paused = false; DD.audio.music.pause(false); };

  window.addEventListener('keydown', (e) => {
    if ((e.key === 'p' || e.key === 'P' || e.key === 'Escape') && DD.currentName && DD.currentName.startsWith('stage')) {
      if (DD.overlayEl && DD.overlayEl.dataset.pause) DD.resume(); else if (!DD.overlayEl) DD.openPause();
      e.preventDefault();
    } else if (e.key === 'Escape' && DD.overlayEl && DD.overlayEl.dataset.pause) { DD.resume(); }
  });

  return DD;
})();
