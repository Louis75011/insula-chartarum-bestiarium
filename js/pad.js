/* ============================================================================
   INSULA CHARTARUM - Manette et navigation au clavier dans les fenêtres
   - Exploration : stick gauche ou croix = déplacement, A = interagir,
     Y ou Select = menu de jeu (Start ouvre la pause, gérée par socle.js)
   - Fenêtres et duel : croix ou stick = changer de bouton, A = valider, B = fermer,
     LB / RB = changer d'onglet du menu
============================================================================ */
const Pad = (() => {
  const prev = {};
  const hold = { dir: null, t: 0 };
  const vis = el => el && el.offsetParent !== null && !el.disabled;

  function container() {
    const get = id => document.getElementById(id);
    const open = id => { const e = get(id); return e && !e.classList.contains('hidden') ? e : null; };
    return open('title-screen') || open('dialogue-modal') || open('sign-modal') || open('shop-modal') || open('main-menu-modal') || open('duel-screen');
  }

  function focusables(c) { return [...c.querySelectorAll('button')].filter(vis); }
  // Buttons marked data-pad-last (forfeit, mute...) are never the first one focused.
  const firstOf = list => list.find(el => !el.hasAttribute('data-pad-last')) || list[0];

  function move(dir) {
    const c = container(); if (!c) return false;
    const list = focusables(c); if (!list.length) return true;
    let cur = list.includes(document.activeElement) ? document.activeElement : null;
    if (!cur) { const first = firstOf(list); first.focus({ preventScroll: true }); first.scrollIntoView({ block: 'nearest', inline: 'nearest' }); return true; }
    const r0 = cur.getBoundingClientRect(); const cx = r0.left + r0.width / 2, cy = r0.top + r0.height / 2;
    let best = null, bestScore = Infinity;
    for (const el of list) {
      if (el === cur) continue;
      const r = el.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const dx = x - cx, dy = y - cy;
      const along = dir === 'right' ? dx : dir === 'left' ? -dx : dir === 'down' ? dy : -dy;
      if (along <= 4) continue;
      const across = (dir === 'left' || dir === 'right') ? Math.abs(dy) : Math.abs(dx);
      const score = along + across * 2.2;
      if (score < bestScore) { bestScore = score; best = el; }
    }
    if (!best) { // repli : ordre du document
      const i = list.indexOf(cur); best = list[(i + ((dir === 'down' || dir === 'right') ? 1 : -1) + list.length) % list.length];
    }
    best.focus({ preventScroll: true }); best.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    AudioEngine.SFX.click();
    return true;
  }

  function activate() {
    const c = container(); if (!c) return;
    const el = document.activeElement;
    if (el && c.contains(el) && el.tagName === 'BUTTON' && vis(el)) el.click();
    else { const first = firstOf(focusables(c)); if (first) first.focus(); }
  }

  function tab(delta) {
    if (document.getElementById('main-menu-modal').classList.contains('hidden')) return;
    const order = ['deck', 'album', 'profile', 'options'];
    const cur = order.findIndex(t => document.getElementById('tab-btn-' + t).classList.contains('hd-btn-primary'));
    UI.switchMenuTab(order[(Math.max(0, cur) + delta + order.length) % order.length]);
  }

  // Every connected pad merged into one (a button pressed on any pad counts, the stick pushed furthest wins):
  // two people with two pads can both walk the menus and the duel choices.
  function getPad() {
    const pads = [...((navigator.getGamepads && navigator.getGamepads()) || [])].filter(p => p && p.connected);
    if (!pads.length) return null;
    const buttons = [];
    const axes = [0, 0];
    pads.forEach(pad => {
      pad.buttons.forEach((b, i) => { buttons[i] = { pressed: !!((buttons[i] && buttons[i].pressed) || (b && b.pressed)) }; });
      [0, 1].forEach(i => { const v = pad.axes[i] || 0; if (Math.abs(v) > Math.abs(axes[i])) axes[i] = v; });
    });
    return { buttons, axes };
  }

  function poll(dt) {
    const p = getPad();
    if (!p) { Input.pad.x = 0; Input.pad.y = 0; return; }
    const b = i => !!(p.buttons[i] && p.buttons[i].pressed);
    if (p.buttons.some(x => x.pressed) || p.axes.some(v => Math.abs(v) > 0.5)) Guide.used('pad');
    if (window.Salle && Salle.isOpen()) {
      // The pause menu owns the pad; remember held buttons so they do not fire on return.
      for (let i = 0; i < p.buttons.length; i++) prev[i] = b(i);
      Input.pad.x = 0; Input.pad.y = 0; hold.dir = null;
      return;
    }
    const edge = i => { const now = b(i); const was = prev[i]; prev[i] = now; return now && !was; };
    let ax = p.axes[0] || 0, ay = p.axes[1] || 0;
    if (Math.abs(ax) < 0.28) ax = 0; if (Math.abs(ay) < 0.28) ay = 0;
    if (b(14)) ax = -1; if (b(15)) ax = 1; if (b(12)) ay = -1; if (b(13)) ay = 1;

    const a = edge(0), bb = edge(1), lb = edge(4), rb = edge(5);
    const y = edge(3), select = edge(8), gameMenu = y || select;
    if (Duel.flourishing() && (a || bb)) { Duel.skipFlourish(); return; }
    const modal = container();
    const explore = !modal && document.getElementById('title-screen').classList.contains('hidden');

    if (explore) {
      Input.pad.x = ax; Input.pad.y = ay;
      if (a) Game.interact();
      if (gameMenu) UI.openMainMenu('deck');
      hold.dir = null;
      return;
    }
    Input.pad.x = 0; Input.pad.y = 0;
    const duel = modal && modal.id === 'duel-screen';
    // Start belongs to the pause menu (socle.js); Y and Select still close the game menu.
    if (gameMenu && modal && modal.id === 'main-menu-modal') UI.closeMainMenu();
    if (a) activate();
    if (bb && !duel && modal && modal.id !== 'title-screen') UI.closeTopModal();
    if (lb) tab(-1);
    if (rb) tab(1);
    // répétition de direction
    const dir = ax > 0.5 ? 'right' : ax < -0.5 ? 'left' : ay > 0.5 ? 'down' : ay < -0.5 ? 'up' : null;
    if (!dir) { hold.dir = null; return; }
    if (dir !== hold.dir) { hold.dir = dir; hold.t = 0.32; move(dir); }
    else { hold.t -= dt; if (hold.t <= 0) { hold.t = 0.13; move(dir); } }
  }

  // Clavier : les flèches déplacent aussi la sélection dans les fenêtres
  window.addEventListener('keydown', e => {
    const c = container();
    if (!c) return;
    const map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
    if (map[e.code]) { e.preventDefault(); move(map[e.code]); }
    if (e.code === 'Escape' && c.id !== 'duel-screen' && c.id !== 'title-screen') { e.preventDefault(); UI.closeTopModal(); }
  });

  return { poll, move, getPad };
})();
