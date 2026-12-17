/* Mission briefing: shown after START on every new game. Covers only the selected sector:
   what is at stake, the rule in play, and the 4 missions (why the tech matters; how to play is on each stage's intro card). */
DD.BRIEF = {
  why: 'Most harm hides deep in the supply chain. Prove origin, but don\'t punish honest producers.',
  sectors: {
    cocoa: 'Farms push into protected forest, children work on many, and mixed beans hide the origin.',
    cotton: 'Forced-labour cotton can be blended into yarn abroad and sold under a new origin.',
    battery: 'Hand-dug DR Congo cobalt can mean child labour, then gets mixed into industrial supply.',
    seafood: 'Boats go dark to fish illegally or move catch at sea, where crews get trapped.',
    palm: 'Plantations spread into peat forest and community land, and smallholders get shut out.',
    cattle: 'Calves from cleared forest can pass through a clean ranch, the only one buyers see.'
  },
  // one line per mission: what you do, and why it matters (laptop cards and phone list)
  short: {
    cocoa: ['Check plots from space: forest cut after 2020 breaks the EUDR.', 'Track beans to the port: route gaps can hide cleared-farm beans.', 'Judge co-op photos: staged shots can hide child labour.', 'Release or detain: credentials prove origin in seconds.'],
    cotton: ['Check the claimed fields: an unplanted one means a false origin.', 'Track bales to the mill: blending can hide forced-labour fibre.', 'Judge mill photos: staged shots can hide forced labour.', 'Release or detain: the importer must prove it is clean.'],
    battery: ['Find hand-dug pits in a mine declared industrial only.', 'Track ore to the port: extra tonnes mean untraced cobalt.', 'Judge mine photos: staged shots can hide child labour.', 'Release or detain: a battery passport needs a clean trail.'],
    seafood: ['Spot vessels that went dark inside a protected zone.', 'Track the catch: dark hours can hide transfers at sea.', 'Judge crew photos: staged shots can hide forced labour.', 'Release or detain: the catch certificate must match the trip.'],
    palm: ['Check the plantation from space: new clearing breaks the EUDR.', 'Track fruit to the mill: untraced tonnes hide risky farms.', 'Judge estate photos: staged shots can hide land grabs.', 'Release or detain: credentials prove origin in seconds.'],
    cattle: ['Check the ranch from space: new pasture breaks the EUDR.', 'Track the herd: unlisted ranches can hide cleared land.', 'Judge ranch photos: staged shots can hide clearing.', 'Release or detain: every ranch in the chain must check out.']
  }
};

DD.screens.brief = {
  title: 'Mission briefing', music: 'menu',
  mount(root) {
    const B = DD.BRIEF, p = DD.pack();
    const L = B.short[p.id] || B.short.cocoa;
    const missions = [
      ['1 · SOURCE', p.s1.title, '#7CFF6B', DD.ICON.sat, L[0]],
      ['2 · TRANSIT', 'Sensor Spike', '#2EF2FF', DD.ICON.ship, L[1]],
      ['3 · AUDIT', 'Real or AI?', '#FFC23D', DD.ICON.lens, L[2]],
      ['4 · BORDER', 'Inspector + Boss', '#FF2E9A', DD.ICON.stamp, L[3]]
    ];
    root.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex:none">
        <div style="width:150px;display:flex;align-items:center;gap:12px">${DD.accBtn()}<button data-back style="display:flex;align-items:center;gap:10px;color:var(--cyan)"><span style="width:36px;height:36px;border-radius:50%;border:2px solid #2EF2FF;box-shadow:0 0 12px #2EF2FF;display:flex;align-items:center;justify-content:center;font-size:22px">‹</span><span class="orb" style="font-size:15px;font-weight:700;text-shadow:0 0 8px #2EF2FF">Back</span></button></div>
        <h1>${DD.neon('MISSION BRIEFING', '#2EF2FF', '#D6FDFF', 30)}</h1>
        <span style="width:150px"></span>
      </div>
      <div class="glass" style="flex:none;display:flex;gap:18px;align-items:center;padding:16px 18px;margin-top:6px;border-color:${p.c1}">
        <div style="flex:none;filter:drop-shadow(0 0 8px ${p.c1})">${DD.hexIcon(p, 84, 73)}</div>
        <div style="display:flex;flex-direction:column;gap:4px;min-width:0">
          <div class="orb" style="font-size:16px;font-weight:700;color:${p.c1}">${p.name} · ${p.region} </div>
          <div class="rd" style="font-size:14px;color:#B9C8FF">Rule in play: ${p.rules}</div>
          <div class="rd" style="font-size:16px;line-height:1.35">${B.sectors[p.id] || ''}</div>
          <div class="rd" style="font-size:14.5px;line-height:1.35;color:#FFB0D8">Why it matters: ${B.why}</div>
        </div>
      </div>
      <div class="orb" style="flex:none;font-size:13px;letter-spacing:1.5px;color:#FFE14D;margin-top:8px">YOUR 4 MISSIONS</div>
      <div style="flex:none;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px">
        ${missions.map(([n, t, c, ic, why]) => `<div class="glass" style="border-color:${c}99;padding:14px 14px 16px;display:flex;flex-direction:column;gap:10px;min-height:150px">
          <div style="display:flex;align-items:center;gap:8px">${DD.icon(ic, c, 30, 2)}<div style="display:flex;flex-direction:column;line-height:1.1"><span class="orb" style="font-size:11px;color:${c}">${n}</span><span class="orb" style="font-size:14px;font-weight:700;color:#fff">${t}</span></div></div>
          <div class="rd" style="font-size:15.5px;line-height:1.35">${why}</div>
        </div>`).join('')}
      </div>
      <div style="flex:1"></div>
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
