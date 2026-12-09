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
    const plots = flags.map((f, i) => DD.makePlot(S.terrain, seed0 + i * 101, f, clouds[i]));
    let idx = 0, t = 0, T = BASE_T, view = 'true', radar = false, sharp = false, divider = 300, done = false, answered = false;

    const terrainName = { forest: 'SENTINEL-2 SATELLITE · 10 METRES PER PIXEL', cropland: 'SENTINEL-2 SATELLITE · 10 METRES PER PIXEL', mining: 'SENTINEL-2 SATELLITE · 10 METRES PER PIXEL', ocean: 'RADAR SATELLITE (SAR) · SHIPS SHOW AS BRIGHT DOTS' }[S.terrain];
    root.innerHTML = `${DD.hudHTML({ num: 1, title: STEP + ' · ' + S.title.toUpperCase(), sub: pack.name.toLowerCase().replace(/^./, (c) => c.toUpperCase()) + ' pack · ' + pack.region.toLowerCase(), color: C })}
    <div style="display:flex;gap:16px;flex-grow:1;min-height:0">
      <div class="play" id="map" style="position:relative;flex-shrink:0;width:600px;height:420px;overflow:hidden;border:1px solid rgba(46,242,255,.5);box-shadow:0 0 22px rgba(46,242,255,.25);touch-action:none">
        <canvas id="cb" width="600" height="420" style="position:absolute;inset:0"></canvas>
        <canvas id="ca" width="600" height="420" style="position:absolute;inset:0"></canvas>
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
        <div class="glass" style="padding:8px 12px;display:flex;flex-direction:column;gap:4px;border-color:rgba(124,255,107,.6)"><span class="lbl" style="color:var(--lime)">HOW TO PLAY · PLOT <span id="pn">1</span>/${N}</span>
          ${[['◂▸', 'Drag the divider to compare <b>before</b> and <b>now</b>.'], ['⌖', 'Something changed inside the <b style="color:#FFC23D">yellow plot</b>? Tap it.'], ['✓', `Nothing changed? Press <b style="color:var(--lime)">PASS</b>.`]].map(([ic, t], k) => `<span style="display:flex;align-items:center;gap:8px;font-size:14px;line-height:1.1"><span class="orb" aria-hidden="true" style="flex-shrink:0;width:20px;height:20px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:900;color:#0D0A30;background:var(--lime)">${k + 1}</span><span>${t}</span></span>`).join('')}
          <span class="muted" style="font-size:12.5px;line-height:1.1">Wrong flags hurt honest producers (+HARM).</span></div>
        <div class="glass" id="wild" style="padding:9px 12px;display:flex;flex-direction:column;gap:3px;border-color:rgba(255,46,154,.7)"></div>
        <div class="glass" style="padding:10px 12px;display:flex;flex-direction:column;gap:6px;border-color:rgba(255,194,61,.6)">
          <div style="display:flex;justify-content:space-between;align-items:baseline"><span class="lbl" style="color:var(--amber)">VERIFICATION BUDGET</span><span class="orb" id="bud" style="font-size:15px;font-weight:900;color:#FFE08A;text-shadow:0 0 8px #FFC23D"></span></div>
          <button class="btn" data-tool="radar" style="display:flex;justify-content:space-between;padding:6px 10px;font-size:10px"><span>RADAR · sees through cloud<span class="kbd">R</span></span><span style="color:var(--cyan)" id="radar-cost">−$200</span></button>
          <button class="btn" data-tool="sharp" style="display:flex;justify-content:space-between;padding:6px 10px;font-size:10px"><span>SHARPER IMAGE · 50 cm<span class="kbd">S</span></span><span style="color:var(--violet)">−$500</span></button>
          <button class="btn" data-tool="field" style="display:flex;justify-content:space-between;padding:6px 10px;font-size:10px"><span>FIELD AUDITOR · +3 sec<span class="kbd">F</span></span><span style="color:var(--amber)">−$2,000</span></button>
        </div>
        <button class="btn lime" data-pass style="padding:11px 4px">${passName} · PASS ▷<span class="kbd">C</span></button>
      </div>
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
    const drawPlot = () => {
      const P = plots[idx];
      DD.renderSat(cb, P, 'before', sharp); DD.renderSat(ca, P, 'after', sharp);
      if (P.cloudy) DD.renderClouds(cc, P.seed); else cc.getContext('2d').clearRect(0, 0, 600, 420);
      ov.innerHTML = `<polygon points="${P.plot.map((p) => p.join(',')).join(' ')}" fill="rgba(255,194,61,.05)" stroke="#FFC23D" stroke-width="1.8" stroke-dasharray="7 5"/>${P.plot.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="#FFC23D"/>`).join('')}`;
      root.querySelector('#lb').textContent = S.before;
      root.querySelector('#plotlbl').textContent = 'PLOT ' + S.plot + '-' + (400 + (P.seed % 600));
      root.querySelector('#pn').textContent = idx + 1;
      const w = root.querySelector('#wild');
      w.innerHTML = P.cloudy ? `<span class="lbl" style="color:#FF5AB4">WILDCARD · CLOUD COVER</span><span style="font-size:15px;line-height:1.12">Clouds hide the plot. Buy a radar pass to see through them.</span>` : `<span class="lbl" style="color:#FF5AB4">TIP</span><span style="font-size:15px;line-height:1.12">Blurry? Free images are 10 m per pixel. A sharper image costs budget.</span>`;
      root.querySelector('#radar-cost').textContent = role === 'RANGER' && !DD.run.perkUsed.radar ? 'FREE' : '−$200';
      root.querySelector('#bud').textContent = DD.money(DD.run.budget);
      if (DD.settings.reader) DD.announce(`Plot ${idx + 1} of ${N}. ${P.cloudy ? 'Clouds over the plot.' : ''}`);
    };
    const next = () => {
      idx++; answered = false;
      if (idx >= N) { finish(); return; }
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
      if (!dragging && downAt && !answered && !done && !DD.paused && e.target.tagName !== 'BUTTON') tap(p.x, p.y);
      dragging = false; downAt = null;
    });
    const tap = (x, y) => {
      const P = plots[idx]; DD.stat('s1', false);
      if (P.cloudy && !radar) {
        // clicked into cloud: still allowed, but chance to miss
      }
      const A = P.anomaly;
      if (A && (DD.pointInPoly(x, y, A.poly) || Math.hypot(x - A.cx, y - A.cy) < A.rad)) {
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
      if (answered || done || DD.paused) return;
      const P = plots[idx]; DD.stat('s1', !P.anomaly);
      if (!P.anomaly) { DD.addScore(300); DD.audio.sfx('good'); resolve(true, S.clean, '#7CFF6B', 300, 200); }
      else { DD.addTrust(-8); DD.audio.sfx('bad'); DD.run.memo.push('Stage 1: passed a plot that had changed.'); ov.insertAdjacentHTML('beforeend', `<polygon points="${P.anomaly.poly.map((p) => p.join(',')).join(' ')}" fill="rgba(255,46,154,.2)" stroke="#FF2E9A" stroke-width="2.5"/>`); resolve(false, 'MISSED · IT WAS HERE', '#FF2E9A', P.anomaly.cx, P.anomaly.cy); }
    };
    root.querySelector('[data-pass]').onclick = pass;
    DD.$$('[data-view]', root).forEach((b) => b.onclick = () => { view = b.dataset.view; radar = false; applyView(); });
    const tool = (k) => {
      if (answered || done) return;
      const P = plots[idx];
      if (k === 'radar') { const free = role === 'RANGER' && !DD.run.perkUsed.radar; if (radar) return; if (free || DD.spend(200, 'Radar pass')) { if (free) DD.run.perkUsed.radar = true; radar = true; applyView(); drawPlot(); } }
      if (k === 'sharp') { if (sharp) return; if (DD.spend(500, 'Sharper image')) { sharp = true; drawPlot(); applyView(); } }
      if (k === 'field') {
        if (DD.spend(2000, 'Field auditor')) {
          t = Math.min(T, t + 3);
          if (P.anomaly) { ov.insertAdjacentHTML('beforeend', `<circle cx="${P.anomaly.cx}" cy="${P.anomaly.cy}" r="${P.anomaly.rad + 10}" fill="none" stroke="#FFC23D" stroke-width="3" stroke-dasharray="6 4"/>`); DD.toast('Auditor: change confirmed, tap it', '#FFC23D'); }
          else DD.toast('Auditor: nothing changed here', '#FFC23D');
        }
      }
      root.querySelector('#bud').textContent = DD.money(DD.run.budget);
    };
    DD.$$('[data-tool]', root).forEach((b) => b.onclick = () => tool(b.dataset.tool));
    // keyboard
    let kx = 300, ky = 210;
    this.key = (e) => {
      if (DD.overlayEl || done) return;
      const k = e.key.toLowerCase();
      if (k === 'r') tool('radar'); else if (k === 's') tool('sharp'); else if (k === 'f') tool('field'); else if (k === 'c') pass();
      else if (k === '[' || k === ']') setDivider(divider + (k === ']' ? 30 : -30));
      else if (e.key.startsWith('Arrow')) { kx += e.key === 'ArrowLeft' ? -20 : e.key === 'ArrowRight' ? 20 : 0; ky += e.key === 'ArrowUp' ? -20 : e.key === 'ArrowDown' ? 20 : 0; kx = DD.clamp(kx, 0, 600); ky = DD.clamp(ky, 0, 420); showK(); e.preventDefault(); }
      else if (e.key === ' ' || e.key === 'Enter') { if (!answered) tap(kx, ky); e.preventDefault(); }
    };
    const showK = () => { let r = ov.querySelector('#kret'); if (!r) { ov.insertAdjacentHTML('beforeend', '<g id="kret"><circle r="16" fill="none" stroke="#2EF2FF" stroke-width="2.5"/><path d="M0 -22v8M0 14v8M-22 0h8M14 0h8" stroke="#2EF2FF" stroke-width="2"/></g>'); r = ov.querySelector('#kret'); } r.setAttribute('transform', `translate(${kx},${ky})`); };
    window.addEventListener('keydown', this.key);

    setDivider(300); applyView();
    await DD.intro({ num: 1, step: STEP, title: S.title.toUpperCase(), color: C, gesture: 'tap', cursor: 'reticle', how: S.mission,
      steps: ['Drag the white <b>◂▸ divider</b>. Left of it shows <b>before</b>; right of it shows <b>now</b>.', 'If something changed inside the <b style="color:#FFC23D">yellow dashed plot</b>, tap that spot.', `If nothing changed, press <b style="color:#7CFF6B">${passName} · PASS</b>.`],
      tip: S.mission.replace(/^Drag the divider\.\s*/, '') });
    if (!root.isConnected) return;
    T = (BASE_T + WARMUP) * DD.timerMult(); drawPlot(); sweep();
    this.stop = DD.loop((dt) => {
      if (done || answered) return;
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
