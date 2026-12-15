/* Stage 2 · Transit — slice tampered sensor readings. */
DD.screens.stage2 = {
  title: 'Stage 2, transit', cursor: 'blade', music: 's2',
  async mount(root) {
    this.stop = null;
    const pack = DD.pack(); const S = pack.s2; const C = '#2EF2FF';
    const DUR = 32;
    const calm = DD.settings.motion || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const ICON = {
      gps: DD.ICON.pin, seal: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0',
      weight: 'M12 4v16M5 20h14M4 9l3-5 3 5a3 3 0 0 1-6 0zM14 9l3-5 3 5a3 3 0 0 1-6 0zM7 4h10',
      temp: 'M10 4a2 2 0 0 1 4 0v10a4 4 0 1 1-4 0zM12 9v7', id: 'M4 6h16v12H4zM8 10h4M8 14h8M16 10h.01',
      ais: 'M12 20V9M8 5a6 6 0 0 1 8 0M5.5 2.5a10 10 0 0 1 13 0M9 20h6', none: 'M2 8.8a15 15 0 0 1 20 0M5 12.6a10 10 0 0 1 14 0M8.5 16.4a5 5 0 0 1 7 0M3 3l18 18'
    };
    root.innerHTML = `${DD.hudHTML({ num: 2, title: 'TRANSIT · SENSOR SPIKE', sub: S.from.split('·')[0].trim().toLowerCase() + ' → ' + S.to.toLowerCase(), color: C })}
    <div class="play" id="pl" style="position:relative;flex-grow:1;overflow:hidden;border:1px solid rgba(46,242,255,.45);background:linear-gradient(180deg,#160E3E 0%,#22145A 30%,#0B1C3A 60%);touch-action:none">
      <div aria-hidden="true" style="position:absolute;left:-60px;top:-170px;width:1030px;height:520px;transform:perspective(900px) rotateX(55deg);transform-origin:50% 100%">
        <svg width="1030" height="520" viewBox="0 0 1030 520">
          <defs><linearGradient id="sea" x1="0" x2="1"><stop offset="0" stop-color="#0A3A6A"/><stop offset="1" stop-color="#06204A"/></linearGradient>
          <linearGradient id="land" x1="0" x2="1"><stop offset="0" stop-color="#2A1E4E"/><stop offset="1" stop-color="#3A2A5E"/></linearGradient>
          <linearGradient id="rg" x1="0" x2="1"><stop offset="0" stop-color="#7CFF6B"/><stop offset=".55" stop-color="#2EF2FF"/><stop offset="1" stop-color="#A15CFF"/></linearGradient>
          <pattern id="wave" width="40" height="20" patternUnits="userSpaceOnUse"><path d="M0 10 Q10 4 20 10 T40 10" stroke="rgba(120,220,255,.32)" stroke-width="1.4" fill="none"/></pattern>
          <pattern id="wave2" width="80" height="34" patternUnits="userSpaceOnUse"><path d="M0 17 Q20 8 40 17 T80 17" stroke="rgba(46,242,208,.22)" stroke-width="2" fill="none"/></pattern>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" stroke="rgba(46,242,255,.12)" fill="none"/></pattern></defs>
          <rect width="1030" height="520" fill="url(#sea)"/>
          <rect x="-80" width="1190" height="520" fill="url(#wave)" style="animation:wv 2.6s linear infinite"/>
          <rect x="-80" y="6" width="1190" height="520" fill="url(#wave2)" style="animation:wv2 6s linear infinite"/>
          ${S.lane ? '' : S.sea ? '<path d="M0 0 H600 C 590 80, 640 150, 600 220 S 560 340, 620 420 S 580 500, 600 520 H0 Z" fill="url(#land)"/><path d="M600 0 C 590 80, 640 150, 600 220 S 560 340, 620 420 S 580 500, 600 520" stroke="#2EF2FF" stroke-width="3" fill="none" opacity=".8"/>' : '<rect width="1030" height="520" fill="url(#land)"/>'}
          ${DD.landDeco(pack, S.sea, calm, S.lane, DD.GROUNDS[pack.id])}
          <rect width="1030" height="520" fill="url(#grid)"/>
          <path d="M120 452 C 260 412, 330 352, 430 342 S 560 292, 600 262" stroke="rgba(0,0,0,.35)" stroke-width="8" fill="none"/>
          <path d="M120 440 C 260 400, 330 340, 430 330 S 560 280, 600 250" stroke="rgba(124,255,107,.25)" stroke-width="14" fill="none"/>
          <path id="route" d="M120 440 C 260 400, 330 340, 430 330 S 560 280, 600 250" stroke="url(#rg)" stroke-width="4" stroke-dasharray="20 10" fill="none" style="animation:flow 1.2s linear infinite"/>
          <path d="M600 250 C 700 220, 800 170, 1030 100" stroke="#A15CFF" stroke-width="4" stroke-dasharray="14 12" fill="none" style="animation:flow 1.2s linear infinite"/>
          <g fill="#0D0A30" stroke="#FFC23D" stroke-width="3"><path d="M330 340l10-10 10 10-10 10z"/></g>
          <circle cx="120" cy="440" r="12" fill="#0D0A30" stroke="#7CFF6B" stroke-width="4"/><circle cx="600" cy="250" r="12" fill="#0D0A30" stroke="#2EF2FF" stroke-width="4"/>
        </svg>
      </div>
      <span class="orb" style="position:absolute;z-index:3;left:60px;top:318px;font-size:9px;color:#7CFF6B">${S.from}</span>
      <span class="orb" style="position:absolute;z-index:3;left:236px;top:270px;font-size:8px;color:#FFC23D">◆ ${S.border}</span>
      <span class="orb" style="position:absolute;z-index:3;left:430px;top:254px;font-size:9px;color:#2EF2FF;text-shadow:0 0 6px #2EF2FF">${S.to}</span>
      ${S.sea ? `<svg width="112" height="78" viewBox="0 0 160 110" aria-hidden="true" style="position:absolute;left:448px;top:176px;filter:drop-shadow(0 0 5px rgba(46,242,255,.5))">
        <defs><g id="ctr"><polygon points="0,6 26,6 26,18 0,18" fill="currentColor"/><polygon points="0,6 26,6 26,18 0,18" fill="#000" opacity=".12"/><polygon points="0,6 10,0 36,0 26,6" fill="currentColor"/><polygon points="0,6 10,0 36,0 26,6" fill="#fff" opacity=".35"/><polygon points="26,6 36,0 36,12 26,18" fill="currentColor"/><polygon points="26,6 36,0 36,12 26,18" fill="#000" opacity=".45"/></g></defs>
        <polygon points="6,74 118,74 152,54 40,54" fill="#2A3358" stroke="#2EF2FF" stroke-width="1.5"/><polygon points="6,74 118,74 118,86 6,86" fill="#1B2240" stroke="#2EF2FF" stroke-width="1.5"/><polygon points="118,74 152,54 152,66 118,86" fill="#121833" stroke="#2EF2FF" stroke-width="1.5"/>
        <use href="#ctr" x="30" y="48" style="color:#FF8A3D"/><use href="#ctr" x="57" y="48" style="color:#3D7BFF"/><use href="#ctr" x="43" y="36" style="color:#FF2E9A"/>
        <g fill="none" stroke="#FFC23D" stroke-width="2.5" stroke-linecap="round"><path d="M106 68V24M120 60V16M98 24 L156 12M106 24 L120 16"/></g></svg>` : DD.factorySVG(pack)}
      ${S.sea ? `<div id="ship" style="position:absolute;left:600px;top:112px"><div style="animation:bob 3s ease-in-out infinite">
        <svg width="230" height="102" viewBox="-40 20 340 150" aria-hidden="true"><ellipse cx="140" cy="128" rx="170" ry="16" fill="rgba(46,242,255,.18)"/>
        <path d="M18 122 C -6 128, -24 134, -40 132" stroke="#E6F6FF" stroke-opacity=".55" stroke-width="2" fill="none"/>
        <polygon points="14,92 46,74 284,74 252,92" fill="#3A4366"/><polygon points="14,92 252,92 238,122 28,122" fill="#1B2240" stroke="#2EF2FF" stroke-width="1.2"/><polygon points="24,113 243,113 238,122 28,122" fill="#C8323C"/><polygon points="252,92 284,74 270,100 238,122" fill="#121833" stroke="#2EF2FF" stroke-width="1.2"/>
        <g><polygon points="22,40 44,40 44,92 22,92" fill="#D9DEF0"/><polygon points="22,40 32,34 54,34 44,40" fill="#F4F6FF"/><polygon points="44,40 54,34 54,86 44,92" fill="#A9B0CC"/><path d="M25 46h16M25 52h16" stroke="#2EF2FF" stroke-width="2.4"/></g>
        ${[[64, 54, '#3D7BFF'], [91, 54, '#FF8A3D'], [118, 54, '#7CFF6B'], [145, 54, '#FF2E9A'], [172, 54, '#FFC23D'], [199, 54, '#2EF2FF'], [91, 42, '#FFC23D'], [118, 42, '#2EF2FF'], [145, 42, '#FF8A3D'], [172, 42, '#3D7BFF'], [56, 62, '#FF8A3D'], [83, 62, '#A15CFF'], [110, 62, '#FFC23D'], [137, 62, '#3D7BFF'], [164, 62, '#7CFF6B'], [191, 62, '#FF2E9A'], [218, 62, '#FF8A3D']].map(([x, y, c]) => `<use href="#ctr" x="${x}" y="${y}" style="color:${c}"/>`).join('')}
        </svg></div></div>` : ''}
      <canvas id="trail" width="912" height="420" style="position:absolute;inset:0;pointer-events:none;z-index:5"></canvas>
      <div id="combo" aria-live="polite" style="position:absolute;left:50%;top:16px;transform:translateX(-50%);z-index:6;pointer-events:none;white-space:nowrap"></div>
      <div id="praise" aria-hidden="true" style="position:absolute;left:50%;top:38%;z-index:7;pointer-events:none"></div>
    </div>
    <div style="display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:10px">
      <div class="glass" style="padding:8px 10px;display:flex;flex-direction:column;gap:5px;border-color:rgba(255,194,61,.6)">
        <div style="display:flex;justify-content:space-between"><span class="lbl" style="color:var(--amber)">VERIFICATION BUDGET</span><span class="orb" id="bud" style="font-size:14px;font-weight:900;color:#FFE08A"></span></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
          <button class="btn" data-tool="ping" style="padding:5px 8px;font-size:9px;display:flex;justify-content:space-between"><span>RE-PING SENSORS<span class="kbd">Q</span></span><span style="color:var(--cyan)">−$150</span></button>
          <button class="btn" data-tool="open" style="padding:5px 8px;font-size:9px;display:flex;justify-content:space-between"><span>OPEN CONTAINER<span class="kbd">W</span></span><span style="color:var(--amber)">−$800</span></button>
        </div></div>
      <div class="glass" style="padding:8px 12px;font-size:15px;line-height:1.15;border-color:rgba(255,46,154,.7)"><span class="lbl" style="color:#FF5AB4">WILDCARD · SENSOR OFFLINE</span><br>Grey chips are missing data, not proof of guilt. Don't slice them!</div>
      <div class="glass howcol" style="border-color:rgba(124,255,107,.6)"><span class="orb" style="font-size:9px;letter-spacing:1.5px;color:var(--lime)">HOW TO PLAY</span>
        ${['Swipe <b style="color:#FF8ACB">tampered</b> or impossible readings', 'Leave clean ones and grey <b>NO SIGNAL</b>', 'Keys: press the number on a chip'].map((x, k) => `<span class="howstep"><span class="orb howno" aria-hidden="true">${k + 1}</span><span>${x}</span></span>`).join('')}</div>
    </div>`;
    if (!document.getElementById('dd-s2-style')) { const st = document.createElement('style'); st.id = 'dd-s2-style'; st.textContent = '@keyframes smoke{0%{transform:translate(0,0) scale(.6);opacity:.55}100%{transform:translate(6px,-14px) scale(1.5);opacity:0}}.smoke{transform-box:fill-box;transform-origin:center;animation:smoke 2s ease-out infinite}@keyframes wv{to{transform:translateX(40px)}}@keyframes wv2{to{transform:translateX(-80px)}}@keyframes flow{to{stroke-dashoffset:-60}}'; document.head.appendChild(st); }
    DD.bindHud(root); DD.updateHud();
    const pl = root.querySelector('#pl'), trail = root.querySelector('#trail'), tctx = trail.getContext('2d'), comboEl = root.querySelector('#combo'), ship = root.querySelector('#ship');
    const bud = () => { root.querySelector('#bud').textContent = DD.money(DD.run.budget); };
    bud();
    const props = DD.landProps(pl, pack, S.sea, root.querySelector('#route'), S.lane, S.landIcon, DD.GROUNDS[pack.id]);
    const hint = DD.hint(pl, pl, 'SWIPE ✂ TAMPERED DATA', '#FF8ACB'); this.hintObj = hint;
    const chips = []; let t = 0, spawnT = 0, done = false, deck = [], seq = 0, highlight = 0, prog = 0, pingT = 0;
    // a re-pinged sensor reads normal again: cyan chip, new value
    const online = (c) => {
      c.r = { k: c.r.k === 'none' ? 'id' : c.r.k, t: c.r.t, v: 'BACK ONLINE · NORMAL', bad: false };
      const v = c.el.querySelector('.orb + .orb, span span:last-child'); if (v) v.textContent = 'BACK ONLINE · NORMAL';
      c.el.classList.add('pinged');
    };
    const speed = () => 0.62 + 0.43 * prog; // about 4.2 s in the air at the start, 2.5 s at the end
    // phones: the play area is wider than the laptop's, so chips use all of it (the swipe trail canvas matches)
    const W = DD.phone ? Math.max(912, pl.clientWidth - 90) : 912, H = pl.clientHeight || 420;
    if (DD.phone) { trail.width = pl.clientWidth; trail.height = H; }
    const refill = () => { deck = DD.shuffle(S.readings.concat(S.readings.filter((r) => r.bad === true))); };
    const mkChip = () => {
      if (!deck.length) refill();
      const r = Object.assign({}, deck.pop());
      const c = r.bad === null ? '#8A90B0' : r.k === 'ais' ? '#A15CFF' : '#2EF2FF';
      const el = document.createElement('div');
      el.className = 'dchip';
      const n = (seq++ % 9) + 1;
      el.style.cssText = `position:absolute;left:0;top:0;z-index:4;filter:drop-shadow(0 0 ${r.bad === null ? 0 : 7}px ${c});will-change:transform`;
      el.innerHTML = `<div style="display:flex;align-items:center;gap:8px;padding:6px 14px 6px 8px;background:${r.bad === null ? 'rgba(40,40,70,.75)' : `linear-gradient(90deg,${c}40,rgba(18,14,58,.92) 38%)`};border-left:3px solid ${c};clip-path:polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))">
        ${DD.icon(ICON[r.k] || ICON.id, c, 20)}<span style="display:flex;flex-direction:column;line-height:1.05"><span class="orb" style="font-size:7.5px;letter-spacing:1.5px;color:${c}">${r.t}<span class="kbd" style="margin-left:4px">${n}</span></span><span class="orb" style="font-size:11px;font-weight:700;color:${r.bad === null ? 'rgba(200,210,255,.6)' : '#E6F6FF'}">${r.v}</span></span></div>`;
      pl.appendChild(el);
      const w = el.offsetWidth / 1 || 200, h = el.offsetHeight || 40;
      // chips start slow and speed up: s scales launch speed, s² scales gravity, so they rise to the same height but spend less time in the air
      // phones: the last 12 seconds speed up (less time in the air)
      const s = speed() * (DD.phone && isFinite(T) && T - t < 12 ? 1.35 : 1);
      // on phones the play area is taller, so chips are thrown higher (same time in the air)
      // and stay up about 20% longer (slower throw and gravity: same height and drift, more time)
      const lift = DD.phone ? Math.max(1, (H - 60) / 300) : 1, slow = DD.phone ? 1.2 : 1;
      const x = DD.rand(30, W - w - 30), vx = (W / 2 - x) * DD.rand(0.05, 0.12) * s / slow, vy = -DD.rand(360, 425) * s * lift / slow;
      const ch = { r, el, x, y: H + 10, vx, vy, g: 260 * s * s * lift / (slow * slow), w, h, rot: DD.rand(-8, 8), vr: DD.rand(-20, 20) * s, dead: false, n };
      chips.push(ch);
      if (pingT > 0 && r.bad === null) online(ch);
      if (DD.settings.reader) DD.announce(`${r.t}: ${r.v}`);
    };
    const kill = (ch, sliced) => {
      ch.dead = true;
      if (sliced) { ch.el.style.transition = 'transform .35s, opacity .35s'; ch.el.style.transform += ' scale(1.1) rotate(25deg)'; ch.el.style.opacity = '0'; setTimeout(() => ch.el.remove(), 380); }
      else ch.el.remove();
    };
    const praiseEl = root.querySelector('#praise');
    const PRAISE = { 3: ['GREAT!', '#7CFF6B'], 5: ['WOW!', '#2EF2FF'], 8: ['AMAZING!', '#FFC23D'], 12: ['UNSTOPPABLE!', '#FF2E9A'] };
    const setCombo = () => {
      comboEl.innerHTML = DD.run.combo >= 2 ? `<div style="display:flex;align-items:center;gap:10px;animation:pulse 1.4s ease-in-out infinite">${DD.neon('COMBO', '#FF2E9A', '#FFD0EA', 30)}<span class="orb" style="font-weight:900;font-size:26px;color:#FFE08A;text-shadow:0 0 10px #FFC23D">×${DD.run.combo}</span></div>` : '';
      const p = PRAISE[DD.run.combo];
      if (p) { praiseEl.innerHTML = `<div class="praise">${DD.neon(p[0], p[1], '#fff', 54)}</div>`; clearTimeout(this.praiseT); this.praiseT = setTimeout(() => { praiseEl.innerHTML = ''; }, 1100); }
    };
    const slice = (ch) => {
      if (ch.dead) return;
      const cx = ch.x + ch.w / 2, cy = ch.y + ch.h / 2;
      if (ch.r.bad === true) {
        DD.run.combo++; DD.run.bestCombo = Math.max(DD.run.bestCombo, DD.run.combo);
        DD.addScore(200 * Math.min(5, DD.run.combo)); DD.addTrust(1); DD.stat('s2', true);
        if (DD.run.stats.s2[0] % 3 === 0 && DD.run.tokens.sensor < 3) DD.run.tokens.sensor++;
        DD.audio.sfx('slice'); hint.success(); DD.pop(pl, cx, cy - 10, 'TAMPER CAUGHT +' + 200 * Math.min(5, DD.run.combo), '#7CFF6B');
      } else if (ch.r.bad === false) {
        DD.run.combo = 0; DD.addTrust(-4); DD.stat('s2', false); DD.audio.sfx('bad'); hint.miss(); DD.shake(pl);
        DD.pop(pl, cx, cy - 10, 'CLEAN DATA ✗', '#FF2E9A');
      } else {
        DD.run.combo = 0; DD.addHarm(1); DD.addTrust(-2); DD.stat('s2', false); DD.audio.sfx('bad'); hint.miss();
        DD.run.memo.push('Stage 2: treated missing data as guilt.');
        DD.pop(pl, cx, cy - 10, 'MISSING ≠ GUILTY', '#FFC23D');
      }
      setCombo(); kill(ch, true);
    };
    // slicing input
    let last = null; const segs = [];
    pl.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; last = DD.local(e, pl); pl.setPointerCapture(e.pointerId); });
    pl.addEventListener('pointermove', (e) => {
      if (!last || DD.paused) return;
      const p = DD.local(e, pl);
      segs.push({ a: last, b: p, life: 0.25 });
      for (const ch of chips) {
        if (ch.dead) continue;
        for (let k = 0; k <= 6; k++) {
          const x = last.x + (p.x - last.x) * k / 6, y = last.y + (p.y - last.y) * k / 6;
          if (x > ch.x && x < ch.x + ch.w && y > ch.y && y < ch.y + ch.h) { slice(ch); break; }
        }
      }
      last = p;
    });
    const up = () => { last = null; };
    pl.addEventListener('pointerup', up); pl.addEventListener('pointercancel', up);
    const tool = (k) => {
      if (done) return;
      if (k === 'ping' && DD.spend(150, 'Re-ping sensors')) {
        // offline chips on screen, and any that appear in the next 5 s, come back online in cyan
        const back = chips.filter((c) => !c.dead && c.r.bad === null);
        back.forEach(online);
        pingT = 5;
        const ring = document.createElement('div'); ring.className = 'p2pulse'; ring.setAttribute('aria-hidden', 'true'); pl.appendChild(ring); setTimeout(() => ring.remove(), 1200);
        DD.pop(pl, DD.phone ? pl.clientWidth / 2 - 90 : pl.clientWidth / 2, DD.phone ? 200 : 90, back.length ? `${back.length} SENSOR${back.length > 1 ? 'S' : ''} BACK ONLINE` : 'SENSORS RE-PINGED · 5 S', '#2EF2FF', DD.phone ? 34 : 22, DD.phone ? 2200 : 0);
        DD.toast('Sensors re-pinged: offline readings come back normal for 5 seconds', '#2EF2FF');
      }
      if (k === 'open' && DD.spend(800, 'Open container')) {
        highlight = 5; pl.classList.add('p2open'); setTimeout(() => pl.classList.remove('p2open'), 5000);
        DD.pop(pl, DD.phone ? pl.clientWidth / 2 - 90 : pl.clientWidth / 2, DD.phone ? 200 : 90, DD.phone ? 'TAMPERED READINGS FLAGGED' : 'CONTAINER OPEN · TAMPERED READINGS FLAGGED', '#FFC23D', DD.phone ? 34 : 22, DD.phone ? 2200 : 0);
        DD.toast('Container opened: tampered readings are flagged for 5 seconds', '#FFC23D');
      }
      bud();
    };
    DD.$$('[data-tool]', root).forEach((b) => b.onclick = () => tool(b.dataset.tool));
    if (DD.phone) DD.phoneGame.s2(root, S, pack);
    this.key = (e) => {
      if (DD.overlayEl || done) return;
      const k = e.key.toLowerCase();
      if (k === 'q') tool('ping'); else if (k === 'w') tool('open');
      else if (/^[1-9]$/.test(k)) { const ch = chips.find((c) => !c.dead && c.n === +k); if (ch) slice(ch); }
    };
    window.addEventListener('keydown', this.key);

    await DD.intro({ num: 2, step: 'TRANSIT', title: 'SENSOR SPIKE', color: C, gesture: 'swipe', cursor: 'blade', how: 'Readings fly up from the route. Swipe through the impossible or tampered ones.',
      steps: ['Swipe <b style="color:#FF8ACB">tampered or impossible</b> readings', 'Let clean ones pass', 'Grey <b>NO SIGNAL</b>? Leave it'],
      tip: 'Keyboard: press the number shown on a chip to slice it.' });
    if (!root.isConnected) return;
    // screen guide: what the map, the chips and the panels mean, before the wave starts
    await DD.screenGuide(root, {
      label: 'Sensor readings fly up from the shipment route. Swipe through tampered or impossible ones. Leave clean readings and grey no-signal chips. The budget buys re-checks.',
      foot: { x: pl.offsetLeft + pl.offsetWidth / 2, y: pl.offsetTop + pl.offsetHeight - (DD.phone ? 150 : 80) },
      html: DD.phone ? (R, tag, box) => DD.phoneGame.guide2(R, tag, box, root) : (R, tag, box) => {
        const p = R(pl), budEl = root.querySelector('#bud').closest('.glass'), bud = R(budEl), wc = R(budEl.nextElementSibling), hw = R(budEl.nextElementSibling.nextElementSibling), tm = R('#hud-time-l');
        return `${tag(p.x + 330, p.y + 196, 'THE SHIPMENT ROUTE<br><small>sensor readings fly up from here</small>', '#7CFF6B', 'up')}
        <div class="gchips" style="left:${p.x + p.w / 2}px;top:${p.y + 26}px">
          <div class="gchip" style="--c:#FF2E9A"><span>SEAL OPENED · 03:12</span><b>✂ SWIPE IT</b></div>
          <div class="gchip" style="--c:#2EF2FF"><span>TEMP 4 °C · NORMAL</span><b>LEAVE IT</b></div>
          <div class="gchip" style="--c:#8A93B8"><span>NO SIGNAL…</span><b>LEAVE IT · NOT GUILT</b></div></div>
        ${box(bud, '#FFC23D')}${tag(bud.x + bud.w / 2, bud.y - 30, 'SPEND TO RE-CHECK A READING', '#FFC23D')}
        ${DD.phone ? '' : box(wc, '#FF8ACB') + tag(wc.x + wc.w / 2, wc.y - 30, 'THIS ROUND\'S TWIST', '#FF8ACB') + box(hw, '#7CFF6B') + tag(hw.x + hw.w / 2, hw.y - 30, 'STEPS ARE ALWAYS HERE', '#7CFF6B')}
        ${tag(tm.x - 40, tm.y + 26, 'TIMER STARTS AFTER THIS', '#2EF2FF')}`;
      }
    });
    if (!root.isConnected) return;
    const T = DUR * (isFinite(DD.timerMult()) ? DD.timerMult() : 1);
    const practice = DD.practice(); let spawned = 0;
    this.stop = DD.loop((dt) => {
      if (done) return;
      if (DD.phone && t === 0) DD.phoneGame.s2demo(pl);
      t += dt; spawnT -= dt;
      if (practice) DD.setTime(1 - spawned / 40, spawned + ' / 40'); else DD.setTime(1 - t / T, Math.max(0, T - t).toFixed(0) + ' SEC');
      prog = practice ? Math.min(1, spawned / 40) : Math.min(1, t / T);
      const rate = 1.6 - 0.8 * prog;
      if (spawnT <= 0 && (practice ? spawned < 40 : t < T - 2)) { mkChip(); spawned++; spawnT = rate; }
      if (!calm) props.update(t);
      if (ship) ship.style.transform = `translateX(${Math.min(1, t / T) * 90 - 40}px)`;
      highlight = Math.max(0, highlight - dt); pingT = Math.max(0, pingT - dt);
      for (const ch of chips) {
        if (ch.dead) continue;
        ch.vy += ch.g * dt; ch.x += ch.vx * dt; ch.y += ch.vy * dt; ch.rot += ch.vr * dt;
        ch.el.style.transform = `translate(${ch.x}px,${ch.y}px) rotate(${ch.rot}deg)`;
        ch.el.classList.toggle('flag', highlight > 0 && ch.r.bad === true);
        if (ch.y > H + 30 && ch.vy > 0) {
          if (ch.r.bad === true) { DD.addTrust(-3); DD.run.combo = 0; setCombo(); DD.stat('s2', false); DD.pop(pl, ch.x + ch.w / 2, H - 30, 'MISSED TAMPERING', '#FF2E9A'); DD.audio.sfx('bad'); }
          kill(ch, false);
        }
      }
      for (let i = chips.length - 1; i >= 0; i--) if (chips[i].dead) chips.splice(i, 1);
      tctx.clearRect(0, 0, trail.width, trail.height);
      for (let i = segs.length - 1; i >= 0; i--) {
        const s = segs[i]; s.life -= dt; if (s.life <= 0) { segs.splice(i, 1); continue; }
        tctx.strokeStyle = `rgba(255,46,154,${s.life * 2})`; tctx.lineWidth = 9; tctx.lineCap = 'round'; tctx.beginPath(); tctx.moveTo(s.a.x, s.a.y); tctx.lineTo(s.b.x, s.b.y); tctx.stroke();
        tctx.strokeStyle = `rgba(255,240,250,${s.life * 4})`; tctx.lineWidth = 2.5; tctx.stroke();
      }
      const over = practice ? (spawned >= 40 && chips.length === 0) : (t >= T && chips.length === 0);
      if (over) {
        done = true;
        const [ok, n] = DD.run.stats.s2;
        DD.stageClear({ color: C, next: 'stage3', lines: [`${ok} tampered readings caught · best combo ×${DD.run.bestCombo}`, `${n - ok} mistakes or misses`, `SENSOR LOG earned: ×${DD.run.tokens.sensor}`] });
      }
    });
  },
  unmount() { if (this.stop) this.stop(); if (this.hintObj) this.hintObj.destroy(); window.removeEventListener('keydown', this.key); }
};

