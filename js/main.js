/* Boot. */
(function () {
  DD.fit();
  window.addEventListener('resize', DD.fit);
  DD.applySettings();
  // Audio needs a user gesture; start it on the first interaction.
  const wake = () => { DD.audio.init(); window.removeEventListener('pointerdown', wake); window.removeEventListener('keydown', wake); };
  window.addEventListener('pointerdown', wake); window.addEventListener('keydown', wake);
  // Allow ?pack=seafood&screen=stage2 for testing and classroom links.
  const q = new URLSearchParams(location.search);
  if (q.get('pack') && DD.PACKS.some((p) => p.id === q.get('pack'))) DD.state.packId = q.get('pack');
  if (q.get('mode') === 'analyst' || q.get('mode') === 'arcade') DD.state.mode = q.get('mode');
  const start = q.get('screen');
  if (start && DD.screens[start] && start !== 'pause') { DD.newRun(); DD.run.partial = +(start.match(/\d/) || [5])[0]; DD.go(start); } else DD.go('menu');
})();
