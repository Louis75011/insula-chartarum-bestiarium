/* ============================================================================
   INSULA CHARTARUM - Extras : version, plein écran, service worker, démarrage
============================================================================ */
const APP_VERSION = '1.1.0';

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

  // Service worker (hors fichier:// et hors localhost de test)
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => { /* hors ligne non disponible */ });
  }

  // Outils de test (lecture seule)
  window.__insula = { version: APP_VERSION };
})();