/* ---------- Stage 2 map scenery ----------
   Flat layer (on the tilted map): river, roads, hex land parcels in the pack colours, sensor pings.
   Upright layer (HTML on top): the pack's hex icon floating over each parcel, and small 3D trucks
   driving the route. DD.mapProject turns a map point into a screen point, so upright things sit
   exactly on the tilted ground. */
DD.MAP = { ox: -60, oy: -170, w: 1030, h: 520, persp: 900, tilt: 55 * Math.PI / 180 };
DD.mapProject = (x, y) => {
  const M = DD.MAP, X = x - M.w / 2, Y = y - M.h;
  const yr = Y * Math.cos(M.tilt), zr = Y * Math.sin(M.tilt), f = M.persp / (M.persp - zr);
  return { x: M.ox + M.w / 2 + X * f, y: M.oy + M.h + yr * f, f };
};
DD.landParcels = (sea) => {
  const p = [[105, 335], [255, 280], [110, 100], [290, 125], [475, 85], [440, 200], [395, 440], [525, 470]];
  return sea ? p : p.concat([[740, 330], [925, 270], [775, 80], [940, 430], [705, 470]]);
};
/* Themed ground: a few hexes per pack get a small living scene: a flat pattern, upright props and
   things that wander (cattle grazing, farmers, a cotton harvester, mining trucks, fishing boats).
   hexes = which land parcels (see DD.landParcels); different per pack so scenes sit in different places. */
