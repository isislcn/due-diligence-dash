/* Landing page: pack select, mode, menus. */
DD.screens.menu = {
  title: 'Main menu', music: 'menu',
  mount(root) {
    const best = DD.store.get('best', 0);
    const a = DD.AVATARS[DD.player.avatar] || DD.AVATARS[0];
    const pos = [[40, 18], [172, 18], [304, 18], [106, 130], [238, 130], [370, 130]];
    const draw = () => {
      const p = DD.pack();
      const hex = DD.PACKS.map((k, i) => {
        const sel = k.id === p.id;
        return `<button data-pack="${k.id}" aria-label="${k.name} pack${sel ? ', selected' : ''}" aria-pressed="${sel}" style="position:absolute;left:${pos[i][0]}px;top:${pos[i][1]}px;width:120px;height:104px;filter:drop-shadow(0 0 ${sel ? 12 : 5}px ${k.c1})">
          <svg class="hexring" width="120" height="104" viewBox="0 0 120 104" aria-hidden="true" style="position:absolute;inset:0"><polygon points="${DD.HEX}" fill="${sel ? k.c1 + '26' : 'rgba(255,255,255,.04)'}" stroke="${k.c1}" stroke-width="${sel ? 4 : 2}" stroke-dasharray="80 5 60 5 90 5"/></svg>
          <span style="position:relative;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px">
            <svg width="36" height="36" viewBox="0 0 24 24" aria-hidden="true"><path d="${k.d}" fill="none" stroke="${k.c1}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="${k.d2}" fill="none" stroke="${k.c2}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <span class="orb" style="font-size:9px;font-weight:700;color:${k.c1}">${k.name}</span></span></button>`;
      }).join('');
      const i = DD.PACKS.indexOf(p);
      const stages = [['1', 'FARM', p.s1.title, '#7CFF6B', DD.ICON.sat], ['2', 'TRANSIT', 'Sensor Spike', '#2EF2FF', DD.ICON.ship], ['3', 'AUDIT', 'Real or AI?', '#FFC23D', DD.ICON.lens], ['4', 'BORDER', 'Inspector + Boss', '#FF2E9A', DD.ICON.stamp]];
      const cleared = DD.unlocked.includes(p.id);
      root.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start">
        <div style="display:flex;align-items:center;gap:14px;margin-top:4px">${DD.accBtn()}<svg width="34" height="30" viewBox="0 0 120 104" aria-hidden="true" style="filter:drop-shadow(0 0 6px #2EF2FF)"><polygon points="${DD.HEX}" fill="none" stroke="#2EF2FF" stroke-width="8"/></svg><span class="orb" style="font-weight:700;font-size:13px;letter-spacing:3px;color:var(--cyan)">DD // DASH</span></div>
        <div style="display:flex;align-items:stretch;gap:10px">
          ${DD.lbMini()}
          <button class="glass" data-profile aria-label="Edit player profile" style="display:flex;align-items:center;gap:12px;padding:6px 14px 6px 8px;border-radius:4px;text-align:left">
            ${DD.avatarSVG(a, 36, 32, true)}
            <span style="display:flex;flex-direction:column;line-height:1"><span class="orb" style="font-size:12px;font-weight:700">${DD.esc(DD.player.name)}</span><span style="font-size:14px" class="muted">${DD.ROLES[DD.player.role].name}</span></span>
            <span style="width:1px;height:26px;background:rgba(46,242,255,.4)"></span>
            <span style="display:flex;flex-direction:column;line-height:1"><span class="orb" style="font-size:9px;color:var(--cyan)">BEST</span><span class="orb" style="font-size:14px;font-weight:700">${best.toLocaleString('en-US')}</span></span>
          </button>
        </div>
      </div>
      <div style="display:flex;gap:28px;flex-grow:1">
        <div style="width:360px;display:flex;flex-direction:column;gap:12px">
          <div style="display:flex;flex-direction:column">
            <h1 class="orb" style="white-space:nowrap;font-weight:900;font-size:34px;line-height:1.1;letter-spacing:1px;color:var(--cyan);text-shadow:0 0 12px rgba(46,242,255,.8)">DUE DILIGENCE</h1>
            ${DD.neon('DASH', '#FF2E9A', '#FFD0EA', 76, 'flick')}
            <span style="font-size:18px;font-weight:600;color:#B9C8FF;letter-spacing:1px">Trace it. Prove it. Don't break it.</span>
            <button data-brief style="align-self:flex-start;margin-top:4px;font-family:'Orbitron',sans-serif;font-size:12px;font-weight:700;letter-spacing:1px;color:#FF2E9A;text-shadow:0 0 6px rgba(255,46,154,.7);border-bottom:1px solid rgba(255,46,154,.6);padding:2px 0">WHY IT MATTERS ▸</button>
          </div>
          <button class="btn go" data-start style="font-size:30px">START ▷<span class="kbd">ENTER</span></button>
          <div role="radiogroup" aria-label="Game mode" style="display:grid;grid-template-columns:1fr 1fr;border:1px solid rgba(46,242,255,.45)">
            ${['arcade', 'analyst'].map((m) => { const on = DD.state.mode === m; return `<button role="radio" aria-checked="${on}" data-mode="${m}" style="padding:7px 4px;background:${on ? 'rgba(46,242,255,.2)' : 'transparent'};display:flex;flex-direction:column;align-items:center;line-height:1.1"><span class="orb" style="font-size:13px;font-weight:900;letter-spacing:1px;color:${m === 'arcade' ? '#2EF2FF' : '#A15CFF'};text-shadow:0 0 8px ${m === 'arcade' ? '#2EF2FF' : '#A15CFF'}88">${m.toUpperCase()} MODE</span><span style="font-size:10.5px;line-height:1.15;margin-top:2px;color:#AEB9E6">${m === 'arcade' ? 'quick calls · 4–5 min' : 'budget &amp; trade-offs · 8 min'}</span></button>`; }).join('')}
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            <button class="btn" data-lb style="display:flex;align-items:center;gap:8px">${DD.icon(DD.ICON.trophy, '#FFC23D', 18)}LEADERBOARD</button>
            <button class="btn" data-cf aria-label="Case Files: ${DD.unlocked.length} of ${DD.PACKS.length} collected. ${DD.nextReward().text}" style="display:flex;align-items:center;gap:8px;padding:6px 10px;min-width:0;overflow:hidden">${DD.icon(DD.ICON.folder, '#FF2E9A', 18)}<span style="display:flex;flex-direction:column;align-items:flex-start;gap:3px;min-width:0"><span style="white-space:nowrap">CASE FILES</span>${DD.cfDots(9)}</span></button>
            <button class="btn" data-codex style="display:flex;align-items:center;gap:8px">${DD.icon(DD.ICON.book, '#2EF2FF', 18)}TECH CODEX</button>
            <button class="btn" data-settings style="display:flex;align-items:center;gap:8px">${DD.icon(DD.ICON.gear, '#A15CFF', 18)}SETTINGS</button>
          </div>
        </div>
        <div style="flex-grow:1;display:flex;flex-direction:column;gap:10px">
          <span class="lbl" style="color:var(--cyan);font-size:11px;letter-spacing:3px">SELECT SCENARIO PACK<span class="kbd">← →</span></span>
          <div style="position:relative;height:240px">${hex}<span class="orb" style="position:absolute;left:${pos[i][0] + 26}px;top:${pos[i][1] + 96}px;z-index:2;font-size:7px;font-weight:700;letter-spacing:1px;color:#0D0A30;background:${p.c1};padding:2px 6px;box-shadow:0 0 8px ${p.c1}">SELECTED</span></div>
          <div class="glass" style="margin-top:14px;padding:10px 14px;display:flex;align-items:center;gap:12px;border-color:${p.c1}AA;box-shadow:0 0 18px ${p.c1}44">
            ${DD.hexIcon(p, 52, 45)}
            <div style="display:flex;flex-direction:column;gap:3px"><span class="orb" style="font-size:11px;font-weight:700;color:${p.c1}">${p.name} · ${p.theme} · ${p.region}</span>
            <span style="font-size:16px;line-height:1.2;color:#D6DEFF">Risks: ${p.risks} · Rules in play: ${p.rules}</span></div>
          </div>
        </div>
      </div>
      <div style="position:relative;display:grid;grid-template-columns:repeat(4,1fr);gap:22px;margin-bottom:12px">
        <div aria-hidden="true" style="position:absolute;left:40px;right:40px;top:50%;height:2px;background:linear-gradient(90deg,#7CFF6B,#2EF2FF,#FFC23D,#FF2E9A);box-shadow:0 0 10px #2EF2FF"></div>
        ${stages.map(([n, step, name, c, ic], k) => `<button class="stagego" data-stagego="${n}" title="Practise stage ${n} on its own (not ranked)" aria-label="Practise stage ${n}, ${step}: ${name}. Not ranked, no Case File." style="--c:${c};position:relative;display:flex;align-items:center;gap:10px;padding:8px 10px;text-align:left;background:rgba(18,14,58,.85);border:1px solid ${c};box-shadow:0 0 12px ${c}44,inset 0 0 18px ${c}1A">
          <svg width="44" height="38" viewBox="0 0 120 104" aria-hidden="true" style="flex-shrink:0;filter:drop-shadow(0 0 6px ${c})"><polygon points="${DD.HEX}" fill="${c}1A" stroke="${c}" stroke-width="5"/><g transform="translate(33,25) scale(2.3)"><path d="${ic}" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></g></svg>
          <div style="display:flex;flex-direction:column;gap:1px;line-height:1.05;min-width:0"><span class="orb" style="font-size:8px;letter-spacing:1px;color:${c}">STAGE ${n} · ${step}</span><span class="tilt" style="font-size:15px;white-space:nowrap;text-shadow:0 0 8px ${c}">${name}</span><span style="font-size:12px" class="muted">${(DD.state.mode === 'analyst' ? ['6 plots', '50-second wave', '6 photos', '5 shipments + boss'] : ['5 plots', '40-second wave', '5 photos', '4 shipments + boss'])[k]}</span></div>
          <span class="orb" style="position:absolute;right:6px;top:-8px;font-size:7px;font-weight:700;color:#0D0A30;background:${cleared ? '#7CFF6B' : c};padding:2px 5px">${cleared ? 'CLEARED · ' : ''}PRACTISE ▸</span></button>`).join('')}
      </div>${DD.methodLink()}`;
      bind();
    };
    const bind = () => {
      DD.$$('[data-pack]', root).forEach((b) => b.onclick = () => { DD.audio.init(); DD.audio.sfx('neon'); DD.state.packId = b.dataset.pack; DD.store.set('pack', DD.state.packId); draw(); const f = root.querySelector(`[data-pack="${DD.state.packId}"]`); if (f) f.focus(); });
      DD.$$('[data-pack]', root).forEach((b) => b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') DD.tileFlair(b); }));
      DD.$$('[data-mode]', root).forEach((b) => b.onclick = () => { DD.audio.sfx('click'); DD.state.mode = b.dataset.mode; DD.store.set('mode', DD.state.mode); draw(); });
      root.querySelector('[data-start]').onclick = start;
      root.querySelector('[data-brief]').onclick = () => { DD.audio.init(); DD.audio.sfx('click'); DD.go('brief'); };
      // stage boxes: practise from that stage to the end; the run is not ranked and collects no Case File
      DD.$$('[data-stagego]', root).forEach((b) => b.onclick = () => { DD.audio.init(); DD.audio.sfx('click'); DD.newRun(); DD.run.partial = +b.dataset.stagego; DD.go('stage' + b.dataset.stagego); });
      root.querySelector('[data-profile]').onclick = () => { DD.audio.init(); DD.go('profile'); };
      DD.bindAcc(root, false);
      root.querySelector('[data-settings]').onclick = () => DD.openPause(true);
      DD.$$('[data-lb]', root).forEach((b) => { b.onclick = () => DD.showLeaderboard(); });
      root.querySelector('[data-cf]').onclick = () => {
        DD.modal('CASE FILES', `<div style="display:flex;align-items:center;gap:12px;font-size:16px">${DD.cfDots(18)}<span><b>${DD.unlocked.length} / ${DD.PACKS.length} collected</b> · <span style="color:#FFE08A">${DD.nextReward().text}</span></span></div><p class="muted" style="margin:0;font-size:15px">Finish a run with a pack to unlock its real-world briefing. Collecting files unlocks new avatars.</p>` + DD.PACKS.map((k) => {
          const open = DD.unlocked.includes(k.id);
          return `<div class="glass" style="padding:10px 12px;border-color:${open ? k.c1 : 'rgba(255,255,255,.2)'}"><div class="orb" style="font-size:11px;color:${k.c1}">${k.name} · ${open ? k.cf.title : 'LOCKED: finish this pack to unlock'}</div>${open ? `<p style="margin:6px 0;font-size:15px;line-height:1.25">${k.cf.text}</p>${k.cf.links.map((l) => `<a href="${l.u}" target="_blank" rel="noopener" style="display:block;font-size:15px">▸ ${l.t} ↗</a>`).join('')}` : ''}</div>`;
        }).join('') + `<div style="text-align:right;padding-top:4px">${DD.methodLink('inline')}</div>`);
      };
      root.querySelector('[data-codex]').onclick = () => DD.modal('TECH CODEX', DD.CODEX.map(([t, x]) => `<div style="padding:6px 0;border-bottom:1px solid rgba(255,255,255,.1)"><div class="orb" style="font-size:11px;color:var(--cyan)">${t}</div><div style="font-size:15px;line-height:1.25">${x}</div></div>`).join(''));
    };
    const start = () => { DD.audio.init(); DD.audio.sfx('click'); if (DD.store.get('briefSeen', false)) DD.go('profile', { thenPlay: true }); else DD.go('brief'); };
    this.key = (e) => {
      if (DD.overlayEl) return;
      const i = DD.PACKS.findIndex((p) => p.id === DD.state.packId);
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { DD.state.packId = DD.PACKS[(i + (e.key === 'ArrowRight' ? 1 : DD.PACKS.length - 1)) % DD.PACKS.length].id; DD.store.set('pack', DD.state.packId); draw(); }
      if (e.key === 'Enter' && document.activeElement === document.body) start();
    };
    window.addEventListener('keydown', this.key);
    draw();
  },
  unmount() { window.removeEventListener('keydown', this.key); }
};

/* Landing-page flair: on mouse hover a scenario tile's hex ring spins two turns and
   themed sparkles burst out (cocoa beans, cotton bolls, sparks, bubbles, palm fruit, grass).
   Only the ring spins, so the pack name stays readable. Skipped with Reduce motion
   (in-game setting or the OS preference) and never retriggered mid-spin. */
DD.SPARKLES = {
  cocoa: 'M12 3c4 0 6 4 6 9s-2 9-6 9-6-4-6-9 2-9 6-9zM12 4v16',
  cotton: 'M12 7a3 3 0 1 1 3 3a3 3 0 1 1-3 3a3 3 0 1 1-3-3a3 3 0 1 1 3-3z',
  battery: 'M13 2L5 14h6l-1 8 8-12h-6z',
  seafood: 'M12 5a7 7 0 1 0 0 14a7 7 0 1 0 0-14M9 9a3 3 0 0 1 3-2',
  palm: 'M12 4a8 8 0 1 0 0.01 0zM12 4c-1 3 1 5 0 8',
  cattle: 'M7 21c0-6 2-12 5-17c3 5 5 11 5 17M12 21V9'
};
DD.tileFlair = (btn) => {
  const osReduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (DD.settings.motion || osReduce || btn.dataset.spinning) return;
  if (!document.getElementById('dd-flair-style')) {
    const st = document.createElement('style'); st.id = 'dd-flair-style';
    st.textContent = '@keyframes hexspin{from{transform:rotate(0)}to{transform:rotate(720deg)}}'
      + '.hexring.spin{animation:hexspin 2.6s cubic-bezier(.45,.05,.35,1) 1;transform-origin:60px 52px}'
      + '@keyframes spark{0%{transform:translate(-50%,-50%) scale(.3) rotate(0);opacity:0}15%{opacity:1}100%{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(1) rotate(var(--r));opacity:0}}'
      + '.spark{position:absolute;left:50%;top:50%;pointer-events:none;z-index:3;opacity:0;animation:spark var(--t) ease-out forwards}';
    document.head.appendChild(st);
  }
  const pack = DD.PACKS.find((p) => p.id === btn.dataset.pack); if (!pack) return;
  // one spin (two turns) per hover; clicking re-draws the menu, so wait a moment before the same tile can spin again
  DD.flairAt = DD.flairAt || {}; const now = performance.now();
  if (now - (DD.flairAt[pack.id] || -1e9) < 4000) return;
  DD.flairAt[pack.id] = now;
  btn.dataset.spinning = '1';
  const ring = btn.querySelector('.hexring');
  if (ring) { ring.classList.remove('spin'); void ring.getBoundingClientRect(); ring.classList.add('spin'); }
  const d = DD.SPARKLES[pack.id] || 'M12 2l2 8 8 2-8 2-2 8-2-8-8-2 8-2z';
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + DD.rand(-0.3, 0.3), dist = DD.rand(50, 82), sz = DD.rand(14, 20);
    const c = i % 3 === 0 ? pack.c2 : pack.c1;
    const s = document.createElement('span');
    s.className = 'spark';
    s.style.cssText = `--dx:${Math.cos(a) * dist}px;--dy:${Math.sin(a) * dist}px;--r:${DD.rand(-200, 200)}deg;--t:${DD.rand(1.4, 2)}s;animation-delay:${DD.rand(0, 0.5)}s;filter:drop-shadow(0 0 4px ${c})`;
    s.innerHTML = `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="${c}33" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    btn.appendChild(s);
  }
  setTimeout(() => { delete btn.dataset.spinning; if (ring) ring.classList.remove('spin'); btn.querySelectorAll('.spark').forEach((n) => n.remove()); }, 2800);
};
