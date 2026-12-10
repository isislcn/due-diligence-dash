/* Stage 3 · Audit — real or AI/staged evidence photos. */
DD.screens.stage3 = {
  title: 'Stage 3, audit', cursor: 'lens', music: 's3',
  async mount(root) {
    this.stop = null;
    const pack = DD.pack(); const S = pack.s3; const C = '#FFC23D';
    const cards = DD.shuffle(S.cards).slice(0, DD.state.mode === 'analyst' ? 6 : 5); const BASE_T = 8;
    let idx = 0, t = 0, T = BASE_T, done = false, answered = false, detectorUsedThisCard = false;
    const role = DD.ROLES[DD.player.role].name;
    root.innerHTML = `${DD.hudHTML({ num: 3, title: 'AUDIT · REAL OR AI?', sub: pack.name.toLowerCase().replace(/^./, (c) => c.toUpperCase()) + ' pack · supplier evidence', color: C })}
    <div style="display:flex;gap:16px;flex-grow:1">
      <button data-ans="fake" aria-label="Fake or staged (left arrow)" style="width:150px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:6px;background:linear-gradient(90deg,rgba(255,46,154,.35),transparent);border-left:2px solid #FF2E9A">${DD.neon('FAKE', '#FF2E9A', '#FFD0EA', 46)}<span class="orb" style="font-size:10px;color:#FFC6E4">◁ SWIPE LEFT<span class="kbd">←</span></span></button>
      <div class="play" id="deck" style="flex-grow:1;position:relative;display:flex;justify-content:center;align-items:center;touch-action:none">
        <div class="glass" aria-hidden="true" style="position:absolute;width:340px;height:380px;transform:rotate(6deg);opacity:.55"></div>
        <div class="glass" aria-hidden="true" style="position:absolute;width:340px;height:380px;transform:rotate(-3deg);opacity:.8"></div>
        <div id="card" style="position:relative;width:340px;background:rgba(20,16,56,.96);border:1px solid #FFC23D;box-shadow:0 0 26px rgba(255,194,61,.4);padding:12px;display:flex;flex-direction:column;gap:7px;touch-action:none"></div>
      </div>
      <button data-ans="real" aria-label="Real (right arrow)" style="width:150px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:6px;background:linear-gradient(270deg,rgba(124,255,107,.3),transparent);border-right:2px solid #7CFF6B">${DD.neon('REAL', '#7CFF6B', '#E2FFDD', 46)}<span class="orb" style="font-size:10px;color:#D4FFCE">SWIPE RIGHT ▷<span class="kbd">→</span></span></button>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1.3fr 1fr;gap:10px">
      <button class="glass" data-tool="ai" style="padding:8px 12px;display:flex;align-items:center;gap:10px;border-color:rgba(255,194,61,.6);text-align:left">
        <svg width="64" height="38" viewBox="0 0 100 58" aria-hidden="true"><path d="M8 52a42 42 0 0 1 84 0" fill="none" stroke="rgba(255,194,61,.25)" stroke-width="8"/><g id="needle" style="transform-origin:50px 52px;transition:transform .5s"><path d="M50 52 L50 16" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g></svg>
        <span style="font-size:14px;line-height:1.1"><b class="orb" style="font-size:9px;color:#FFC23D">AI DETECTOR · <span id="aicost">−$50</span><span class="kbd">D</span></b><br><span id="aitxt">Tap to scan. Detectors make mistakes.</span></span></button>
      <div class="glass" style="padding:8px 10px;display:flex;flex-direction:column;gap:5px;border-color:rgba(255,194,61,.6)">
        <div style="display:flex;justify-content:space-between"><span class="lbl" style="color:var(--amber)">VERIFICATION BUDGET</span><span class="orb" id="bud" style="font-size:14px;font-weight:900;color:#FFE08A"></span></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
          <button class="btn" data-tool="rev" style="padding:5px 8px;font-size:9px;display:flex;justify-content:space-between"><span>REVERSE IMAGE SEARCH<span class="kbd">I</span></span><span style="color:var(--cyan)">−$100</span></button>
          <button class="btn" data-tool="int" style="padding:5px 8px;font-size:9px;display:flex;justify-content:space-between"><span>WORKER INTERVIEW<span class="kbd">V</span></span><span style="color:var(--amber)">−$1,000</span></button>
        </div></div>
      <div class="glass" style="padding:8px 12px;font-size:14px;line-height:1.15;border-color:rgba(161,92,255,.6)"><span class="lbl" style="color:var(--violet)">LOOK FOR</span><br>Copied people · same size at different depths · garbled signs · shadows pointing different ways</div>
    </div>`;
    DD.bindHud(root); DD.updateHud();
    const card = root.querySelector('#card'), deckEl = root.querySelector('#deck');
    const bud = () => { root.querySelector('#bud').textContent = DD.money(DD.run.budget); };
    const hint = DD.hint(deckEl, deckEl, 'DRAG ◀ FAKE · REAL ▶', '#FFC23D'); this.hintObj = hint;
    let tells = [];
    let photoImg = null;
    const show = () => {
      const c = cards[idx]; answered = false; detectorUsedThisCard = false;
      const ph = DD.makePhoto(S.scene, c, S.sign, Math.floor(Math.random() * 1e6));
      tells = ph.tells;
      // a decoded copy of the photo for the shatter effect
      photoImg = new Image(); photoImg.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ph.svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
      card.style.transition = 'none'; card.style.transform = 'none'; card.style.opacity = '1';
      card.innerHTML = `<div style="display:flex;justify-content:space-between"><span class="orb" style="font-size:9px;color:#FFC23D">EVIDENCE ${idx + 1} / ${cards.length}</span><span class="orb muted" style="font-size:9px">SUPPLIER AUDIT PHOTO</span></div>
        <div id="photo" style="position:relative;width:316px;height:200px;overflow:hidden">${ph.svg}
          <span class="orb" style="position:absolute;left:8px;top:6px;font-size:8px;color:#fff;text-shadow:0 1px 2px #000"><span style="color:#FF3D5A">●</span> ${c.exif ? '09:41 · 14 MAR 2026' : 'NO TIMESTAMP'}</span>
          <div id="tells"></div></div>
        <span style="font-size:16px;line-height:1.1">"${DD.esc(c.claim)}"</span>
        <div class="orb" style="display:flex;flex-direction:column;gap:3px;font-size:8.5px;letter-spacing:.5px">
          <span style="color:${c.c2pa ? '#A8FF9C' : '#FF8ACB'}">◆ CONTENT CREDENTIALS (C2PA) · ${c.c2pa ? 'VERIFIED' : 'NONE FOUND'}</span>
          <span style="color:${c.exif ? '#A8FF9C' : '#FFD77A'}">◆ PHOTO METADATA (EXIF) · ${c.exif ? 'CAMERA ' + DD.esc(c.exif).toUpperCase() : 'NO CAMERA MODEL'}</span>
          <span style="color:${c.issuer ? '#A8FF9C' : '#FF8ACB'}">◆ AUDITOR · ${c.issuer ? 'IN PUBLIC REGISTRY' : 'NOT IN REGISTRY'}</span></div>
        <span class="muted" style="font-size:13px">Missing credentials alone don't prove a fake: many real phones don't add C2PA yet.</span>`;
      root.querySelector('#aitxt').textContent = 'Tap to scan. Detectors make mistakes.';
      root.querySelector('#needle').style.transform = 'rotate(0deg)';
      root.querySelector('#aicost').textContent = role === 'ANALYST' ? 'FREE ×1' : '−$50';
      bud(); t = 0; T = BASE_T * DD.timerMult();
      if (DD.settings.reader) DD.announce(`Evidence ${idx + 1}: ${c.claim}. ${c.c2pa ? 'Content credentials verified.' : 'No content credentials.'} ${c.exif ? 'Camera ' + c.exif + '.' : 'No camera model.'} ${c.issuer ? 'Auditor registered.' : 'Auditor not in registry.'}`);
      // lens reveals tells when near
      const photo = card.querySelector('#photo'), tl = card.querySelector('#tells');
      tl.innerHTML = tells.map((x, k) => `<div data-tell="${k}" style="position:absolute;left:${x.x - 16}px;top:${x.y - 16}px;width:32px;height:32px;border-radius:50%;border:2px solid #FF2E9A;box-shadow:0 0 10px #FF2E9A;opacity:0;transition:opacity .25s;pointer-events:none"><span class="orb" style="position:absolute;left:34px;top:6px;white-space:nowrap;font-size:8px;font-weight:700;background:#FF2E9A;color:#fff;padding:2px 5px">${x.label}</span></div>`).join('');
      photo.onpointermove = (e) => { const p = DD.local(e, photo); DD.$$('[data-tell]', tl).forEach((el, k) => { const d = Math.hypot(p.x - tells[k].x, p.y - tells[k].y); el.style.opacity = d < 55 ? '1' : '0'; }); };
      photo.onpointerleave = () => DD.$$('[data-tell]', tl).forEach((el) => { el.style.opacity = '0'; });
    };
    const answer = (ans) => {
      if (answered || done || DD.paused) return;
      answered = true;
      const c = cards[idx]; const right = (ans === 'real') === c.real;
      DD.stat('s3', right);
      shatter(ans === 'real' ? 1 : -1);
      if (right) {
        DD.audio.sfx('good'); hint.success();
        if (!c.real) { DD.addScore(400); if (DD.run.tokens.audit < 3) DD.run.tokens.audit++; DD.pop(deckEl, 240, 60, 'FAKE SPOTTED +400', '#7CFF6B'); }
        else { DD.addScore(250); DD.addTrust(2); DD.pop(deckEl, 240, 60, 'GENUINE ✓ +250', '#7CFF6B'); }
      } else {
        DD.audio.sfx('bad'); hint.miss(); DD.shake(deckEl);
        if (c.real) { DD.addHarm(1); DD.addTrust(-3); DD.run.memo.push('Stage 3: rejected genuine evidence from an honest supplier.'); DD.pop(deckEl, 240, 60, 'IT WAS REAL · HONEST SUPPLIER HURT', '#FF2E9A'); }
        else { DD.addTrust(-6); DD.run.memo.push('Stage 3: accepted a staged or AI photo.'); DD.pop(deckEl, 240, 60, 'IT WAS STAGED · ' + (c.tells.length ? c.tells.join(' + ').toUpperCase() : 'STOCK PHOTO'), '#FF2E9A'); }
      }
      setTimeout(() => { idx++; if (idx >= cards.length) finish(); else show(); }, 1300);
    };
    // the decided photo breaks into triangular shards that fly off in the swipe direction
    const calm = DD.settings.motion || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const shatter = (dir) => {
      if (calm || !card.animate) { card.style.transition = 'transform .45s ease, opacity .45s ease'; card.style.transform = `translateX(${dir * 260}px) rotate(${dir * 14}deg)`; card.style.opacity = '0'; return; }
      const w = card.offsetWidth, h = card.offsetHeight, ox = card.offsetLeft, oy = card.offsetTop;
      const m = /translateX\((-?[\d.]+)px\)/.exec(card.style.transform || ''); const drag = m ? +m[1] : 0;
      const box = document.createElement('div'); box.setAttribute('aria-hidden', 'true');
      box.style.cssText = `position:absolute;left:${ox + drag}px;top:${oy}px;width:${w}px;height:${h}px;pointer-events:none;z-index:5`;
      const base = card.cloneNode(true);
      // the photo goes in as one ready-made image, so 40 shards do not each redraw its filters
      const bp = base.querySelector('#photo > svg'); if (bp && photoImg) { const im = photoImg.cloneNode(); im.style.cssText = 'display:block;width:316px;height:200px'; bp.replaceWith(im); }
      base.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id')); base.removeAttribute('id');
      base.querySelectorAll('[filter]').forEach((n) => n.remove()); // drop film grain from the copies: cheaper to animate
      base.style.cssText += ';position:absolute;left:0;top:0;margin:0;transform:none;transition:none;opacity:1';
      const cols = 4, rows = 5, cw = w / cols, rh = h / rows, j = () => (Math.random() - 0.5) * 0.5;
      // jittered grid points, shared by neighbouring cells so the shards fit together
      const pt = []; for (let r = 0; r <= rows; r++) { pt[r] = []; for (let c = 0; c <= cols; c++) pt[r][c] = [c * cw + (c && c < cols ? j() * cw : 0), r * rh + (r && r < rows ? j() * rh : 0)]; }
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const a = pt[r][c], b = pt[r][c + 1], cc = pt[r + 1][c + 1], d = pt[r + 1][c];
        ((r + c) % 2 ? [[a, b, cc], [a, cc, d]] : [[a, b, d], [b, cc, d]]).forEach((tri) => {
          const s = base.cloneNode(true);
          s.style.clipPath = `polygon(${tri.map((p) => p[0].toFixed(1) + 'px ' + p[1].toFixed(1) + 'px').join(',')})`;
          box.appendChild(s);
          const mx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3 - w / 2, my = (tri[0][1] + tri[1][1] + tri[2][1]) / 3 - h / 2;
          const tx = dir * (120 + Math.random() * 220) + mx * 0.9, ty = my * 0.7 + 60 + Math.random() * 160, rot = (Math.random() - 0.5) * 140;
          s.style.transformOrigin = `${(mx + w / 2).toFixed(0)}px ${(my + h / 2).toFixed(0)}px`;
          s.animate([{ transform: 'none', opacity: 1, filter: 'brightness(1.6)' }, { offset: 0.12, transform: `translate(${(tx * 0.06).toFixed(1)}px,${(ty * 0.02).toFixed(1)}px)`, opacity: 1, filter: 'brightness(1)' }, { transform: `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) rotate(${rot.toFixed(0)}deg) scale(.8)`, opacity: 0 }], { duration: 650 + Math.random() * 350, easing: 'cubic-bezier(.25,.6,.45,1)', fill: 'forwards' });
        });
      }
      deckEl.appendChild(box);
      card.style.transition = 'none'; card.style.opacity = '0';
      setTimeout(() => box.remove(), 1100);
    };
    const finish = () => {
      done = true;
      const [ok, n] = DD.run.stats.s3;
      DD.stageClear({ color: C, next: 'stage4', lines: [`${ok} of ${n} photos judged correctly`, `FAKE AUDIT evidence earned: ×${DD.run.tokens.audit}`, `Budget left for the border: ${DD.money(DD.run.budget)}`] });
    };
    DD.$$('[data-ans]', root).forEach((b) => b.onclick = () => answer(b.dataset.ans));
    // drag card
    let dx0 = null;
    card.addEventListener('pointerdown', (e) => { dx0 = DD.local(e, deckEl).x; card.setPointerCapture(e.pointerId); card.style.transition = 'none'; });
    card.addEventListener('pointermove', (e) => { if (dx0 === null || answered) return; const dx = DD.local(e, deckEl).x - dx0; card.style.transform = `translateX(${dx}px) rotate(${dx / 20}deg)`; });
    card.addEventListener('pointerup', (e) => { if (dx0 === null) return; const dx = DD.local(e, deckEl).x - dx0; dx0 = null; if (Math.abs(dx) > 90) answer(dx > 0 ? 'real' : 'fake'); else { card.style.transition = 'transform .2s'; card.style.transform = 'none'; } });
    const tool = (k) => {
      if (answered || done) return;
      const c = cards[idx];
      if (k === 'ai') {
        if (detectorUsedThisCard) return;
        const free = role === 'ANALYST' && !DD.run.perkUsed['ai' + idx];
        if (free || DD.spend(50, 'AI detector')) {
          if (free) DD.run.perkUsed['ai' + idx] = true;
          detectorUsedThisCard = true;
          const base = c.real ? 30 : 72; const p = DD.clamp(Math.round(base + DD.rand(-22, 22)), 3, 97);
          root.querySelector('#needle').style.transform = `rotate(${(p - 50) * 1.6}deg)`;
          root.querySelector('#aitxt').textContent = `${p}% AI-likely (±20%). Detectors make mistakes.`;
        }
      }
      if (k === 'rev' && DD.spend(100, 'Reverse image search')) DD.toast(c.stock ? 'Same photo found in 3 other suppliers\' reports!' : c.real ? 'No copies found online' : 'No exact copies found', c.stock ? '#FF8ACB' : '#2EF2FF');
      if (k === 'int' && DD.spend(1000, 'Worker interview')) { t = Math.min(T, t + 3); DD.toast(c.real ? 'Workers confirm what the photo shows' : 'Workers say this scene was staged', '#FFC23D'); }
      bud();
    };
    DD.$$('[data-tool]', root).forEach((b) => b.onclick = () => tool(b.dataset.tool));
    this.key = (e) => {
      if (DD.overlayEl || done) return;
      const k = e.key.toLowerCase();
      if (e.key === 'ArrowLeft') answer('fake'); else if (e.key === 'ArrowRight') answer('real');
      else if (k === 'd') tool('ai'); else if (k === 'i') tool('rev'); else if (k === 'v') tool('int');
    };
    window.addEventListener('keydown', this.key);

    await DD.intro({ num: 3, step: 'AUDIT', title: 'REAL OR AI?', color: C, gesture: 'drag', cursor: 'lens', how: 'Suppliers send photos as proof. Drag each one left if it is fake or staged, right if it is real.',
      steps: ['Read the supplier\'s claim and the proof lines under the photo.', 'Move the lens over the photo to reveal clues.', 'Fake or staged? Drag <b style="color:#FF8ACB">left</b>. Real? Drag <b style="color:#7CFF6B">right</b>.'],
      tip: 'Keyboard: ← fake · → real.' });
    if (!root.isConnected) return;
    show();
    // screen guide: where the photo, the clues and the two answers are, before the clock starts
    await DD.screenGuide(root, {
      label: 'The card shows a supplier photo and its claim. Move the lens over the photo for clues. Drag the card left if fake or staged, right if real. Tools below cost budget.',
      foot: { x: root.offsetWidth / 2, y: deckEl.offsetTop + 12 },
      html: (R, tag, box) => {
        const ph = R('#photo'), tl = R('#tells') , cd = R('#card'), f = R('[data-ans="fake"]'), r = R('[data-ans="real"]'), ai = R('[data-tool="ai"]'), budEl = root.querySelector('#bud').closest('.glass'), bud = R(budEl), lk = R(budEl.nextElementSibling), tm = R('#hud-time-l');
        return `${box(ph, '#2EF2FF')}${tag(ph.x + ph.w / 2, ph.y + ph.h / 2 - 16, 'MOVE THE LENS OVER THE PHOTO<br><small>hidden clues light up</small>', '#2EF2FF')}
        ${tag(cd.x + cd.w / 2, ph.y + ph.h + 8, 'THE SUPPLIER\'S CLAIM + PROOF LINES', '#FFC23D')}
        ${tag(f.x + f.w / 2, f.y + f.h / 2 + 46, '◂ FAKE OR STAGED<br><small>drag the card here</small>', '#FF2E9A')}
        ${tag(r.x + r.w / 2, r.y + r.h / 2 + 46, 'REAL ▸<br><small>drag the card here</small>', '#7CFF6B')}
        ${box(ai, '#FFC23D')}${tag(ai.x + ai.w / 2, ai.y - 30, 'AI DETECTOR · CAN BE WRONG', '#FFC23D')}
        ${box(bud, '#2EF2FF')}${tag(bud.x + bud.w / 2, bud.y - 30, 'CHECK THE SOURCE · COSTS BUDGET', '#2EF2FF')}
        ${box(lk, '#A15CFF')}${tag(lk.x + lk.w / 2, lk.y - 30, 'WHAT FAKES LOOK LIKE', '#C9A0FF')}
        ${tag(tm.x - 40, tm.y + 26, 'TIMER STARTS AFTER THIS', '#2EF2FF')}`;
      }
    });
    if (!root.isConnected) return;
    this.stop = DD.loop((dt) => {
      if (done || answered) return;
      if (!isFinite(T)) { DD.setTime(1, 'PRACTICE'); return; }
      t += dt; DD.setTime(1 - t / T, Math.max(0, T - t).toFixed(1) + ' SEC');
      if (t >= T) { answered = true; DD.stat('s3', false); DD.addTrust(-3); DD.audio.sfx('bad'); DD.pop(deckEl, 240, 60, 'TIME · NO DECISION', '#FFC23D'); setTimeout(() => { idx++; if (idx >= cards.length) finish(); else show(); }, 900); }
    });
  },
  unmount() { if (this.stop) this.stop(); if (this.hintObj) this.hintObj.destroy(); window.removeEventListener('keydown', this.key); }
};