DD.GROUNDS = {
  cocoa: { hexes: [0, 3, 6], fill: '#2F6A2A', pattern: 'canopy', props: [['cocoaTree', 3]], movers: [['farmer', 1, 9]] },
  cotton: { hexes: [1, 6, 8, 11], skip: [3], fill: '#5A4632', pattern: 'rows', props: [['cottonBush', 3]], movers: [['harvester', 1, 14]] },
  battery: { hexes: [2, 5, 7], fill: '#6A4A30', pattern: 'terraces', props: [['excavator', 1]], movers: [['dumpTruck', 2, 15]] },
  seafood: { hexes: [1, 5, 7], fill: '#0E5A7A', pattern: 'net', props: [['buoy', 3]], movers: [['fishBoat', 1, 12]] },
  palm: { hexes: [0, 3, 5, 6], fill: '#2E5A2A', pattern: 'grid', props: [['palmTree', 3]], movers: [['worker', 1, 9]] },
  cattle: { hexes: [0, 1, 3, 5, 6], fill: '#5E8A3A', pattern: 'grass', fence: true, movers: [['cow', [2, 3], 10]] }
};
DD.hexPts = (cx, cy, r) => [[-0.5, -0.866], [0.5, -0.866], [1, 0], [0.5, 0.866], [-0.5, 0.866], [-1, 0]].map(([a, b]) => `${(cx + a * r).toFixed(1)},${(cy + b * r * 0.9).toFixed(1)}`).join(' ');
DD.landDeco = (pack, sea, calm, lane, ground) => {
  const c1 = pack.c1, c2 = pack.c2, hex = DD.hexPts;
  let seed = 11; const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  let s = '<g aria-hidden="true">';
  if (!lane) s += `<path d="M0 120 C 120 150, 200 110, 330 140 S 520 120, ${sea ? '600 96' : '1030 150'}" stroke="#2EF2FF" stroke-opacity=".3" stroke-width="7" fill="none"/>`;
  if (!lane) s += `<path d="M0 200 C 150 222, 300 160, ${sea ? '590 190' : '1030 210'}" stroke="rgba(201,212,255,.16)" stroke-width="3" fill="none"/><path d="M250 0 C 262 150, 200 300, 120 440" stroke="rgba(201,212,255,.16)" stroke-width="3" fill="none"/>`;
  if (!sea) s += '<path d="M600 250 L 1030 340" stroke="rgba(201,212,255,.16)" stroke-width="3" fill="none"/>';
  DD.landParcels(sea).forEach(([x, y], i) => {
    if (ground && ground.skip && ground.skip.includes(i)) return; // left empty so it does not crowd a field
    if (ground && ground.hexes.includes(i)) {
      s += `<polygon points="${hex(x, y, 58)}" fill="${ground.fill}" fill-opacity=".42" stroke="${c1}" stroke-opacity=".5" stroke-width="2"/>`;
      const P = ground.pattern;
      if (P === 'grass') s += `<polygon points="${hex(x, y, 40)}" fill="#7FB04A" fill-opacity=".18"/>`;
      if (P === 'rows') for (let dy = -33; dy <= 33; dy += 7) { const hw = 48 - 24 * Math.abs(dy) / 39; s += `<path d="M${(x - hw).toFixed(1)} ${y + dy}H${(x + hw).toFixed(1)}" stroke="#E8E0D0" stroke-opacity=".35" stroke-width="2.5" stroke-linecap="round"/>`; }
      if (P === 'terraces') [46, 34, 22, 11].forEach((r, k) => { s += `<polygon points="${hex(x, y, r)}" fill="${['#5A3E26', '#4A3220', '#3A2618', '#22160E'][k]}" stroke="#C09A66" stroke-opacity=".7" stroke-width="1.5"/>`; });
      if (P === 'net') s += `<ellipse cx="${x}" cy="${y}" rx="32" ry="27" fill="none" stroke="#E6FDFF" stroke-opacity=".5" stroke-width="1.5" stroke-dasharray="4 4"/><ellipse cx="${x}" cy="${y}" rx="20" ry="17" fill="none" stroke="#E6FDFF" stroke-opacity=".3" stroke-dasharray="3 4"/>`;
      if (P === 'grid') for (let gy = -30; gy <= 30; gy += 12) for (let gx = -40; gx <= 40; gx += 12) { if (Math.abs(gx) + Math.abs(gy) * 0.6 < 44) s += `<circle cx="${x + gx}" cy="${y + gy}" r="2.4" fill="#1A3414" fill-opacity=".7"/>`; }
      if (P === 'canopy') for (let k = 0; k < 7; k++) s += `<circle cx="${(x - 30 + rnd() * 60).toFixed(1)}" cy="${(y - 24 + rnd() * 48).toFixed(1)}" r="${(7 + rnd() * 5).toFixed(1)}" fill="#1C4A1C" fill-opacity=".55"/>`;
      return;
    }
    s += `<polygon points="${hex(x, y, 58)}" fill="${c1}" fill-opacity=".1" stroke="${c1}" stroke-opacity=".75" stroke-width="2.5" stroke-dasharray="50 5 34 5"/>`;
    s += `<polygon points="${hex(x, y, 40)}" fill="${i % 2 ? c2 : c1}" fill-opacity=".1" stroke="${i % 2 ? c2 : c1}" stroke-opacity=".35" stroke-width="1.5"/>`;
  });
  [[213, 407], [290, 374], [537, 298]].forEach(([px, py], i) => {
    s += `<circle cx="${px}" cy="${py}" r="4" fill="#2EF2FF"/>`;
    if (!calm) s += `<circle cx="${px}" cy="${py}" r="4" fill="none" stroke="#2EF2FF" stroke-width="2"><animate attributeName="r" values="4;24" dur="2.2s" begin="${-i * 0.7}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="2.2s" begin="${-i * 0.7}s" repeatCount="indefinite"/></circle>`;
  });
  return s + '</g>';
};
DD.truckSVG = (c) => `<svg width="48" height="32" viewBox="0 0 48 32" aria-hidden="true">
  <ellipse cx="24" cy="28" rx="21" ry="3.2" fill="#000" opacity=".4"/>
  <polygon points="2,7 8,2 34,2 28,7" fill="${c}"/><polygon points="2,7 8,2 34,2 28,7" fill="#fff" opacity=".35"/>
  <rect x="2" y="7" width="26" height="14" fill="${c}"/><path d="M6 10h18M6 14h18M6 18h18" stroke="#000" stroke-opacity=".18"/>
  <polygon points="28,7 34,2 34,16 28,21" fill="${c}"/><polygon points="28,7 34,2 34,16 28,21" fill="#000" opacity=".3"/>
  <polygon points="29,21 29,9 38,9 45,15 45,21" fill="#E6FDFF"/><polygon points="38,9 41,6 46,12 45,15" fill="#B9C8FF"/>
  <polygon points="37,10.5 39.5,10.5 43.5,15 37,15" fill="#2EF2FF" opacity=".85"/><rect x="43.5" y="17" width="2" height="2" fill="#FFC23D"/>
  <rect x="1" y="20" width="45" height="3" fill="#1B2240"/>
  <g fill="#0D0A30" stroke="#9FB6FF" stroke-width="1.6"><circle cx="9" cy="23" r="4"/><circle cx="21" cy="23" r="4"/><circle cx="38" cy="23" r="4"/></g>
  <g fill="#C9D4FF"><circle cx="9" cy="23" r="1.4"/><circle cx="21" cy="23" r="1.4"/><circle cx="38" cy="23" r="1.4"/></g></svg>`;
