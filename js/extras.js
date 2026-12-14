/* ============================================================================
   INSULA CHARTARUM - Extras : version, plein écran, service worker, démarrage
============================================================================ */
const APP_VERSION = '1.5.0';

(function () {
  const $ = id => document.getElementById(id);

  // Version affichée
  document.querySelectorAll('[data-version]').forEach(el => { el.textContent = 'v' + APP_VERSION; });

  // Plein écran (touche F et bouton)
  function toggleFullscreen() {
    const doc = document;
    if (!doc.fullscreenElement) {
      const el = doc.documentElement;
      (el.requestFullscreen || el.webkitRequestFullscreen || function () { return Promise.resolve(); }).call(el).catch(() => {});
    } else {
      (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc);
    }
  }
  window.toggleFullscreen = toggleFullscreen;
  window.addEventListener('keydown', e => {
    if (e.code === 'KeyF' && !e.repeat && !e.ctrlKey && !e.metaKey) {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      toggleFullscreen();
    }
  });

  // L'audio ne démarre qu'après un geste de l'utilisateur
  const firstGesture = () => {
    AudioEngine.init();
    ['pointerdown', 'keydown', 'touchstart'].forEach(ev => window.removeEventListener(ev, firstGesture, true));
  };
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => window.addEventListener(ev, firstGesture, true));
  window.addEventListener('gamepadconnected', () => { try { UI.toast('🎮 Manette détectée.'); } catch (e) { /* page pas encore prête */ } });

  // Démarrage
  Game.initCanvas();
  AudioEngine.setBGM('title');

  // Common pause and settings menu (js/socle.js). Its buttons live in the HUD, the duel
  // header and the title screen, so there is no floating button over the game.
  Salle.init({
    id: 'insula-chartarum-bestiarium',
    music: true,
    sfx: true,
    onVolume: v => AudioEngine.setVolume(v),
    difficulty: true,
    controls: [
      ['Marcher', 'ZQSD, WASD ou flèches', 'Stick gauche ou croix'],
      ['Interagir', 'Espace ou Entrée', 'A'],
      ['Menu de jeu (deck, profil)', 'M', 'Y ou Select'],
      ['Changer d’onglet du menu', 'Souris', 'LB / RB'],
      ['Choisir (fenêtres, duel)', 'Flèches', 'Croix ou stick'],
      ['Valider', 'Entrée', 'A'],
      ['Fermer une fenêtre', 'Échap', 'B'],
      ['Passer « Invocation ! »', 'Entrée ou Espace', 'A ou B'],
      ['Pause et réglages', 'Échap', 'Start'],
      ['Plein écran', 'F', '-']
    ],
    // Saving on pause keeps the exported save code up to date.
    onPause: () => { Input.clear(); Game.saveIfPlaying(); document.body.classList.add('game-paused'); },
    onResume: () => { Input.clear(); document.body.classList.remove('game-paused'); },
    onTitle: () => Game.backToTitle(),
    canTitle: () => document.getElementById('title-screen').classList.contains('hidden'),
    onLeave: () => Game.saveIfPlaying(),
    leaveWarning: 'Votre progression (cartes, Deniers, position) est enregistrée. Un duel en cours n’est pas sauvegardé : il faudra le recommencer.',
    canOpenByKey: () => !UI.isModalOpen(),
    // Start opens the pause over any window (it only waits for the opening signatures to end).
    canOpenByPad: () => !(window.SalleIntro && window.SalleIntro.active()),
    button: false,
    saveKeys: [Game.SAVE_KEY, 'insula_chartarum_mute'],
    records: () => Records.rows(),
    guide: () => Guide.current()
  });
  Records.trackSave();

  // "Invocation !" flourish: a click, Enter or Space skips it (the pad is handled in pad.js).
  $('summon-fx').addEventListener('click', () => Duel.skipFlourish());
  window.addEventListener('keydown', e => {
    if (!Duel.flourishing() || (e.code !== 'Enter' && e.code !== 'NumpadEnter' && e.code !== 'Space')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!e.repeat) Duel.skipFlourish();
  }, true);

  // Service worker (hors fichier:// et hors localhost de test)
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => { /* hors ligne non disponible */ });
  }

  // Outils de test (lecture seule)
  window.__insula = { version: APP_VERSION };
})();
