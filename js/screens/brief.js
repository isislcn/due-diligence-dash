/* Mission briefing: shown after START on every new game. Covers only the selected sector:
   what is at stake, the rule in play, and the 4 missions (why the tech matters + how to win). */
DD.BRIEF = {
  why: 'Most harm hides several tiers below the brand, on the farm, in the mine or at sea. Laws now ask companies to prove where materials came from, and false alarms hurt honest producers.',
  sectors: {
    cocoa: 'Farms push into protected forest in West Africa, and children still work on many of them. Beans from many farms are mixed, so origin is easily lost.',
    cotton: 'Cotton picked under forced labour can be blended into yarn far from the field and sold with a new country of origin.',
    battery: 'Cobalt dug by hand in the DR Congo can mean unsafe pits and child labour, and the ore can be mixed into industrial supply.',
    seafood: 'Boats switch off their trackers to fish illegally or pass catch to another ship at sea, where crews can be trapped.',
    palm: 'Plantations expand into peat forest and onto land communities claim. Smallholders with few records are easy to exclude.',
    cattle: 'A ranch that clears forest can sell calves through a clean ranch, the only one the slaughterhouse sees.'
  },
  win1: {
    cocoa: 'Drag the divider to compare years. Tap forest lost inside the plot.',
    cotton: 'Tap any claimed field that was never planted.',
    battery: 'Tap new hand-dug pits inside the concession.',
    seafood: 'Tap dark vessels inside the protected zone.',
    palm: 'Drag the divider. Tap new clearing inside the plantation.',
    cattle: 'Drag the divider. Tap new pasture inside the ranch.'
  },
  sat: {
    cocoa: 'Satellites show forest lost after the 2020 cut-off without a site visit.',
    cotton: 'Satellites show whether the claimed fields were ever planted.',
    battery: 'Satellites show new hand-dug pits inside an industrial concession.',
    seafood: 'Radar satellites see vessels that switch off their location signal.',
    palm: 'Satellites show new clearing inside the plantation after 2020.',
    cattle: 'Satellites show forest turned into pasture after 2020.'
  }
};

DD.screens.brief = {
  title: 'Mission briefing', music: 'menu',
  mount(root) {
    const B = DD.BRIEF, p = DD.pack();
    const lc = (s) => s.split(' · ').pop().toLowerCase().replace(/(^|[\s-])\S/g, (m) => m.toUpperCase());
    const missions = [
      ['1 · SOURCE', p.s1.title, '#7CFF6B', DD.ICON.sat, B.sat[p.id] || B.sat.cocoa, (B.win1[p.id] || p.s1.mission) + ' Wrong flags cost trust.'],
      ['2 · TRANSIT', 'Sensor Spike', '#2EF2FF', DD.ICON.ship, `Sensors log weight, temperature and location, so gaps between ${lc(p.s2.from)} and ${lc(p.s2.to)} show up.`, 'Swipe through impossible or tampered readings. Let normal ones pass.'],
      ['3 · AUDIT', 'Real or AI?', '#FFC23D', DD.ICON.lens, 'Photos are key audit proof, but they can be staged, reused or made with AI.', 'Drag each photo left if fake or staged, right if real. Scan when unsure.'],
      ['4 · BORDER', 'Inspector + Boss', '#FF2E9A', DD.ICON.stamp, 'Digital records and credentials let customs check a claim in seconds.', 'Hold RELEASE or DETAIN on each dossier, then answer the reporter.']
    ];
    root.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex:none">
        <div style="width:150px;display:flex;align-items:center;gap:12px">${DD.accBtn()}<button data-back style="display:flex;align-items:center;gap:10px;color:var(--cyan)"><span style="width:36px;height:36px;border-radius:50%;border:2px solid #2EF2FF;box-shadow:0 0 12px #2EF2FF;display:flex;align-items:center;justify-content:center;font-size:22px">‹</span><span class="orb" style="font-size:15px;font-weight:700;text-shadow:0 0 8px #2EF2FF">Back</span></button></div>
        <h1>${DD.neon('MISSION BRIEFING', '#2EF2FF', '#D6FDFF', 30)}</h1>
        <span style="width:150px"></span>
      </div>
      <div class="glass" style="flex:none;display:flex;gap:16px;align-items:center;padding:12px 16px;border-color:${p.c1}">
        <div style="flex:none;filter:drop-shadow(0 0 8px ${p.c1})">${DD.hexIcon(p, 84, 73)}</div>
        <div style="display:flex;flex-direction:column;gap:4px;min-width:0">
          <div class="orb" style="font-size:16px;font-weight:700;color:${p.c1}">${p.name} · ${p.region} <span style="font-size:12px;font-weight:400;color:#B9C8FF">· RULE IN PLAY: ${p.rules}</span></div>
          <div style="font-size:16px;line-height:1.25">${B.sectors[p.id] || ''}</div>
          <div style="font-size:15px;line-height:1.25;color:#FFB0D8">Why it matters: ${B.why}</div>
        </div>
      </div>
      <div class="orb" style="flex:none;font-size:12px;letter-spacing:1.5px;color:#FFE14D">YOUR 4 MISSIONS</div>
      <div style="flex:1 1 auto;min-height:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px">
        ${missions.map(([n, t, c, ic, why, win]) => `<div class="glass" style="border-color:${c}99;padding:10px 12px;display:flex;flex-direction:column;gap:8px;min-height:0;overflow:hidden">
          <div style="display:flex;align-items:center;gap:8px">${DD.icon(ic, c, 24, 2)}<div style="display:flex;flex-direction:column;line-height:1.1"><span class="orb" style="font-size:11px;color:${c}">${n}</span><span class="orb" style="font-size:14px;font-weight:700;color:#fff">${t}</span></div></div>
          <div style="font-size:16px;line-height:1.22"><span class="orb" style="font-size:11px;color:${c}">WHY THE TECH · </span>${why}</div>
          <div style="font-size:16px;line-height:1.22;color:#D6DEFF"><span class="orb" style="font-size:11px;color:${c}">HOW TO WIN · </span>${win}</div>
        </div>`).join('')}
      </div>
      <div style="flex:none;display:flex;justify-content:center;align-items:center;gap:22px;padding-bottom:4px">
        <a class="btn" href="methodology.html#context" target="_blank" rel="noopener" style="font-size:15px;padding:12px 18px;text-decoration:none">METHODOLOGY &amp; MORE INFO ↗</a>
        <button class="btn go" data-go style="font-size:20px;padding:10px 18px">CREATE YOUR PLAYER PROFILE ▷</button>
      </div>`;
    root.querySelector('[data-back]').onclick = () => DD.go('menu');
    const go = () => { DD.audio.init(); DD.audio.sfx('click'); DD.go('profile', { thenPlay: true }); };
    root.querySelector('[data-go]').onclick = go;
    this.key = (e) => { if (!DD.overlayEl && e.key === 'Enter' && document.activeElement === document.body) go(); };
    window.addEventListener('keydown', this.key);
  },
  unmount() { window.removeEventListener('keydown', this.key); }
};
