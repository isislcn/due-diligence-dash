/* Create player: callsign, avatar, role. */
DD.screens.profile = {
  title: 'Create player', music: 'menu',
  mount(root, params) {
    const st = { av: DD.player.avatar, role: DD.player.role, name: DD.player.name };
    const BAD = ['fuck', 'shit', 'bitch', 'cunt', 'dick', 'nazi', 'slut', 'whore'];
    const valid = (n) => /^[A-Z0-9_]{3,12}$/.test(n) && !BAD.some((b) => n.toLowerCase().includes(b));
    const draw = () => {
      const a = DD.AVATARS[st.av]; const role = DD.ROLES[st.role];
      const ok = valid(st.name);
      root.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div style="width:150px;display:flex;align-items:center;gap:12px">${DD.accBtn()}<button data-back style="display:flex;align-items:center;gap:10px;color:var(--cyan)"><span style="width:36px;height:36px;border-radius:50%;border:2px solid #2EF2FF;box-shadow:0 0 12px #2EF2FF;display:flex;align-items:center;justify-content:center;font-size:22px">‹</span><span class="orb" style="font-size:15px;font-weight:700;text-shadow:0 0 8px #2EF2FF">Back</span></button></div>
        <h1>${DD.neon('CREATE PLAYER', '#2EF2FF', '#D6FDFF', 34)}</h1>
        <span style="width:150px"></span>
      </div>
      <div style="display:flex;gap:20px;flex-grow:1">
        <div style="width:250px;display:flex;flex-direction:column;gap:8px">
          <span class="lbl" style="color:var(--cyan);font-size:10px">CHOOSE AVATAR</span>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px 8px">
          ${DD.AVATARS.map((v, i) => { const locked = v.unlock && DD.unlocked.length < v.unlock; const sel = i === st.av; return `<button data-av="${i}" ${locked ? 'aria-disabled="true"' : ''} aria-label="${v.name} avatar${locked ? ', locked' : ''}${sel ? ', selected' : ''}" style="position:relative;display:flex;flex-direction:column;align-items:center;gap:2px">${DD.avatarSVG(v, 74, 64, sel, locked)}${locked ? `<span class="orb" style="position:absolute;top:20px;font-size:7px;font-weight:700;color:#0D0A30;background:#C9D4FF;padding:2px 4px">${v.unlock} CASE FILES</span>` : ''}<span class="orb" style="font-size:7.5px;letter-spacing:1px;color:${sel ? v.c1 : '#9FB6FF'}">${v.name}</span></button>`; }).join('')}
          </div>
          <span style="display:flex;flex-direction:column;gap:3px;font-size:14px;font-weight:600"><span style="display:flex;align-items:center;gap:8px">${DD.cfDots(13)}<span>${DD.unlocked.length} / ${DD.PACKS.length} Case Files</span></span><span style="color:#FFE08A">▸ ${DD.nextReward().text}</span></span>
          <span class="muted" style="font-size:13px;line-height:1.15">Finish a pack to collect its Case File and unlock more avatars. No photo uploads.</span>
        </div>
        <div style="width:270px;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:6px">
          <div aria-hidden="true" style="position:absolute;left:35px;right:35px;bottom:34px;height:300px;background:linear-gradient(0deg,rgba(46,242,255,.32),transparent);clip-path:polygon(12% 100%,88% 100%,66% 0,34% 0)"></div>
          <div style="position:relative;width:220px;height:210px;animation:pulse 5s ease-in-out infinite">
            <svg width="220" height="210" viewBox="0 0 220 210" role="img" aria-label="Selected avatar ${a.name}" style="position:absolute;inset:0">
              <circle cx="110" cy="105" r="100" fill="none" stroke="${a.c1}" stroke-width="2" stroke-dasharray="40 14 8 14" opacity=".7" style="transform-origin:110px 105px;animation:spin 32s linear infinite"/>
              <circle cx="110" cy="105" r="90" fill="none" stroke="#2EF2FF" stroke-width="1.5" stroke-dasharray="3 9" opacity=".8" style="transform-origin:110px 105px;animation:spin 24s linear infinite reverse"/>
              <g transform="translate(30,35)" style="filter:drop-shadow(0 0 12px ${a.c1})"><polygon points="30,2 130,2 158,70 130,138 30,138 2,70" fill="${a.c1}1F" stroke="${a.c1}" stroke-width="3" stroke-dasharray="120 6 80 6"/>
              <g transform="translate(44,34) scale(3)"><path d="${a.d}" fill="none" stroke="${a.c1}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="11 1.2"/><path d="${a.d2}" fill="none" stroke="${a.c2}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></g></g>
            </svg>
          </div>
          <div id="pname">${DD.neon(st.name || 'PLAYER', a.c1, '#fff', 30)}</div>
          <div style="position:relative;width:230px;height:54px"><div style="position:absolute;inset:0;border-radius:50%;border:3px solid #2EF2FF;border-top-color:transparent;box-shadow:0 0 24px #2EF2FF,inset 0 0 18px rgba(46,242,255,.5);animation:spin 32s linear infinite"></div><div style="position:absolute;left:30px;right:30px;top:12px;bottom:12px;border-radius:50%;border:2px solid rgba(255,46,154,.7)"></div></div>
        </div>
        <div style="flex-grow:1;display:flex;flex-direction:column;gap:8px;min-width:0">
          <label for="cs" class="lbl" style="color:var(--cyan);font-size:10px">CALLSIGN</label>
          <input id="cs" class="glass orb" value="${DD.esc(st.name)}" maxlength="12" autocomplete="off" spellcheck="false" style="font-size:16px;color:#E6F6FF;padding:9px 12px">
          <span id="cs-msg" style="font-size:13px;margin-top:-3px;color:${ok ? '#7CFF6B' : '#FF8ACB'}">${ok ? '✓ Looks good · 3–12 letters, numbers or _ · no real names' : '✗ Use 3–12 letters, numbers or _ (no real names)'}</span>
          <span class="lbl" style="color:var(--cyan);font-size:10px;margin-top:2px">ROLE</span>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
          ${DD.ROLES.map((r, i) => { const on = i === st.role; return `<button data-role="${i}" aria-pressed="${on}" style="padding:8px 6px;display:flex;flex-direction:column;gap:4px;align-items:flex-start;text-align:left;background:${on ? r.c + '1F' : 'rgba(18,14,58,.55)'};color:${on ? r.c : '#E6F6FF'};border:1px solid ${on ? r.c : 'rgba(46,242,255,.4)'};${on ? `box-shadow:0 0 16px ${r.c}77` : ''}">
            <svg width="30" height="26" viewBox="0 0 120 104" aria-hidden="true"><polygon points="${DD.HEX}" fill="none" stroke="${r.c}" stroke-width="6"/><g transform="translate(33,25) scale(2.3)"><path d="${r.icon}" fill="none" stroke="${r.c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g></svg>
            <span class="orb" style="font-size:9px;font-weight:700">${r.name}</span><span style="font-size:13px;line-height:1.1;color:#C9D4FF">${r.perk}</span></button>`; }).join('')}
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px 16px;margin-top:2px">
          ${['Speed', 'Accuracy', 'Insight', 'Ethics'].map((l, k) => `<div style="display:flex;flex-direction:column;gap:4px"><div style="display:flex;justify-content:space-between"><span style="font-size:15px;font-weight:600">${l}</span><span class="orb" style="font-size:11px;font-weight:700;color:var(--cyan)">${role.st[k]}%</span></div>
            <div style="display:flex;align-items:center"><div style="width:12px;height:12px;border-radius:50%;border:2px solid #2EF2FF;box-shadow:0 0 8px #2EF2FF;flex-shrink:0"></div><div style="flex-grow:1;height:7px;background:repeating-linear-gradient(90deg,rgba(46,242,255,.18) 0 6px,transparent 6px 8px)"><div style="height:100%;width:${role.st[k]}%;background:repeating-linear-gradient(90deg,#2EF2FF 0 6px,transparent 6px 8px);box-shadow:0 0 8px #2EF2FF;transition:width .4s"></div></div></div></div>`).join('')}
          </div>
          <button class="btn go" data-confirm style="margin-top:auto" ${ok ? '' : 'disabled'}>${params.thenPlay ? 'CONFIRM & PLAY ▷' : 'SAVE ✓'}</button>
        </div>
      </div>`;
      bind();
    };
    const bind = () => {
      root.querySelector('[data-back]').onclick = () => DD.go('menu');
      DD.bindAcc(root, false);
      DD.$$('[data-av]', root).forEach((b) => b.onclick = () => { const v = DD.AVATARS[+b.dataset.av]; if (v.unlock && DD.unlocked.length < v.unlock) { DD.toast(`Collect ${v.unlock} Case Files to unlock ${v.name}`, '#FFC23D'); return; } st.av = +b.dataset.av; DD.audio.sfx('neon'); draw(); });
      DD.$$('[data-role]', root).forEach((b) => b.onclick = () => { st.role = +b.dataset.role; DD.audio.sfx('click'); draw(); });
      const inp = root.querySelector('#cs');
      inp.oninput = () => {
        st.name = inp.value.toUpperCase().replace(/[^A-Z0-9_]/g, '').slice(0, 12);
        if (inp.value !== st.name) inp.value = st.name;
        const ok = valid(st.name);
        root.querySelector('#pname').innerHTML = DD.neon(st.name || 'PLAYER', DD.AVATARS[st.av].c1, '#fff', 30);
        const m = root.querySelector('#cs-msg'); m.style.color = ok ? '#7CFF6B' : '#FF8ACB';
        m.textContent = ok ? '✓ Looks good · 3–12 letters, numbers or _ · no real names' : '✗ Use 3–12 letters, numbers or _ (no real names)';
        root.querySelector('[data-confirm]').disabled = !ok;
      };
      root.querySelector('[data-confirm]').onclick = () => {
        if (!valid(st.name)) return;
        Object.assign(DD.player, { name: st.name, avatar: st.av, role: st.role, made: true }); DD.savePlayer();
        DD.audio.sfx('good');
        if (params.thenPlay) { DD.newRun(); DD.go('stage1'); } else DD.go('menu');
      };
    };
    draw();
  }
};
