/* Stage 3 · Audit — real or AI/staged evidence photos. */
DD.screens.stage3 = {
  title: 'Stage 3, audit', cursor: 'lens', music: 's3',
  async mount(root) {
    this.stop = null;
    const pack = DD.pack(); const S = pack.s3; const C = '#FFC23D';
    const cards = DD.shuffle(S.cards).slice(0, DD.state.mode === 'analyst' ? 6 : 5); const BASE_T = 8;
    let idx = 0, t = 0, T = BASE_T, done = false, answered = false, detectorUsedThisCard = false;
    const role = DD.ROLES[DD.player.role].name;
    // round icon tool with its description in a hover bubble
    const tb = (k, d, col, name, cost, key, what) => `<button class="pround tipbtn up" data-tool="${k}" data-tip="${what}" style="--c:${col}" aria-label="${name}: ${what} ${cost.replace(/<[^>]+>/g, '')}"><span class="pround-i" aria-hidden="true">${DD.icon(d, col, 26, 2.2)}</span><span class="orb pround-l">${name}<span class="kbd">${key}</span><b>${cost}</b></span></button>`;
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
    <div class="s3bar">
      ${tb('ai', 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 12h8M12 8v8', '#C9A6FF', 'AI SCAN', '<span id="aicost">−$50</span>', 'D', 'Guesses if the photo is AI-made. Often wrong.')}
      <span class="s1bud"><span class="lbl" style="color:var(--amber)">BUDGET</span><span class="orb" id="bud"></span></span>
      ${tb('rev', 'M10 4a6 6 0 1 0 0 12a6 6 0 1 0 0-12M15 15l6 6', '#2EF2FF', 'SEARCH', '−$100', 'I', 'Finds copies of the photo online.')}
      ${tb('int', 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5', '#FFC23D', 'INTERVIEW', '−$1,000', 'V', 'Ask workers what really happened. +3 s')}
      <button class="pround tipbtn up" id="s3look" type="button" data-tip="Fakes: copied people, odd sizes, garbled signs, mixed-up shadows." style="--c:#A15CFF" aria-label="What fakes look like: copied people, odd sizes, garbled signs, mixed-up shadows"><span class="pround-i" aria-hidden="true">${DD.icon('M12 2.5a9.5 9.5 0 1 0 0 19a9.5 9.5 0 1 0 0-19M12 11v6M12 7.5h.01', '#C9A6FF', 26, 2.2)}</span><span class="orb pround-l">LOOK FOR</span></button>
      <span hidden><span id="aitxt"></span><svg aria-hidden="true"><g id="needle"></g></svg></span>
    </div>`;
    DD.bindHud(root); DD.updateHud();
    const card = root.querySelector('#card'), deckEl = root.querySelector('#deck');
    const bud = () => { root.querySelector('#bud').textContent = DD.money(DD.run.budget); };
    const hint = DD.hint(deckEl, deckEl, 'DRAG ◀ FAKE · REAL ▶', '#FFC23D'); this.hintObj = hint;
    let tells = [];
    let photoImg = null;
    const show = () => {
      const c = cards[idx]; answered = false; detectorUsedThisCard = false; usedTool = {};
      const ph = DD.makePhoto(S.scene, c, S.sign, Math.floor(Math.random() * 1e6));
      tells = ph.tells;
      // a decoded copy of the photo for the shatter effect
      photoImg = new Image(); photoImg.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ph.svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
      card.getAnimations().forEach((a) => a.cancel());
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
        <span class="muted" id="c2note" style="font-size:13px">Missing credentials alone don't prove a fake: many real phones don't add C2PA yet.</span>
        <div id="finds" aria-live="polite" style="display:flex;flex-direction:column;gap:4px"></div>`;
      if (DD.phone) DD.phoneGame.card(root, card, c);
      root.querySelector('#aitxt').textContent = 'Tap to scan. Detectors make mistakes.';
      root.querySelector('#needle').style.transform = 'rotate(0deg)';
      root.querySelector('#aicost').textContent = role === 'ANALYST' ? 'FREE ×1' : '−$50';
      bud(); t = 0; T = BASE_T * DD.timerMult();
      if (DD.settings.reader) DD.announce(`Evidence ${idx + 1}: ${c.claim}. ${c.c2pa ? 'Content credentials verified.' : 'No content credentials.'} ${c.exif ? 'Camera ' + c.exif + '.' : 'No camera model.'} ${c.issuer ? 'Auditor registered.' : 'Auditor not in registry.'}`);
      // lens reveals tells when near
      const photo = card.querySelector('#photo'), tl = card.querySelector('#tells');
      tl.innerHTML = tells.map((x, k) => `<div data-tell="${k}" style="position:absolute;left:${x.x - 16}px;top:${x.y - 16}px;width:32px;height:32px;border-radius:50%;border:2px solid #FF2E9A;box-shadow:0 0 10px #FF2E9A;opacity:0;transition:opacity .25s;pointer-events:none"><span class="orb" style="position:absolute;left:34px;top:6px;white-space:nowrap;font-size:8px;font-weight:700;background:#FF2E9A;color:#fff;padding:2px 5px">${x.label}</span></div>`).join('');
      photo.onpointermove = (e) => { const p = DD.local(e, photo); DD.$$('[data-tell]', tl).forEach((el, k) => { const d = Math.hypot(p.x - tells[k].x, p.y - tells[k].y); el.style.opacity = d < 55 ? '1' : '0'; }); };
      photo.onpointerdown = photo.onpointermove; // touch: clues show where the finger lands
      photo.onpointerleave = () => DD.$$('[data-tell]', tl).forEach((el) => { el.style.opacity = '0'; });
    };
    // the call's result: a pop over the photo, or on phones a slanted banner in the middle of it
    const say = (text, col) => { if (DD.phone) DD.phoneGame.verdict(root, deckEl, text, col, 34, 2000, 0.5, 0.36); else DD.pop(deckEl, 240, 60, text, col); };
    const answer = (ans) => {
      if (answered || done || DD.paused) return;
      answered = true; hint.hold(true);
      const c = cards[idx]; const right = (ans === 'real') === c.real;
      DD.stat('s3', right);
      if (ans === 'real') realExit(); else shatter(-1);
      if (right) {
        DD.audio.sfx('good'); hint.success();
        if (!c.real) { DD.addScore(400); if (DD.run.tokens.audit < 3) DD.run.tokens.audit++; say('FAKE SPOTTED +400', '#7CFF6B'); }
        else { DD.addScore(250); DD.addTrust(2); say('GENUINE ✓ +250', '#7CFF6B'); }
      } else {
        DD.audio.sfx('bad'); hint.miss(); DD.shake(deckEl);
        if (c.real) { DD.addHarm(1); DD.addTrust(-3); DD.run.memo.push('Stage 3: rejected genuine evidence from an honest supplier.'); say('IT WAS REAL · HONEST SUPPLIER HURT', '#FF2E9A'); }
        else { DD.addTrust(-6); DD.run.memo.push('Stage 3: accepted a staged or AI photo.'); say('IT WAS STAGED · ' + (c.tells.length ? c.tells.join(' + ').toUpperCase() : 'STOCK PHOTO'), '#FF2E9A'); }
      }
      setTimeout(() => { idx++; if (idx >= cards.length) finish(); else show(); }, DD.phone ? 1800 : 1300);
      // the drag cue comes back only once the result has been read
      setTimeout(() => hint.hold(false), DD.phone ? 2300 : 1400);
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
      // shards stay inside the card row: a clipping frame keeps them off the panels below
      const rr = deckEl.parentElement.getBoundingClientRect(), dr = deckEl.getBoundingClientRect(), k = dr.width / (deckEl.offsetWidth || dr.width);
      const clip = document.createElement('div'); clip.setAttribute('aria-hidden', 'true');
      const cl = (rr.left - dr.left) / k, ct = (rr.top - dr.top) / k;
      clip.style.cssText = `position:absolute;left:${cl}px;top:${ct}px;width:${rr.width / k}px;height:${rr.height / k}px;overflow:hidden;pointer-events:none;z-index:5`;
      box.style.left = (ox + drag - cl) + 'px'; box.style.top = (oy - ct) + 'px';
      clip.appendChild(box); deckEl.appendChild(clip);
      card.style.transition = 'none'; card.style.opacity = '0';
      setTimeout(() => clip.remove(), 1100);
    };
    /* A photo judged REAL does not break. Two exits:
       'file' (default): a VERIFIED stamp lands, then the card is filed away into the REAL side.
       'scan': a green scan line sweeps down and the photo dissolves upward into the evidence record.
       Preview the other with ?realexit=scan. */
    const REAL_EXIT = new URLSearchParams(location.search).get('realexit') || 'file';
    const realExit = () => {
      if (calm || !card.animate) { card.style.transition = 'transform .45s ease, opacity .45s ease'; card.style.transform = 'translateX(120px) scale(.8)'; card.style.opacity = '0'; return; }
      const from = card.style.transform && card.style.transform !== 'none' ? card.style.transform : 'translateX(0px)';
      card.style.transition = 'none';
      if (REAL_EXIT === 'scan') {
        const w = card.offsetWidth, h = card.offsetHeight, ox = card.offsetLeft, oy = card.offsetTop;
        const m = /translateX\((-?[\d.]+)px\)/.exec(from); const drag = m ? +m[1] : 0;
        const line = document.createElement('div'); line.setAttribute('aria-hidden', 'true');
        line.style.cssText = `position:absolute;left:${ox + drag - 8}px;top:${oy}px;width:${w + 16}px;height:3px;background:#C8FFBE;box-shadow:0 0 10px #7CFF6B,0 0 28px #7CFF6B;z-index:6;pointer-events:none`;
        deckEl.appendChild(line);
        line.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${h}px)`, opacity: 1, offset: 0.92 }, { transform: `translateY(${h}px)`, opacity: 0 }], { duration: 760, easing: 'ease-in-out', fill: 'forwards' });
        card.animate([{ transform: from, clipPath: 'inset(0 0 0 0)', filter: 'none' }, { transform: from, clipPath: 'inset(100% 0 0 0)', filter: 'brightness(1.4) saturate(.6) hue-rotate(40deg)' }], { duration: 700, easing: 'ease-in-out', fill: 'forwards' });
        for (let q = 0; q < 26; q++) {
          const f = q / 26, d = document.createElement('div');
          d.style.cssText = `position:absolute;left:${ox + drag + Math.random() * w}px;top:${oy + f * h}px;width:4px;height:4px;background:#7CFF6B;box-shadow:0 0 6px #7CFF6B;opacity:0;z-index:6;pointer-events:none`;
          deckEl.appendChild(d);
          d.animate([{ opacity: 0, transform: 'translateY(0)' }, { opacity: 1, offset: 0.15 }, { opacity: 0, transform: `translate(${((Math.random() - 0.5) * 30).toFixed(0)}px,${(-30 - Math.random() * 50).toFixed(0)}px)` }], { duration: 650, delay: f * 700, fill: 'forwards' });
          setTimeout(() => d.remove(), 1400);
        }
        setTimeout(() => line.remove(), 900);
        return;
      }
      const stamp = document.createElement('div'); stamp.setAttribute('aria-hidden', 'true');
      // phones: top-right corner of the photo, clear of the result banner in the middle
      stamp.style.cssText = `position:absolute;left:${DD.phone ? 76 : 50}%;top:${DD.phone ? 18 : 36}%;z-index:4;pointer-events:none`;
      stamp.innerHTML = `<div style="padding:6px 16px;border:3px solid #7CFF6B;outline:1px solid #7CFF6B;outline-offset:3px;border-radius:6px;background:rgba(8,36,18,.6);white-space:nowrap">${DD.neon('VERIFIED ✓', '#7CFF6B', '#fff', 30)}</div>`;
      card.appendChild(stamp);
      stamp.animate([{ transform: 'translate(-50%,-50%) rotate(-10deg) scale(2.2)', opacity: 0 }, { transform: 'translate(-50%,-50%) rotate(-10deg) scale(1)', opacity: 1 }], { duration: 180, easing: 'cubic-bezier(.5,0,.6,1.5)', fill: 'forwards' });
      const zone = root.querySelector('[data-ans="real"]'), zr = zone.getBoundingClientRect(), cr = card.getBoundingClientRect(), k = cr.width / (card.offsetWidth || cr.width);
      const dx = (zr.left + zr.width / 2 - (cr.left + cr.width / 2)) / k, dy = (zr.top + zr.height / 2 - (cr.top + cr.height / 2)) / k;
      card.animate([{ transform: from, opacity: 1 }, { transform: from, opacity: 1, offset: 0.4 }, { transform: `translate(${dx.toFixed(0)}px,${dy.toFixed(0)}px) scale(.16) rotate(8deg)`, opacity: 0 }], { duration: 950, easing: 'cubic-bezier(.6,0,.35,1)', fill: 'forwards' });
      zone.animate([{ boxShadow: 'inset 0 0 0 rgba(124,255,107,0)' }, { boxShadow: 'inset 0 0 70px rgba(124,255,107,.75)', offset: 0.8 }, { boxShadow: 'inset 0 0 0 rgba(124,255,107,0)' }], { duration: 1250 });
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
    // audit results stay on the photo, in solid boxes, until the card is decided
    let usedTool = {};
    const finding = (label, text, col) => {
      const f = root.querySelector('#finds'); if (!f) return;
      const nt = root.querySelector('#c2note'); if (nt) nt.remove();
      f.insertAdjacentHTML('beforeend', `<div class="finding" style="--c:${col}"><span class="orb">${label}</span><b>${DD.esc(text)}</b></div>`);
      DD.announce(label + ': ' + text);
    };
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
          finding('AI DETECTOR', `${p}% AI-likely (±20%). Detectors make mistakes.`, '#C9A6FF');
        }
      }
      if (k === 'rev' && !usedTool.rev && DD.spend(100, 'Reverse image search')) { usedTool.rev = true; finding('REVERSE IMAGE SEARCH', c.stock ? 'Same photo found in 3 other suppliers\' reports!' : c.real ? 'No copies found online' : 'No exact copies found', c.stock ? '#FF8ACB' : '#2EF2FF'); }
      if (k === 'int' && !usedTool.int && DD.spend(1000, 'Worker interview')) { usedTool.int = true; t = Math.min(T, t + 3); finding('WORKER INTERVIEW', c.real ? 'Workers confirm what the photo shows' : 'Workers say this scene was staged', '#FFC23D'); }
      bud();
    };
    DD.$$('[data-tool]', root).forEach((b) => b.onclick = () => tool(b.dataset.tool));
    if (DD.phone) DD.phoneGame.s3(root);
    this.key = (e) => {
      if (DD.overlayEl || done) return;
      const k = e.key.toLowerCase();
      if (e.key === 'ArrowLeft') answer('fake'); else if (e.key === 'ArrowRight') answer('real');
      else if (k === 'd') tool('ai'); else if (k === 'i') tool('rev'); else if (k === 'v') tool('int');
    };
    window.addEventListener('keydown', this.key);

    await DD.intro({ num: 3, step: 'AUDIT', title: 'REAL OR AI?', color: C, gesture: 'drag', cursor: 'lens', how: 'Suppliers send photos as proof. Drag each one left if it is fake or staged, right if it is real.',
      steps: ['Read the claim', 'Hover the lens for clues', 'Fake? Drag <b style="color:#FF8ACB">left</b>. Real? Drag <b style="color:#7CFF6B">right</b>'],
      tip: 'Keyboard: ← fake · → real.' });
    if (!root.isConnected) return;
    show();
    // screen guide: where the photo, the clues and the two answers are, before the clock starts
    await DD.screenGuide(root, {
      label: 'The card shows a supplier photo and its claim. Move the lens over the photo for clues. Drag the card left if fake or staged, right if real. Tools below cost budget.',
      foot: { x: root.offsetWidth / 2, y: deckEl.offsetTop + 12 },
      html: (R, tag, box) => {
        const ph = R('#photo'), tl = R('#tells') , cd = R('#card'), f = R('[data-ans="fake"]'), r = R('[data-ans="real"]'), ai = R('[data-tool="ai"]'), rv = R('[data-tool="rev"]'), iv = R('[data-tool="int"]'), bud = { x: rv.x, y: rv.y, w: iv.x + iv.w - rv.x, h: rv.h }, lk = R('#s3look'), tm = R('#hud-time-l');
        return `${box(ph, '#2EF2FF')}${tag(ph.x + ph.w / 2, ph.y + ph.h / 2 - 16, (DD.phone ? 'TOUCH THE PHOTO' : 'MOVE THE LENS OVER THE PHOTO') + '<br><small>hidden clues light up</small>', '#2EF2FF')}
        ${tag(cd.x + cd.w / 2, ph.y + ph.h + 8, 'THE SUPPLIER\'S CLAIM + PROOF LINES', '#FFC23D')}
        ${tag(f.x + f.w / 2, f.y + f.h / 2 + 46, '◂ FAKE OR STAGED<br><small>drag the card here</small>', '#FF2E9A')}
        ${tag(r.x + r.w / 2, r.y + r.h / 2 + 46, 'REAL ▸<br><small>drag the card here</small>', '#7CFF6B')}
        ${box(ai, '#C9A6FF')}${tag(ai.x + ai.w / 2, ai.y - 30, 'AI SCAN · CAN BE WRONG', '#C9A6FF')}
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
      if (t >= T) { answered = true; DD.stat('s3', false); DD.addTrust(-3); DD.audio.sfx('bad'); say('TIME · NO DECISION', '#FFC23D'); setTimeout(() => { idx++; if (idx >= cards.length) finish(); else show(); }, 900); }
    });
  },
  unmount() { if (this.stop) this.stop(); if (this.hintObj) this.hintObj.destroy(); window.removeEventListener('keydown', this.key); }
};