DD.landProps = (pl, pack, sea, routeEl, lane, landIcon, ground) => {
  const iconPack = landIcon ? Object.assign({}, pack, landIcon) : pack; // e.g. a mine for the battery pack
  const layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:2';
  const parcels = DD.landParcels(sea), gh = ground ? ground.hexes : [];
  let html = '';
  // floating pack icons on every other parcel that has no themed ground; parcel 6 sits under the
  // middle route label, so its icon moves to the last free parcel instead
  const skip = (ground && ground.skip) || [];
  const free = parcels.map((p, i) => i).filter((i) => !gh.includes(i) && !skip.includes(i));
  const iconAt = free.filter((i) => i !== 6).filter((i, k) => k % 2 === 0);
  const last = free.filter((i) => i !== 6).pop();
  if (free.includes(6) && last !== undefined && !iconAt.includes(last)) iconAt.push(last);
  iconAt.forEach((i) => {
    const [x, y] = parcels[i];
    const p = DD.mapProject(x, y), w = Math.round(40 * p.f), h = Math.round(35 * p.f), lift = Math.round(16 * p.f);
    html += `<div style="position:absolute;left:${p.x.toFixed(1)}px;top:${p.y.toFixed(1)}px">
      <div style="position:absolute;left:-1px;top:${-lift}px;width:2px;height:${lift}px;background:linear-gradient(${pack.c1},transparent)"></div>
      <div style="position:absolute;left:${-w / 2}px;top:${-lift - h}px;animation:bob ${2.4 + (i % 3) * 0.4}s ease-in-out ${-i * 0.3}s infinite">${DD.hexIcon(iconPack, w, h, 5)}</div></div>`;
  });
  layer.innerHTML = html;
  const things = [];
  if (ground) {
    let seed = 5; const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    const add = (name, hx, hy, x, y, v, speed) => {
      const sp = DD.SPRITES[name];
      const el = document.createElement('div'); el.style.cssText = 'position:absolute;left:0;top:0;transform-origin:50% 100%';
      el.innerHTML = sp.svg(v, pack); if (speed) el.dataset.mv = '1';
      const o = { el, sp, hx, hy, x, y, tx: x, ty: y, speed, wait: rnd() * 0.8, face: rnd() < 0.5 ? -1 : 1 };
      things.push(o); layer.appendChild(el); return o;
    };
    // fence: upright posts at the hex corners joined by two rails
    if (ground.fence) {
      const corner = [[-0.5, -0.866], [0.5, -0.866], [1, 0], [0.5, 0.866], [-0.5, 0.866], [-1, 0]];
      let fence = '';
      gh.forEach((k) => {
        const [hx, hy] = parcels[k];
        const pts = corner.concat([corner[0]]).map(([a, b]) => DD.mapProject(hx + a * 52, hy + b * 52 * 0.9));
        const top = (q, u) => `${q.x.toFixed(1)},${(q.y - u * q.f).toFixed(1)}`;
        fence += `<polyline points="${pts.map((q) => top(q, 9)).join(' ')}" fill="none" stroke="#E0B070" stroke-width="1.6"/><polyline points="${pts.map((q) => top(q, 4.5)).join(' ')}" fill="none" stroke="#E0B070" stroke-opacity=".7" stroke-width="1.3"/>`;
        fence += pts.slice(0, 6).map((q) => `<line x1="${q.x.toFixed(1)}" y1="${q.y.toFixed(1)}" x2="${q.x.toFixed(1)}" y2="${(q.y - 11 * q.f).toFixed(1)}" stroke="#C08A4A" stroke-width="2.4" stroke-linecap="round"/>`).join('');
      });
      const fs = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      fs.setAttribute('width', pl.clientWidth || 912); fs.setAttribute('height', pl.clientHeight || 420);
      fs.style.cssText = 'position:absolute;left:0;top:0;overflow:visible';
      fs.innerHTML = fence; layer.appendChild(fs);
    }
    gh.forEach((k, hi) => {
      const [hx, hy] = parcels[k];
      (ground.props || []).forEach(([name, n]) => {
        for (let c = 0; c < n; c++) {
          const a = (c / n) * Math.PI * 2 + hi, r = n === 1 ? 0 : 18 + (c % 2) * 10;
          add(name, hx, hy, hx + Math.cos(a) * r, hy + Math.sin(a) * r * 0.8, c % 3, 0);
        }
      });
      (ground.movers || []).forEach(([name, cnt, speed]) => {
        const n = Array.isArray(cnt) ? cnt[hi % cnt.length] : cnt;
        for (let c = 0; c < n; c++) { const a = rnd() * Math.PI * 2, r = 10 + rnd() * 18; add(name, hx, hy, hx + Math.cos(a) * r, hy + Math.sin(a) * r * 0.8, c % 3, speed); }
      });
    });
  }
  // keep sprites from walking through each other: compare the boxes they are drawn in on screen
  // (bottom-centre anchored, scaled by depth), so a cow never hides inside another cow or a truck
  const box = (o, x, y) => { const p = DD.mapProject(x, y), sc = (0.5 + 0.5 * p.f) * (o.sp.s || 1), w = o.sp.w * sc * 0.8, h = o.sp.h * sc * 0.8; return { l: p.x - w / 2, r: p.x + w / 2, t: p.y - h, b: p.y, a: w * h }; };
  const hit = (o, x, y, q) => { const A = box(o, x, y), B = box(q, q.x, q.y); const ow = Math.min(A.r, B.r) - Math.max(A.l, B.l), oh = Math.min(A.b, B.b) - Math.max(A.t, B.t); return ow > 0 && oh > 0 ? ow * oh / Math.min(A.a, B.a) : 0; };
  const clear = (o, x, y) => things.every((q) => q === o || hit(o, x, y, q) === 0);
  // a step is allowed if it touches nothing, or if it overlaps less than it already did (so stuck sprites can walk free)
  const canStep = (o, x, y) => things.every((q) => { if (q === o) return true; const n = hit(o, x, y, q); return n === 0 || n < hit(o, o.x, o.y, q) - 1e-4; });
  things.forEach((o) => {
    if (!o.speed || clear(o, o.x, o.y)) return;
    // start somewhere free; if the plot is crowded, take the least-covered spot found
    let best = Infinity;
    for (let k = 0; k < 160; k++) {
      const a = Math.random() * Math.PI * 2, r = 4 + Math.random() * 44, x = o.hx + Math.cos(a) * r, y = o.hy + Math.sin(a) * r * 0.8;
      const s = things.reduce((m, q) => m + (q === o ? 0 : hit(o, x, y, q)), 0);
      if (s < best) { best = s; o.x = o.tx = x; o.y = o.ty = y; } if (s === 0) break;
    }
  });
  const draw = (o) => {
    const p = DD.mapProject(o.x, o.y), sc = (0.5 + 0.5 * p.f) * (o.sp.s || 1);
    o.el.style.transform = `translate(${(p.x - o.sp.w / 2).toFixed(1)}px,${(p.y - o.sp.h).toFixed(1)}px) scale(${(sc * o.face).toFixed(3)},${sc.toFixed(3)})`;
    o.el.style.zIndex = Math.round(o.y);
  };
  things.forEach(draw);
  const wander = (dt) => things.forEach((o) => {
    if (!o.speed) return;
    if (o.wait > 0) { o.wait -= dt; return; }
    const dx = o.tx - o.x, dy = o.ty - o.y, d = Math.hypot(dx, dy);
    if (d < 1) {
      for (let k = 0; k < 8; k++) { const a = Math.random() * Math.PI * 2, r = 8 + Math.random() * 34; o.tx = o.hx + Math.cos(a) * r; o.ty = o.hy + Math.sin(a) * r * 0.8; if (clear(o, o.tx, o.ty)) break; }
      o.wait = 0.5 + Math.random() * 1.8; return;
    }
    const step = Math.min(d, o.speed * dt), nx = o.x + dx / d * step, ny = o.y + dy / d * step;
    if (!canStep(o, nx, ny)) { o.tx = o.x; o.ty = o.y; o.wait = 0.3 + Math.random() * 0.8; return; } // blocked: stop and pick another spot
    o.x = nx; o.y = ny;
    const fx = DD.mapProject(o.tx, o.ty).x - DD.mapProject(o.x, o.y).x; if (Math.abs(fx) > 0.5) o.face = fx > 0 ? 1 : -1;
    draw(o);
  });
  const trucks = [0, 1, 2].map(() => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;top:0;transform-origin:50% 85%;will-change:transform;z-index:600'; d.innerHTML = lane ? DD.boatSVG(pack.c1) : DD.truckSVG(pack.c1); layer.appendChild(d); return d; });
  pl.appendChild(layer);
  const len = routeEl.getTotalLength();
  const place = (d, frac) => {
    const a = routeEl.getPointAtLength(frac * len), b = routeEl.getPointAtLength(Math.min(len, frac * len + 6));
    const pa = DD.mapProject(a.x, a.y), pb = DD.mapProject(b.x, b.y);
    const ang = DD.clamp(Math.atan2(pb.y - pa.y, pb.x - pa.x) * 180 / Math.PI, -32, 12);
    const sc = 0.55 + 0.45 * pa.f;
    d.style.transform = `translate(${(pa.x - 24).toFixed(1)}px,${(pa.y - 27).toFixed(1)}px) rotate(${ang.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
  };
  // t in seconds: trucks loop the route every 9 s, spaced a third apart; ground movers wander
  let lastT = 0;
  const update = (t) => { trucks.forEach((d, i) => place(d, ((t / 9) + i / 3) % 1 * 0.96)); wander(Math.max(0, Math.min(0.1, t - lastT))); lastT = t; };
  update(0);
  return { update };
};

/* Small upright sprites for the themed grounds. All face right; w/h = drawn size, s = extra scale. */
DD.SPRITES = {
  cow: { w: 30, h: 21, svg: (v) => DD.cowSVG(v) },
  cocoaTree: { w: 22, h: 28, svg: () => `<svg width="22" height="28" viewBox="0 0 22 28"><ellipse cx="11" cy="26.5" rx="9" ry="1.6" fill="#000" opacity=".35"/><rect x="9.8" y="13" width="2.6" height="13" fill="#6A4428"/><circle cx="11" cy="9" r="7.5" fill="#2F7A3A"/><circle cx="6" cy="12" r="5" fill="#3A8A44"/><circle cx="16" cy="12" r="5" fill="#276A30"/><ellipse cx="9" cy="18" rx="1.6" ry="2.5" fill="#F0962A"/><ellipse cx="13.4" cy="20" rx="1.6" ry="2.5" fill="#C8642A"/><ellipse cx="11" cy="23" rx="1.4" ry="2.1" fill="#E8B030"/></svg>` },
  farmer: { w: 14, h: 22, svg: (v) => `<svg width="14" height="22" viewBox="0 0 14 22"><ellipse cx="7" cy="21" rx="5" ry="1.2" fill="#000" opacity=".35"/><rect x="4.6" y="13" width="1.8" height="7.5" fill="#2A2A3A"/><rect x="7.6" y="13" width="1.8" height="7.5" fill="#2A2A3A"/><rect x="4" y="7" width="6" height="7" rx="1.6" fill="${['#2EF2FF', '#FF5AB4', '#7CFF6B'][v]}"/><circle cx="7" cy="5" r="2.4" fill="#8A5A3A"/><ellipse cx="7" cy="3.2" rx="4.4" ry="1.2" fill="#E8C070"/><rect x="9.6" y="10" width="4" height="3.4" rx=".8" fill="#B07A3A"/><circle cx="11.6" cy="10" r="1" fill="#F0962A"/></svg>` },
  cottonBush: { w: 16, h: 14, svg: () => `<svg width="16" height="14" viewBox="0 0 16 14"><ellipse cx="8" cy="12.8" rx="7" ry="1.2" fill="#000" opacity=".3"/><ellipse cx="8" cy="9" rx="7" ry="4" fill="#3A6A30"/><g fill="#F7F4FF"><circle cx="4" cy="7" r="2.2"/><circle cx="8" cy="5" r="2.4"/><circle cx="12" cy="7" r="2.2"/><circle cx="6.5" cy="9.5" r="1.8"/><circle cx="10.5" cy="9.5" r="1.8"/></g></svg>` },
  harvester: { w: 36, h: 24, svg: () => `<svg width="36" height="24" viewBox="0 0 36 24"><ellipse cx="17" cy="22.5" rx="16" ry="1.8" fill="#000" opacity=".35"/><rect x="4" y="8" width="20" height="9" rx="1.5" fill="#3FA34D"/><rect x="2" y="3" width="16" height="6" rx="1" fill="#F7F4FF" stroke="#3FA34D"/><rect x="18" y="3" width="7" height="7" rx="1" fill="#E6FDFF" stroke="#2A6A30"/><rect x="19.5" y="4.5" width="4" height="3.5" fill="#2EF2FF" opacity=".8"/><polygon points="25,10 35,11 35,18 25,17" fill="#FFC23D"/><g stroke="#B08A2A" stroke-width="1"><path d="M27 12v5M30 12v5M33 12v5"/></g><circle cx="9" cy="18" r="4.5" fill="#1B1B24" stroke="#9FB6FF" stroke-width="1.2"/><circle cx="21" cy="19" r="3" fill="#1B1B24" stroke="#9FB6FF" stroke-width="1.2"/></svg>` },
  excavator: { w: 34, h: 26, svg: () => `<svg width="34" height="26" viewBox="0 0 34 26"><ellipse cx="15" cy="24.5" rx="14" ry="1.6" fill="#000" opacity=".35"/><rect x="2" y="18" width="22" height="5" rx="2.5" fill="#2A2A33" stroke="#9FB6FF" stroke-width=".8"/><rect x="4" y="10" width="17" height="8" rx="1" fill="#FFC23D"/><rect x="13" y="5" width="7" height="6" rx="1" fill="#FFD866"/><rect x="14.5" y="6.3" width="4" height="3" fill="#2EF2FF" opacity=".8"/><path d="M20 12 L27 4 L32 12" stroke="#E0A020" stroke-width="2.6" fill="none" stroke-linejoin="round"/><path d="M29.5 11 h5 l-1.5 4.5 h-3.5z" fill="#8A6A3A"/></svg>` },
  dumpTruck: { w: 34, h: 22, svg: () => `<svg width="34" height="22" viewBox="0 0 34 22"><ellipse cx="17" cy="20.5" rx="15" ry="1.6" fill="#000" opacity=".35"/><polygon points="2,5 22,5 21,14 3,14" fill="#FFC23D"/><polygon points="4,5 8,2 13,3.5 18,1.5 21,5" fill="#5A5A66"/><rect x="22" y="7" width="9" height="7" rx="1" fill="#FFD866"/><rect x="25" y="8.2" width="5" height="3.2" fill="#2EF2FF" opacity=".8"/><rect x="2" y="13" width="30" height="2.4" fill="#3A3A44"/><g fill="#1B1B24" stroke="#9FB6FF" stroke-width="1.2"><circle cx="8" cy="16.5" r="3.8"/><circle cx="26" cy="16.5" r="3.8"/></g></svg>` },
  buoy: { w: 10, h: 14, svg: () => `<svg width="10" height="14" viewBox="0 0 10 14"><ellipse cx="5" cy="12.6" rx="4.5" ry="1.2" fill="#BFF6FF" opacity=".35"/><path d="M5 1v5" stroke="#C9D4FF" stroke-width="1"/><polygon points="5,1 9,2.5 5,4" fill="#FF2E9A"/><ellipse cx="5" cy="9" rx="3.6" ry="3.2" fill="#FF4A4A"/><rect x="1.4" y="8.2" width="7.2" height="1.6" fill="#F7F4FF"/></svg>` },
  fishBoat: { w: 48, h: 32, s: 0.62, svg: (v, pack) => DD.boatSVG(['#FF8A3D', '#FFC23D', pack.c1][v]) },
  palmTree: { w: 26, h: 32, svg: () => `<svg width="26" height="32" viewBox="0 0 26 32"><ellipse cx="13" cy="30.5" rx="9" ry="1.6" fill="#000" opacity=".35"/><path d="M13 30 C 12 22, 14 16, 13 10" stroke="#7A5232" stroke-width="2.6" fill="none"/><g stroke="#3FA34D" stroke-width="2.2" fill="none" stroke-linecap="round"><path d="M13 10 C 8 6, 4 8, 1 12"/><path d="M13 10 C 18 6, 22 8, 25 12"/><path d="M13 10 C 10 4, 6 2, 3 3"/><path d="M13 10 C 16 4, 20 2, 23 3"/><path d="M13 10 C 13 5, 13 3, 13 1"/></g><g fill="#FF7A3D"><circle cx="11.5" cy="12" r="1.6"/><circle cx="14.5" cy="12" r="1.6"/><circle cx="13" cy="13.6" r="1.6"/></g></svg>` },
  worker: { w: 24, h: 20, svg: (v) => `<svg width="24" height="20" viewBox="0 0 24 20"><ellipse cx="12" cy="19" rx="10" ry="1.2" fill="#000" opacity=".35"/><rect x="3.6" y="11" width="1.6" height="7" fill="#2A2A3A"/><rect x="6.2" y="11" width="1.6" height="7" fill="#2A2A3A"/><rect x="3" y="5" width="5.5" height="6.5" rx="1.5" fill="${['#FF7A3D', '#B06CFF', '#4CFF8F'][v]}"/><circle cx="5.7" cy="3.2" r="2.2" fill="#8A5A3A"/><path d="M8 8 L12 10" stroke="#8A5A3A" stroke-width="1.4"/><polygon points="11,9 22,9 20,14 12,14" fill="#5A6A7A"/><g fill="#FF4A2A"><circle cx="14" cy="8.6" r="1.8"/><circle cx="17" cy="8" r="1.8"/><circle cx="19.6" cy="8.8" r="1.6"/></g><circle cx="19" cy="16" r="2.4" fill="#1B1B24" stroke="#9FB6FF" stroke-width="1"/></svg>` }
};
/* Spinning mill for land-only routes (cotton): sawtooth-roof factory with a smoking chimney. */
DD.factorySVG = (pack) => `<svg width="112" height="78" viewBox="0 0 160 110" aria-hidden="true" style="position:absolute;left:448px;top:170px;filter:drop-shadow(0 0 5px ${pack.c1}88)">
  <polygon points="6,92 118,92 152,72 40,72" fill="#2A3358" stroke="${pack.c1}" stroke-width="1.5"/>
  <polygon points="22,88 98,88 98,52 22,52" fill="#1B2240" stroke="${pack.c1}" stroke-width="1.5"/>
  <polygon points="98,88 128,70 128,34 98,52" fill="#121833" stroke="${pack.c1}" stroke-width="1.5"/>
  <polygon points="22,52 98,52 128,34 52,34" fill="#3A4366" stroke="${pack.c1}" stroke-width="1"/>
  <g fill="${pack.c2}" fill-opacity=".85" stroke="${pack.c1}" stroke-width="1"><polygon points="30,47 49,47 79,29 60,29"/><polygon points="49,47 68,47 98,29 79,29"/><polygon points="68,47 87,47 117,29 98,29"/></g>
  <g fill="#FFE08A"><rect x="28" y="60" width="9" height="7"/><rect x="42" y="60" width="9" height="7"/><rect x="56" y="60" width="9" height="7"/><rect x="70" y="60" width="9" height="7"/><rect x="84" y="60" width="9" height="7"/></g>
  <rect x="52" y="73" width="16" height="15" fill="#0D0A30" stroke="${pack.c1}"/>
  <polygon points="104,68 110,64 110,78 104,82" fill="#FFE08A" opacity=".7"/><polygon points="114,62 120,58 120,72 114,76" fill="#FFE08A" opacity=".7"/>
  <rect x="134" y="14" width="9" height="62" fill="#3A4366" stroke="${pack.c1}"/><rect x="134" y="20" width="9" height="4" fill="${pack.c2}"/>
  <g fill="#C9D4FF"><circle class="smoke" cx="139" cy="8" r="5" opacity=".5"/><circle class="smoke" cx="146" cy="2" r="4" opacity=".35" style="animation-delay:-1s"/></g>
</svg>`;
/* Small fishing boat for sea lanes (seafood). */
DD.boatSVG = (c) => `<svg width="48" height="32" viewBox="0 0 48 32" aria-hidden="true">
  <ellipse cx="22" cy="27" rx="22" ry="3" fill="#BFF6FF" opacity=".28"/>
  <polygon points="2,17 44,17 38,26 7,26" fill="#1B2240" stroke="#9FB6FF" stroke-width="1.2"/>
  <polygon points="3,17 43,17 42,20 4,20" fill="${c}"/>
  <polygon points="24,17 24,8 36,8 39,17" fill="#E6FDFF"/><polygon points="27,10 30,10 30,14 27,14" fill="#2EF2FF"/><polygon points="32,10 35,10 36.5,14 32,14" fill="#2EF2FF"/>
  <path d="M12 17V3M12 4L22 14M12 6L4 15" stroke="#C9D4FF" stroke-width="1.4" fill="none"/>
  <rect x="5" y="14" width="13" height="3" fill="${c}" opacity=".7"/><circle cx="12" cy="3" r="1.6" fill="#FFC23D"/></svg>`;
/* Small side-view cow (facing right). Three coat colours. */
DD.cowSVG = (v) => {
  const coat = ['#F2E6D8', '#B97A4A', '#3A2A22'][v], patch = ['#5A4030', '#F2E6D8', '#8A6A50'][v];
  return `<svg width="30" height="21" viewBox="0 0 30 21" aria-hidden="true">
  <ellipse cx="15" cy="19.5" rx="11" ry="1.6" fill="#000" opacity=".35"/>
  <g fill="#2A1E18"><rect x="7" y="12" width="2" height="7"/><rect x="10" y="12" width="2" height="7"/><rect x="18" y="12" width="2" height="7"/><rect x="21" y="12" width="2" height="7"/></g>
  <path d="M5 9 q-2.5 2 -1.6 6" stroke="${coat}" stroke-width="1.3" fill="none"/>
  <rect x="5" y="6" width="19" height="8" rx="3.8" fill="${coat}"/><ellipse cx="11" cy="9" rx="3.2" ry="2.2" fill="${patch}"/>
  <ellipse cx="20" cy="6" rx="3" ry="2.2" fill="${coat}"/>
  <rect x="22" y="5" width="6.5" height="5" rx="2" fill="${coat}"/><rect x="26" y="7.5" width="3" height="2.6" rx="1.2" fill="#E8A0A0"/>
  <path d="M23 5 l-1 -2.4 M26 5 l1 -2.4" stroke="#F4EBDD" stroke-width="1.1" stroke-linecap="round"/><circle cx="25.4" cy="6.8" r=".7" fill="#111"/></svg>`;
};
