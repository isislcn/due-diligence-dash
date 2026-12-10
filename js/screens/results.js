/* Results: grade, harm, leaderboard, Case File, debrief, analyst memo. */
DD.screens.results = {
  title: 'Results', music: 'results',
  mount(root) {
    const R = DD.run, pack = DD.pack();
    const st = R.stats; const tot = Object.values(st).reduce((a, s) => [a[0] + s[0], a[1] + s[1]], [0, 0]);
    const acc = tot[1] ? tot[0] / tot[1] : 0;
    const composite = 0.45 * acc + 0.35 * (R.trust / 100) + 0.2 * (1 - R.harm / 10);
    const grade = composite > 0.9 ? 'A+' : composite > 0.82 ? 'A' : composite > 0.74 ? 'B+' : composite > 0.66 ? 'B' : composite > 0.56 ? 'C' : 'D';
    const practice = DD.practice();
    const mins = Math.floor((Date.now() - R.start) / 60000), secs = Math.floor((Date.now() - R.start) / 1000) % 60;
    // persistence
    // a run started from a stage box (or a ?screen= link) is a stage practice: no Case File, not ranked
    const partial = !!R.partial;
    if (!partial && !DD.unlocked.includes(pack.id)) { DD.unlocked.push(pack.id); DD.store.set('casefiles', DD.unlocked); }
    let lb = DD.store.get('leaderboard', []);
    if (!practice && !partial) {
      lb.push({ name: DD.player.name, avatar: DD.player.avatar, score: R.score, pack: pack.name, mode: DD.state.mode });
      lb.sort((a, b) => b.score - a.score); lb = lb.slice(0, 10); DD.store.set('leaderboard', lb);
      DD.store.set('best', Math.max(DD.store.get('best', 0), R.score));
    }
    const names = { s1: 'satellite checks', s2: 'sensor slicing', s3: 'photo evidence', s4: 'border decisions', boss: 'the reporter\'s questions' };
    const weak = Object.keys(st).filter((k) => st[k][1]).sort((a, b) => st[a][0] / st[a][1] - st[b][0] / st[b][1])[0] || 's1';
    const me = lb.findIndex((e) => e.name === DD.player.name && e.score === R.score);
    const gradeCol = grade[0] === 'A' ? '#7CFF6B' : grade[0] === 'B' ? '#2EF2FF' : grade[0] === 'C' ? '#FFC23D' : '#FF2E9A';
    const rows = [['s1', '1 · FARM', '#7CFF6B'], ['s2', '2 · TRANSIT', '#2EF2FF'], ['s3', '3 · AUDIT', '#FFC23D'], ['s4', '4 · BORDER', '#FF2E9A'], ['boss', 'BOSS · REPORTER', '#A15CFF']];
    const breakdown = rows.map(([k, l, c]) => {
      const [ok, n] = st[k]; const pct = n ? ok / n : 0;
      return `<div style="display:grid;grid-template-columns:118px 1fr 44px;align-items:center;gap:8px">
        <span class="orb" style="font-size:10px;font-weight:700;color:${c};white-space:nowrap">${l}</span>
        <div style="height:9px;border-radius:5px;background:rgba(255,255,255,.08);overflow:hidden"><div style="height:100%;width:${Math.round(pct * 100)}%;background:${c};box-shadow:0 0 8px ${c}"></div></div>
        <span class="orb" style="font-size:11px;text-align:right">${n ? ok + '/' + n : '—'}</span></div>`;
    }).join('');
    const rank = partial ? `Stage ${R.partial} practice · not ranked` : me >= 0 ? `#${me + 1} on this device` : practice ? 'Practice run · not ranked' : 'Not in the top 10 yet';
    const big = 'font-size:1.12em;line-height:1.3';
    root.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:14px">
      <div style="display:flex;align-items:center;gap:18px">${DD.accBtn()}<h1 class="flick" style="display:flex;gap:18px">${DD.neon('MISSION', '#FFC23D', '#FFF0C8', 40)}${DD.neon('CLEAR!', '#2EF2FF', '#D6FDFF', 40)}</h1></div>
      <div style="display:flex;align-items:center;gap:14px"><span class="orb" style="font-size:11px;color:var(--soft)">${DD.state.mode.toUpperCase()} · ${mins}:${String(secs).padStart(2, '0')}${practice ? ' · PRACTICE' : ''}</span>${DD.packBadge(pack)}</div>
    </div>
    <div style="display:flex;gap:14px;flex-grow:1;min-height:0">
      <div style="width:318px;flex-shrink:0;display:flex;flex-direction:column;gap:10px">
        <div class="glass" id="gradecard" style="position:relative;padding:8px 14px;display:flex;align-items:center;gap:16px;border-color:${gradeCol};box-shadow:0 0 22px ${gradeCol}44">
          <svg width="96" height="83" viewBox="0 0 120 104" role="img" aria-label="Grade ${grade}" style="flex-shrink:0;filter:drop-shadow(0 0 12px ${gradeCol})"><polygon points="${DD.HEX}" fill="${gradeCol}22" stroke="${gradeCol}" stroke-width="5" stroke-dasharray="80 5 60 5 90 5"/><text x="60" y="68" text-anchor="middle" fill="#fff" font-family="Orbitron" font-size="${grade.length > 1 ? 40 : 48}" font-weight="900">${grade}</text></svg>
          <div style="display:flex;flex-direction:column;line-height:1.15;min-width:0">
            <span class="orb" style="font-size:9px;letter-spacing:2px;color:var(--cyan)">SCORE</span>
            <span class="orb" id="res-score" style="font-size:28px;font-weight:900;color:#fff;text-shadow:0 0 10px ${gradeCol}">${R.score.toLocaleString('en-US')}</span>
            <span style="font-size:16px;font-weight:600">Accuracy ${Math.round(acc * 100)}% · combo ×${R.bestCombo}</span>
            <span style="font-size:16px;font-weight:600;color:#FFE08A">Budget left ${DD.money(R.budget)}</span>
            <button data-lb style="display:flex;align-items:center;gap:5px;font-size:14px;font-weight:600;color:#FF8ACB;text-decoration:underline;text-underline-offset:3px">${DD.icon(DD.ICON.trophy, '#FFC23D', 14)}${rank} ▸</button>
          </div>
        </div>
        <div class="glass" style="padding:9px 14px;display:flex;flex-direction:column;gap:5px">
          <span class="lbl" style="color:var(--cyan);font-size:10px">STAGE BREAKDOWN</span>
          ${breakdown}
        </div>
        <div class="glass" style="padding:9px 14px;display:flex;flex-direction:column;gap:5px">
          <div class="meter"><div class="top" style="font-size:10px"><span style="color:var(--trust)"><span class="cbshape">●</span>TRUST</span><span>${Math.round(R.trust)}%</span></div><div class="bar" style="height:9px"><div class="fill" style="width:${R.trust}%;background:var(--trust);box-shadow:0 0 8px var(--trust)"></div></div></div>
          <span class="orb" style="font-size:10px;color:var(--harm)"><span class="cbshape">▲</span>HARM CAUSED · ${R.harm} / 10</span>
          <div style="display:grid;grid-template-columns:repeat(10,1fr);gap:3px">${Array.from({ length: 10 }, (_, i) => `<div style="height:9px;background:${i < R.harm ? 'var(--harm)' : 'rgba(255,46,154,.15)'}"></div>`).join('')}</div>
          <span style="font-size:15px;line-height:1.2;color:var(--soft)">${R.harm ? R.harm + (R.harm > 1 ? ' times' : ' time') + ' an honest producer, supplier or crew paid for a wrong call.' : 'No honest suppliers harmed. Nicely done.'}</span>
        </div>
        <div style="flex-grow:1"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
          <button class="btn amber" data-next style="font-size:13px;padding:8px 8px;${DD.state.mode === 'analyst' ? '' : 'grid-column:1 / -1'}">NEXT PACK ▷</button>
          <button class="btn" data-replay style="font-size:13px;padding:8px 8px">↻ REPLAY</button>
          <button class="btn lime" data-menu style="font-size:13px;padding:8px 8px">MENU</button>
          ${DD.state.mode === 'analyst' ? '<button class="btn" data-memo title="Write and download your analyst memo" aria-label="Write and download your analyst memo" style="font-size:13px;padding:8px 8px;color:var(--violet);border-color:var(--violet)">✎ MEMO</button>' : ''}
        </div>
      </div>
      <div style="flex-grow:1;display:flex;flex-direction:column;gap:10px;min-width:0;min-height:0">
        <div data-fit style="flex-grow:1;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:10px">
        <div class="glass" style="padding:10px 18px;display:flex;flex-direction:column;gap:5px;border-color:${pack.c1};box-shadow:0 0 20px ${pack.c1}33">
          <div style="display:flex;justify-content:space-between;align-items:center"><span class="lbl" style="font-size:10px;color:var(--amber)">${partial ? 'CASE FILE PREVIEW · PLAY A FULL RUN TO COLLECT IT' : `CASE FILE UNLOCKED · ${DD.unlocked.length} / ${DD.PACKS.length}`}</span><span class="orb" style="font-size:9px;color:#7CFF6B;border:1px solid #7CFF6B;padding:3px 7px;box-shadow:0 0 8px rgba(124,255,107,.4)">DECLASSIFIED</span></div>
          <h2 class="orb" style="font-size:20px;font-weight:900;line-height:1.15;color:#FFE08A;text-shadow:0 0 12px rgba(255,194,61,.6)">${pack.cf.title}</h2>
          <p style="margin:0;${big}">${pack.cf.text}</p>
          <span class="lbl" style="font-size:10px;color:var(--cyan);margin-top:2px">GO DEEPER · OPENS SOURCE</span>
          ${pack.cf.links.map((l) => `<a href="${l.u}" target="_blank" rel="noopener" style="font-size:1.05em;font-weight:600;line-height:1.2">▸ ${l.t} ↗</a>`).join('')}
        </div>
        <div class="glass" style="padding:10px 18px;display:flex;flex-direction:column;gap:5px;border-color:rgba(161,92,255,.7)">
          <span class="lbl" style="font-size:10px;color:var(--violet)">DEBRIEF &gt;_ TALK IT THROUGH</span>
          <span style="${big}">Your weakest area was <b style="color:#FF8ACB">${names[weak]}</b>. Which technology let you down there, and why? ${R.harm ? `Your calls hurt ${R.harm} honest ${R.harm > 1 ? 'parties' : 'party'}. Was the trade-off worth it?` : 'You avoided harming honest suppliers. What made that possible?'}</span>
        </div>
        </div>
      </div>
    </div>${DD.methodLink('big')}`;
    DD.bindAcc(root, false);
    // Fit: long Case Files at large text sizes shrink the right column a little (never below 88%) instead of scrolling.
    const col = root.querySelector('[data-fit]');
    this.refit = () => { if (!col || !col.isConnected) return; col.style.fontSize = ''; for (let k = 1; col.scrollHeight > col.clientHeight + 1 && k <= 6; k++) col.style.fontSize = (1 - k * 0.02) + 'em'; };
    this.refit();
    root.querySelector('[data-lb]').onclick = () => DD.showLeaderboard(me);
    // Celebration: pack-themed sparkles burst from the grade, and the score counts up (skipped with Reduce motion).
    const calm = DD.settings.motion || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (!calm) {
      const card = root.querySelector('#gradecard');
      if (DD.tileFlair) { const hold = document.createElement('div'); hold.dataset.pack = pack.id; hold.style.cssText = 'position:absolute;left:14px;top:10px;width:96px;height:83px;pointer-events:none'; card.appendChild(hold); DD.tileFlair(hold); setTimeout(() => hold.remove(), 3000); }
      const el = root.querySelector('#res-score'); const t0 = performance.now();
      const tick = (t) => { const f = Math.min(1, (t - t0) / 900); if (!el.isConnected) return; el.textContent = Math.round(R.score * (1 - Math.pow(1 - f, 3))).toLocaleString('en-US'); if (f < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }
    DD.audio.sfx('clear');
    root.querySelector('[data-next]').onclick = () => { const i = DD.PACKS.indexOf(pack); DD.state.packId = DD.PACKS[(i + 1) % DD.PACKS.length].id; DD.store.set('pack', DD.state.packId); DD.go('menu'); };
    root.querySelector('[data-replay]').onclick = () => { DD.newRun(); DD.go('stage1'); };
    root.querySelector('[data-menu]').onclick = () => DD.go('menu');
    const mb = root.querySelector('[data-memo]');
    let memoText = R.memo.slice(0, 2).join(' ');
    if (mb) mb.onclick = () => {
      const o = DD.modal('ANALYST MEMO', `<label for="memo" style="font-size:1.05em;line-height:1.25">Explain one decision from this run: what you checked, what you decided, and why. It downloads as a .txt file.</label>
        <textarea id="memo" rows="7" style="font-family:Rajdhani,sans-serif;font-size:1.05em;color:#E6F6FF;background:rgba(0,0,0,.3);border:1px solid rgba(161,92,255,.6);padding:8px;resize:vertical">${DD.esc(memoText)}</textarea>
        <button class="btn" data-dl style="font-size:13px;padding:10px;color:var(--violet);border-color:var(--violet)">⇩ DOWNLOAD MEMO (.TXT)</button>`);
      const ta = o.querySelector('#memo'); setTimeout(() => ta.focus(), 40);
      ta.oninput = () => { memoText = ta.value; };
      o.querySelector('[data-dl]').onclick = () => {
        const text = `DUE DILIGENCE DASH · ANALYST MEMO\nPlayer: ${DD.player.name}\nPack: ${pack.name}\nScore: ${R.score} · Grade ${grade} · Trust ${Math.round(R.trust)}% · Harm ${R.harm}/10 · Budget left ${DD.money(R.budget)}\n\nMy explanation:\n${memoText}\n\nRun log:\n- ${R.memo.join('\n- ') || 'No mistakes logged.'}\n\nSources:\n${pack.cf.links.map((l) => '- ' + l.t + ': ' + l.u).join('\n')}\n`;
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' })); a.download = `analyst-memo-${pack.id}.txt`; document.body.appendChild(a); a.click(); a.remove();
        DD.toast('Memo downloaded', '#C9A6FF');
      };
    };
    if (DD.settings.reader) DD.announce(`Mission clear. Grade ${grade}. Score ${R.score}. Trust ${Math.round(R.trust)} percent. Harm ${R.harm} of 10.`);
  }
};
