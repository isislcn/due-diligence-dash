/* Mission briefing: why supply-chain risk matters, what players practise,
   how the 4 stages work and what is at stake in each sector.
   Shown the first time a player presses START; reachable any time from the landing page. */
DD.BRIEF = {
  why: 'Every chocolate bar, T-shirt and phone battery starts on a farm, in a mine or on a fishing boat that the brand never sees. That is where most deforestation, child labour and forced labour happen, several tiers below the logo. New EU and US laws now make companies prove where raw materials came from. Blocking goods on weak evidence also hurts honest small producers.',
  learn: [
    'Trace a product back to its source with real tools: satellites, sensors, audits and digital records.',
    'Weigh the evidence: tools flag risk, people make the call.',
    'Act in proportion: stop real harm without cutting off honest producers.'
  ],
  stages: [
    ['1', 'SOURCE', 'Satellite images: was land cleared or dug?'],
    ['2', 'TRANSIT', 'Sensor readings: does the shipment add up?'],
    ['3', 'AUDIT', 'Site photos: real conditions or staged?'],
    ['4', 'BORDER', 'Records and questions: release or detain?']
  ],
  sectors: {
    cocoa: 'Farms push into protected forest in West Africa, and children still work on many of them. You check the plot from space and the co-op’s records.',
    cotton: 'Cotton picked under forced labour can be blended into yarn far from the field. You test the claimed origin and follow the bale to the mill.',
    battery: 'Cobalt dug by hand in the DR Congo can mean unsafe pits and child labour. You spot new pits from orbit and track the ore across borders.',
    seafood: 'Boats switch off their trackers to fish illegally or pass catch to another ship, where crews can be trapped. You hunt dark vessels by satellite.',
    palm: 'Plantations expand into peat forest and land communities claim. You check the concession against satellite images and audit the estate.',
    cattle: 'A ranch that clears forest can sell calves to a clean ranch that sells to the slaughterhouse. You trace the animal’s whole life.'
  }
};

DD.screens.brief = {
  title: 'Mission briefing', music: 'menu',
  mount(root, params) {
    const B = DD.BRIEF;
    DD.store.set('briefSeen', true);
    root.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div style="width:150px;display:flex;align-items:center;gap:12px">${DD.accBtn()}<button data-back style="display:flex;align-items:center;gap:10px;color:var(--cyan)"><span style="width:36px;height:36px;border-radius:50%;border:2px solid #2EF2FF;box-shadow:0 0 12px #2EF2FF;display:flex;align-items:center;justify-content:center;font-size:22px">‹</span><span class="orb" style="font-size:15px;font-weight:700;text-shadow:0 0 8px #2EF2FF">Back</span></button></div>
        <h1>${DD.neon('MISSION BRIEFING', '#2EF2FF', '#D6FDFF', 30)}</h1>
        <span style="width:150px"></span>
      </div>
      <div style="display:flex;gap:22px;flex-grow:1;min-height:0">
        <div style="width:410px;display:flex;flex-direction:column;gap:10px">
          <div class="glass" style="padding:10px 14px;border-color:rgba(255,46,154,.6)">
            <div class="orb" style="font-size:12px;color:#FF2E9A;letter-spacing:1px;margin-bottom:4px">WHY SUPPLY-CHAIN RISK MATTERS</div>
            <p style="font-size:14px;line-height:1.3;margin:0">${B.why}</p>
          </div>
          <div class="glass" style="padding:10px 14px">
            <div class="orb" style="font-size:12px;color:var(--cyan);letter-spacing:1px;margin-bottom:4px">WHAT YOU WILL PRACTISE</div>
            ${B.learn.map((t) => `<div style="display:flex;gap:8px;font-size:14px;line-height:1.25;margin-top:3px"><span style="color:var(--cyan)">▸</span><span>${t}</span></div>`).join('')}
          </div>
        </div>
        <div style="flex-grow:1;display:flex;flex-direction:column;gap:5px">
          <div class="orb" style="font-size:12px;color:var(--cyan);letter-spacing:1px">SIX SECTORS · WHAT IS AT STAKE</div>
          ${DD.PACKS.map((p) => `<div style="border-left:3px solid ${p.c1};padding:3px 0 3px 10px"><div class="orb" style="font-size:12px;font-weight:700;color:${p.c1}">${p.name} <span style="font-weight:400;color:#B9C8FF;font-size:11px">· ${p.rules || ''}</span></div><div style="font-size:13px;line-height:1.22">${B.sectors[p.id] || ''}</div></div>`).join('')}
        </div>
      </div>
      <div style="display:flex;align-items:stretch;gap:8px">
        <div class="orb" style="width:84px;font-size:12px;line-height:1.3;color:#FFE14D;letter-spacing:1px;display:flex;align-items:center">THE 4 STAGES, ALL SECTORS</div>
        ${B.stages.map(([n, t, d]) => `<div class="glass" style="flex:1;padding:5px 9px;border-color:rgba(255,225,77,.5)"><div class="orb" style="font-size:12px;font-weight:700;color:#FFE14D">${n} · ${t}</div><div style="font-size:12.5px;line-height:1.2;margin-top:2px">${d}</div></div>`).join('')}
      </div>
      <div style="display:flex;justify-content:center;align-items:center;gap:22px;margin-bottom:6px">
        <a class="btn" href="methodology.html#context" target="_blank" rel="noopener" style="font-size:16px;padding:10px 18px;text-decoration:none">METHODOLOGY &amp; MORE INFO ↗</a>
        <button class="btn go" data-go style="font-size:20px">CREATE YOUR PLAYER PROFILE ▷</button>
      </div>`;
    root.querySelector('[data-back]').onclick = () => DD.go('menu');
    const go = () => { DD.audio.init(); DD.audio.sfx('click'); DD.go('profile', { thenPlay: true }); };
    root.querySelector('[data-go]').onclick = go;
    this.key = (e) => { if (!DD.overlayEl && e.key === 'Enter' && document.activeElement === document.body) go(); };
    window.addEventListener('keydown', this.key);
  },
  unmount() { window.removeEventListener('keydown', this.key); }
};
