/* Avatars, roles and the Tech Codex. */
DD.AVATARS = [
  { name: 'DRONE', c1: '#2EF2FF', c2: '#FF5AB4', d: 'M4 8h6M14 8h6M7 8v3h10V8', d2: 'M9 11l-2 5M15 11l2 5M10 16h4M12 11v2' },
  { name: 'OWL', c1: '#FF5AB4', c2: '#FFC23D', d: 'M6 10a3 3 0 1 0 6 0a3 3 0 1 0-6 0M12 10a3 3 0 1 0 6 0a3 3 0 1 0-6 0', d2: 'M5 5l3 3M19 5l-3 3M8 15c2 4 6 4 8 0M11 13l1 1 1-1' },
  { name: 'SATELLITE', c1: '#A15CFF', c2: '#2EF2FF', d: 'M3 9l4-4 4 4-4 4zM13 15l4-4 4 4-4 4zM9 11l4 4', d2: 'M14 5a5 5 0 0 1 5 5M14 2a8 8 0 0 1 8 8' },
  { name: 'FOX', c1: '#FF8A3D', c2: '#FFE14D', d: 'M4 4l4 6h8l4-6-2 10-6 6-6-6z', d2: 'M9 13h.01M15 13h.01M11 17h2' },
  { name: 'ROBOT', c1: '#7CFF6B', c2: '#2EF2FF', d: 'M6 8h12v10H6zM12 4v4', d2: 'M9 12h1M14 12h1M9 15h6M3 12h3M18 12h3' },
  { name: 'DIVER', c1: '#2EF2D0', c2: '#3D7BFF', d: 'M6 10a6 6 0 0 1 12 0v4H6z', d2: 'M9 10h6M18 12h3v6M8 18c1 1 2 1 3 0' },
  { name: 'RANGER', c1: '#4CFF8F', c2: '#FFC23D', d: 'M12 3l7 4v5c0 5-3 8-7 9-4-1-7-4-7-9V7z', d2: 'M12 8l1.5 3h3l-2.5 2 1 3-3-2-3 2 1-3-2.5-2h3z' },
  { name: 'CODER', c1: '#C9D4FF', c2: '#7CFF6B', d: 'M4 5h16v11H4zM9 20h6', d2: 'M7 9l2 2-2 2M11 13h4', unlock: 2 },
  { name: 'ORBIT', c1: '#FFC23D', c2: '#FF5AB4', d: 'M3 12c0-3 4-5 9-5s9 2 9 5-4 5-9 5-9-2-9-5', d2: 'M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0', unlock: 4 }
];
DD.ROLES = [
  { name: 'INSPECTOR', perk: '+2 sec per shipment at the border', c: '#FF2E9A', icon: DD.ICON.stamp, st: [60, 85, 70, 55] },
  { name: 'ANALYST', perk: 'First AI-detector scan in each audit is free', c: '#FFC23D', icon: DD.ICON.lens, st: [55, 70, 90, 60] },
  { name: 'RANGER', perk: 'First radar pass on the farm is free', c: '#7CFF6B', icon: DD.ICON.sat, st: [80, 60, 60, 75] }
];
DD.avatarSVG = (a, w, h, sel, locked) => `<svg width="${w}" height="${h}" viewBox="0 0 120 104" aria-hidden="true" style="${sel ? `filter:drop-shadow(0 0 10px ${a.c1})` : locked ? 'opacity:.5' : `filter:drop-shadow(0 0 3px ${a.c1})`}">
  <polygon points="${DD.HEX}" fill="${sel ? a.c1 + '2E' : 'rgba(255,255,255,.04)'}" stroke="${a.c1}" stroke-width="${sel ? 5 : 2.5}" stroke-dasharray="58 4 40 4 70 4"/>
  <g transform="translate(31,23) scale(2.4)" opacity="${locked ? 0.3 : 1}"><path d="${a.d}" fill="none" stroke="${a.c1}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="11 1.4"/><path d="${a.d2}" fill="none" stroke="${a.c2}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;

DD.CODEX = [
  ['Satellite imagery', 'Free Sentinel-2 images (10 metres per pixel) show forest loss; paid images can be sharper. Radar satellites (SAR) see through clouds and spot ships at night.'],
  ['AI change detection', 'Software compares before/after images and flags changes. It makes mistakes, so humans still check.'],
  ['Smart (IoT) sensors', 'GPS trackers, tamper seals, weight and temperature sensors report what happens to cargo in transit. Missing data is not proof of guilt.'],
  ['Ship tracking (AIS)', 'Ships broadcast their position. Switching it off can hide illegal fishing or transfers at sea, but gaps also happen from poor coverage.'],
  ['Decentralised IDs (DIDs) & verifiable credentials', 'Digital certificates signed by an issuer. Anyone can check the signature and whether the credential was revoked.'],
  ['Zero-knowledge proofs', 'Prove a statement ("our catch was inside legal zones") without revealing the private data behind it.'],
  ['Content credentials (C2PA) & photo metadata (EXIF)', 'C2PA records where a photo came from and how it was edited. EXIF is the hidden data a camera saves (model, time, sometimes GPS). Many genuine photos have no C2PA yet.'],
  ['Digital product passports', 'A record attached to a product (like the EU battery passport) describing materials and origin.']
];
