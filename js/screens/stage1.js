/* Stage 1 · Farm — compare satellite images, tap the change. */
DD.screens.stage1 = {
  title: 'Stage 1, farm', cursor: 'reticle', music: 's1',
  async mount(root) {
    this.stop = null;
    const pack = DD.pack(); const S = pack.s1; const C = '#7CFF6B';
    const STEP = { forest: 'FARM', cropland: 'FARM', mining: 'MINE', ocean: 'SEA' }[S.terrain];
    const analyst = DD.state.mode === 'analyst';
    const N = analyst ? 6 : 5, BASE_T = 9, WARMUP = 4; // the first plot gets 4 extra seconds to learn the controls
    const seed0 = Math.floor(Math.random() * 1e6);
    const flags = DD.shuffle(analyst ? [true, true, true, true, false, false] : [true, true, true, false, false]);
    const clouds = [false].concat(DD.shuffle(analyst ? [true, true, false, false, false] : [true, false, false, false]));
    const calm = DD.settings.motion || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const passName = S.clean.replace(' ✓', '');
    // from the second plot on, the "now" image has 2–3 differences; only the one inside the yellow plot counts
    const plots = flags.map((f, i) => DD.makePlot(S.terrain, seed0 + i * 101, f, clouds[i], pack.id, i === 0 ? 0 : f ? 1 + (i % 2) : 2));
    let idx = 0, t = 0, T = BASE_T, view = 'true', radar = false, sharp = false, divider = 300, done = false, answered = false, guiding = false;
    const K = DD.SAT_K || 1;
    const thing = { forest: 'change', cropland: 'unplanted field', mining: 'new pits', ocean: 'dark vessels' }[S.terrain];

    const terrainName = { forest: 'SENTINEL-2 STYLE · 10 M PER PIXEL', cropland: 'SENTINEL-2 STYLE · 10 M PER PIXEL', mining: 'SENTINEL-2 STYLE · 10 M PER PIXEL', ocean: 'RADAR (SAR) · SHIPS ARE BRIGHT DOTS' }[S.terrain];
    const opt = (k, name, what, cost, col, key) => `<button class="btn spend" data-tool="${k}" style="--c:${col}"><span class="spend-ic" aria-hidden="true">${DD.icon(DD.ICON[{ radar: 'sat', sharp: 'lens', field: 'pin' }[k]] || DD.ICON.sat, col, 18)}</span><span class="spend-t"><span class="orb" style="font-size:10px;color:${col}">${name}<span class="kbd">${key}</span></span><span class="spend-w">${what}</span></span><span class="spend-c" ${k === 'radar' ? 'id="radar-cost"' : ''}>${cost}</span></button>`;
    root.innerHTML = `${DD.hudHTML({ num: 1, title: STEP + ' · ' + S.title.toUpperCase(), sub: pack.name.toLowerCase().replace(/^./, (c) => c.toUpperCase()) + ' pack · ' + pack.region.toLowerCase(), color: C })}
    <div style="display:flex;gap:16px;min-height:0">
      <div class="play" id="map" style="position:relative;flex-shrink:0;width:600px;height:420px;overflow:hidden;border:1px solid rgba(46,242,255,.5);box-shadow:0 0 22px rgba(46,242,255,.25);touch-action:none">
        <canvas id="cb" width="${600 * K}" height="${420 * K}" style="position:absolute;left:0;top:0;width:600px;height:420px"></canvas>
        <canvas id="ca" width="${600 * K}" height="${420 * K}" style="position:absolute;left:0;top:0;width:600px;height:420px"></canvas>
        <canvas id="cc" width="600" height="420" style="position:absolute;inset:0;pointer-events:none"></canvas>
        <svg id="ov" width="600" height="420" style="position:absolute;inset:0;pointer-events:none"></svg>
        <div id="div" style="position:absolute;top:0;bottom:0;width:2px;background:#fff;box-shadow:0 0 8px #2EF2FF"></div>
        <button id="handle" aria-label="Drag to compare before and after" style="position:absolute;top:194px;width:32px;height:32px;margin-left:-16px;border-radius:50%;background:rgba(8,10,30,.7);border:2px solid #fff;color:#fff;font-size:14px;touch-action:none">◂▸</button>
        <div id="sides" aria-hidden="true" style="position:absolute;top:236px;pointer-events:none;transition:opacity .4s">
          <span class="orb" style="position:absolute;right:8px;white-space:nowrap;font-size:9px;font-weight:700;padding:3px 7px;background:rgba(8,10,30,.75);border:1px solid rgba(255,255,255,.5);color:#fff">◂ BEFORE</span>
          <span class="orb" style="position:absolute;left:8px;white-space:nowrap;font-size:9px;font-weight:700;padding:3px 7px;background:rgba(8,10,30,.75);border:1px solid #FF2E9A;color:#FF8ACB">NOW ▸</span></div>
        <span id="lb" class="orb" style="position:absolute;left:10px;top:10px;font-size:9px;padding:5px 8px;background:rgba(8,10,30,.6);border:1px solid rgba(255,255,255,.25)"></span>
        <span class="orb" style="position:absolute;right:10px;top:10px;font-size:9px;padding:5px 8px;background:rgba(8,10,30,.6);border:1px solid #FF2E9A">AFTER · NOW</span>
        <div role="group" aria-label="Imagery layer" style="position:absolute;left:50%;top:10px;transform:translateX(-50%);display:flex">
          <button data-view="true" class="orb" style="font-size:9px;padding:5px 8px;border:1px solid rgba(255,255,255,.25)">TRUE COLOUR</button>
          <button data-view="ndvi" class="orb" style="font-size:9px;padding:5px 8px;border:1px solid rgba(255,255,255,.25)">PLANT HEALTH</button>
        </div>
        <span class="orb" style="position:absolute;left:10px;bottom:10px;font-size:8px;padding:5px 8px;background:rgba(8,10,30,.6);color:#C9D4FF">${terrainName}</span>
        <span id="plotlbl" class="orb" style="position:absolute;right:10px;bottom:10px;font-size:9px;padding:5px 8px;background:rgba(8,10,30,.6);color:#FFC23D"></span>
      </div>
      <div style="flex-grow:1;height:420px;display:flex;flex-direction:column;justify-content:space-between;gap:8px;min-width:0">
        <div class="glass tipbox" id="wild"></div>
        <div class="glass" id="spendbox" style="padding:9px 10px;display:flex;flex-direction:column;gap:6px;border-color:rgba(255,194,61,.6)">
          <div style="display:flex;justify-content:space-between;align-items:baseline"><span class="lbl" style="color:var(--amber)">BUY BETTER EVIDENCE</span><span class="orb" id="bud" style="font-size:15px;font-weight:900;color:#FFE08A;text-shadow:0 0 8px #FFC23D"></span></div>
          ${opt('radar', 'RADAR PASS', 'Sees through cloud', '−$200', '#2EF2FF', 'R')}
          ${opt('sharp', 'SHARPER IMAGE', '50 cm detail, not 10 m', '−$500', '#C49BFF', 'S')}
          ${opt('field', 'FIELD AUDITOR', 'Circles any change · +3 s', '−$2,000', '#FFC23D', 'F')}
        </div>
        <button class="btn lime" data-pass style="padding:11px 4px">${passName} · PASS ▷<span class="kbd">C</span></button>
      </div>
    </div>
    <div class="glass howbar" id="howbar" style="border-color:rgba(124,255,107,.6)">
      <span class="lbl" style="color:var(--lime);white-space:nowrap">HOW TO PLAY<br><span style="color:#E6F6FF">PLOT <span id="pn">1</span>/${N}</span></span>
      ${['Drag <b>◂▸</b> to compare <b>before</b> and <b>now</b>', `Tap a change <b style="color:#FFC23D">inside the yellow plot</b>`, `No change inside? Press <b style="color:var(--lime)">PASS</b>`].map((x, k) => `<span class="howstep"><span class="orb howno" aria-hidden="true">${k + 1}</span><span>${x}</span></span>`).join('')}
    </div>`;
    DD.bindHud(root); DD.updateHud();
    const map = root.querySelector('#map'), ca = root.querySelector('#ca'), cb = root.querySelector('#cb'), cc = root.querySelector('#cc'), ov = root.querySelector('#ov');
    const dv = root.querySelector('#div'), hd = root.querySelector('#handle');
    const hint = DD.hint(map, map, 'TAP THE CHANGE', '#2EF2FF');
    this.hintObj = hint;

    const role = DD.ROLES[DD.player.role].name;
    const sides = root.querySelector('#sides');
    const setDivider = (x) => { divider = DD.clamp(x, 0, 600); ca.style.clipPath = `inset(0 0 0 ${divider}px)`; dv.style.left = divider + 'px'; hd.style.left = divider + 'px'; sides.style.left = divider + 'px'; };
    // first plot: sweep the divider once so players see what it does
    let demo = null;
    const sweep = () => {
      if (calm) return;
      const keys = [[0, 300], [0.7, 110], [1.7, 490], [2.4, 300]]; let ts = 0;
      demo = setInterval(() => {
        ts += 0.03; if (ts >= 2.4) { clearInterval(demo); demo = null; setDivider(300); return; }
        let k = 0; while (keys[k + 1][0] < ts) k++;
        const [t0, x0] = keys[k], [t1, x1] = keys[k + 1], u = (ts - t0) / (t1 - t0), e = u * u * (3 - 2 * u);
        setDivider(x0 + (x1 - x0) * e);
      }, 30);
    };
    const stopDemo = () => { if (demo) { clearInterval(demo); demo = null; } };
    this.stopDemo = stopDemo;
    const applyView = () => {
      const f = radar ? 'grayscale(1) contrast(1.35) brightness(1.1)' : view === 'ndvi' ? 'hue-rotate(260deg) saturate(2.4) contrast(1.1)' : 'none';
      ca.style.filter = cb.style.filter = f;
      cc.style.opacity = radar ? '0' : '1';
      DD.$$('[data-view]', root).forEach((b) => { const on = b.dataset.view === view; b.style.background = on ? '#2EF2FF' : 'rgba(8,10,30,.6)'; b.style.color = on ? '#0D0A30' : '#E6F6FF'; });
    };
    const tip = (label, col, text) => `<span class="lbl" style="display:flex;align-items:center;gap:6px;color:${col}">${DD.icon(DD.ICON.lens, col, 14)}${label}</span><span style="font-size:15px;line-height:1.18">${text}</span><span class="muted" style="font-size:12.5px;line-height:1.1;margin-top:2px">Wrong flags hurt honest producers (+HARM).</span>`;
    const drawPlot = () => {
      const P = plots[idx];
      DD.renderSat(cb, P, 'before', sharp); DD.renderSat(ca, P, 'after', sharp);
      if (P.cloudy) DD.renderClouds(cc, P.seed); else cc.getContext('2d').clearRect(0, 0, 600, 420);
      ov.innerHTML = `<polygon points="${P.plot.map((p) => p.join(',')).join(' ')}" fill="rgba(255,194,61,.05)" stroke="#FFC23D" stroke-width="1.8" stroke-dasharray="7 5"/>${P.plot.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="#FFC23D"/>`).join('')}`;
      root.querySelector('#lb').textContent = S.before;
      root.querySelector('#plotlbl').textContent = 'PLOT ' + S.plot + '-' + (400 + (P.seed % 600));
      root.querySelector('#pn').textContent = idx + 1;
      const w = root.querySelector('#wild');
      w.style.borderColor = P.cloudy && !radar ? 'rgba(255,46,154,.8)' : 'rgba(46,242,255,.55)';
      w.innerHTML = P.cloudy && !radar ? tip('CLOUD COVER', '#FF5AB4', 'Clouds hide part of the plot. A <b>radar pass</b> (below) sees through them.')
        : idx === 0 ? tip('START HERE', '#2EF2FF', `Slide the divider slowly across the <b style="color:#FFC23D">yellow plot</b> and watch for a ${thing}.`)
        : P.decoys.length && idx < 3 ? tip('LOOK CLOSELY', '#2EF2FF', 'More than one thing changed. Changes <b>outside</b> the yellow plot are someone else\'s land: ignore them.')
        : sharp ? tip('SHARP IMAGE', '#2EF2FF', 'Now at 50 cm per pixel: small pits, paths and stumps are easy to see.')
        : tip('TIP', '#2EF2FF', 'Blurry? Free images are about 10 m per pixel. A <b>sharper image</b> costs budget.');
      root.querySelector('[data-tool="radar"]').classList.toggle('want', !!(P.cloudy && !radar));
      root.querySelector('#radar-cost').textContent = role === 'RANGER' && !DD.run.perkUsed.radar ? 'FREE' : '−$200';
      root.querySelector('#bud').textContent = DD.money(DD.run.budget);
      if (DD.settings.reader) DD.announce(`Plot ${idx + 1} of ${N}. ${P.cloudy ? 'Clouds over the plot.' : ''}`);
      // render the next plot's base imagery in the background so the switch is instant
      const nx = plots[idx + 1]; if (nx) setTimeout(() => DD.prepSat(nx), 400);
    };
    // fade from the old images to the new ones instead of cutting
    const crossfade = () => {
      if (calm) return;
      const snap = document.createElement('canvas'); snap.width = 600 * K; snap.height = 420 * K;
      snap.style.cssText = 'position:absolute;left:0;top:0;width:600px;height:420px;pointer-events:none;transition:opacity .55s ease;z-index:1;filter:' + cb.style.filter;
      const s = snap.getContext('2d'); s.drawImage(cb, 0, 0); const dx = Math.round(divider * K); if (dx < 600 * K) s.drawImage(ca, dx, 0, 600 * K - dx, 420 * K, dx, 0, 600 * K - dx, 420 * K); s.drawImage(cc, 0, 0, 600 * K, 420 * K);
      map.insertBefore(snap, ov);
      requestAnimationFrame(() => requestAnimationFrame(() => { snap.style.opacity = '0'; }));
      setTimeout(() => snap.remove(), 650);
    };
    const next = () => {
      idx++; answered = false;
      if (idx >= N) { finish(); return; }
      crossfade();
      radar = false; sharp = false; t = 0; T = BASE_T * DD.timerMult(); setDivider(300); applyView(); drawPlot();
      if (idx >= 2) sides.style.opacity = '0';
    };
    const finish = () => {
      done = true;
      const [ok, n] = DD.run.stats.s1;
      DD.stageClear({ color: C, next: 'stage2', lines: [`${ok} of ${n} plots judged correctly`, `SATELLITE PROOF earned: ×${DD.run.tokens.sat}`, `Harm so far: ${DD.run.harm}`] });
    };
    const resolve = (correct, msg, color, x, y) => {
      answered = true;
      DD.pop(map, x, y, msg, color);
      setTimeout(next, 900);
      void correct;
    };

    // input: divider drag vs tap
    let dragging = false, downAt = null;
    hd.addEventListener('pointerdown', (e) => { stopDemo(); dragging = true; hd.setPointerCapture(e.pointerId); e.stopPropagation(); });
    hd.addEventListener('pointermove', (e) => { if (dragging) setDivider(DD.local(e, map).x); });
    hd.addEventListener('pointerup', () => { dragging = false; });
    map.addEventListener('pointerdown', (e) => { stopDemo(); downAt = DD.local(e, map); });
    map.addEventListener('pointermove', (e) => { if (downAt && e.buttons && Math.abs(DD.local(e, map).x - downAt.x) > 12) { dragging = true; setDivider(DD.local(e, map).x); } });
    map.addEventListener('pointerup', (e) => {
      const p = DD.local(e, map);
      if (!dragging && downAt && !answered && !done && !guiding && !DD.paused && e.target.tagName !== 'BUTTON') tap(p.x, p.y);
      dragging = false; downAt = null;
    });
    const near = (A, x, y) => A && (DD.pointInPoly(x, y, A.poly) || Math.hypot(x - A.cx, y - A.cy) < A.rad);
    const tap = (x, y) => {
      const P = plots[idx];
      // outside the yellow plot: not this supplier's land, so it never counts (no harm, small hint)
      if (!DD.pointInPoly(x, y, P.plot)) {
        DD.audio.sfx('bad'); hint.miss();
        DD.pop(map, x, y, P.decoys.some((A) => near(A, x, y)) ? 'REAL CHANGE · BUT OUTSIDE THE PLOT' : 'OUTSIDE THE YELLOW PLOT', '#FFC23D');
        return;
      }
      DD.stat('s1', false);
      const A = P.anomaly;
      if (near(A, x, y)) {
        DD.run.stats.s1[0]++; DD.addScore(500 + Math.round((1 - t / T) * 200)); DD.addTrust(3);
        if (DD.run.tokens.sat < 3) DD.run.tokens.sat++;
        DD.audio.sfx('good'); hint.success();
        ov.insertAdjacentHTML('beforeend', `<polygon points="${A.poly.map((p) => p.join(',')).join(' ')}" fill="rgba(255,46,154,.15)" stroke="#FF2E9A" stroke-width="2.5"/>`);
        resolve(true, S.found, '#7CFF6B', x, y);
      } else if (!A) {
        DD.addHarm(1); DD.addTrust(-5); DD.audio.sfx('bad'); hint.miss(); DD.shake(map);
        DD.run.memo.push('Stage 1: flagged a clean plot. ' + S.harm + '.');
        resolve(false, 'NOTHING CHANGED · ' + S.harm.toUpperCase(), '#FF2E9A', x, y);
      } else {
        DD.addScore(-50); DD.audio.sfx('bad'); hint.miss(); DD.run.stats.s1[1]--;
        DD.pop(map, x, y, 'NOT THERE · LOOK AGAIN', '#FFC23D');
      }
    };
    const pass = () => {
      if (answered || done || guiding || DD.paused) return;
      const P = plots[idx]; DD.stat('s1', !P.anomaly);
      if (!P.anomaly) { DD.addScore(300); DD.audio.sfx('good'); resolve(true, S.clean, '#7CFF6B', 300, 200); }
      else { DD.addTrust(-8); DD.audio.sfx('bad'); DD.run.memo.push('Stage 1: passed a plot that had changed.'); ov.insertAdjacentHTML('beforeend', `<polygon points="${P.anomaly.poly.map((p) => p.join(',')).join(' ')}" fill="rgba(255,46,154,.2)" stroke="#FF2E9A" stroke-width="2.5"/>`); resolve(false, 'MISSED · IT WAS HERE', '#FF2E9A', P.anomaly.cx, P.anomaly.cy); }
    };
    root.querySelector('[data-pass]').onclick = pass;
    DD.$$('[data-view]', root).forEach((b) => b.onclick = () => { view = b.dataset.view; radar = false; applyView(); drawPlot(); });
    const tool = (k) => {
      if (answered || done || guiding) return;
      const P = plots[idx];
      if (k === 'radar') { const free = role === 'RANGER' && !DD.run.perkUsed.radar; if (radar) return; if (free || DD.spend(200, 'Radar pass')) { if (free) DD.run.perkUsed.radar = true; radar = true; applyView(); drawPlot(); } }
      if (k === 'sharp') { if (sharp) return; if (DD.spend(500, 'Sharper image')) { sharp = true; drawPlot(); applyView(); } }
      if (k === 'field') {
        if (DD.spend(2000, 'Field auditor')) {
          t = Math.min(T, t + 3);
          if (P.anomaly) { ov.insertAdjacentHTML('beforeend', `<circle cx="${P.anomaly.cx}" cy="${P.anomaly.cy}" r="${P.anomaly.rad + 10}" fill="none" stroke="#FFC23D" stroke-width="3" stroke-dasharray="6 4"/>`); DD.toast('Auditor: change confirmed, tap it', '#FFC23D'); }
          else DD.toast('Auditor: nothing changed inside the plot', '#FFC23D');
        }
      }
      root.querySelector('#bud').textContent = DD.money(DD.run.budget);
    };
    DD.$$('[data-tool]', root).forEach((b) => b.onclick = () => tool(b.dataset.tool));
    // keyboard
    let kx = 300, ky = 210;
    this.key = (e) => {
      if (DD.overlayEl || done) return;
      if (guiding) { endGuide(); return; }
      const k = e.key.toLowerCase();
      if (k === 'r') tool('radar'); else if (k === 's') tool('sharp'); else if (k === 'f') tool('field'); else if (k === 'c') pass();
      else if (k === '[' || k === ']') { stopDemo(); setDivider(divider + (k === ']' ? 30 : -30)); }
      else if (e.key.startsWith('Arrow')) { kx += e.key === 'ArrowLeft' ? -20 : e.key === 'ArrowRight' ? 20 : 0; ky += e.key === 'ArrowUp' ? -20 : e.key === 'ArrowDown' ? 20 : 0; kx = DD.clamp(kx, 0, 600); ky = DD.clamp(ky, 0, 420); showK(); e.preventDefault(); }
      else if (e.key === ' ' || e.key === 'Enter') { if (!answered) tap(kx, ky); e.preventDefault(); }
    };
    const showK = () => { let r = ov.querySelector('#kret'); if (!r) { ov.insertAdjacentHTML('beforeend', '<g id="kret"><circle r="16" fill="none" stroke="#2EF2FF" stroke-width="2.5"/><path d="M0 -22v8M0 14v8M-22 0h8M14 0h8" stroke="#2EF2FF" stroke-width="2"/></g>'); r = ov.querySelector('#kret'); } r.setAttribute('transform', `translate(${kx},${ky})`); };
    window.addEventListener('keydown', this.key);

    // screen guide: labels what each part of the screen shows, for 2.5 s before the clock starts
    let guideEl = null, guideT = null, guideDone = null;
    const rel = (el) => { let x = 0, y = 0, n = el; while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; };
    const endGuide = () => { if (!guiding) return; guiding = false; clearTimeout(guideT); if (guideEl) { guideEl.classList.add('out'); const g = guideEl; setTimeout(() => g.remove(), 300); } if (guideDone) guideDone(); };
    const showGuide = () => new Promise((res) => {
      guiding = true; guideDone = res;
      const m = rel(map), P = plots[0];
      const px = P.plot.reduce((a, p) => a + p[0], 0) / 4, py = P.plot.reduce((a, p) => a + p[1], 0) / 4;
      const tag = (x, y, text, col, dir) => `<div class="gtag ${dir || ''}" style="left:${x}px;top:${y}px;--c:${col}">${text}</div>`;
      const sp = rel(root.querySelector('#spendbox')), pb = rel(root.querySelector('[data-pass]')), hb = rel(root.querySelector('#howbar')), tm = rel(root.querySelector('#hud-time-l') || root.querySelector('.hud') || map);
      guideEl = document.createElement('div'); guideEl.className = 'guide'; guideEl.setAttribute('role', 'note');
      guideEl.setAttribute('aria-label', 'Screen guide. Left of the divider is before, right is now. The yellow plot is the supplier\'s land. Buy better evidence on the right. Press pass if nothing changed.');
      guideEl.innerHTML = `
        <div class="ghalf" style="left:${m.x}px;top:${m.y}px;width:300px;height:${m.h}px;border-color:#fff"><span>BEFORE<br><small>${S.before.replace('BEFORE · ', '')}</small></span></div>
        <div class="ghalf" style="left:${m.x + 300}px;top:${m.y}px;width:300px;height:${m.h}px;border-color:#FF2E9A"><span style="color:#FF8ACB">NOW</span></div>
        ${tag(m.x + 300, m.y + 228 - 44, '◂▸ DRAG TO COMPARE', '#fff', 'up')}
        ${tag(m.x + px, m.y + py + 36, 'YELLOW PLOT = SUPPLIER\'S LAND<br><small>tap changes inside it</small>', '#FFC23D')}
        ${tag(sp.x + sp.w / 2, sp.y - 26, 'SPEND BUDGET ON BETTER EVIDENCE', '#FFC23D')}
        ${tag(pb.x + pb.w / 2, pb.y - 30, 'NO CHANGE? PASS', '#7CFF6B')}
        ${tag(tm.x + 60, tm.y + 26, 'TIMER', '#2EF2FF')}
        ${tag(hb.x + hb.w / 2, hb.y - 26, 'STEPS ARE ALWAYS HERE', '#7CFF6B')}
        <div class="gbar"><span style="animation-duration:2.5s"></span></div><div class="gskip">click or press any key to skip</div>`;
      guideEl.onclick = endGuide;
      root.appendChild(guideEl);
      guideT = setTimeout(endGuide, 2500);
    });

    setDivider(300); applyView(); drawPlot();
    await DD.intro({ num: 1, step: STEP, title: S.title.toUpperCase(), color: C, gesture: 'tap', cursor: 'reticle', how: S.mission,
      steps: ['Drag the <b>◂▸ divider</b>: left is <b>before</b>, right is <b>now</b>.', `See a change inside the <b style="color:#FFC23D">yellow plot</b>? Tap it.`, `No change inside? Press <b style="color:#7CFF6B">PASS</b>.`],
      tip: S.mission.replace(/^Drag the divider\.\s*/, '') });
    if (!root.isConnected) return;
    await showGuide();
    if (!root.isConnected) return;
    T = (BASE_T + WARMUP) * DD.timerMult(); sweep();
    this.stop = DD.loop((dt) => {
      if (done || answered || guiding) return;
      if (!isFinite(T)) { DD.setTime(1, 'PRACTICE'); return; }
      t += dt; DD.setTime(1 - t / T, Math.max(0, T - t).toFixed(1) + ' SEC');
      if (t >= T) {
        const P = plots[idx]; DD.stat('s1', !P.anomaly);
        if (P.anomaly) { DD.addTrust(-6); DD.audio.sfx('bad'); resolve(false, 'TIME · LOSS MISSED', '#FF2E9A', P.anomaly.cx, P.anomaly.cy); }
        else resolve(true, 'TIME · NO CALL', '#FFC23D', 300, 200);
      }
    });
  },
  unmount() { if (this.stop) this.stop(); if (this.hintObj) this.hintObj.destroy(); if (this.stopDemo) this.stopDemo(); window.removeEventListener('keydown', this.key); }
};
