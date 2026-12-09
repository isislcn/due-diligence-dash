/* Pause + accessibility menu (overlay). */
DD.screens.pause = {
  open(fromMenu) {
    const T = [
      ['motion', 'Reduce motion & flashing', 'Calmer effects, no screen shake'],
      ['contrast', 'High contrast', 'Solid panels, brighter text'],
      ['captions', 'Captions', 'Text for sounds and the reporter'],
      ['reader', 'Screen reader mode', 'Announces readings, cards and results'],
      ['keys', 'Keyboard-only play', 'Shows key hints on every action'],
      ['sysCursor', 'Use system cursor', 'Swap game cursors for the normal one'],
      ['tap', 'Tap instead of hold', 'Stamps fire on one click'],
      ['music', 'Music', 'Sound effects stay on separately'],
      ['sfx', 'Sound effects', 'Chimes, buzzes and stamps']
    ];
    const G = [
      ['timer', 'Timer speed', 'Practice mode has no clock and no leaderboard', ['RELAXED ×1.5', 'STANDARD', 'OFF · PRACTICE']],
      ['text', 'Text size', 'Scales game text', ['100%', '112%', '125%']],
      ['colour', 'Colour-blind safe', 'Adds shapes, swaps red/cyan for orange/blue', ['OFF', 'RED-GREEN', 'BLUE-YELLOW']]
    ];
    const draw = () => {
      const s = DD.settings;
      const toggles = T.map(([k, l, d]) => {
        const on = !!s[k];
        return `<button role="switch" aria-checked="${on}" data-t="${k}" style="display:flex;align-items:center;gap:10px;padding:6px 8px;text-align:left;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.1)">
          <span style="flex-grow:1;display:flex;flex-direction:column;line-height:1.1"><span style="font-size:15px;font-weight:700">${l}</span><span style="font-size:12px" class="muted">${d}</span></span>
          <span style="flex-shrink:0;position:relative;width:38px;height:20px;border-radius:10px;background:${on ? 'rgba(124,255,107,.35)' : 'rgba(255,255,255,.12)'};border:1px solid ${on ? '#7CFF6B' : 'rgba(255,255,255,.3)'}"><span style="position:absolute;top:2px;left:${on ? 20 : 2}px;width:14px;height:14px;border-radius:50%;background:${on ? '#A8FF9C' : '#C9D4FF'}"></span></span></button>`;
      }).join('');
      const segs = G.map(([k, l, d, opts]) => `<div style="display:flex;align-items:center;gap:12px">
        <span style="width:170px;flex-shrink:0;display:flex;flex-direction:column;line-height:1.1"><span style="font-size:15px;font-weight:700">${l}</span><span style="font-size:12px" class="muted">${d}</span></span>
        <div role="radiogroup" aria-label="${l}" style="flex-grow:1;display:grid;grid-template-columns:repeat(3,1fr);border:1px solid rgba(46,242,255,.45)">
        ${opts.map((o, i) => `<button role="radio" aria-checked="${s[k] === i}" data-s="${k}" data-v="${i}" class="orb" style="font-size:9px;font-weight:700;padding:8px 2px;color:${s[k] === i ? '#0D0A30' : '#C9D4FF'};background:${s[k] === i ? '#2EF2FF' : 'transparent'}">${o}</button>`).join('')}</div></div>`).join('');
      return `<div class="glass panel" style="width:720px;border-color:rgba(46,242,255,.7)">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <h2 class="orb" style="display:flex;align-items:center;gap:10px;font-size:17px;letter-spacing:3px">${DD.icon(DD.ICON.acc, '#2EF2FF', 22)} ${fromMenu ? 'SETTINGS · ACCESSIBILITY' : 'PAUSED · ACCESSIBILITY'}</h2>
          <span class="orb muted" style="font-size:9px">${fromMenu ? 'SAVED TO THIS DEVICE' : 'TIMER FROZEN · P / ESC TO RESUME'}</span></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px 16px">${toggles}</div>
        ${segs}
        <div style="display:grid;grid-template-columns:${fromMenu ? '1fr' : '2fr 1fr 1fr'};gap:10px;margin-top:4px">
          <button class="btn go" data-resume>${fromMenu ? 'DONE ✓' : 'RESUME ▷'}</button>
          ${fromMenu ? '' : '<button class="btn" data-restart>RESTART STAGE</button><button class="btn pink" data-quit>QUIT TO MENU</button>'}
        </div></div>`;
    };
    const ov = DD.overlay(draw(), { label: 'Pause and accessibility settings' });
    ov.dataset.pause = '1';
    const bind = () => {
      DD.$$('[data-t]', ov).forEach((b) => b.onclick = () => { const k = b.dataset.t; DD.settings[k] = !DD.settings[k]; DD.saveSettings(); refresh(); });
      DD.$$('[data-s]', ov).forEach((b) => b.onclick = () => { DD.settings[b.dataset.s] = +b.dataset.v; DD.saveSettings(); refresh(); });
      ov.querySelector('[data-resume]').onclick = () => { DD.audio.sfx('click'); if (fromMenu) { DD.closeOverlay(); DD.audio.music.pause(false); } else DD.resume(); };
      const rs = ov.querySelector('[data-restart]'); if (rs) rs.onclick = () => { const n = DD.currentName; DD.closeOverlay(); DD.paused = false; DD.audio.music.pause(false); DD.go(n, { restart: true }); };
      const q = ov.querySelector('[data-quit]'); if (q) q.onclick = () => { DD.closeOverlay(); DD.paused = false; DD.audio.music.pause(false); DD.go('menu'); };
    };
    const refresh = () => { const f = document.activeElement && document.activeElement.dataset; ov.innerHTML = draw(); bind(); if (f) { const sel = f.t ? `[data-t="${f.t}"]` : f.s ? `[data-s="${f.s}"][data-v="${f.v}"]` : null; if (sel) { const el = ov.querySelector(sel); if (el) el.focus(); } } };
    bind();
  }
};
