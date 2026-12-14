/* Scenario packs: theme + all stage content.
   Companies, vessels, farms and people are fictional. Regulations and "Go deeper" links are real.
   To add a pack, copy one object and edit it; the engine reads everything from here. */
DD.PACKS = [
/* ====================================================== COCOA */
{
  id: 'cocoa', name: 'COCOA', theme: 'JUNGLE GOLD', c1: '#FFB347', c2: '#7CFF6B', c3: '#8B4A2B',
  d: 'M12 3c-4 0-6 4-6 9s2 9 6 9 6-4 6-9-2-9-6-9zM12 3v18M9 4.5c-1 2-1.5 5-1.5 7.5s.5 5.5 1.5 7.5M15 4.5c1 2 1.5 5 1.5 7.5s-.5 5.5-1.5 7.5',
  d2: 'M12 3c1-2 3-2.5 5-2M17 1c1 2 0 4-2 4M3 20c1-1 2-1 3 0',
  region: 'WEST AFRICA', risks: 'deforestation, child labour', rules: 'EU Deforestation Regulation (EUDR)',
  s1: { terrain: 'forest', title: 'Spot the Clearing', mission: 'Drag the divider. Tap forest lost inside the plot after 31 Dec 2020.', found: 'FOREST LOSS FOUND!', clean: 'CLEAN PLOT ✓', plot: 'CI', before: 'BEFORE · DEC 2020', harm: 'An honest cocoa farmer lost their buyer' },
  s2: { from: 'CO-OP · SOUBRÉ', to: 'PORT · SAN-PÉDRO', border: 'WAREHOUSE CHECK', sea: true, readings: [
    { k: 'gps', t: 'GPS TRACKER', v: 'CO-OP → PORT IN 3 MIN', bad: true },
    { k: 'weight', t: 'WEIGHT SENSOR', v: '+6 TONNES AT WAREHOUSE', bad: true },
    { k: 'seal', t: 'TAMPER SEAL', v: '#C19 OPENED 02:40', bad: true },
    { k: 'id', t: 'FARM ID', v: 'PLOT NOT IN REGISTRY', bad: true },
    { k: 'gps', t: 'GPS TRACKER', v: 'ROUTE MATCHES PLAN', bad: false },
    { k: 'temp', t: 'HUMIDITY', v: '62% · NORMAL', bad: false },
    { k: 'weight', t: 'WEIGHT SENSOR', v: '24 TONNES · MATCHES', bad: false },
    { k: 'id', t: 'FARM ID', v: 'GEOLOCATED · SIGNED', bad: false },
    { k: 'seal', t: 'TAMPER SEAL', v: '#C19 INTACT', bad: false },
    { k: 'none', t: 'SMART SENSOR', v: 'NO SIGNAL ···', bad: null },
    { k: 'none', t: 'GPS TRACKER', v: 'NO SIGNAL ···', bad: null }
  ] },
  s3: { scene: 'farm', sign: ['CO-OP 14 · SAFETY FIRST', 'C0-0P 1A · SAFTEY FRlST'], cards: [
    { claim: 'Co-op 14 · no children working at harvest', real: false, tells: ['clone', 'sign'], c2pa: false, exif: null, issuer: false },
    { claim: 'Co-op 14 · new school drop-off point', real: true, tells: [], c2pa: false, exif: 'Pixel 7a', issuer: true },
    { claim: 'Farm 220 · adults pod-breaking, protective gloves', real: false, tells: ['shadow'], c2pa: false, exif: 'Galaxy A14', issuer: false, stock: true },
    { claim: 'Field visit · fermentation boxes', real: true, tells: [], c2pa: true, exif: 'iPhone 13', issuer: true },
    { claim: 'Farm 31 · shade trees replanted', real: false, tells: ['clone'], c2pa: false, exif: null, issuer: true },
    { claim: 'Co-op 9 · remediation training', real: true, tells: [], c2pa: false, exif: 'Moto G54', issuer: true }
  ] },
  s4: { transport: 'sea', ships: [
    { goods: 'COCOA BEANS', qty: '24 TONNES', carrier: 'MV OKOUME STAR', origin: 'CO-OP 14 · SOUBRÉ', cred: { name: 'Co-op Traceability Certificate', issuer: 'did:web:cocoacert.example', status: 'valid' }, zk: { claim: 'All plots outside protected forest', ok: true }, track: { gap: 0, note: 'Route matches plan' }, origin_ok: true, log_ok: true, audit_ok: true, answer: 'release', why: 'Every check passed.' },
    { goods: 'COCOA BEANS', qty: '18 TONNES', carrier: 'MV OKOUME STAR', origin: 'FARM 220 · DUÉKOUÉ', cred: { name: 'Farm Licence', issuer: 'did:web:cocoacert.example', status: 'revoked' }, zk: { claim: 'All plots outside protected forest', ok: false }, track: { gap: 0, note: 'Route matches plan' }, origin_ok: false, log_ok: true, audit_ok: false, answer: 'detain', why: 'Revoked licence and the zero-knowledge proof failed.' },
    { goods: 'COCOA BUTTER', qty: '12 TONNES', carrier: 'MV LAGUNE 3', origin: 'GRINDER · ABIDJAN', cred: { name: 'Processor Certificate', issuer: 'did:web:grinders.example', status: 'valid' }, zk: { claim: 'Beans traced to verified co-ops', ok: null }, track: { gap: 6, note: 'Truck GPS off 6 hours between farms' }, origin_ok: false, log_ok: false, audit_ok: true, more: 'Warehouse log shows 4 tonnes of untraced beans mixed in.', answer: 'detain', cond: true, why: 'Untraced beans were mixed into the batch.' },
    { goods: 'COCOA BEANS', qty: '20 TONNES', carrier: 'MV LAGUNE 3', origin: 'CO-OP 9 · MÉAGUI', cred: { name: 'Co-op Traceability Certificate', issuer: 'did:web:cocoacert.example', status: 'valid' }, zk: { claim: 'All plots outside protected forest', ok: true }, track: { gap: 2, note: 'Short signal loss in a known dead zone' }, origin_ok: true, log_ok: true, audit_ok: true, answer: 'release', why: 'The short gap is a known coverage dead zone; everything else checks out.' },
    { goods: 'COCOA BEANS', qty: '30 TONNES', carrier: 'MV BANDAMA', origin: 'TRADER · UNLISTED', cred: { name: 'Export Permit', issuer: 'did:web:unknown-issuer.example', status: 'unknown' }, zk: { claim: 'All plots outside protected forest', ok: null }, track: { gap: 9, note: 'GPS off 9 hours near a national park' }, origin_ok: false, log_ok: false, audit_ok: false, answer: 'detain', why: 'Unknown issuer, no proof and a long gap near a protected park.' }
  ] },
  boss: [
    { q: 'Why did satellite images matter for cocoa?', a: ['They show forest loss after the cut-off date', 'They prove workers are paid', 'They replace audits completely'], c: 0 },
    { q: 'A GPS tracker shows no signal. What does that prove?', a: ['Nothing yet: missing data is not guilt', 'The shipment is illegal', 'The farm is deforested'], c: 0 },
    { q: 'What happens to a farmer if you wrongly flag their plot?', a: ['They can lose their buyer', 'Nothing at all', 'They get a bonus'], c: 0 }
  ],
  cfShort: 'Most cocoa comes from small farms in Côte d\'Ivoire and Ghana, where farms have spread into protected forest and child labour remains widespread. Co-ops and traders mix lots, so origin is easily lost. The EUDR requires traceability to plots not deforested after 31 December 2020.',
  cf: { title: 'COCOA & THE DEFORESTATION CUT-OFF', text: 'The EU Deforestation Regulation covers cocoa, coffee, cattle, oil palm, rubber, soya and wood. Operators must show their products were not grown on land deforested after 31 December 2020. After two delays (the latest is Regulation (EU) 2025/2650), large and medium operators must comply from 30 December 2026, and micro and small enterprises from 30 June 2027. The Commission\'s May 2026 review kept those dates.',
    links: [
      { t: 'EU Access2Markets: EUDR delay until December 2026', u: 'https://trade.ec.europa.eu/access-to-markets/en/news/delay-until-december-2026-and-other-developments-implementation-eudr-regulation' },
      { t: 'Regulation (EU) 2023/1115 on EUR-Lex', u: 'https://eur-lex.europa.eu/eli/reg/2023/1115/oj/eng' },
      { t: 'Global Forest Watch: forest-loss maps', u: 'https://www.globalforestwatch.org/' }
    ] }
},
/* ====================================================== COTTON */
{
  id: 'cotton', name: 'COTTON', theme: 'LOOM LIGHT', c1: '#F4F1FF', c2: '#FF5AB4', c3: '#7FB8FF',
  d: 'M12 9a3 3 0 1 1 0-6 3 3 0 0 1 0 6zM8 13a3 3 0 1 1 0-6 3 3 0 0 1 0 6zM16 13a3 3 0 1 1 0-6 3 3 0 0 1 0 6zM12 16a3 3 0 1 1 0-6 3 3 0 0 1 0 6z',
  d2: 'M7 15l5 3 5-3M12 18v4M3 21c4-2 14-2 18 0',
  region: 'GLOBAL APPAREL', risks: 'forced labour, hidden origin', rules: 'US Uyghur Forced Labor Prevention Act (UFLPA)',
  s1: { terrain: 'cropland', title: 'Check the Field', mission: 'The supplier says this farm grew the cotton. Tap any claimed field that was never planted.', found: 'FALSE ORIGIN FOUND!', clean: 'FIELDS CHECK OUT ✓', plot: 'FARM', before: 'BEFORE · SOWING', harm: 'An honest farm was wrongly rejected' },
  s2: { from: 'GIN · FIELD STATION', to: 'SPINNING MILL', border: 'YARN BLENDING', sea: false, readings: [
    { k: 'id', t: 'BALE ID', v: 'ISSUED AFTER SHIPPING', bad: true },
    { k: 'weight', t: 'WEIGHT SENSOR', v: '+3 TONNES AT BLENDING', bad: true },
    { k: 'gps', t: 'GPS TRACKER', v: 'DETOUR VIA UNLISTED GIN', bad: true },
    { k: 'seal', t: 'TAMPER SEAL', v: '#Y07 RESEALED 04:15', bad: true },
    { k: 'id', t: 'ISOTOPE TEST', v: 'ORIGIN MISMATCH', bad: true },
    { k: 'gps', t: 'GPS TRACKER', v: 'ROUTE MATCHES PLAN', bad: false },
    { k: 'id', t: 'BALE ID', v: 'SIGNED AT GIN', bad: false },
    { k: 'weight', t: 'WEIGHT SENSOR', v: '18 TONNES · MATCHES', bad: false },
    { k: 'temp', t: 'MOISTURE', v: '8% · NORMAL', bad: false },
    { k: 'none', t: 'SMART SENSOR', v: 'NO SIGNAL ···', bad: null }
  ] },
  s3: { scene: 'mill', sign: ['SAFETY FIRST · WORK AREA', 'SAFTEY FRlST W0RK'], cards: [
    { claim: 'Mill 22 · all workers 18+, wages paid on time', real: false, tells: ['clone', 'sign'], c2pa: false, exif: null, issuer: false },
    { claim: 'Mill 5 · fire exits clear', real: true, tells: [], c2pa: true, exif: 'iPhone 14', issuer: true },
    { claim: 'Mill 22 · dormitory doors unlocked', real: false, tells: ['sign'], c2pa: false, exif: 'Galaxy S21', issuer: false, stock: true },
    { claim: 'Mill 8 · worker committee meeting', real: true, tells: [], c2pa: false, exif: 'Redmi 12', issuer: true },
    { claim: 'Mill 22 · break room in use', real: false, tells: ['clone'], c2pa: false, exif: null, issuer: true },
    { claim: 'Mill 5 · new ventilation', real: true, tells: [], c2pa: false, exif: 'Pixel 6', issuer: true }
  ] },
  s4: { transport: 'sea', ships: [
    { goods: 'COTTON YARN', qty: '18 TONNES', carrier: 'MV LOOMSTAR', origin: 'MILL 5', cred: { name: 'Supplier Traceability Credential', issuer: 'did:web:fibretrace.example', status: 'valid' }, zk: { claim: 'Fibre origin outside high-risk regions', ok: true }, track: { gap: 0, note: 'Route matches plan' }, origin_ok: true, log_ok: true, audit_ok: true, answer: 'release', why: 'Traceable origin and clean records.' },
    { goods: 'T-SHIRTS', qty: '40,000 UNITS', carrier: 'MV LOOMSTAR', origin: 'FACTORY 3 · VIA MILL 22', cred: { name: 'Fibre Origin Credential', issuer: 'did:web:fibretrace.example', status: 'revoked' }, zk: { claim: 'Fibre origin outside high-risk regions', ok: false }, track: { gap: 0, note: 'Route matches plan' }, origin_ok: false, log_ok: true, audit_ok: false, answer: 'detain', why: 'Credential revoked and the origin proof failed: under the UFLPA the importer must prove otherwise.' },
    { goods: 'DENIM FABRIC', qty: '9 TONNES', carrier: 'MV INDIGO', origin: 'MILL 8', cred: { name: 'Supplier Traceability Credential', issuer: 'did:web:fibretrace.example', status: 'valid' }, zk: { claim: 'Fibre origin outside high-risk regions', ok: null }, track: { gap: 3, note: 'Container scan delayed 3 hours at hub' }, origin_ok: true, log_ok: false, audit_ok: true, more: 'Isotope test of a fibre sample matches the declared origin.', answer: 'release', cond: true, why: 'The extra test confirmed origin; a conditional release with follow-up is reasonable.' },
    { goods: 'COTTON YARN', qty: '22 TONNES', carrier: 'MV INDIGO', origin: 'TRADER · UNLISTED', cred: { name: 'Mill Certificate', issuer: 'did:web:unknown-issuer.example', status: 'unknown' }, zk: { claim: 'Fibre origin outside high-risk regions', ok: null }, track: { gap: 0, note: 'Route matches plan' }, origin_ok: false, log_ok: true, audit_ok: false, answer: 'detain', why: 'Unknown issuer and no origin proof.' },
    { goods: 'HOODIES', qty: '25,000 UNITS', carrier: 'MV PATCHWORK', origin: 'FACTORY 11 · MILL 5', cred: { name: 'Supplier Traceability Credential', issuer: 'did:web:fibretrace.example', status: 'valid' }, zk: { claim: 'Fibre origin outside high-risk regions', ok: true }, track: { gap: 1, note: 'Brief signal loss in port' }, origin_ok: true, log_ok: true, audit_ok: true, answer: 'release', why: 'Clean chain of custody.' }
  ] },
  boss: [
    { q: 'Under the UFLPA, who has to prove goods are free of forced labour?', a: ['The importer', 'The customs officer', 'The shopper'], c: 0 },
    { q: 'An audit photo shows the same worker three times. Why is that a red flag?', a: ['It may be AI-generated or staged', 'It proves wages are paid', 'It is normal in mills'], c: 0 },
    { q: 'Why can a yarn-blending step hide risk?', a: ['Untraced fibre can be mixed in', 'Blending removes all fibre IDs legally', 'It changes the cotton colour'], c: 0 },
    { q: 'How will the EU Forced Labour Regulation (from Dec 2027) differ from the UFLPA?', a: ['EU authorities must build the case; there is no region-wide presumption', 'It will only cover cotton', 'Importers will never have to answer questions'], c: 0 }
  ],
  cfShort: 'Cotton is ginned, spun and sewn in different countries and blended into one yarn, so fibre picked under state-imposed forced labour can reach a garment labelled with another origin. Under the UFLPA, goods with Xinjiang inputs are presumed tainted unless the importer proves otherwise.',
  cf: { title: 'COTTON & THE BURDEN OF PROOF', text: 'The US Uyghur Forced Labor Prevention Act, in force since June 2022, presumes that goods made wholly or partly in Xinjiang, or by listed entities, are made with forced labour. Importers must rebut that presumption with evidence, which is why traceability down to the fibre matters.',
    links: [
      { t: 'US CBP: UFLPA enforcement statistics', u: 'https://www.cbp.gov/newsroom/stats/trade/uyghur-forced-labor-prevention-act-statistics' },
      { t: 'US DHS: UFLPA strategy and Entity List', u: 'https://www.dhs.gov/uflpa' },
      { t: 'US CBP: forced labour enforcement', u: 'https://www.cbp.gov/trade/programs-administration/forced-labor' }
    ] }
},
/* ====================================================== BATTERY */
{
  id: 'battery', name: 'BATTERY', theme: 'VOLT CORE', c1: '#2EF2FF', c2: '#FFE14D', c3: '#3D5CFF',
  d: 'M7 5h8v16H7zM9 3h4v2M18 8l3 2-3 2 3 2-3 2', d2: 'M12 9l-2 4h3l-2 4',
  region: 'CENTRAL AFRICA → ASIA → EU', risks: 'unsafe artisanal mining, child labour', rules: 'EU Battery Regulation (battery passport)',
  s1: { terrain: 'mining', title: 'Spot the Pits', mission: 'This concession is declared industrial only. Tap new hand-dug pits that appeared inside it.', found: 'HIDDEN PITS FOUND!', clean: 'CONCESSION CLEAN ✓', plot: 'CONC', before: 'BEFORE · LAST YEAR', harm: 'A compliant mine lost its contract' },
  s2: { from: 'MINE · KOLWEZI', to: 'PORT · DAR ES SALAAM', border: 'BORDER · KASUMBALESA', sea: true, landIcon: { d: 'M7.5 7.5L19 19M16.5 7.5L5 19', d2: 'M3 6.5l3.5-3.5 3 3-3.5 3.5zM21 6.5l-3.5-3.5-3 3 3.5 3.5z' }, readings: [
    { k: 'gps', t: 'GPS TRACKER', v: 'MINE → PORT IN 4 MIN', bad: true },
    { k: 'seal', t: 'TAMPER SEAL', v: '#A77 OPENED 03:12', bad: true },
    { k: 'weight', t: 'WEIGHT SENSOR', v: '+4.2 TONNES AT PORT', bad: true },
    { k: 'ais', t: 'SHIP SIGNAL (AIS)', v: 'OFF · 9 HOURS', bad: true },
    { k: 'id', t: 'ORIGIN MINE ID', v: 'DIGITALLY SIGNED', bad: false },
    { k: 'temp', t: 'TEMPERATURE', v: '31°C · NORMAL', bad: false },
    { k: 'gps', t: 'GPS TRACKER', v: 'BORDER CROSSED ON TIME', bad: false },
    { k: 'weight', t: 'WEIGHT SENSOR', v: '28 TONNES · MATCHES', bad: false },
    { k: 'seal', t: 'TAMPER SEAL', v: '#A77 INTACT', bad: false },
    { k: 'none', t: 'SMART SENSOR', v: 'NO SIGNAL ···', bad: null },
    { k: 'none', t: 'GPS TRACKER', v: 'NO SIGNAL ···', bad: null }
  ] },
  s3: { scene: 'mine', sign: ['ZONE B · HELMETS ON', 'Z0NE 8 · HELMTS 0N'], cards: [
    { claim: 'Site 4 · all workers over 18, helmets on', real: false, tells: ['clone', 'sign'], c2pa: false, exif: null, issuer: false },
    { claim: 'Site 2 · new ventilation shaft', real: true, tells: [], c2pa: true, exif: 'iPhone 12', issuer: true },
    { claim: 'Site 4 · first-aid post staffed', real: false, tells: ['shadow'], c2pa: false, exif: 'Galaxy A52', issuer: false, stock: true },
    { claim: 'Cooperative 7 · safety briefing', real: true, tells: [], c2pa: false, exif: 'Tecno Spark 10', issuer: true },
    { claim: 'Site 9 · no children on site', real: false, tells: ['clone'], c2pa: false, exif: null, issuer: true },
    { claim: 'Site 2 · ore weighing station', real: true, tells: [], c2pa: false, exif: 'Pixel 7', issuer: true }
  ] },
  s4: { transport: 'sea', ships: [
    { goods: 'COBALT HYDROXIDE', qty: '28 TONNES', carrier: 'MV KESTREL', origin: 'SITE 2 · KOLWEZI', cred: { name: 'Responsible Mineral Credential', issuer: 'did:web:mineralcert.example', status: 'valid' }, zk: { claim: 'No artisanal ore mixed in', ok: true }, track: { gap: 0, note: 'Route matches plan' }, origin_ok: true, log_ok: true, audit_ok: true, answer: 'release', why: 'Every check passed.' },
    { goods: 'COBALT HYDROXIDE', qty: '32 TONNES', carrier: 'MV KESTREL', origin: 'SITE 4 · KOLWEZI', cred: { name: 'Responsible Mineral Credential', issuer: 'did:web:mineralcert.example', status: 'revoked' }, zk: { claim: 'No artisanal ore mixed in', ok: false }, track: { gap: 0, note: 'Route matches plan' }, origin_ok: false, log_ok: false, audit_ok: false, answer: 'detain', why: 'Revoked credential, failed proof and a weight jump at the port.' },
    { goods: 'BATTERY CELLS', qty: '12,000 UNITS', carrier: 'MV VOLTA', origin: 'CELL PLANT · ASIA', cred: { name: 'Digital Battery Passport', issuer: 'did:web:passport.example', status: 'valid' }, zk: { claim: 'Cobalt traced to audited mines', ok: null }, track: { gap: 5, note: 'Ship signal off 5 hours near a transfer hotspot' }, origin_ok: true, log_ok: false, audit_ok: true, more: 'Port camera footage shows no transfer at sea; the gap matches a storm detour.', answer: 'release', cond: true, why: 'The extra evidence explained the gap.' },
    { goods: 'COPPER-COBALT ORE', qty: '40 TONNES', carrier: 'TRUCK CONVOY 7', origin: 'TRADER · UNLISTED', cred: { name: 'Export Permit', issuer: 'did:web:unknown-issuer.example', status: 'unknown' }, zk: { claim: 'No artisanal ore mixed in', ok: null }, track: { gap: 11, note: 'GPS off 11 hours at the border' }, origin_ok: false, log_ok: false, audit_ok: false, answer: 'detain', why: 'Unknown issuer and an 11-hour gap at the border.' },
    { goods: 'EV BATTERY PACKS', qty: '600 UNITS', carrier: 'MV VOLTA', origin: 'PACK PLANT · EU', cred: { name: 'Digital Battery Passport', issuer: 'did:web:passport.example', status: 'valid' }, zk: { claim: 'Cobalt traced to audited mines', ok: true }, track: { gap: 0, note: 'Route matches plan' }, origin_ok: true, log_ok: true, audit_ok: true, answer: 'release', why: 'Clean passport and proof.' }
  ] },
  boss: [
    { q: 'What will an EU battery passport hold?', a: ['Information about the battery and its materials', "The owner's home address", 'Only the price'], c: 0 },
    { q: 'A weight sensor jumps +4 tonnes at the port. What might it mean?', a: ['Untraced ore was added', 'The ship is faster', 'Nothing, sensors always drift that much'], c: 0 },
    { q: 'Why not simply ban all artisanal cobalt?', a: ['It could push miners into worse, hidden work', 'Artisanal cobalt is not real cobalt', 'Bans are always easy to enforce'], c: 0 }
  ],
  cfShort: 'The DR Congo supplies about three quarters of the world\'s mined cobalt. Some is dug by hand in unsafe pits, sometimes by children, and mixed into industrial supply. The EU Battery Regulation adds due diligence for cobalt, lithium, nickel and graphite, plus a digital battery passport.',
  cf: { title: 'BATTERIES & THE DIGITAL PASSPORT', text: 'The EU Battery Regulation (2023/1542) adds supply-chain due diligence for cobalt, natural graphite, lithium and nickel, and a digital battery passport. Battery passports for EV, light-transport and large industrial batteries become mandatory from 18 February 2027. The due diligence duties were postponed by Regulation (EU) 2025/1561 and now apply from 18 August 2027.',
    links: [
      { t: 'Regulation (EU) 2023/1542 on EUR-Lex', u: 'http://data.europa.eu/eli/reg/2023/1542/oj/eng' },
      { t: 'Regulation (EU) 2025/1561: due-diligence postponement', u: 'https://eur-lex.europa.eu/eli/reg/2025/1561/oj/eng' },
      { t: 'US Trade.gov: EU Batteries Regulation explainer', u: 'https://trade.gov/market-intelligence/eu-batteries-regulation-2023' }
    ] }
},
/* ====================================================== SEAFOOD */
{
  id: 'seafood', name: 'SEAFOOD', theme: 'DEEP SIGNAL', c1: '#2EF2D0', c2: '#7CFFB2', c3: '#0A4A8E',
  d: 'M2 12c4-5 11-6 16-1l3-3v8l-3-3c-5 5-12 4-16-1zM6 11h.01', d2: 'M2 20c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M14 9l1-3',
  region: 'PACIFIC & INDIAN OCEAN', risks: 'illegal fishing, forced labour at sea', rules: 'EU catch certificates · US forced-labour orders',
  s1: { terrain: 'ocean', title: 'Spot the Dark Fleet', mission: 'Radar satellites can see ships that switch off their location signal. Tap vessels inside the protected zone.', found: 'DARK VESSELS FOUND!', clean: 'ZONE CLEAR ✓', plot: 'MPA', before: 'BEFORE · LAST WEEK', harm: 'A legal fishing crew was wrongly reported' },
  s2: { from: 'FISHING GROUND', to: 'PORT · TRANSHIPMENT HUB', border: 'AT-SEA TRANSFER?', sea: true, lane: true, readings: [
    { k: 'ais', t: 'SHIP SIGNAL (AIS)', v: 'OFF · 14 HOURS', bad: true },
    { k: 'gps', t: 'VESSEL TRACK', v: 'MEETS REEFER AT SEA', bad: true },
    { k: 'weight', t: 'CATCH LOG', v: '+9 TONNES UNLOGGED', bad: true },
    { k: 'id', t: 'CATCH CERTIFICATE', v: 'ISSUED BEFORE TRIP', bad: true },
    { k: 'temp', t: 'COLD CHAIN', v: '-18°C · NORMAL', bad: false },
    { k: 'ais', t: 'SHIP SIGNAL (AIS)', v: 'CONTINUOUS', bad: false },
    { k: 'id', t: 'CATCH CERTIFICATE', v: 'VALIDATED BY FLAG STATE', bad: false },
    { k: 'weight', t: 'CATCH LOG', v: '18 TONNES · MATCHES', bad: false },
    { k: 'gps', t: 'VESSEL TRACK', v: 'INSIDE LICENSED ZONE', bad: false },
    { k: 'none', t: 'SMART SENSOR', v: 'NO SIGNAL ···', bad: null }
  ] },
  s3: { scene: 'dock', sign: ['CREW ONLY · LIFE JACKETS', 'CERW 0NLY · LFE JACKTS'], cards: [
    { claim: 'Vessel SEA STAR 9 · crew rest quarters', real: false, tells: ['clone', 'sign'], c2pa: false, exif: null, issuer: false },
    { claim: 'Port inspection · life jackets for all', real: true, tells: [], c2pa: true, exif: 'iPhone 13', issuer: true },
    { claim: 'Crew contracts signed on board', real: false, tells: ['shadow'], c2pa: false, exif: 'Galaxy A34', issuer: false, stock: true },
    { claim: 'Observer onboard · catch sorting', real: true, tells: [], c2pa: false, exif: 'Pixel 8', issuer: true },
    { claim: 'All passports held by crew', real: false, tells: ['clone'], c2pa: false, exif: null, issuer: true },
    { claim: 'Port meal break', real: true, tells: [], c2pa: false, exif: 'Moto E13', issuer: true }
  ] },
  s4: { transport: 'sea', ships: [
    { goods: 'TUNA LOINS', qty: '18 TONNES', carrier: 'SEA STAR 9', origin: 'PACIFIC ZONE 71', cred: { name: 'FishCert Catch Licence', issuer: 'did:web:fishcert.example', status: 'revoked' }, zk: { claim: 'Catch inside legal zones', ok: true }, track: { gap: 14, note: 'Signal off near a known transfer-at-sea hotspot' }, origin_ok: false, log_ok: false, audit_ok: false, answer: 'detain', why: 'Revoked licence and a 14-hour dark period.' },
    { goods: 'SKIPJACK', qty: '22 TONNES', carrier: 'PACIFIC DAWN', origin: 'ZONE 12', cred: { name: 'Catch Certificate', issuer: 'did:web:flagstate.example', status: 'valid' }, zk: { claim: 'Catch inside legal zones', ok: true }, track: { gap: 0, note: 'Continuous signal' }, origin_ok: true, log_ok: true, audit_ok: true, answer: 'release', why: 'Valid certificate, continuous track.' },
    { goods: 'FROZEN SHRIMP', qty: '9 TONNES', carrier: 'REEFER COLDWAVE', origin: 'MIXED · TRANSHIPPED', cred: { name: 'Catch Certificate', issuer: 'did:web:flagstate.example', status: 'valid' }, zk: { claim: 'All catch from licensed vessels', ok: null }, track: { gap: 6, note: 'Met two fishing vessels at sea' }, origin_ok: true, log_ok: false, audit_ok: true, more: 'Both fishing vessels had observers on board and continuous signal.', answer: 'release', cond: true, why: 'Extra evidence showed the transfer was monitored.' },
    { goods: 'SQUID', qty: '30 TONNES', carrier: 'LONG HAUL 5', origin: 'UNREPORTED', cred: { name: 'Catch Certificate', issuer: 'did:web:unknown-issuer.example', status: 'unknown' }, zk: { claim: 'Catch inside legal zones', ok: false }, track: { gap: 20, note: 'Signal off 20 hours at a zone boundary' }, origin_ok: false, log_ok: false, audit_ok: false, answer: 'detain', why: 'Unknown issuer, failed proof and 20 hours dark at a boundary.' },
    { goods: 'ALBACORE', qty: '14 TONNES', carrier: 'PACIFIC DAWN', origin: 'ZONE 12', cred: { name: 'Catch Certificate', issuer: 'did:web:flagstate.example', status: 'valid' }, zk: { claim: 'Catch inside legal zones', ok: true }, track: { gap: 2, note: 'Short gap from poor satellite coverage' }, origin_ok: true, log_ok: true, audit_ok: true, answer: 'release', why: 'A short gap in a known low-coverage area.' }
  ] },
  boss: [
    { q: 'A vessel goes dark for 14 hours. Is it always illegal?', a: ['No, but near a hotspot it needs explaining', 'Yes, always', 'No, signals never matter'], c: 0 },
    { q: 'Why do transfers at sea worry investigators?', a: ['Crews and catch can be moved without visiting a port', 'They make fish taste different', 'They are always banned'], c: 0 },
    { q: 'What does a zero-knowledge proof let a fishing company do?', a: ['Prove it fished legally without revealing exact spots', 'Hide its catch from customs', 'Skip all certificates'], c: 0 },
    { q: 'Fish caught by crews in forced labour: what can the EU do from December 2027?', a: ['Order it off the EU market under the Forced Labour Regulation', 'Nothing, the rule only covers factories', 'Only send the captain a warning'], c: 0 }
  ],
  cfShort: 'Vessels can stay at sea for months, switch off their trackers and pass catch to carrier ships, hiding illegal fishing and isolating crews trapped by debt. Researchers found over 55,000 suspected deliberate shut-offs in 2017–2019. The EU requires digital catch certificates; US Customs can block seafood made with forced labour.',
  cf: { title: 'GOING DARK AT SEA', text: 'Fishing vessels can switch off their location transponders (AIS). A study of 2017–2019 data found more than 55,000 suspected deliberate shut-offs, hiding almost 5 million hours of activity. Since 10 January 2026 the EU has required digital catch certificates for imported fishery products.',
    links: [
      { t: 'Global Fishing Watch: Disabled Signals research', u: 'https://globalfishingwatch.org/research-project-disabled-signals' },
      { t: '"Hotspots of Unseen Fishing Vessels" study Q&A', u: 'https://globalfishingwatch.org/article/hotspots-of-unseen-fishing-vessels-qa/' },
      { t: 'US CBP: Withhold Release Orders & Findings', u: 'https://www.cbp.gov/trade/forced-labor/withhold-release-orders-and-findings' },
      { t: 'European Commission: illegal fishing & catch certificates', u: 'https://oceans-and-fisheries.ec.europa.eu/fisheries/rules/illegal-fishing_en' }
    ] }
},
/* ====================================================== PALM OIL */
{
  id: 'palm', name: 'PALM OIL', theme: 'EMBER CANOPY', c1: '#4CFF8F', c2: '#FF7A3D', c3: '#B06CFF',
  d: 'M12 22V10M12 10C9 5 4 6 2.5 9M12 10c3-5 8-4 9.5-1M12 10c-1-4-4-7-7-7.5M12 10c1-4 4-7 7-7.5',
  d2: 'M10 14a2 2 0 1 0 4 0 2 2 0 0 0-4 0M18 17c0 2-1 3-2 3s-2-1-2-3 2-4 2-4 2 2 2 4z',
  region: 'SOUTHEAST ASIA', risks: 'peatland clearing, land rights', rules: 'EU Deforestation Regulation (EUDR)',
  s1: { terrain: 'forest', title: 'Spot the Clearing', mission: 'Drag the divider. Tap new clearing inside the plantation boundary after 31 Dec 2020.', found: 'NEW CLEARING FOUND!', clean: 'NO NEW CLEARING ✓', plot: 'KAL', before: 'BEFORE · DEC 2020', harm: 'A smallholder was cut from the mill' },
  s2: { from: 'PLANTATION', to: 'PORT · REFINERY', border: 'PALM OIL MILL', sea: true, readings: [
    { k: 'gps', t: 'TRUCK GPS', v: 'PICKUP FROM UNLISTED FARM', bad: true },
    { k: 'weight', t: 'MILL INTAKE', v: '+12 TONNES UNTRACED', bad: true },
    { k: 'id', t: 'FARM ID', v: 'PLOT INSIDE PEATLAND', bad: true },
    { k: 'seal', t: 'TANK SEAL', v: '#P3 OPENED 01:55', bad: true },
    { k: 'id', t: 'FARM ID', v: 'GEOLOCATED · SIGNED', bad: false },
    { k: 'weight', t: 'MILL INTAKE', v: '30 TONNES · MATCHES', bad: false },
    { k: 'temp', t: 'OIL TEMPERATURE', v: '55°C · NORMAL', bad: false },
    { k: 'gps', t: 'TRUCK GPS', v: 'ROUTE MATCHES PLAN', bad: false },
    { k: 'none', t: 'TRUCK GPS', v: 'NO SIGNAL ···', bad: null },
    { k: 'none', t: 'SMART SENSOR', v: 'NO SIGNAL ···', bad: null }
  ] },
  s3: { scene: 'plantation', sign: ['ESTATE 6 · NO BURNING', 'ESTAT3 6 · N0 BURNNG'], cards: [
    { claim: 'Estate 6 · community consent meeting', real: false, tells: ['clone', 'sign'], c2pa: false, exif: null, issuer: false },
    { claim: 'Smallholder plot · boundary marker', real: true, tells: [], c2pa: false, exif: 'Galaxy A15', issuer: true },
    { claim: 'Estate 6 · no fire on peat', real: false, tells: ['shadow'], c2pa: false, exif: 'Vivo Y17', issuer: false, stock: true },
    { claim: 'Mill · grievance hotline poster', real: true, tells: [], c2pa: true, exif: 'iPhone 15', issuer: true },
    { claim: 'Estate 2 · harvesters with safety gear', real: false, tells: ['clone'], c2pa: false, exif: null, issuer: true },
    { claim: 'Co-op · fresh fruit bunches weighed', real: true, tells: [], c2pa: false, exif: 'Oppo A78', issuer: true }
  ] },
  s4: { transport: 'sea', ships: [
    { goods: 'CRUDE PALM OIL', qty: '30 TONNES', carrier: 'TANKER EMBER', origin: 'SMALLHOLDER CO-OP', cred: { name: 'Plot Geolocation Credential', issuer: 'did:web:palmtrace.example', status: 'valid' }, zk: { claim: 'No plots cleared after 2020', ok: true }, track: { gap: 0, note: 'Route matches plan' }, origin_ok: true, log_ok: true, audit_ok: true, answer: 'release', why: 'Every check passed.' },
    { goods: 'CRUDE PALM OIL', qty: '45 TONNES', carrier: 'TANKER EMBER', origin: 'ESTATE 6', cred: { name: 'Mill Certificate', issuer: 'did:web:palmtrace.example', status: 'revoked' }, zk: { claim: 'No plots cleared after 2020', ok: false }, track: { gap: 0, note: 'Route matches plan' }, origin_ok: false, log_ok: false, audit_ok: false, answer: 'detain', why: 'Revoked certificate and clearing after the cut-off.' },
    { goods: 'PALM KERNEL OIL', qty: '15 TONNES', carrier: 'TANKER HAZE', origin: 'MILL · MIXED SUPPLY', cred: { name: 'Mill Certificate', issuer: 'did:web:palmtrace.example', status: 'valid' }, zk: { claim: 'All supplying plots mapped', ok: null }, track: { gap: 4, note: 'Truck GPS off 4 hours near a peat area' }, origin_ok: false, log_ok: true, audit_ok: true, more: 'Mill records show 2 of 40 supplying farms are not mapped yet.', answer: 'detain', cond: true, why: 'Unmapped supply; in Analyst mode a conditional release with a mapping deadline also works.' },
    { goods: 'REFINED PALM OIL', qty: '25 TONNES', carrier: 'TANKER HAZE', origin: 'REFINERY · CERTIFIED', cred: { name: 'Plot Geolocation Credential', issuer: 'did:web:palmtrace.example', status: 'valid' }, zk: { claim: 'No plots cleared after 2020', ok: true }, track: { gap: 1, note: 'Short gap in port' }, origin_ok: true, log_ok: true, audit_ok: true, answer: 'release', why: 'Clean records.' },
    { goods: 'CRUDE PALM OIL', qty: '50 TONNES', carrier: 'TANKER NOCTURNE', origin: 'TRADER · UNLISTED', cred: { name: 'Export Permit', issuer: 'did:web:unknown-issuer.example', status: 'unknown' }, zk: { claim: 'No plots cleared after 2020', ok: null }, track: { gap: 12, note: 'Signal off 12 hours during loading' }, origin_ok: false, log_ok: false, audit_ok: false, answer: 'detain', why: 'Unknown issuer and a long gap during loading.' }
  ] },
  boss: [
    { q: 'Which commodity list includes oil palm under the EUDR?', a: ['Cattle, cocoa, coffee, oil palm, rubber, soya, wood', 'Only timber', 'Only cocoa and coffee'], c: 0 },
    { q: 'Why do mills mixing many small farms make tracing hard?', a: ['Untraced fruit can enter the batch', 'Small farms never sell to mills', 'Mixing is illegal everywhere'], c: 0 },
    { q: 'What harm can strict rules cause smallholders?', a: ['They can be dropped if they cannot afford mapping', 'None at all', 'They always earn more'], c: 0 }
  ],
  cfShort: 'Plantations have spread into forest, peatland and community land. Millions of smallholders with few records are easier to exclude than support. Palm oil is covered by the EUDR.',
  cf: { title: 'PALM OIL & SMALLHOLDERS', text: 'Oil palm is one of the seven commodities in the EU Deforestation Regulation, alongside cattle, cocoa, coffee, rubber, soya and wood. Plots must be geolocated and free of deforestation after 2020, which is hard for smallholders without help to map their land.',
    links: [
      { t: 'Regulation (EU) 2023/1115 on EUR-Lex', u: 'https://eur-lex.europa.eu/eli/reg/2023/1115/oj/eng' },
      { t: 'EU Access2Markets: EUDR timeline', u: 'https://trade.ec.europa.eu/access-to-markets/en/news/delay-until-december-2026-and-other-developments-implementation-eudr-regulation' },
      { t: 'Global Forest Watch: forest-loss maps', u: 'https://www.globalforestwatch.org/' }
    ] }
},
/* ====================================================== CATTLE */
{
  id: 'cattle', name: 'CATTLE', theme: 'PAMPA DUSK', c1: '#FF6B8B', c2: '#FFC23D', c3: '#A6FF6B',
  d: 'M7 8h10v8a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3zM7 9L3 6M17 9l4-3M10 16h4', d2: 'M2 22h20M4 22v-3M8 22v-3M16 22v-3M20 22v-3M2 19.5h20',
  region: 'SOUTH AMERICA', risks: 'deforestation via indirect suppliers', rules: 'EU Deforestation Regulation (EUDR)',
  s1: { terrain: 'forest', title: 'Spot the New Pasture', mission: 'Drag the divider. Tap forest turned into pasture inside the ranch after 31 Dec 2020.', found: 'NEW PASTURE FOUND!', clean: 'RANCH CLEAN ✓', plot: 'PA', before: 'BEFORE · DEC 2020', harm: 'A compliant rancher lost their buyer' },
  s2: { from: 'CALF RANCH', to: 'PORT · SANTOS', border: 'FATTENING RANCH', sea: true, readings: [
    { k: 'gps', t: 'ANIMAL TRANSIT', v: 'FROM UNLISTED RANCH', bad: true },
    { k: 'id', t: 'RANCH ID', v: 'OVERLAPS PROTECTED LAND', bad: true },
    { k: 'weight', t: 'HEAD COUNT', v: '+140 CATTLE ARRIVED', bad: true },
    { k: 'seal', t: 'TRANSIT PERMIT', v: 'REUSED 3 TIMES', bad: true },
    { k: 'id', t: 'RANCH ID', v: 'MAPPED · SIGNED', bad: false },
    { k: 'gps', t: 'ANIMAL TRANSIT', v: 'MATCHES PERMIT', bad: false },
    { k: 'weight', t: 'HEAD COUNT', v: '320 · MATCHES', bad: false },
    { k: 'temp', t: 'COLD CHAIN', v: '-1°C · NORMAL', bad: false },
    { k: 'none', t: 'EAR TAG READER', v: 'NO SIGNAL ···', bad: null },
    { k: 'none', t: 'SMART SENSOR', v: 'NO SIGNAL ···', bad: null }
  ] },
  s3: { scene: 'ranch', sign: ['RANCH 12 · NO ENTRY', 'RANHC 12 · N0 ENTYR'], cards: [
    { claim: 'Ranch 12 · no new clearing', real: false, tells: ['clone', 'sign'], c2pa: false, exif: null, issuer: false },
    { claim: 'Ranch 4 · fenced forest reserve', real: true, tells: [], c2pa: true, exif: 'iPhone 14', issuer: true },
    { claim: 'Ranch 12 · workers with contracts', real: false, tells: ['shadow'], c2pa: false, exif: 'Galaxy M14', issuer: false, stock: true },
    { claim: 'Vet check · ear tags fitted', real: true, tells: [], c2pa: false, exif: 'Moto G84', issuer: true },
    { claim: 'Ranch 30 · cattle from own calves only', real: false, tells: ['clone'], c2pa: false, exif: null, issuer: true },
    { claim: 'Slaughterhouse · supplier map on wall', real: true, tells: [], c2pa: false, exif: 'Pixel 7', issuer: true }
  ] },
  s4: { transport: 'sea', ships: [
    { goods: 'FROZEN BEEF', qty: '24 TONNES', carrier: 'MV PAMPA', origin: 'RANCH 4 · DIRECT + 2 INDIRECT', cred: { name: 'Herd Traceability Credential', issuer: 'did:web:herdtrace.example', status: 'valid' }, zk: { claim: 'All supplying ranches deforestation-free', ok: true }, track: { gap: 0, note: 'Route matches plan' }, origin_ok: true, log_ok: true, audit_ok: true, answer: 'release', why: 'Direct and indirect ranches verified.' },
    { goods: 'LEATHER HIDES', qty: '8 TONNES', carrier: 'MV PAMPA', origin: 'TANNERY · MIXED', cred: { name: 'Tannery Certificate', issuer: 'did:web:herdtrace.example', status: 'revoked' }, zk: { claim: 'All supplying ranches deforestation-free', ok: false }, track: { gap: 0, note: 'Route matches plan' }, origin_ok: false, log_ok: false, audit_ok: false, answer: 'detain', why: 'Revoked certificate and failed proof.' },
    { goods: 'FROZEN BEEF', qty: '30 TONNES', carrier: 'MV DUSK', origin: 'RANCH 12 · INDIRECT UNKNOWN', cred: { name: 'Herd Traceability Credential', issuer: 'did:web:herdtrace.example', status: 'valid' }, zk: { claim: 'All supplying ranches deforestation-free', ok: null }, track: { gap: 0, note: 'Route matches plan' }, origin_ok: false, log_ok: true, audit_ok: true, more: 'Animal transit records show 140 cattle came from an unmapped calf ranch.', answer: 'detain', cond: true, why: 'Indirect supplier not mapped.' },
    { goods: 'CANNED BEEF', qty: '12 TONNES', carrier: 'MV DUSK', origin: 'PLANT · CERTIFIED', cred: { name: 'Herd Traceability Credential', issuer: 'did:web:herdtrace.example', status: 'valid' }, zk: { claim: 'All supplying ranches deforestation-free', ok: true }, track: { gap: 2, note: 'Short gap in port' }, origin_ok: true, log_ok: true, audit_ok: true, answer: 'release', why: 'Clean records.' },
    { goods: 'FROZEN BEEF', qty: '40 TONNES', carrier: 'MV NIGHT RIVER', origin: 'TRADER · UNLISTED', cred: { name: 'Export Permit', issuer: 'did:web:unknown-issuer.example', status: 'unknown' }, zk: { claim: 'All supplying ranches deforestation-free', ok: null }, track: { gap: 10, note: 'Signal off 10 hours during loading' }, origin_ok: false, log_ok: false, audit_ok: false, answer: 'detain', why: 'Unknown issuer and a long gap.' }
  ] },
  boss: [
    { q: 'What is an indirect supplier in cattle?', a: ['A ranch that sold calves to the ranch you buy from', 'The shipping company', 'The supermarket'], c: 0 },
    { q: 'A transit permit is reused three times. Why is that suspicious?', a: ['It may be "laundering" cattle from other ranches', 'It saves paper', 'Permits never expire'], c: 0 },
    { q: 'Why map every ranch, not just the last one?', a: ['Clearing often happens earlier in the chain', 'The last ranch is always guilty', 'Maps are just for decoration'], c: 0 }
  ],
  cfShort: 'Grazing drove about 38% of global deforestation from 2000 to 2018. Cattle pass through several ranches, so a calf raised on cleared land can be sold through a clean fattening ranch, the only one the slaughterhouse sees. The EUDR requires tracing every holding where the animal lived.',
  cf: { title: 'CATTLE & INDIRECT SUPPLIERS', text: 'Cattle are covered by the EU Deforestation Regulation. Cattle often pass through several ranches before slaughter, so forest cleared on an early calf ranch can stay hidden unless every ranch in the chain is mapped and checked.',
    links: [
      { t: 'Regulation (EU) 2023/1115 on EUR-Lex', u: 'https://eur-lex.europa.eu/eli/reg/2023/1115/oj/eng' },
      { t: 'EU Access2Markets: EUDR timeline', u: 'https://trade.ec.europa.eu/access-to-markets/en/news/delay-until-december-2026-and-other-developments-implementation-eudr-regulation' },
      { t: 'Global Forest Watch: forest-loss maps', u: 'https://www.globalforestwatch.org/' }
    ] }
}
];
