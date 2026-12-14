/* Stage 4 · Border control + The Exposé boss. */
DD.screens.stage4 = {
  title: 'Stage 4, border', cursor: 'stamp', music: 's4',
  async mount(root) {
    this.stop = null;
    const pack = DD.pack(); const S = pack.s4; const C = '#FF2E9A';
    const ships = S.ships.slice(0, DD.state.mode === 'analyst' ? 5 : 4); const analyst = DD.state.mode === 'analyst';
    const inspector = DD.ROLES[DD.player.role].name === 'INSPECTOR';
    let idx = 0, t = 0, T = 15, done = false, decided = false, moreBought = false, boss = false;
    const statusCol = { valid: '#7CFF6B', revoked: '#FF2E9A', unknown: '#FFC23D' };
    root.innerHTML = `${DD.hudHTML({ num: 4, title: 'BORDER CONTROL', sub: pack.name.toLowerCase().replace(/^./, (c) => c.toUpperCase()) + ' pack · shipment <span id="sn">1</span>/' + ships.length, color: C })}
    <div id="wild" style="position:relative;overflow:hidden;height:32px;background:rgba(30,20,8,.85);border:2px solid #FFC23D;box-shadow:0 0 14px rgba(255,194,61,.35);display:flex;align-items:center">
      <span class="orb" style="position:relative;z-index:1;flex-shrink:0;align-self:stretch;display:flex;align-items:center;font-size:11px;font-weight:900;letter-spacing:1px;color:#0D0A30;background:#FFC23D;padding:0 12px">⚠ WILDCARD</span>
      <span id="wtxt" style="font-size:16px;font-weight:700;letter-spacing:.3px;color:#FFF2CC;padding-left:14px;white-space:nowrap"></span></div>
    <div style="position:relative;display:flex;flex-grow:1;min-height:0">
      <div class="play" id="dos" style="position:relative;flex-grow:1;display:grid;grid-template-columns:1fr 232px 1fr;grid-template-rows:auto auto auto;align-content:center;gap:14px 18px;padding:4px"></div>
      <div id="deskc" style="position:absolute;left:50%;top:0;bottom:0;transform:translateX(-50%);width:224px;display:flex;flex-direction:column;justify-content:center;gap:8px;z-index:3">
        <span class="orb" style="align-self:center;font-size:9px;font-weight:700;letter-spacing:1px;color:#0D0A30;background:#FF8ACB;padding:4px 8px;border-radius:10px;box-shadow:0 0 12px #FF8ACB" id="holdhint">${DD.settings.tap ? '▼ CLICK TO STAMP' : '▼ HOLD TO STAMP'}</span>
        <button class="btn lime decbtn" data-dec="release" style="display:flex;align-items:center;gap:10px;padding:14px 14px;font-size:15px;justify-content:center"><svg width="38" height="38" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20" fill="rgba(124,255,107,.12)" stroke="rgba(124,255,107,.3)" stroke-width="3"/><path d="M18.6 8.6a3.4 3.4 0 0 1 6.8 0c0 3-1.8 5.2-1.8 10.4h-3.2c0-5.2-1.8-7.4-1.8-10.4z" fill="#7CFF6B"/><rect x="14" y="19.6" width="16" height="3.6" rx="1.2" fill="#7CFF6B"/><rect x="11.5" y="23.8" width="21" height="6.4" rx="1.4" fill="#7CFF6B"/><rect x="10" y="32.4" width="24" height="2.6" rx="1.3" fill="#7CFF6B" opacity=".7"/><circle class="ring" cx="22" cy="22" r="20" fill="none" stroke="#7CFF6B" stroke-width="3" stroke-dasharray="126" stroke-dashoffset="126" transform="rotate(-90 22 22)"/></svg>RELEASE<span class="kbd">R</span></button>
        ${analyst ? `<button class="btn amber decbtn" data-dec="conditional" style="display:flex;align-items:center;gap:10px;padding:10px 12px;font-size:10px"><svg width="28" height="28" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20" fill="rgba(255,194,61,.12)" stroke="rgba(255,194,61,.3)" stroke-width="3"/><path d="M18.6 8.6a3.4 3.4 0 0 1 6.8 0c0 3-1.8 5.2-1.8 10.4h-3.2c0-5.2-1.8-7.4-1.8-10.4z" fill="#FFC23D"/><rect x="14" y="19.6" width="16" height="3.6" rx="1.2" fill="#FFC23D"/><rect x="11.5" y="23.8" width="21" height="6.4" rx="1.4" fill="#FFC23D"/><rect x="10" y="32.4" width="24" height="2.6" rx="1.3" fill="#FFC23D" opacity=".7"/><circle class="ring" cx="22" cy="22" r="20" fill="none" stroke="#FFC23D" stroke-width="3" stroke-dasharray="126" stroke-dashoffset="126" transform="rotate(-90 22 22)"/></svg>CONDITIONAL RELEASE<span class="kbd">C</span></button>` : ''}
        <button class="btn pink decbtn" data-dec="detain" style="display:flex;align-items:center;gap:10px;padding:14px 14px;font-size:15px;justify-content:center"><svg width="38" height="38" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20" fill="rgba(255,46,154,.12)" stroke="rgba(255,46,154,.3)" stroke-width="3"/><path d="M18.6 8.6a3.4 3.4 0 0 1 6.8 0c0 3-1.8 5.2-1.8 10.4h-3.2c0-5.2-1.8-7.4-1.8-10.4z" fill="#FF2E9A"/><rect x="14" y="19.6" width="16" height="3.6" rx="1.2" fill="#FF2E9A"/><rect x="11.5" y="23.8" width="21" height="6.4" rx="1.4" fill="#FF2E9A"/><rect x="10" y="32.4" width="24" height="2.6" rx="1.3" fill="#FF2E9A" opacity=".7"/><circle class="ring" cx="22" cy="22" r="20" fill="none" stroke="#FF2E9A" stroke-width="3" stroke-dasharray="126" stroke-dashoffset="126" transform="rotate(-90 22 22)"/></svg>DETAIN<span class="kbd">D</span></button>
        <button class="btn" data-more style="padding:9px 12px;font-size:10px;display:flex;justify-content:space-between"><span>MORE EVIDENCE<span class="kbd">E</span></span><span style="color:var(--amber)">−$300</span></button>
        <div class="glass" style="padding:8px 10px;display:flex;flex-direction:column;gap:6px;border-color:rgba(161,92,255,.6)">
          <span class="lbl" style="color:var(--violet);font-size:8px;letter-spacing:1px">EVIDENCE FROM STAGES 1–3 · CLICK TO USE</span>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px" id="tok"></div>
        </div>
      </div>
    </div>
    <div class="glass" style="display:flex;align-items:center;gap:12px;padding:8px 12px;border-color:rgba(255,46,154,.7)">
      <div style="position:relative;flex-shrink:0;width:62px;height:54px;margin-top:-24px;animation:pulse 2s ease-in-out infinite">${DD.screens.stage4.bossSVG(62, 54)}<span class="orb blink" style="position:absolute;left:-4px;top:-2px;font-size:7px;font-weight:900;color:#fff;background:#FF3D5A;padding:2px 4px">● LIVE</span></div>
      <div style="flex-shrink:0;display:flex;flex-direction:column;line-height:1"><span class="lbl" style="color:#FF5AB4;font-size:8px">BOSS INCOMING</span><span class="tilt" style="font-size:20px;color:#FFD0EA;text-shadow:0 0 6px #FF2E9A,0 0 16px #FF2E9A">THE EXPOSÉ</span></div>
      <div style="flex-grow:1;height:8px;background:rgba(255,46,154,.15);border-radius:4px"><div id="exp" style="height:100%;width:0%;border-radius:4px;background:linear-gradient(90deg,#A15CFF,#FF2E9A);box-shadow:0 0 12px #FF2E9A;transition:width .4s"></div></div>
      <span id="expl" style="flex-shrink:0;font-size:14px">the reporter is watching</span>
    </div>`;
    DD.bindHud(root); DD.updateHud();
    const dos = root.querySelector('#dos');
    const used = {};
    const drawTokens = () => {
      const tk = root.querySelector('#tok'); const R = DD.run.tokens;
      tk.innerHTML = [['sat', 'SATELLITE', '#7CFF6B'], ['sensor', 'SENSOR', '#2EF2FF'], ['audit', 'AUDIT', '#FFC23D']].map(([k, l, c]) => `<button data-tok="${k}" ${R[k] < 1 ? 'disabled' : ''} aria-label="Use ${l} evidence, ${R[k]} left" style="display:flex;flex-direction:column;align-items:center;gap:1px;opacity:${R[k] < 1 ? 0.35 : 1}"><svg width="38" height="33" viewBox="0 0 120 104"><polygon points="${DD.HEX}" fill="${c}26" stroke="${c}" stroke-width="6"/><text x="60" y="66" text-anchor="middle" fill="${c}" font-family="Orbitron" font-size="36">×${R[k]}</text></svg><span style="font-size:11px">${l}</span></button>`).join('');
      DD.$$('[data-tok]', tk).forEach((b) => b.onclick = () => useToken(b.dataset.tok));
    };
    const draw = () => {
      const s = ships[idx]; const sea = S.transport === 'sea' && !/TRUCK/.test(s.carrier);
      root.querySelector('#sn').textContent = idx + 1;
      root.querySelector('#wtxt').textContent = idx >= 2 ? 'REGULATION UPDATE · a revoked credential now means automatic DETAIN' : 'BREAKING · a reporter is asking questions about this supply chain';
      dos.innerHTML = `
      <div style="position:relative;transform:rotate(-1.5deg);display:flex;flex-direction:column;gap:4px">
        <span class="orb" style="align-self:flex-start;font-size:8px;letter-spacing:2px;color:#0D0A30;background:#FF8A3D;padding:3px 8px;box-shadow:0 0 10px #FF8A3D">BILL OF LADING</span>
        <svg width="100%" height="128" viewBox="0 0 320 132" role="img" aria-label="${s.goods}, ${s.qty}, ${s.carrier}">
          <polygon points="10,18 290,18 310,6 30,6" fill="#FFB27A"/><polygon points="290,18 310,6 310,112 290,124" fill="#9C3F16"/><rect x="10" y="18" width="280" height="106" fill="#E0763A" stroke="#FFD2B0" stroke-width="1.5"/>
          <g stroke="#A8461A" stroke-width="3" opacity=".55"><path d="M26 22v98M40 22v98M54 22v98M68 22v98M82 22v98M96 22v98M110 22v98M124 22v98M138 22v98M152 22v98M166 22v98M180 22v98M194 22v98"/></g>
          <rect x="206" y="22" width="80" height="98" fill="none" stroke="#7A3010" stroke-width="2"/><path d="M246 22v98M224 30v82M268 30v82" stroke="#7A3010" stroke-width="3"/>
          <rect x="240" y="66" width="12" height="8" fill="#FFE14D"/><circle cx="259" cy="98" r="4" fill="#FFE14D"/><path d="M246 74 C 246 86, 254 90, 258 96" stroke="#FFE14D" stroke-width="2" fill="none"/>
          <text x="22" y="50" fill="#FFF3E6" font-family="Orbitron" font-size="13" font-weight="900">${DD.esc(s.goods)}</text>
          <text x="22" y="74" fill="#FFF3E6" font-family="Orbitron" font-size="18" font-weight="900">${DD.esc(s.qty)}</text>
          <text x="22" y="96" fill="#FFE3CC" font-family="Orbitron" font-size="8.5">${DD.esc(s.carrier)}</text>
          <text x="22" y="112" fill="#FFE3CC" font-family="Orbitron" font-size="8.5">FROM · ${DD.esc(s.origin)}</text></svg>
        <div id="v-origin"></div>
      </div>
      <div style="position:relative;transform:rotate(1.5deg);align-self:start;background:linear-gradient(160deg,rgba(40,20,70,.95),rgba(18,14,58,.95));border:1px solid ${statusCol[s.cred.status]};border-radius:12px;box-shadow:0 0 20px ${statusCol[s.cred.status]}55;padding:18px 12px 10px;display:flex;flex-direction:column;gap:8px">
        <div aria-hidden="true" style="position:absolute;left:50%;top:-10px;transform:translateX(-50%);width:34px;height:16px;border:2px solid #C9D4FF;border-radius:4px;background:#1E1250"></div>
        <span class="lbl" style="color:#FF5AB4;font-size:8px">VERIFIABLE CREDENTIAL</span>
        <span style="font-size:16px;font-weight:700;line-height:1.05">${DD.esc(s.cred.name)}</span>
        <span class="muted" style="font-size:13px;line-height:1.05">${DD.esc(s.cred.issuer)}</span>
        <div style="display:flex;align-items:center;gap:6px;font-family:Orbitron,sans-serif;font-size:8px">
          <span style="border:1px solid ${s.cred.status === 'unknown' ? '#FFC23D' : '#7CFF6B'};color:${s.cred.status === 'unknown' ? '#FFC23D' : '#7CFF6B'};padding:3px 5px">ISSUER ${s.cred.status === 'unknown' ? '?' : '✓'}</span>
          <span style="border:1px solid #7CFF6B;color:#7CFF6B;padding:3px 5px">SIGNATURE ✓</span>
          <span style="background:${statusCol[s.cred.status]};color:#0D0A30;font-weight:700;padding:3px 6px;box-shadow:0 0 10px ${statusCol[s.cred.status]}">${s.cred.status.toUpperCase()}</span></div>
        <div id="v-audit"></div>
      </div>
      <div style="position:relative;transform:rotate(-1deg);display:flex;gap:12px;align-items:center;background:rgba(18,14,58,.6);border:1px solid rgba(255,194,61,.6);border-radius:10px;padding:10px 12px">
        <svg width="96" height="96" viewBox="0 0 104 104" aria-hidden="true" style="flex-shrink:0;filter:drop-shadow(0 0 6px #FFC23D)"><circle cx="52" cy="52" r="48" fill="#1A1440" stroke="#FFC23D" stroke-width="3"/><circle cx="52" cy="52" r="38" fill="none" stroke="#FFC23D" stroke-width="1.5" stroke-dasharray="4 4"/><g stroke="#FFC23D" stroke-width="3" stroke-linecap="round" style="transform-origin:52px 52px;animation:spin 12s linear infinite"><path d="M52 14v14M52 76v14M14 52h14M76 52h14M25 25l10 10M69 69l10 10M79 25l-10 10M25 79l10-10"/></g><circle cx="52" cy="52" r="20" fill="#2A1E10" stroke="#FFE08A" stroke-width="3"/><text x="52" y="58" text-anchor="middle" fill="#FFE08A" font-family="Orbitron" font-size="15" font-weight="900">ZK</text></svg>
        <div style="display:flex;flex-direction:column;gap:4px;min-width:0"><span class="lbl" style="color:var(--amber);font-size:8px">ZERO-KNOWLEDGE PROOF</span><span style="font-size:15px;line-height:1.1">"${DD.esc(s.zk.claim)}"</span>
        <span class="orb" style="font-size:10px;font-weight:700;color:${s.zk.ok === true ? '#7CFF6B' : s.zk.ok === false ? '#FF2E9A' : '#FFC23D'}">${s.zk.ok === true ? 'PROVEN ✓' : s.zk.ok === false ? 'PROOF FAILED ✗' : 'NO PROOF SUPPLIED'}</span><span class="muted" style="font-size:12px">private data stays locked</span></div>
      </div>
      <div style="position:relative;transform:rotate(2deg);display:flex;gap:12px;align-items:center;background:rgba(6,32,56,.75);border:1px solid rgba(46,242,208,.6);border-radius:10px;padding:10px 12px">
        <svg width="96" height="96" viewBox="0 0 104 104" aria-hidden="true" style="flex-shrink:0"><circle cx="52" cy="52" r="48" fill="#041A2E" stroke="#2EF2D0" stroke-width="2"/><circle cx="52" cy="52" r="32" fill="none" stroke="rgba(46,242,208,.35)"/><circle cx="52" cy="52" r="16" fill="none" stroke="rgba(46,242,208,.35)"/>
          <g style="transform-origin:52px 52px;animation:spin 3s linear infinite"><path d="M52 52 L52 4 A48 48 0 0 1 94 28 Z" fill="rgba(46,242,208,.3)"/></g>
          <path d="M18 76 L34 64 L44 60" stroke="#2EF2D0" stroke-width="2.4" fill="none"/>${s.track.gap > 0 ? '<path d="M44 60 L66 36" stroke="#FF2E9A" stroke-width="2.4" stroke-dasharray="3 4" fill="none"/>' : '<path d="M44 60 L66 36" stroke="#2EF2D0" stroke-width="2.4" fill="none"/>'}<path d="M66 36 L84 26" stroke="#2EF2D0" stroke-width="2.4" fill="none"/><circle cx="84" cy="26" r="3.5" fill="#E6FDFF"/></svg>
        <div style="display:flex;flex-direction:column;gap:4px;min-width:0"><span class="lbl" style="color:#2EF2D0;font-size:8px">${sea ? 'SHIP TRACKING (AIS)' : 'TRUCK GPS'} RADAR</span>
        <span class="tilt" style="font-size:22px;line-height:1;color:${s.track.gap > 4 ? '#FFC6E4' : '#D6FDFF'};text-shadow:0 0 6px ${s.track.gap > 4 ? '#FF2E9A' : '#2EF2FF'}">${s.track.gap ? s.track.gap + ' HOURS DARK' : 'NO GAPS'}</span>
        <span style="font-size:13px;line-height:1.1;color:#C9D4FF">${DD.esc(s.track.note)}</span><div id="v-log"></div></div>
      </div>
      <div id="morebox" style="grid-column:1 / 2;grid-row:3"></div>`;
      if (DD.phone) DD.phoneGame.dossier(root, s, sea, idx);
      decided = false; moreBought = false; t = 0;
      T = (15 + (inspector ? 2 : 0)) * DD.timerMult();
      drawTokens();
      if (DD.settings.reader) DD.announce(`Shipment ${idx + 1}: ${s.goods}, ${s.qty}. Credential ${s.cred.status}. Proof ${s.zk.ok === true ? 'proven' : s.zk.ok === false ? 'failed' : 'missing'}. ${s.track.gap} hours dark.`);
    };
    const useToken = (k) => {
      if (decided || DD.run.tokens[k] < 1 || used[idx + k]) return;
      DD.run.tokens[k]--; used[idx + k] = true; DD.audio.sfx('coin');
      const s = ships[idx];
      const map = { sat: ['v-origin', s.origin_ok, 'SATELLITE CHECK OF ORIGIN'], sensor: ['v-log', s.log_ok, 'SENSOR LOG CHECK'], audit: ['v-audit', s.audit_ok, 'SUPPLIER AUDIT CHECK'] }[k];
      const el = root.querySelector('#' + map[0]);
      if (el) el.innerHTML = `<span class="orb" style="display:inline-block;margin-top:2px;font-size:8px;font-weight:700;padding:3px 6px;color:#0D0A30;background:${map[1] ? '#7CFF6B' : '#FF2E9A'}">${map[2]} · ${map[1] ? 'OK ✓' : 'FAILED ✗'}</span>`;
      drawTokens();
    };
    const more = () => {
      if (decided || moreBought) return;
      const s = ships[idx];
      if (!DD.spend(300, 'More evidence')) return;
      moreBought = true;
      root.querySelector('#morebox').innerHTML = `<div class="glass" style="padding:8px 12px;border-color:#FFC23D;font-size:14px;max-width:520px;box-shadow:0 0 18px rgba(255,194,61,.4)"><span class="lbl" style="color:#FFC23D;font-size:8px">EXTRA EVIDENCE</span><br>${DD.esc(s.more || 'Nothing new: the records match what you already see.')}</div>`;
    };
    const stampAnim = (dec) => {
      const col = dec === 'release' ? '#7CFF6B' : dec === 'detain' ? '#FF2E9A' : '#FFC23D';
      const word = dec === 'release' ? 'RELEASED' : dec === 'detain' ? 'DETAINED' : 'ON HOLD';
      const wrap = document.createElement('div');
      wrap.style.cssText = 'position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);z-index:10;display:flex;flex-direction:column;align-items:center;pointer-events:none';
      wrap.innerHTML = `<svg width="110" height="130" viewBox="0 0 160 190" style="filter:drop-shadow(0 0 5px ${col});transition:transform .22s cubic-bezier(.5,0,.3,1);transform:translateY(-60px)"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M66 26 C66 8 94 8 94 26 C94 46 87 62 87 104 L73 104 C73 62 66 46 66 26 Z" stroke="#FFC23D" stroke-width="3"/><path d="M64 104 H96 Q100 104 100 108 V116 H60 V108 Q60 104 64 104 Z" stroke="#FFC23D" stroke-width="2.6"/><rect x="36" y="116" width="88" height="34" rx="7" stroke="${col}" stroke-width="3"/><rect x="28" y="150" width="104" height="16" rx="8" stroke="${col}" stroke-width="3"/><path d="M16 176h128" stroke="${col}" stroke-width="2.4"/></g></svg>
        <div style="margin-top:-8px;opacity:0;transition:opacity .3s .2s;transform:rotate(${DD.rand(-8, 6)}deg);display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 14px;border:3px solid ${col};outline:1px solid ${col};outline-offset:4px;border-radius:6px;background:rgba(20,8,40,.7)">
        <span class="orb" style="font-size:8px;letter-spacing:2px;color:${col}">PORT OF ENTRY · ${DD.esc(DD.player.name)}</span>${DD.neon(word, col, '#fff', 40)}</div>`;
      dos.appendChild(wrap);
      requestAnimationFrame(() => { wrap.firstElementChild.style.transform = 'translateY(0)'; wrap.lastElementChild.style.opacity = '1'; });
      DD.audio.sfx('stamp'); if (dec === 'detain') DD.shake(dos);
      setTimeout(() => impact(dec), 200);
    };
    // the verdict sits above the dossier (outside it, so the next shipment does not wipe it) and fades slowly
    const verdict = (text, col, size) => {
      const host = dos.parentElement;
      if (!DD.phone) { DD.pop(host, host.clientWidth / 2, 26, text, col, size || 26, 2600); return; }
      const hr = host.getBoundingClientRect(), dr = dos.getBoundingClientRect(), z = hr.width / host.offsetWidth || 1;
      // slanted, over the left-hand containers, so the stamp in the middle stays visible; wraps between words only
      const e = document.createElement('div'), sz = Math.min(38, Math.max(28, (size || 26) + 2));
      e.className = 'pop pverdict';
      e.style.left = Math.round((dr.left - hr.left) / z + 200) + 'px'; e.style.top = Math.round((dr.top - hr.top) / z + 34) + 'px';
      e.style.animationDuration = '3200ms'; e.style.borderColor = col; e.style.boxShadow = `0 0 26px ${col}`;
      e.innerHTML = String(text).split(' ').map((w) => DD.neon(w, col, '#fff', sz)).join('');
      host.appendChild(e); setTimeout(() => e.remove(), 3300);
    };
    // a different landing for each call: RELEASE opens outward in green rings and sparks,
    // DETAIN slams down with a red flash, hazard tape and a padlock
    const impact = (dec) => {
      if (DD.settings.motion || matchMedia('(prefers-reduced-motion: reduce)').matches || !dos.animate) return;
      const fx = document.createElement('div'); fx.setAttribute('aria-hidden', 'true');
      fx.style.cssText = 'position:absolute;left:50%;top:42%;width:0;height:0;z-index:9;pointer-events:none';
      dos.appendChild(fx);
      if (dec === 'detain') {
        const flash = document.createElement('div');
        flash.style.cssText = 'position:absolute;inset:0;z-index:8;pointer-events:none;background:radial-gradient(ellipse at 50% 42%,rgba(255,46,154,0) 20%,rgba(255,46,154,.45) 100%)';
        dos.appendChild(flash); flash.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease-out', fill: 'forwards' });
        setTimeout(() => flash.remove(), 800);
        fx.innerHTML = `<div class="tape" style="top:58px"></div><div class="tape" style="top:-70px;transform:translateX(-50%) rotate(5deg)"></div>
          <svg width="46" height="54" viewBox="0 0 46 54" style="position:absolute;left:58px;top:-96px;filter:drop-shadow(0 0 6px #FF2E9A)"><path d="M12 24 V16 a11 11 0 0 1 22 0 V24" fill="none" stroke="#FFD0EA" stroke-width="5"/><rect x="5" y="23" width="36" height="28" rx="5" fill="#FF2E9A"/><circle cx="23" cy="35" r="4" fill="#2A0820"/><rect x="21" y="36" width="4" height="9" fill="#2A0820"/></svg>`;
        DD.$$('.tape', fx).forEach((t, i) => t.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 260, delay: i * 90, easing: 'ease-out', fill: 'both' }));
        fx.lastElementChild.animate([{ transform: 'translateY(-50px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1, offset: 0.6 }, { transform: 'translateY(-6px)', offset: 0.8 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 480, delay: 200, easing: 'ease-in', fill: 'both' });
        fx.animate([{ opacity: 1 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1500, fill: 'forwards' });
      } else {
        const col = dec === 'release' ? '#7CFF6B' : '#FFC23D';
        for (let k = 0; k < 3; k++) { const ring = document.createElement('div'); ring.style.cssText = `position:absolute;left:-40px;top:-40px;width:80px;height:80px;border-radius:50%;border:3px solid ${col};box-shadow:0 0 16px ${col}`; fx.appendChild(ring); ring.animate([{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(4.2)', opacity: 0 }], { duration: 900, delay: k * 160, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' }); }
        if (dec === 'release') for (let k = 0; k < 18; k++) {
          const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6, d = 90 + Math.random() * 110, s = document.createElement('div');
          const sc = k % 3 ? '#7CFF6B' : '#2EF2FF';
          s.style.cssText = `position:absolute;left:-3px;top:-3px;width:6px;height:${(6 + Math.random() * 8).toFixed(0)}px;border-radius:2px;background:${sc};box-shadow:0 0 8px ${sc}`;
          fx.appendChild(s);
          s.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${(Math.cos(a) * d).toFixed(0)}px,${(Math.sin(a) * d + 60).toFixed(0)}px) rotate(${(Math.random() * 540).toFixed(0)}deg)`, opacity: 0 }], { duration: 900 + Math.random() * 400, easing: 'cubic-bezier(.2,.8,.4,1)', fill: 'forwards' });
        }
      }
      setTimeout(() => fx.remove(), 1600);
    };
    const decide = (dec) => {
      if (decided || done || DD.paused) return;
      decided = true; const s = ships[idx];
      stampAnim(dec);
      if (DD.phone) DD.phoneGame.stamped(root, idx, dec);
      let right;
      if (dec === 'conditional') right = s.answer === 'release' || !!s.cond;
      else right = dec === s.answer;
      DD.stat('s4', right);
      const ambiguous = s.zk.ok === null || (s.track.gap > 2 && s.track.gap < 8);
      if (right) {
        DD.addScore(400 + (moreBought && ambiguous ? 150 : 0) + Math.round(Math.max(0, 1 - t / T) * 150)); DD.addTrust(3); DD.audio.sfx('good');
        verdict('CORRECT CALL ✓', '#7CFF6B', 40);
      } else {
        DD.audio.sfx('bad');
        if (s.answer === 'detain') { DD.addTrust(-8); DD.run.expose += 30; DD.run.memo.push(`Stage 4: released ${s.goods} that should have been detained (${s.why})`); verdict('RISKY RELEASE · ' + (DD.phone ? s.why.toUpperCase() : s.why.toUpperCase().slice(0, 40)), '#FF2E9A'); }
        else { DD.addHarm(1); DD.addTrust(-3); DD.run.memo.push(`Stage 4: detained a legitimate ${s.goods} shipment.`); verdict('HONEST SHIPMENT BLOCKED', '#FF2E9A', 30); }
      }
      DD.run.expose += 8;
      root.querySelector('#exp').style.width = Math.min(100, DD.run.expose) + '%';
      root.querySelector('#expl').textContent = Math.min(100, DD.run.expose) + '% · the reporter is closing in';
      setTimeout(() => { idx++; if (idx >= ships.length) startBoss(); else draw(); }, DD.phone ? 2500 : 1800);
    };
    // hold-to-stamp
    DD.$$('[data-dec]', root).forEach((b) => {
      const ring = b.querySelector('.ring'); let raf = null, t0 = 0;
      const cancel = () => { cancelAnimationFrame(raf); raf = null; ring.style.strokeDashoffset = 126; };
      b.addEventListener('pointerdown', (e) => {
        if (DD.settings.tap) { decide(b.dataset.dec); return; }
        e.preventDefault(); t0 = performance.now();
        const step = () => { const p = Math.min(1, (performance.now() - t0) / 400); ring.style.strokeDashoffset = 126 * (1 - p); if (p >= 1) { cancel(); decide(b.dataset.dec); } else raf = requestAnimationFrame(step); };
        raf = requestAnimationFrame(step);
      });
      b.addEventListener('pointerup', cancel); b.addEventListener('pointerleave', cancel);
      b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); decide(b.dataset.dec); } });
    });
    root.querySelector('[data-more]').onclick = more;
    if (DD.phone) DD.phoneGame.s4(root, ships.length);
    const keyHeld = {};
    this.key = (e) => {
      if (DD.overlayEl || done || boss) return;
      const k = e.key.toLowerCase();
      const dec = { r: 'release', d: 'detain', c: analyst ? 'conditional' : null }[k];
      if (dec) { if (DD.settings.tap) decide(dec); else if (!keyHeld[k]) keyHeld[k] = setTimeout(() => decide(dec), 400); }
      if (k === 'e') more();
    };
    this.keyup = (e) => { const k = e.key.toLowerCase(); if (keyHeld[k]) { clearTimeout(keyHeld[k]); keyHeld[k] = null; } };
    window.addEventListener('keydown', this.key); window.addEventListener('keyup', this.keyup);

    const startBoss = () => {
      boss = true; DD.run.boss = true; DD.audio.sfx('boss'); DD.audio.music.play('boss');
      const qs = pack.boss.map((q) => { const order = DD.shuffle([0, 1, 2]); return { q: q.q, a: order.map((i) => q.a[i]), c: order.indexOf(q.c) }; });
      let qi = 0, bt = 0, answeredQ = false;
      const BT = 10 * DD.timerMult();
      const ov = DD.overlay('', { label: 'Boss: The Exposé' });
      const drawQ = () => {
        const q = qs[qi]; answeredQ = false; bt = 0;
        ov.innerHTML = DD.phone ? DD.phoneGame.question(q, qi, qs.length) : `<div class="glass panel" style="width:640px;border-color:#FF2E9A;box-shadow:0 0 30px rgba(255,46,154,.4)">
          <div style="display:flex;align-items:center;gap:14px"><div style="position:relative">${DD.screens.stage4.bossSVG(90, 78)}<span class="orb blink" style="position:absolute;left:-4px;top:-2px;font-size:8px;font-weight:900;color:#fff;background:#FF3D5A;padding:2px 5px">● LIVE</span></div>
          <div style="display:flex;flex-direction:column;gap:2px"><span class="lbl" style="color:#FF5AB4;font-size:9px">BOSS · QUESTION ${qi + 1} / ${qs.length}</span>${DD.neon('THE EXPOSÉ', '#FF2E9A', '#FFD0EA', 34)}<span class="muted" style="font-size:14px">An investigative reporter wants answers about your supply chain.</span></div></div>
          <div style="height:6px;background:rgba(255,194,61,.15);border-radius:3px"><div id="bq" style="height:100%;width:100%;background:#FFC23D;border-radius:3px"></div></div>
          <p style="margin:0;font-size:22px;font-weight:700;line-height:1.2">"${DD.esc(q.q)}"</p>
          <div style="display:flex;flex-direction:column;gap:8px">${q.a.map((a, i) => `<button class="btn" data-a="${i}" style="text-align:left;font-family:Rajdhani,sans-serif;font-size:17px;font-weight:600;letter-spacing:0;padding:10px 14px">${'ABC'[i]} · ${DD.esc(a)}<span class="kbd">${i + 1}</span></button>`).join('')}</div></div>`;
        DD.$$('[data-a]', ov).forEach((b) => b.onclick = () => pickA(+b.dataset.a));
        DD.caption('[reporter] ' + q.q);
      };
      const pickA = (i) => {
        if (answeredQ) return; answeredQ = true;
        const q = qs[qi]; const right = i === q.c; DD.stat('boss', right);
        DD.$$('[data-a]', ov).forEach((b, k) => { b.style.borderColor = k === q.c ? '#7CFF6B' : (k === i ? '#FF2E9A' : 'rgba(46,242,255,.3)'); b.style.background = k === q.c ? 'rgba(124,255,107,.15)' : 'transparent'; });
        if (right) { DD.addScore(300); DD.audio.sfx('good'); } else { DD.addTrust(-5); DD.audio.sfx('bad'); DD.run.memo.push('Boss: struggled with "' + q.q + '"'); }
        setTimeout(() => { qi++; if (qi >= qs.length) { done = true; DD.closeOverlay(); DD.go('results'); } else drawQ(); }, 1100);
      };
      this.bossKey = (e) => { if (/^[1-3]$/.test(e.key)) pickA(+e.key - 1); };
      window.addEventListener('keydown', this.bossKey);
      drawQ();
      this.stop && this.stop();
      this.stop = DD.loop((dt) => {
        if (answeredQ || done || !isFinite(BT)) return;
        bt += dt; const b = ov.querySelector('#bq'); if (b) b.style.width = Math.max(0, 1 - bt / BT) * 100 + '%';
        if (bt >= BT) { pickA(-1); }
      });
    };

    await DD.intro({ num: 4, step: 'BORDER', title: 'BORDER CONTROL', color: C, gesture: 'hold', cursor: 'stamp', how: 'Read each dossier, then hold RELEASE or DETAIN to stamp it.',
      steps: ['Read the dossier', 'Unsure? Spend a token', 'Hold <b style="color:#7CFF6B">RELEASE</b> or <b style="color:#FF8ACB">DETAIN</b>'],
      tip: `Then: ${pack.boss.length} reporter questions.` });
    if (!root.isConnected) return;
    draw();
    // screen guide: what each dossier card proves, where to stamp, before the clock starts
    await DD.screenGuide(root, {
      label: 'Left and right cards are the shipment dossier: bill of lading, digital credential, zero-knowledge proof and tracking. Hold release or detain in the centre. The wildcard bar at the top shows breaking news or a new rule. Evidence tokens from earlier stages help. A reporter questions you at the end.',
      foot: { x: root.offsetWidth * 0.74, y: root.offsetHeight - 43 },
      html: DD.phone ? (R, tag, box) => DD.phoneGame.guide4(R, tag, box, root) : (R, tag, box) => {
        const k = [...dos.children].slice(0, 4).map(R), rl = R('[data-dec="release"]'), dt = R('[data-dec="detain"]'), tk = R(root.querySelector('#tok').parentElement), ex = R('#exp'), wl = R('#wild'), tm = R('#hud-time-l');
        const at = (c, text, col) => tag(c.x + c.w / 2, c.y + c.h - 12, text, col);
        return `${at(k[0], 'WHAT IS SHIPPED, AND FROM WHERE', '#FF8A3D')}
        ${at(k[1], 'DIGITAL CERTIFICATE<br><small>valid · revoked · unknown issuer</small>', '#FF8ACB')}
        ${at(k[2], 'PROVES A CLAIM<br><small>without showing private data</small>', '#FFC23D')}
        ${at(k[3], 'TRACKING<br><small>hours dark = hidden stops?</small>', '#2EF2D0')}
        ${box({ x: rl.x, y: rl.y, w: rl.w, h: dt.y + dt.h - rl.y }, '#7CFF6B', 6)}${tag(rl.x + rl.w / 2, rl.y - 36, 'HOLD TO STAMP YOUR CALL', '#7CFF6B')}
        ${box(tk, '#A15CFF')}${tag(tk.x + tk.w / 2, tk.y + tk.h + 8, 'EVIDENCE FROM STAGES 1–3', '#C9A0FF')}
        ${tag(ex.x + 170, ex.y - 34, 'A REPORTER QUESTIONS YOU AT THE END', '#FF8ACB')}
        ${box(wl, '#FFC23D', 2)}${tag(wl.x + 300, wl.y + wl.h + 8, 'WILDCARD · BREAKING NEWS OR A NEW RULE · READ IT FIRST', '#FFC23D')}
        ${tag(tm.x - 40, tm.y + 26, 'TIMER STARTS AFTER THIS', '#2EF2FF')}`;
      }
    });
    if (!root.isConnected) return;
    this.stop = DD.loop((dt) => {
      if (done || decided || boss) return;
      if (!isFinite(T)) { DD.setTime(1, 'PRACTICE'); return; }
      t += dt; DD.setTime(1 - t / T, Math.max(0, T - t).toFixed(0) + ' SEC');
      if (t >= T) { decided = true; DD.stat('s4', false); DD.addTrust(-4); DD.run.expose += 10; DD.audio.sfx('bad'); DD.pop(dos, dos.clientWidth / 2, 40, 'TIME · SHIPMENT STUCK AT PORT', '#FFC23D'); setTimeout(() => { idx++; if (idx >= ships.length) startBoss(); else draw(); }, 1100); }
    });
  },
  bossSVG(w, h) {
    return `<svg width="${w}" height="${h}" viewBox="0 0 120 104" role="img" aria-label="Investigative reporter with microphone, live" style="filter:drop-shadow(0 0 10px #FF2E9A)"><defs><clipPath id="bh${w}"><polygon points="${DD.HEX}"/></clipPath></defs>
      <polygon points="${DD.HEX}" fill="#2A0C3E"/><g clip-path="url(#bh${w})"><path d="M0 30h120M0 46h120M0 70h120" stroke="rgba(255,255,255,.08)" stroke-width="2"/>
      <g transform="translate(2,0)" opacity=".7"><circle cx="58" cy="40" r="15" fill="none" stroke="#2EF2FF" stroke-width="3"/><path d="M30 104c4-24 52-24 56 0" fill="none" stroke="#2EF2FF" stroke-width="3"/></g>
      <g transform="translate(-2,0)"><circle cx="58" cy="40" r="15" fill="#1A0F30" stroke="#FF5AB4" stroke-width="3"/><path d="M30 104c4-24 52-24 56 0" fill="#1A0F30" stroke="#FF5AB4" stroke-width="3"/><path d="M50 37h16" stroke="#FFC6E4" stroke-width="3" stroke-linecap="round"/></g>
      <rect x="76" y="56" width="10" height="16" rx="5" fill="#FFC23D"/><path d="M81 72v14M74 64c0 8 14 8 14 0" stroke="#FFC23D" stroke-width="2.5" fill="none"/></g>
      <polygon points="${DD.HEX}" fill="none" stroke="#FF2E9A" stroke-width="4" stroke-dasharray="60 5 30 5"/></svg>`;
  },
  unmount() { if (this.stop) this.stop(); window.removeEventListener('keydown', this.key); window.removeEventListener('keyup', this.keyup); if (this.bossKey) window.removeEventListener('keydown', this.bossKey); }
};
