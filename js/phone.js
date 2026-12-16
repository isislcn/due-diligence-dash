/* Phone version.
   Turns on for touch screens no wider than a phone (or with ?phone=1; ?phone=0 turns it off).
   - Menus (landing, avatar, sector, briefing, gate, debrief) are real-size, scrollable pages ("flow" mode).
   - The four games run sideways on a scaled logical canvas about 1040 × 480 ("game" mode),
     with a small HUD pill and a corner pause button instead of the laptop HUD bar.
   - Every stage starts from a gate: a rotate prompt (phone upright) or a ready card (phone sideways).
   - Between stages a transition card shows the result, the token earned and how to win the next stage. */
(function () {
  const q = new URLSearchParams(location.search);
  const coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  const small = Math.min(screen.width, screen.height) <= 540;
  DD.phone = q.get('phone') === '1' || (q.get('phone') !== '0' && coarse && small);
  if (!DD.phone) return;

  const body = document.body, app = DD.$('#app'), wrap = DD.$('#stage-wrap');
  body.classList.add('phone');
  const isGame = (n) => /^stage\d$/.test(n || '');
  DD.land = () => window.innerWidth > window.innerHeight;
  const calm = () => DD.settings.motion || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const HEXCLIP = 'polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)';
  const hex = (c, w, h, inner, extra) => `<span class="phex" style="width:${w}px;height:${h}px;background:${c};${extra || ''}"><span class="phex-in">${inner || ''}</span></span>`;
  const packIcon = (k, s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${k.d}" stroke="${k.c1}"/><path d="${k.d2}" stroke="${k.c2}"/></svg>`;
  const back = (attr) => `<button class="pback" ${attr} aria-label="Back">‹</button>`;

  /* ---------- fit: flow pages at real size, games on a scaled sideways canvas ---------- */
  let lastLand = null, autoPaused = false;
  DD.fit = () => {
    const iw = window.innerWidth, ih = window.innerHeight, land = iw > ih;
    const game = isGame(DD.nextName || DD.currentName);
    body.classList.toggle('land', land); body.classList.toggle('port', !land);
    body.classList.toggle('pgame', game); body.classList.toggle('pflow', !game);
    app.style.setProperty('--vh', ih + 'px');
    if (game) {
      const ar = Math.max(iw, ih) / Math.max(1, Math.min(iw, ih));
      DD.W = Math.max(960, Math.round(480 * ar)); DD.H = Math.round(DD.W / ar);
      DD.scale = Math.min(iw / DD.W, ih / DD.H);
    } else { DD.W = iw; DD.H = ih; DD.scale = 1; }
    wrap.style.width = app.style.width = DD.W + 'px';
    wrap.style.height = app.style.height = DD.H + 'px';
    wrap.style.transform = game ? `scale(${DD.scale})` : 'none';
    if (lastLand !== null && land !== lastLand) {
      if (DD.current && DD.current.orient) DD.current.orient(land);
      guard(land);
    }
    lastLand = land;
    if (DD.fitFlow) DD.fitFlow();
  };
  // upright pages shrink to fit the screen, so the first screenful never needs scrolling.
  // Pages with a fold (landing, debrief) fit the fold; the extras below it still scroll.
  const fitFlow = () => {
    const sc = DD.$('#screen'), pp = sc && sc.firstElementChild;
    if (!pp || !pp.classList.contains('pp')) return;
    const fold = pp.querySelector(':scope > .pfold');
    pp.style.zoom = ''; pp.style.minHeight = ''; if (fold) fold.style.minHeight = '';
    if (!body.classList.contains('pflow') || !body.classList.contains('port')) return;
    pp.style.minHeight = '0px'; if (fold) fold.style.minHeight = '0px';
    const avail = sc.clientHeight;
    // rendered height of the first screenful at a given zoom (text re-wraps as the page shrinks)
    const tall = (z) => {
      pp.style.zoom = z < 1 ? z.toFixed(3) : '';
      if (!fold) return pp.getBoundingClientRect().height;
      const cs = getComputedStyle(pp);
      return fold.getBoundingClientRect().height + (parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)) * z;
    };
    let z = 1;
    if (tall(1) > avail + 1) {
      let lo = 0.6, hi = 1;
      for (let k = 0; k < 7; k++) { const m = (lo + hi) / 2; if (tall(m) > avail + 1) hi = m; else lo = m; }
      z = lo; tall(z);
    }
    pp.style.minHeight = z < 1 ? (avail / z) + 'px' : '';
    if (fold) fold.style.minHeight = z < 1 ? `calc((var(--vh) - 40px) / ${z.toFixed(3)})` : '';
  };
  let fitQ = 0;
  DD.fitFlow = () => { cancelAnimationFrame(fitQ); fitQ = requestAnimationFrame(fitFlow); };
  // pages redraw themselves (sector picks, avatar changes, turning the phone), so fit again whenever they do
  new MutationObserver(() => DD.fitFlow()).observe(DD.$('#screen'), { childList: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => DD.fitFlow());

  /* ---------- full screen: hide the browser bars where the browser allows it ---------- */
  const fsOK = () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  DD.standalone = !!(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches));
  DD.iOS = /iPhone|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1 && Math.min(screen.width, screen.height) <= 540);
  DD.goFull = () => {
    if (DD.standalone || isFull() || !fsOK() || q.get('phone') === '1' && !coarse) return;
    const el = document.documentElement, f = el.requestFullscreen || el.webkitRequestFullscreen;
    try { const r = f.call(el, { navigationUI: 'hide' }); if (r && r.catch) r.catch(() => {}); } catch (e) { /* not allowed here */ }
  };
  // browsers only allow full screen from a tap, so ask on taps (once it is refused or closed, a game tap asks again)
  let asked = false;
  document.addEventListener('click', () => { if (isFull() || (asked && !isGame(DD.currentName) && DD.currentName !== 'gate')) return; asked = true; DD.goFull(); }, true);
  // iPhone Safari has no full screen for pages: playing from a Home Screen icon hides the bars instead
  DD.fullTip = () => DD.iOS && !DD.standalone ? `<div class="pfull"><svg width="20" height="22" viewBox="0 0 20 22" aria-hidden="true" fill="none" stroke="#2EF2FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14V2M5 6l5-4 5 4M3 10v10h14V10"/></svg><span><b>Full screen:</b> tap Share, then <b>Add to Home Screen</b>, and play from the icon.</span></div>` : '';

  // a game turned upright pauses behind a rotate prompt and resumes when turned back
  const rg = document.createElement('div');
  rg.id = 'rotguard'; rg.setAttribute('role', 'alert');
  rg.innerHTML = `<div class="prot-phone"><span></span></div><h2 class="orb">TURN YOUR PHONE SIDEWAYS</h2><p>Game paused. It carries on when you turn back.</p>`;
  body.appendChild(rg);
  const guard = (land) => {
    if (!isGame(DD.currentName)) return;
    if (!land && !DD.paused) { DD.paused = true; autoPaused = true; if (DD.audio) DD.audio.music.pause(true); }
    else if (land && autoPaused) { autoPaused = false; if (!(DD.overlayEl && DD.overlayEl.dataset.pause)) { DD.paused = false; if (DD.audio) DD.audio.music.pause(false); } }
  };

  /* ---------- router: games always start from the gate ---------- */
  const go0 = DD.go;
  DD.go = (name, params) => {
    if (isGame(name) && !(params && params.gated)) { params = { to: name }; name = 'gate'; }
    autoPaused = false;
    DD.nextName = name; DD.fit(); DD.nextName = null;
    go0(name, params);
    fitFlow(); setTimeout(DD.fitFlow, 400);
    if (DD.run && DD.run.stageStart && isGame(name)) DD.run.stageStart.score = DD.run.score;
    DD.$('#screen').scrollTop = 0;
  };
  // how to win lives on the gate and transition cards, so the laptop intro card is skipped
  DD.intro = () => Promise.resolve();

  /* ---------- stage facts shared by the gate and the transition ---------- */
  const STAGES = [null,
    { step: 'SOURCE', c: '#7CFF6B', ic: DD.ICON.sat },
    { step: 'TRANSIT', c: '#2EF2FF', ic: DD.ICON.ship },
    { step: 'AUDIT', c: '#FFC23D', ic: DD.ICON.lens },
    { step: 'BORDER', c: '#FF2E9A', ic: DD.ICON.stamp }];
  const stageTitle = (n, p) => [null, p.s1.title.toUpperCase(), 'SENSOR SPIKE', 'REAL OR AI?', 'BORDER CONTROL'][n];
  const howToWin = (n, p) => {
    const what = { forest: 'new forest loss', cropland: 'an unplanted field', mining: 'new pits', ocean: 'a dark vessel' }[p.s1.terrain] || 'the change';
    return [null,
      [`Drag the divider. Tap ${what} inside the yellow plot.`, 'Nothing changed? Tap PASS. Wrong flags cost trust.'],
      ['Swipe away tampered or impossible readings. Let normal ones pass.', 'Missing data is not proof. Wrong swipes cost trust.'],
      ['Drag fake or staged photos left, real ones right.', 'Check the clues first. Detectors make mistakes.'],
      ['Read the dossier, then hold RELEASE or DETAIN.', 'Unsure? Spend a token. Then answer the reporter.']][n];
  };
  const TOKEN_USE = { sat: 'Use at the border to re-check origin.', sensor: 'Use at the border to check a sensor log.', audit: 'Use at the border to check an audit.' };
  // countdown ring; calls done() after s seconds unless stopped
  const countdown = (el, s, color, done) => {
    el.innerHTML = `<svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="24" fill="none" stroke="rgba(255,255,255,.15)" stroke-width="5"/><circle class="pcd-arc" cx="28" cy="28" r="24" fill="none" stroke="${color}" stroke-width="5" stroke-dasharray="151" transform="rotate(-90 28 28)" style="animation:pcount ${s}s linear both"/><text x="28" y="34" text-anchor="middle" fill="#fff" font-family="Orbitron" font-size="18" font-weight="700">${s}</text></svg>`;
    const tx = el.querySelector('text'); let left = s;
    const iv = setInterval(() => { left--; if (!el.isConnected) { clearInterval(iv); return; } if (DD.paused || !DD.land()) return; tx.textContent = Math.max(0, left); if (left <= 0) { clearInterval(iv); done(); } }, 1000);
    return () => clearInterval(iv);
  };
  const howCard = (n, p, label) => {
    const S = STAGES[n], h = howToWin(n, p);
    return `<div class="pcard" style="--c:${label ? S.c : '#7CFF6B'}">
      ${label ? `<span class="orb pcard-lbl">${label}</span>
      <div style="display:flex;align-items:center;gap:12px">${DD.icon(S.ic, S.c, 38)}<span class="orb pcard-title">${stageTitle(n, p)}</span></div>` : ''}
      <span class="orb pcard-lbl" style="color:#7CFF6B;margin-top:2px">HOW TO WIN</span>
      <div class="pcard-win">${h[0]}</div>
      <div class="pcard-sub">${h[1]}</div>
      <div style="flex-grow:1"></div>
      <div style="display:flex;align-items:center;gap:14px"><span data-cd></span><button class="pgo" data-start style="flex:1">TAP TO START ▷</button></div>
    </div>`;
  };

  /* ---------- transition between stages ---------- */
  DD.stageClear = (o) => {
    DD.audio.sfx('clear');
    const p = DD.pack(), R = DD.run, S0 = R.stageStart || { tokens: {}, score: 0 };
    const n = +DD.currentName.slice(5), nx = +o.next.slice(5), S = STAGES[n];
    const [ok, tot] = R.stats['s' + n] || [0, 0];
    const pts = R.score - (S0.score || 0);
    const earned = DD.TOKENS.map(([k, l, c, d]) => ({ k, l, c, d, n: (R.tokens[k] || 0) - ((S0.tokens || {})[k] || 0) })).filter((t) => t.n > 0);
    const tokens = earned.length ? earned.map((t) => `<div class="ptok" style="--c:${t.c}">${DD.tokenHex(t.c, t.d, 60)}<div><div class="orb" style="font-size:23px;font-weight:700;color:${t.c}">${t.l} × ${t.n}</div><div style="font-size:26px;line-height:1.15">${TOKEN_USE[t.k]}</div></div></div>`).join('')
      : '<div style="font-size:26px;line-height:1.2;color:#E0E6FF">No token this time. Right calls earn them.</div>';
    const bar = [1, 2, 3, 4].map((i) => `<span style="width:52px;height:8px;background:${i <= n ? STAGES[i].c : i === nx ? '#2EF2FF' : 'rgba(255,255,255,.2)'};${i === nx ? 'box-shadow:0 0 8px #2EF2FF;opacity:.6' : ''}"></span>`).join('');
    const ov = DD.overlay(`<div class="ptrans" style="--c:${S.c}">
      <div class="ptrans-l">
        <span class="orb" style="font-size:24px;letter-spacing:2px;color:#E0E6FF">STAGE ${n} · ${S.step}</span>
        <span class="orb ptrans-clear">CLEAR ✓</span>
        <div style="display:flex;gap:10px">
          <div class="pstat" style="--c:#FFC23D"><b class="orb">${pts >= 0 ? '+' : ''}${pts.toLocaleString('en-US')}</b><span>points</span></div>
          <div class="pstat" style="--c:#7CFF6B"><b class="orb">${ok}/${tot}</b><span>right calls</span></div>
        </div>
        <span class="orb" style="font-size:22px;letter-spacing:2px;color:#E0E6FF">${earned.length ? 'TOKEN EARNED' : 'TOKENS'}</span>
        ${tokens}
        <div style="display:flex;gap:6px" role="img" aria-label="Stage ${n} of 4 done">${bar}</div>
      </div>
      ${howCard(nx, p, `NEXT · STAGE ${nx} · ${STAGES[nx].step}`)}
    </div>`, { label: `Stage ${n} clear. Next: stage ${nx}` });
    let stop = null;
    const start = () => { if (stop) stop(); DD.audio.sfx('click'); DD.go(o.next, { gated: DD.land() }); };
    ov.querySelector('[data-start]').onclick = start;
    stop = countdown(ov.querySelector('[data-cd]'), 4, '#7CFF6B', start);
  };

  /* ---------- HUD: a pill top-left, pause top-right ---------- */
  // "plantation → port · refinery" → "Plantation → Port · Refinery"; tags such as <span id="sn"> are left alone,
  // and only longer parts after a hyphen are capitalised ("Co-op", "San-Pédro")
  const titleCase = (html) => String(html || '').split(/(<[^>]*>)/).map((t) => t[0] === '<' ? t : t.split(' ').map((w) => w.split('-').map((x, i) => (i === 0 || x.length > 2) ? x.charAt(0).toUpperCase() + x.slice(1) : x).join('-')).join(' ')).join('');
  DD.hudHTML = (o) => `<div class="phud" style="--c:${o.color}">
      <span class="phud-n orb">${o.num}</span>
      <span class="phud-sub">${titleCase(o.sub)}</span>
      <span class="phud-t"><span class="orb" id="hud-time-l">—</span><span class="phud-bar"><span id="hud-time" style="width:100%"></span></span></span>
      <span class="orb phud-s" id="hud-score">0</span>
      <span class="orb phud-b" id="hud-budget"></span>
      <span hidden><span id="hud-trust"></span><span id="hud-trust-l"></span><span id="hud-harm"></span><span id="hud-harm-l"></span></span>
    </div>
    <button class="ppause" data-pause aria-label="Pause and settings"><span><svg width="12" height="12" viewBox="0 0 14 14" aria-hidden="true"><rect x="2" y="1" width="3.5" height="12" rx="1" fill="#2EF2FF"/><rect x="8.5" y="1" width="3.5" height="12" rx="1" fill="#2EF2FF"/></svg></span></button>`;
  const upd0 = DD.updateHud;
  DD.updateHud = () => { upd0(); const b = document.getElementById('hud-budget'); if (b && DD.run) b.textContent = DD.money(DD.run.budget); };

  /* ---------- landing ---------- */
  const HIVE = [[0, 0], [58, 33], [116, 0], [0, 66], [58, 99], [116, 66]];
  const hive = (wide) => `<div class="phive${wide ? ' wide' : ''}" aria-hidden="true">${DD.PACKS.map((k, i) => {
    const [x, y] = wide ? [i * 44, i % 2 ? 25 : 0] : HIVE[i], w = wide ? 56 : 74, h = wide ? 48 : 64;
    return hex(k.c1, w, h, packIcon(k, wide ? 22 : 28), `position:absolute;left:${x}px;top:${y}px;animation-delay:${(i * 0.6).toFixed(1)}s`);
  }).join('')}</div>`;
  const modeToggle = (wide) => `<div class="pmode" role="radiogroup" aria-label="Game mode">${['arcade', 'analyst'].map((m) => {
    const on = DD.state.mode === m, t = m === 'arcade' ? '4–5 min' : '8 min';
    return `<button role="radio" aria-checked="${on}" data-mode="${m}" class="orb${on ? ' on' : ''}" style="--c:${m === 'arcade' ? '#2EF2FF' : '#C9A6FF'}">${m.toUpperCase()}${wide ? ' · ' + t.toUpperCase() : `<br><span>${t}</span>`}</button>`;
  }).join('')}</div>`;
  const menuBtns = (wide) => [['lb', DD.ICON.trophy, '#FFC23D', 'LEADERBOARD'], ['cf', DD.ICON.folder, '#FF5AB4', 'CASE FILES'], ['codex', DD.ICON.book, '#2EF2FF', 'TECH CODEX'], ['settings', DD.ICON.gear, '#A15CFF', 'SETTINGS']]
    .map(([k, ic, c, l]) => `<button class="pbtn orb" data-${k} aria-label="${l}">${DD.icon(ic, c, wide ? 22 : 20, 2)}${wide ? '' : l}</button>`).join('');
  const menuDesk = DD.screens.menu.mount;
  DD.screens.menu.mount = function (root) {
    const self = this;
    const draw = () => {
      const a = DD.AVATARS[DD.player.avatar] || DD.AVATARS[0], best = DD.store.get('best', 0);
      const who = `<button class="pwho" data-profile aria-label="Player ${DD.esc(DD.player.name)}, best ${best}. Edit profile">${DD.avatarSVG(a, 30, 26, true)}<span class="orb" style="font-size:12px;color:#FF8AC6">${DD.esc(DD.player.name)}</span><span class="orb" style="font-size:14px;font-weight:700">${best.toLocaleString('en-US')}</span></button>`;
      const title = (s1, s2) => `<h1 class="orb ptitle" style="font-size:${s1}px">DUE DILIGENCE</h1>${DD.neon('DASH', '#FF2E9A', '#FFD0EA', s2, 'flick')}<p class="ptag">Trace it. Prove it. Don't break it.</p>`;
      if (DD.land()) {
        root.innerHTML = `<div class="pp pwide" style="flex-direction:row;align-items:center;gap:36px">
          <div style="flex:1;display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-width:0">${title(28, 76)}<div style="margin-top:14px">${hive(true)}</div></div>
          <div style="width:330px;display:flex;flex-direction:column;gap:10px">
            <div style="display:flex;justify-content:space-between;align-items:center">${DD.accBtn()}${who}</div>
            <button class="pgo big" data-start>START ▷</button>
            ${modeToggle(true)}
            <div class="pgrid4">${menuBtns(true)}</div>
            <a class="orb" href="methodology.html" target="_blank" rel="noopener" style="align-self:flex-end;font-size:13px;font-weight:700;padding:6px 0">METHODOLOGY ↗</a>
          </div>${DD.credit()}</div>`;
      } else {
        root.innerHTML = `<div class="pp"><section class="pfold">
          <div style="display:flex;justify-content:space-between;align-items:center">${DD.accBtn()}${who}</div>
          <div style="flex-grow:1"></div>
          <div style="display:flex;flex-direction:column;align-items:center">${title(32, 82)}</div>
          <p class="pblurb">Follow cocoa, cotton, batteries and more back to the farm, mine or boat. Catch real harm without hurting honest producers.</p>
          ${hive(false)}
          <div style="flex-grow:1"></div>
          <button class="pgo big" data-start>START ▷</button>
          ${modeToggle(false)}
          ${DD.credit()}
          <button class="pmore" data-more aria-label="Scroll to more options"><span class="orb">MORE</span><svg width="28" height="16" viewBox="0 0 28 16" aria-hidden="true"><path d="M3 3l11 10L25 3" fill="none" stroke="#2EF2FF" stroke-width="3" stroke-linecap="round"/></svg></button>
        </section>
        <section id="pmore" style="display:flex;flex-direction:column;gap:12px;padding:22px 0 10px">
          <div class="pgrid2">${menuBtns(false)}</div>
          <a class="pbtn orb" href="methodology.html" target="_blank" rel="noopener" style="height:56px;text-decoration:none">METHODOLOGY &amp; MORE INFO ↗</a>
          ${DD.fullTip()}
        </section></div>`;
        root.querySelector('[data-more]').onclick = () => root.querySelector('#pmore').scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' });
      }
      bind();
    };
    const bind = () => {
      DD.bindAcc(root, false);
      root.querySelector('[data-start]').onclick = () => { DD.audio.init(); DD.audio.sfx('click'); DD.go('profile', { thenPlay: true }); };
      root.querySelector('[data-profile]').onclick = () => { DD.audio.init(); DD.go('profile'); };
      DD.$$('[data-mode]', root).forEach((b) => b.onclick = () => { DD.audio.sfx('click'); DD.state.mode = b.dataset.mode; DD.store.set('mode', DD.state.mode); draw(); });
      root.querySelector('[data-lb]').onclick = () => DD.showLeaderboard();
      root.querySelector('[data-settings]').onclick = () => DD.openPause(true);
      root.querySelector('[data-codex]').onclick = () => DD.modal('TECH CODEX', DD.CODEX.map(([t, x]) => `<div style="padding:6px 0;border-bottom:1px solid rgba(255,255,255,.1)"><div class="orb" style="font-size:11px;color:var(--cyan)">${t}</div><div style="font-size:16px;line-height:1.25">${x}</div></div>`).join(''));
      root.querySelector('[data-cf]').onclick = () => DD.modal('CASE FILES', `<p style="margin:0;font-size:16px"><b>${DD.unlocked.length} / ${DD.PACKS.length} collected</b> · <span style="color:#FFE08A">${DD.nextReward().text}</span></p>` + DD.PACKS.map((k) => {
        const open = DD.unlocked.includes(k.id);
        return `<div class="glass" style="padding:10px 12px;border-color:${open ? k.c1 : 'rgba(255,255,255,.2)'}"><div class="orb" style="font-size:11px;color:${k.c1}">${k.name} · ${open ? k.cf.title : 'LOCKED'}</div>${open ? `<p style="margin:6px 0;font-size:16px;line-height:1.25">${k.cf.text}</p>${DD.caseFile(k, 'READ THE FULL CASE FILE')}` : `<p style="margin:6px 0 4px;font-size:16px;line-height:1.25;color:#D6DEFF">${k.cfShort}</p><span class="cflocked orb">🔒 UNLOCK BY PLAYING A FULL RUN</span>`}</div>`;
      }).join(''));
    };
    self.orient = draw;
    self.key = null;
    draw();
    void menuDesk;
  };

  /* ---------- avatar ring ---------- */
  const BAD = ['fuck', 'shit', 'bitch', 'cunt', 'dick', 'nazi', 'slut', 'whore'];
  const validName = (n) => /^[A-Z0-9_]{3,12}$/.test(n) && !BAD.some((b) => n.toLowerCase().includes(b));
  DD.screens.profile.mount = function (root, params) {
    const A = DD.AVATARS, n = A.length, step = 360 / n, cx = 171, cy = 175, RAD = 145;
    const st = { i: DD.player.avatar || 0, name: DD.player.name };
    const locked = (k) => !!(A[k].unlock && DD.unlocked.length < A[k].unlock);
    const norm = (i) => ((i % n) + n) % n;
    // upright: one column; sideways: the ring on the left, name and button on the right
    const landRing = () => Math.min(1, (window.innerHeight - 30) / 350, (window.innerWidth - 132 - 250) / 342);
    const layout = () => {
      const head = `<div class="phead">${back('data-back')}<h1 class="orb">${params.thenPlay ? 'CREATE PLAYER' : 'YOUR PLAYER'}</h1></div>`;
      const step = `<div class="pstep orb">${params.thenPlay ? 'STEP 1 OF 3 · ' : ''}PICK YOUR AVATAR</div>`;
      const ring = `<div class="pring-wrap"><div class="pring" id="ring">
        <div class="pring-track" aria-hidden="true"></div>
        <div class="pring-core" id="core" aria-hidden="true"></div>
        <div class="pring-rot" id="rot">${A.map((v, k) => `<button class="pring-hex" data-k="${k}"></button>`).join('')}</div>
      </div></div>`;
      const name = `<div style="display:flex;flex-direction:column;align-items:center;gap:4px">
        <div class="orb" id="avname" style="font-size:22px;font-weight:700;letter-spacing:2px"></div>
        <div id="avhint" style="display:flex;align-items:center;gap:8px;font-size:16px;color:#B9C3E8"></div>
      </div>`;
      const code = `<button class="pcode" data-code aria-label="Code name, tap to change"><span class="orb" id="cname"></span><span class="orb pblink">_</span></button>
      <div style="text-align:center;font-size:16px;color:#B9C3E8;margin-top:-6px">Tap to enter your code name</div>`;
      root.innerHTML = DD.land()
        ? `<div class="pp pwide pland"><div class="pland-l">${ring}</div><div class="pland-r" style="width:${Math.round(Math.max(250, Math.min(340, window.innerWidth - 132 - 342 * landRing())))}px">${head}${step}<div style="flex-grow:1"></div>${name}${code}<div style="flex-grow:1"></div><button class="pgo" data-next></button></div></div>`
        : `<div class="pp">${head}${step}${ring}${name}${code}<div style="flex-grow:1;min-height:8px"></div><button class="pgo" data-next></button></div>`;
    };
    const wire = () => {
    const ringBox = root.querySelector('#ring'), core = root.querySelector('#core');
    const fitRing = () => { const s = DD.land() ? landRing() : Math.min(1, (Math.min(window.innerWidth, 480) - 40) / 342); ringBox.parentNode.style.width = Math.round(342 * s) + 'px'; ringBox.style.transform = `scale(${s})`; ringBox.parentNode.style.height = Math.round(350 * s) + 'px'; };
    const draw = () => {
      const i = norm(st.i), a = A[i], lk = locked(i), c = lk ? '#8C88AE' : a.c1;
      core.innerHTML = `<div class="pring-spin" style="border-color:${c}"></div><svg width="104" height="104" viewBox="0 0 24 24" fill="none" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 0 8px ${c})${lk ? ';opacity:.45' : ''}"><path d="${a.d}" stroke="${c}"/><path d="${a.d2}" stroke="${lk ? c : a.c2}"/></svg>`;
      core.style.background = `radial-gradient(circle,${c}40,transparent 70%)`;
      DD.$$('.pring-hex', root).forEach((b) => {
        const k = +b.dataset.k, v = A[k], kl = locked(k);
        let off = norm(k - i); if (off > n / 2) off -= n;
        const ang = (90 + off * step) * Math.PI / 180, sel = off === 0, size = sel ? 62 : 46, col = kl ? '#6E6A8E' : v.c1;
        b.style.cssText = `left:${Math.round(cx + RAD * Math.cos(ang) - size / 2)}px;top:${Math.round(cy + RAD * Math.sin(ang) - size / 2)}px;width:${size}px;height:${size}px;background:${col};opacity:${kl ? 0.55 : 1}`;
        b.setAttribute('aria-label', v.name + ' avatar' + (kl ? ', locked' : '') + (sel ? ', selected' : ''));
        b.setAttribute('aria-pressed', sel);
        b.innerHTML = `<span class="phex-in" style="background:#1A1448"><svg width="60%" height="60%" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${v.d}"/><path d="${v.d2}"/></svg></span>`;
      });
      const nm = root.querySelector('#avname'); nm.textContent = a.name + (lk ? ' · LOCKED' : ''); nm.style.color = c;
      root.querySelector('#avhint').innerHTML = lk ? `Collect ${a.unlock} Case Files to unlock` : `<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#B9C3E8" stroke-width="2" stroke-linecap="round" class="psway"><path d="M20 12a8 8 0 1 1-3-6.2M17 2v4h4"/></svg>Turn the ring, or tap an avatar`;
      root.querySelector('#cname').textContent = st.name || 'PLAYER';
      const nb = root.querySelector('[data-next]'); nb.disabled = lk || !validName(st.name);
      nb.textContent = params.thenPlay ? 'CHOOSE SECTOR ▷' : 'SAVE ✓';
    };
    // drag around the centre to turn the ring; a short tap on a hex picks it
    const angleOf = (e) => { const b = ringBox.getBoundingClientRect(), s = b.width / 342; return Math.atan2(e.clientY - b.top - cy * s, e.clientX - b.left - cx * s) * 180 / Math.PI; };
    let drag = null;
    ringBox.addEventListener('pointerdown', (e) => { drag = { a0: angleOf(e), i0: st.i, moved: false }; try { ringBox.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } });
    ringBox.addEventListener('pointermove', (e) => {
      if (!drag) return; let d = angleOf(e) - drag.a0; if (d > 180) d -= 360; if (d < -180) d += 360;
      if (Math.abs(d) > 6) drag.moved = true;
      const ni = drag.i0 - Math.round(d / step); if (ni !== st.i) { st.i = ni; DD.audio.sfx('click'); draw(); }
    });
    const up = (e) => {
      if (!drag) return; const moved = drag.moved; drag = null;
      if (moved) return;
      const t = document.elementFromPoint(e.clientX, e.clientY), b = t && t.closest && t.closest('.pring-hex');
      if (b) { st.i = +b.dataset.k; DD.audio.sfx('neon'); draw(); }
    };
    ringBox.addEventListener('pointerup', up); ringBox.addEventListener('pointercancel', () => { drag = null; });
    DD.$$('.pring-hex', root).forEach((b) => b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { st.i = +b.dataset.k; draw(); e.preventDefault(); } }));
    root.querySelector('[data-code]').onclick = () => {
      const o = document.createElement('div'); o.className = 'pentry'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Code name');
      o.innerHTML = `<label for="pcn" class="orb" style="font-size:14px;letter-spacing:2px;color:#2EF2FF">YOUR CODE NAME</label>
        <div class="pentry-line"><input id="pcn" class="orb" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${DD.esc(st.name)}"><span class="orb pblink">_</span></div>
        <div id="pmsg" style="font-size:17px;color:#B9C3E8">3 to 12 letters, numbers or _ . No real names.</div>
        <button class="pbtn orb" data-done style="align-self:flex-end;height:52px;padding:0 26px;border:2px solid #7CFF6B;color:#A8FF9C">DONE ✓</button>`;
      root.appendChild(o);
      const inp = o.querySelector('#pcn'), msg = o.querySelector('#pmsg'), done = o.querySelector('[data-done]');
      const chk = () => { st.name = inp.value.toUpperCase().replace(/[^A-Z0-9_]/g, '').slice(0, 12); if (inp.value !== st.name) inp.value = st.name; const ok = validName(st.name); msg.style.color = ok ? '#7CFF6B' : '#FF8ACB'; msg.textContent = ok ? '✓ Looks good' : '3 to 12 letters, numbers or _ . No real names.'; done.disabled = !ok; };
      inp.oninput = chk; chk();
      const close = () => { if (!validName(st.name)) return; o.remove(); draw(); };
      done.onclick = close; inp.onkeydown = (e) => { if (e.key === 'Enter') close(); };
      setTimeout(() => inp.focus(), 30);
    };
    root.querySelector('[data-back]').onclick = () => DD.go('menu');
    root.querySelector('[data-next]').onclick = () => {
      const i = norm(st.i); if (locked(i) || !validName(st.name)) return;
      Object.assign(DD.player, { name: st.name, avatar: i, made: true }); DD.savePlayer(); DD.audio.sfx('good');
      DD.go(params.thenPlay ? 'sector' : 'menu');
    };
    fitRing(); draw();
    };
    // turning the phone rebuilds the page; the avatar and name picked so far stay
    this.orient = () => { layout(); wire(); };
    layout(); wire();
    if (!calm()) root.querySelector('#rot').classList.add('nudge');
  };

  /* ---------- sector ---------- */
  DD.screens.sector = {
    title: 'Choose sector', music: 'menu',
    mount(root) {
      const draw = () => {
        const p = DD.pack(), land = DD.land();
        // sideways: hexes sized to leave a 280 px column for the details
        const hw = land ? Math.round(Math.max(84, Math.min(132, (window.innerWidth - 104 - 280 - 28 - 24) / 3, (window.innerHeight - 130) / 2 * 150 / 128))) : 150;
        const hs = land ? `width:${hw}px;height:${Math.round(hw * 128 / 150)}px;` : '';
        const head = `<div class="phead">${back('data-back')}<h1 class="orb">CHOOSE SECTOR</h1></div>
          <div class="pstep orb">STEP 2 OF 3 · WHAT ARE YOU TRACING?</div>`;
        const grid = `<div class="psec">${DD.PACKS.map((k) => { const on = k.id === p.id; return `<button data-pack="${k.id}" aria-pressed="${on}" aria-label="${k.name}" class="psec-hex${on ? ' on' : ''}" style="${hs}background:${on ? k.c1 : k.c1 + '66'};filter:drop-shadow(0 0 10px ${k.c1})"><span class="phex-in" style="background:${on ? 'rgba(40,30,90,.95)' : 'rgba(18,14,58,.95)'}">${packIcon(k, land ? Math.round(hw * 0.3) : 44)}<span class="orb" style="font-size:${land && hw < 110 ? 11 : 14}px;font-weight:700;color:${k.c1}">${k.name}</span></span></button>`; }).join('')}</div>`;
        const info = `<div class="pinfo" style="border-color:${p.c1}">
            <div class="orb" style="font-size:16px;font-weight:700;color:${p.c1}">${p.name} · ${p.region}</div>
            <div style="font-size:18px;line-height:1.25">Risk: ${p.risks}</div>
            <div style="font-size:18px;line-height:1.25;color:#B9C8FF">Rule: ${p.rules}</div>
          </div>`;
        root.innerHTML = land
          ? `<div class="pp pwide pland"><div class="pland-l" style="gap:10px">${head}${grid}</div><div class="pland-r" style="width:280px">${info}<button class="pgo" data-go>BRIEFING ▷</button></div></div>`
          : `<div class="pp">${head}${grid}<div style="flex-grow:1;min-height:6px"></div>${info}<button class="pgo" data-go>BRIEFING ▷</button></div>`;
        DD.$$('[data-pack]', root).forEach((b) => b.onclick = () => { DD.audio.sfx('neon'); DD.state.packId = b.dataset.pack; DD.store.set('pack', DD.state.packId); draw(); if (!calm()) { const h = root.querySelector('.psec-hex.on'); if (h) h.classList.add('jig'); } sparkle(); });
        root.querySelector('[data-back]').onclick = () => DD.go('profile', { thenPlay: true });
        root.querySelector('[data-go]').onclick = () => { DD.audio.sfx('click'); DD.go('brief'); };
      };
      // the laptop's themed sparkles burst from the chosen hex (outside its clipped shape)
      const sparkle = () => {
        const h = root.querySelector('.psec-hex.on'), grid = root.querySelector('.psec'); if (!h || !grid || !DD.tileFlair) return;
        const host = document.createElement('span');
        host.className = 'psparks'; host.dataset.pack = h.dataset.pack;
        host.style.cssText = `left:${h.offsetLeft}px;top:${h.offsetTop}px;width:${h.offsetWidth}px;height:${h.offsetHeight}px`;
        grid.appendChild(host);
        if (DD.flairAt) delete DD.flairAt[h.dataset.pack];
        DD.tileFlair(host);
        setTimeout(() => host.remove(), 3000);
      };
      this.orient = draw;
      draw();
    }
  };

  /* ---------- briefing ---------- */
  const SHORT = {
    cocoa: ['Check plots from space: forest cut after 2020 breaks the EUDR.', 'Track beans to the port: route gaps can hide cleared-farm beans.', 'Judge co-op photos: staged shots can hide child labour.', 'Release or detain: credentials prove origin in seconds.'],
    cotton: ['Check the claimed fields: an unplanted one means a false origin.', 'Track bales to the mill: blending can hide forced-labour fibre.', 'Judge mill photos: staged shots can hide forced labour.', 'Release or detain: the importer must prove it is clean.'],
    battery: ['Find hand-dug pits in a mine declared industrial only.', 'Track ore to the port: extra tonnes mean untraced cobalt.', 'Judge mine photos: staged shots can hide child labour.', 'Release or detain: a battery passport needs a clean trail.'],
    seafood: ['Spot vessels that went dark inside a protected zone.', 'Track the catch: dark hours can hide transfers at sea.', 'Judge crew photos: staged shots can hide forced labour.', 'Release or detain: the catch certificate must match the trip.'],
    palm: ['Check the plantation from space: new clearing breaks the EUDR.', 'Track fruit to the mill: untraced tonnes hide risky farms.', 'Judge estate photos: staged shots can hide land grabs.', 'Release or detain: credentials prove origin in seconds.'],
    cattle: ['Check the ranch from space: new pasture breaks the EUDR.', 'Track the herd: unlisted ranches can hide cleared land.', 'Judge ranch photos: staged shots can hide clearing.', 'Release or detain: every ranch in the chain must check out.']
  };
  DD.screens.brief.mount = function (root) {
    const B = DD.BRIEF, p = DD.pack();
    // one short line per mission: what you do, and why it matters for this sector
    const L = SHORT[p.id] || SHORT.cocoa;
    const M = [[1, stageTitle(1, p), STAGES[1].c, L[0]], [2, 'SENSOR SPIKE', STAGES[2].c, L[1]], [3, 'REAL OR AI?', STAGES[3].c, L[2]], [4, 'BORDER CONTROL', STAGES[4].c, L[3]]];
    const land = DD.land();
    const head = `<div class="phead">${back('data-back')}<h1 class="orb" style="font-size:21px">MISSION BRIEFING</h1><a class="pinfo-btn" href="methodology.html#context" target="_blank" rel="noopener" aria-label="Methodology and sources (opens a new tab)">${DD.icon(DD.ICON.book, '#2EF2FF', 22, 2)}</a></div>
      <div class="pinfo" style="flex-direction:row;gap:12px;align-items:center;border-color:${p.c1};background:${p.c1}12">
        ${hex(p.c1, 58, 50, packIcon(p, 26), 'flex:none')}
        <div style="display:flex;flex-direction:column;gap:3px;min-width:0">
          <div class="orb" style="font-size:15px;font-weight:700;color:${p.c1}">${p.name} · ${p.region}</div>
          <div style="font-size:17px;line-height:1.25">${(B.sectors[p.id] || '').split('. ')[0].replace(/\.$/, '')}.</div>
          <div style="font-size:15px;color:#B9C8FF">Rule in play: ${p.rules}</div>
        </div></div>`;
    const label = `<div class="orb" style="font-size:12px;letter-spacing:1px;color:#FFE14D;margin-top:2px">${land ? 'YOUR 4 MISSIONS' : 'YOUR 4 MISSIONS · WHY THE TECH MATTERS'}</div>`;
    const missions = M.map(([n, t, c, why], i) => `<div class="pmission" style="--c:${c};animation-delay:${i * 0.12}s"><span class="orb pmission-n">${n}</span><div style="display:flex;flex-direction:column;gap:2px;min-width:0"><div class="orb" style="font-size:14px;font-weight:700;color:${c}">${t}</div><div style="font-size:18px;line-height:1.25">${why}</div></div></div>`).join('');
    // sideways: the sector and READY on the left, the four missions on the right
    root.innerHTML = land
      ? `<div class="pp pwide pland pbrief${window.innerWidth < 760 ? ' pnarrow' : ''}"><div class="pland-r" style="width:${window.innerWidth < 760 ? 250 : 300}px">${head}<div style="flex-grow:1"></div><button class="pgo" data-go>READY ▷</button></div><div class="pland-l" style="flex:1;min-width:0;align-items:stretch">${label}<div class="pmgrid">${missions}</div></div></div>`
      : `<div class="pp">${head}${label}${missions}<div style="flex-grow:1;min-height:8px"></div><button class="pgo" data-go>READY ▷</button></div>`;
    root.querySelector('[data-back]').onclick = () => DD.go('sector');
    root.querySelector('[data-go]').onclick = () => { DD.audio.init(); DD.audio.sfx('click'); DD.newRun(); DD.go('stage1'); };
    this.key = null;
    const self = this; this.orient = () => DD.screens.brief.mount.call(self, root);
  };

  /* ---------- gate: rotate prompt, or a ready card when already sideways ---------- */
  DD.screens.gate = {
    title: 'Get ready', music: 'menu',
    mount(root, params) {
      const to = params.to || 'stage1', n = +to.slice(5) || 1, p = DD.pack(), S = STAGES[n];
      let stop = null, left = false;
      const start = () => { if (left) return; left = true; if (stop) stop(); DD.go(to, { gated: true }); };
      const draw = () => {
        if (stop) { stop(); stop = null; }
        if (DD.land()) {
          root.innerHTML = `<div class="pready" style="--c:${p.c1};background:radial-gradient(420px 320px at 20% 50%,${p.c1}33,transparent 70%)">
            <div class="pready-l">
              <div style="display:flex;align-items:center;gap:12px">${hex(p.c1, 58, 50, packIcon(p, 26), 'flex:none;animation:hive 2.4s ease-in-out infinite')}<span class="orb" style="font-size:14px;letter-spacing:2px;color:${p.c1}">${p.name} · STAGE ${n} OF 4</span></div>
              <h1 class="orb" style="font-size:32px;font-weight:900;line-height:1.1;color:#fff;text-shadow:0 0 14px ${p.c1}">${stageTitle(n, p)}</h1>
              <div style="display:flex;align-items:center;gap:10px;font-size:18px;color:#B9C8FF"><svg width="34" height="22" viewBox="0 0 34 22" aria-hidden="true" fill="none" stroke="#7CFF6B" stroke-width="2.2"><rect x="2" y="2" width="30" height="18" rx="4"/><path d="M11 11l4 4 8-8" stroke-linecap="round"/></svg>Phone is sideways. You're set.</div>
            </div>
            ${howCard(n, p, '')}
          </div>`;
          root.querySelector('[data-start]').onclick = () => { DD.audio.sfx('click'); start(); };
          stop = countdown(root.querySelector('[data-cd]'), 4, '#7CFF6B', start);
        } else {
          const h = howToWin(n, p);
          root.innerHTML = `<div class="pp prot" style="--c:${p.c1};background:radial-gradient(360px 360px at 50% 42%,${p.c1}33,transparent 70%)">
            ${back('data-back style="align-self:flex-start;margin-bottom:-14px"')}
            <div class="orb" style="font-size:14px;letter-spacing:2px;color:${p.c1}">${p.name} · STAGE ${n} OF 4</div>
            <div class="orb" style="font-size:24px;font-weight:900;color:#fff">${stageTitle(n, p)}</div>
            <div style="flex-grow:1"></div>
            <div class="prot-art" aria-hidden="true"><svg width="300" height="300" viewBox="0 0 300 300"><path d="M250 150a100 100 0 0 1-100 100" fill="none" stroke="${p.c1}" stroke-width="8" stroke-linecap="round"/><path d="M150 250l22-16M150 250l20 18" fill="none" stroke="${p.c1}" stroke-width="8" stroke-linecap="round"/></svg><div class="prot-phone"><span></span></div></div>
            <div style="flex-grow:1"></div>
            <h1 class="orb" style="font-size:24px;font-weight:900;line-height:1.2;color:${p.c1};text-shadow:0 0 14px ${p.c1};text-align:center">TURN YOUR PHONE SIDEWAYS</h1>
            <div class="pinfo" style="border-color:${p.c1};background:${p.c1}22;width:100%"><span class="orb" style="font-size:13px;letter-spacing:2px;color:${p.c1}">HOW TO WIN</span><span style="font-size:20px;font-weight:600;line-height:1.25;color:#fff">${h[0]}</span></div>
            <p style="margin:0;font-size:18px;line-height:1.3;color:#D6DEFF;text-align:center">The stage starts as soon as you turn.</p>
            <div style="font-size:15px;color:#B9C3E8;text-align:center">Rotation lock on? Turn it off in your phone's control centre.</div>
            ${DD.fullTip()}
          </div>`;
          root.querySelector('[data-back]').onclick = () => { left = true; DD.go(n === 1 ? 'brief' : 'menu'); };
        }
      };
      this.orient = (land) => { if (land && root.querySelector('.prot')) start(); else draw(); };
      this.stopCd = () => { left = true; if (stop) stop(); };
      draw();
    },
    unmount() { if (this.stopCd) this.stopCd(); }
  };

  /* ---------- debrief ---------- */
  const GRADE_WORD = { 'A+': 'FLAWLESS', A: 'SHARP EYE', 'B+': 'SOLID CALLS', B: 'ON TRACK', C: 'ROUGH RUN', D: 'TRY AGAIN' };
  const RANKS = ['TRAINEE', 'JUNIOR ANALYST', 'FIELD ANALYST', 'SENIOR ANALYST', 'LEAD INVESTIGATOR', 'CHIEF AUDITOR'];
  const XP_STEP = 8000;
  DD.screens.results.mount = function (root) {
    const prevBest = DD.store.get('best', 0);
    const D = DD.resultsData(), R = D.R, p = D.pack;
    const ranked = !D.practice && !D.partial;
    const xp0 = DD.store.get('xp', 0), gain = ranked ? R.score : 0, xp = xp0 + gain;
    if (gain) DD.store.set('xp', xp);
    const lvl = Math.min(RANKS.length - 1, Math.floor(xp / XP_STEP)), frac = lvl === RANKS.length - 1 ? 1 : (xp % XP_STEP) / XP_STEP;
    const newBest = ranked && R.score > prevBest;
    const tot = D.tot, missed = tot[1] - tot[0];
    const LBL = { s1: 'Source', s2: 'Transit', s3: 'Audit', s4: 'Border', boss: 'Reporter' };
    const caught = Object.keys(R.stats).filter((k) => R.stats[k][1]).map((k) => `${LBL[k]}: ${R.stats[k][0]} of ${R.stats[k][1]} right`).join(' · ') || 'No calls made.';
    const miss = R.memo.length ? R.memo.map((m) => `▸ ${DD.esc(m)}`).join('<br>') : 'Nothing missed. No honest producer paid for a wrong call.';
    const law = `${p.rules}: ${{ cocoa: 'no cocoa from land cleared after 31 Dec 2020.', palm: 'no palm oil from land cleared after 31 Dec 2020.', cattle: 'no beef or leather from land cleared after 31 Dec 2020.', cotton: 'goods linked to forced labour in Xinjiang are presumed banned at the US border.', battery: 'batteries will need a digital passport and supply-chain due diligence.', seafood: 'imports need a catch certificate showing legal fishing.' }[p.id] || ''} See also the <a href="https://eur-lex.europa.eu/eli/dir/2024/1760/oj/eng" target="_blank" rel="noopener">EU CSDDD ↗</a> and <a href="https://www.bafa.de/EN/Supply_Chain_Act/supply_chain_act_node.html" target="_blank" rel="noopener">Germany's Supply Chain Act ↗</a>.`;
    const cfLbl = D.partial ? 'CASE FILE PREVIEW' : 'CASE FILE UNLOCKED';
    const stamp = (s) => `<div class="pgrade" style="--c:${D.gradeCol};width:${s}px;height:${s}px" role="img" aria-label="Grade ${D.grade}"><span class="orb" style="font-size:${Math.round(s * 0.4)}px;font-weight:900;line-height:1">${D.grade}</span><span class="orb" style="font-size:${s > 120 ? 11 : 10}px;letter-spacing:1px">${GRADE_WORD[D.grade]}</span></div>`;
    const score = (fs) => `<div style="display:flex;flex-direction:column;gap:2px"><span class="orb" style="font-size:12px;letter-spacing:2px;color:#B9C3E8">SCORE</span><span class="orb" id="pscore" style="font-size:${fs}px;font-weight:900;color:#fff">${R.score.toLocaleString('en-US')}</span>${newBest ? '<span class="orb" style="font-size:12px;color:#FFC23D">NEW BEST ★</span>' : `<button data-lb class="orb" style="font-size:11px;color:#FF8ACB;text-align:left;text-decoration:underline">${D.rank} ▸</button>`}</div>`;
    const stats = `<div class="pstats"><div style="--c:#2EF2FF"><b class="orb">${Math.round(R.trust)}</b><span>Trust</span></div><div style="--c:#FF5AB4"><b class="orb">${R.harm}</b><span>Harm</span></div><div style="--c:#7CFF6B"><b class="orb">${tot[0]}/${tot[1]}</b><span>Right calls</span></div></div>`;
    const xpBar = `<div style="display:flex;flex-direction:column;gap:4px"><div class="orb" style="display:flex;justify-content:space-between;font-size:12px;color:#C9A6FF"><span>RANK ${lvl + 1} · ${RANKS[lvl]}</span><span>${gain ? '+' + gain.toLocaleString('en-US') + ' XP' : 'PRACTICE · NO XP'}</span></div><div style="height:10px;background:rgba(255,255,255,.12)"><div class="pxp" style="width:${Math.round(frac * 100)}%"></div></div></div>`;
    const spark = `<div class="pspark"><div class="orb" style="font-size:11px;letter-spacing:1px;color:#B9C3E8;margin-bottom:2px">YOUR RUN, STAGE BY STAGE · <span style="color:var(--trust)">TRUST</span> · <span style="color:var(--harm)">HARM</span></div>${D.spark}</div>`;
    const cf = (wide) => `<a class="pcf" href="methodology.html#sector-${p.id}" target="_blank" rel="noopener" aria-label="${cfLbl}: ${DD.esc(p.cf.title)}. Read the ${DD.esc(p.name)} case file (opens a new tab)"><svg width="${wide ? 28 : 34}" height="${wide ? 28 : 34}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="${p.c1}" stroke-width="2"><path d="M3 6h7l2 2h9v11H3z"/></svg><div style="min-width:0"><div class="orb" style="font-size:13px;font-weight:700;color:${p.c1}">${cfLbl}</div><div style="font-size:16px">${p.cf.title}</div></div><span class="pcf-go orb" aria-hidden="true">READ ↗</span></a>`;
    const btns = (three) => `<div class="pbtns${three ? ' three' : ''}"><button class="pgo" data-replay>PLAY AGAIN</button><button class="pgo cyan" data-sector>NEW SECTOR</button>${three ? '<a class="pbtn orb" href="methodology.html" target="_blank" rel="noopener" style="text-decoration:none">SOURCES ↗</a>' : ''}</div>`;
    const draw = () => {
      if (DD.land()) {
        let tab = 0;
        const T = [['CAUGHT · ' + tot[0], '#7CFF6B', caught], ['MISSED · ' + missed, '#FF5AB4', miss], ['THE LAW', '#FFC23D', law]];
        root.innerHTML = `<div class="pdeb-wide">
          <div class="pdeb-l"><span class="orb" style="font-size:13px;letter-spacing:2px;color:${p.c1}">${p.name} · DEBRIEF</span>
            <div style="display:flex;align-items:center;gap:14px">${stamp(104)}${score(28)}</div>${spark}${stats}${xpBar}</div>
          <div class="pdeb-r"><div role="tablist" aria-label="What happened" class="ptabs">${T.map(([l, c], i) => `<button role="tab" data-tab="${i}" style="--c:${c}" class="orb">${l}</button>`).join('')}</div>
            <div role="tabpanel" class="ptabpanel" id="tp"></div>${cf(true)}${btns(true)}</div></div>`;
        const pick = (i) => { tab = i; DD.$$('[data-tab]', root).forEach((b) => { const on = +b.dataset.tab === i; b.setAttribute('aria-selected', on); b.classList.toggle('on', on); }); const tp = root.querySelector('#tp'); tp.style.borderColor = T[i][1]; tp.innerHTML = T[i][2]; };
        DD.$$('[data-tab]', root).forEach((b) => b.onclick = () => pick(+b.dataset.tab));
        pick(tab);
      } else {
        root.innerHTML = `<div class="pp"><section class="pfold" style="gap:12px">
          <div style="display:flex;justify-content:space-between;align-items:center"><span class="orb" style="font-size:13px;letter-spacing:2px;color:${p.c1}">${p.name} · DEBRIEF</span><span class="orb" style="font-size:13px;color:#B9C3E8">${DD.esc(DD.player.name)}</span></div>
          <div style="display:flex;align-items:center;justify-content:center;gap:18px">${stamp(124)}${score(34)}</div>
          ${stats}${spark}${xpBar}
          <div class="plaw"><div class="orb" style="font-size:13px;font-weight:700;color:#FFC23D;margin-bottom:3px">THE LAW BEHIND IT</div><div style="font-size:16px;line-height:1.3">${law}</div></div>
          ${cf(false)}
          <div style="flex-grow:1"></div>
          ${btns(false)}
          <button class="pmore" data-more style="margin-top:-2px"><span class="orb">SCROLL FOR WHAT HAPPENED</span><svg width="28" height="16" viewBox="0 0 28 16" aria-hidden="true"><path d="M3 3l11 10L25 3" fill="none" stroke="#2EF2FF" stroke-width="3" stroke-linecap="round"/></svg></button>
        </section>
        <section id="pwhat" style="display:flex;flex-direction:column;gap:10px;padding:20px 0 10px">
          ${[['WHAT YOU CAUGHT', tot[0], '#7CFF6B', caught], ['WHAT YOU MISSED', missed, '#FF5AB4', miss]].map(([t, c, col, b], i) => `<details class="pdet" style="--c:${col}"${i === 0 ? ' open' : ''}><summary class="orb">${t}<span>${c}</span></summary><p>${b}</p></details>`).join('')}
          <button class="pbtn orb" data-lb style="height:52px">${DD.icon(DD.ICON.trophy, '#FFC23D', 18, 2)}LEADERBOARD · ${D.rank.toUpperCase()}</button>
          <a class="pbtn orb" href="methodology.html" target="_blank" rel="noopener" style="height:52px;text-decoration:none">METHODOLOGY &amp; SOURCES ↗</a>
        </section></div>`;
        root.querySelector('[data-more]').onclick = () => root.querySelector('#pwhat').scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' });
      }
      DD.$$('[data-lb]', root).forEach((b) => b.onclick = () => DD.showLeaderboard(D.me));
      root.querySelector('[data-replay]').onclick = () => { DD.audio.sfx('click'); DD.newRun(); DD.go('stage1'); };
      root.querySelector('[data-sector]').onclick = () => { DD.audio.sfx('click'); DD.go('sector'); };
    };
    this.orient = draw;
    this.refit = null;
    draw();
    DD.audio.sfx('clear');
    if (!calm()) {
      const el = root.querySelector('#pscore'), t0 = performance.now();
      const tick = (t) => { const f = Math.max(0, Math.min(1, (t - t0) / 900)); const e = root.querySelector('#pscore'); if (!e) return; e.textContent = Math.round(R.score * (1 - Math.pow(1 - f, 3))).toLocaleString('en-US'); if (f < 1) requestAnimationFrame(tick); };
      if (el) requestAnimationFrame(tick);
    }
    if (DD.settings.reader) DD.announce(`Mission clear. Grade ${D.grade}. Score ${R.score}. Trust ${Math.round(R.trust)} percent. Harm ${R.harm} of 10.`);
  };
})();
