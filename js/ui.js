/* ============================================================================
   INSULA CHARTARUM - Interface : messages, dialogues, panneaux, menu principal
============================================================================ */
const UI = (() => {
  const $ = id => document.getElementById(id);
  const MODALS = ['sign-modal', 'dialogue-modal', 'shop-modal', 'main-menu-modal'];
  let toastLeft = 0;
  let aspectIdx = 0;
  let menuTab = 'deck';

  const isOpen = id => { const el = $(id); return el && !el.classList.contains('hidden'); };
  const isModalOpen = () => MODALS.some(isOpen);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function toast(msg) {
    const el = $('toast-banner');
    el.textContent = msg;
    el.classList.remove('hidden');
    toastLeft = 3.4;
  }
  /* Called by the game loop, which stops while the game is paused. */
  function tick(dt) {
    if (toastLeft <= 0) return;
    toastLeft -= dt;
    if (toastLeft <= 0) $('toast-banner').classList.add('hidden');
  }

  /* ---------- Pancartes ---------- */
  function openSign(s) {
    $('sign-icon').textContent = s.icon || '🪧';
    $('sign-icon').style.color = s.icon === '✚' ? '#22c55e' : '';
    $('sign-title').textContent = s.title;
    $('sign-desc').textContent = (s.kind ? s.kind + '. ' : '') + (s.desc || '');
    $('sign-duelists').innerHTML = esc(s.duelists || '').replace(/\n/g, '<br>');
    $('sign-modal').classList.remove('hidden');
  }
  function closeSign() { $('sign-modal').classList.add('hidden'); }

  /* ---------- Dialogues ---------- */
  function openDialogue(name, role, avatar, text, options, wonCardId) {
    $('dlg-avatar').textContent = avatar || '🧭';
    $('dlg-avatar').style.color = avatar === '✚' ? '#22c55e' : '';
    $('dlg-name').textContent = name;
    $('dlg-role').textContent = role || '';
    const t = $('dlg-text'); t.textContent = text; t.style.whiteSpace = 'pre-line';
    const box = $('dlg-won-card-box');
    if (wonCardId && CARD_MAP[wonCardId]) {
      const c = CARD_MAP[wonCardId], st = Game.getState();
      $('dlg-won-card-img').src = CardRenderer.getCardDataURL(wonCardId);
      $('dlg-won-card-name').textContent = c.name;
      const own = st.collection[wonCardId] || 0;
      $('dlg-won-card-info').textContent = `${'★'.repeat(c.stars || 1)} ${c.element || ''} - vous en possédez ${own}.`;
      box.classList.remove('hidden');
    } else box.classList.add('hidden');
    const host = $('dlg-options'); host.innerHTML = '';
    (options || []).forEach(o => {
      const b = document.createElement('button');
      b.className = (o.primary ? 'hd-btn-primary' : 'hd-btn') + ' rounded-xl px-4 py-2 text-xs sm:text-sm text-left';
      b.textContent = o.label;
      b.addEventListener('click', () => { AudioEngine.SFX.click(); o.action && o.action(); });
      host.appendChild(b);
    });
    $('dialogue-modal').classList.remove('hidden');
    const first = host.querySelector('button'); if (first) first.focus({ preventScroll: true });
  }
  function closeDialogue() { $('dialogue-modal').classList.add('hidden'); }

  /* ---------- Négoce ---------- */
  function openShop() {
    $('shop-modal').classList.remove('hidden');
    $('booster-reveal-zone').classList.add('hidden');
    Shop.render();
    AudioEngine.SFX.door();
  }
  function closeShop() { $('shop-modal').classList.add('hidden'); Game.saveProgress(false); }

  /* ---------- Menu principal ---------- */
  function openMainMenu(tab) {
    if (!document.getElementById('title-screen').classList.contains('hidden')) return;
    MODALS.forEach(id => { if (id !== 'main-menu-modal') $(id).classList.add('hidden'); });
    $('main-menu-modal').classList.remove('hidden');
    AudioEngine.SFX.click();
    switchMenuTab(tab || menuTab);
  }
  function closeMainMenu() { $('main-menu-modal').classList.add('hidden'); Game.saveProgress(false); }
  function toggleMainMenu() { if (isOpen('main-menu-modal')) closeMainMenu(); else openMainMenu(menuTab); }

  function switchMenuTab(tab) {
    menuTab = tab;
    ['deck', 'album', 'profile', 'options'].forEach(t => {
      const b = $('tab-btn-' + t);
      if (b) b.className = 'menu-tab-btn ' + (t === tab ? 'hd-btn-primary' : 'hd-btn') + ' rounded-lg px-3 py-1.5 text-xs sm:text-sm';
    });
    const cards = tab === 'deck' || tab === 'album';
    $('menu-view-cards').classList.toggle('hidden', !cards);
    $('menu-view-profile').classList.toggle('hidden', tab !== 'profile');
    $('menu-view-options').classList.toggle('hidden', tab !== 'options');
    const st = Game.getState();
    $('menu-deck-count').textContent = st.deck.length;
    if (cards) DeckEditor.setMode(tab);
    if (tab === 'profile') renderProfile();
  }

  function renderProfile() {
    const st = Game.getState();
    $('prof-level').textContent = st.level;
    $('prof-xp').textContent = st.xp;
    $('prof-xp-next').textContent = Game.xpNeeded();
    $('prof-xp-bar').style.width = Math.round(100 * st.xp / Game.xpNeeded()) + '%';
    $('prof-gold').textContent = st.gold;
    $('prof-steps').textContent = st.steps;
    $('prof-wins').textContent = st.wins;
    const owned = Object.keys(st.collection).filter(k => st.collection[k] > 0 && CARD_MAP[k]).length;
    const done = id => (st.defeatedNpcs[id] || 0) > 0;
    const q = (ok, label, hint) => `<div class="rounded-lg p-2.5 border ${ok ? 'bg-emerald-950/50 border-emerald-600/60' : 'bg-stone-950/70 border-stone-700'}">
      <div class="font-semibold ${ok ? 'text-emerald-300' : 'text-stone-200'}">${ok ? '✔' : '○'} ${label}</div>
      <div class="text-[11px] text-stone-400 mt-0.5">${hint}</div></div>`;
    const all = Object.values(MAPS).flatMap(m => m.npcs).filter(n => n.deckId);
    const beaten = all.filter(n => done(n.id)).length;
    $('prof-quests-list').innerHTML = [
      q(st.hasStarter, 'Premier Deck', 'Recevoir un deck de départ auprès du Professeur Mason (Officina Masonis).'),
      q(st.medals.ignis, 'Médaille Ignis 🔥', 'Vaincre Maître Ignatius au Club Ignis, au nord-ouest.'),
      q(st.medals.natura, 'Médaille Natura 🌿', 'Vaincre Maîtresse Silvana au Club Natura, au sud-ouest.'),
      q(st.medals.aqua, 'Médaille Aqua 💧', 'Vaincre Maîtresse Marina au Club Aqua, au nord-est.'),
      q(st.champion, 'Champion d’Insula Prima 👑', 'Triompher du Grand Maître Aurelius à la Citadelle : la barrière du port s’ouvrira.'),
      q((st.defeatedNpcs['pal_lucilla'] || 0) > 0, 'Maîtresse d’armes de la Palaestra ⚔️', 'Vaincre Lucilla après Tiro et Maximus.'),
      q(st.emperorDefeated, 'Empereur Draconis 🌟', 'Vaincre les quatre Élites d’Insula Ultima, puis l’Empereur.'),
      q(owned >= CARD_CATALOG.length, `Bestiaire complet (${owned}/${CARD_CATALOG.length})`, 'Collectionner chaque carte au moins une fois (duels, boosters, vitrine).'),
      q(beaten >= all.length, `Tous les duellistes (${beaten}/${all.length})`, 'Battre chaque duelliste au moins une fois. Les revanches rapportent de l’expérience, des Deniers et une carte.')
    ].join('');
  }

  /* ---------- Fermeture générale ---------- */
  function closeAllModals() { MODALS.forEach(id => $(id).classList.add('hidden')); }
  function closeTopModal() {
    for (const id of ['sign-modal', 'dialogue-modal', 'shop-modal', 'main-menu-modal']) {
      if (isOpen(id)) { $(id).classList.add('hidden'); if (id === 'shop-modal' || id === 'main-menu-modal') Game.saveProgress(false); return true; }
    }
    return false;
  }

  /* ---------- Format d'écran ---------- */
  function cycleAspect() {
    const modes = [['', '🖥️ Auto'], ['aspect-16-9', '🖥️ 16:9'], ['aspect-9-16', '📱 9:16']];
    aspectIdx = (aspectIdx + 1) % modes.length;
    const stage = $('game-stage');
    stage.classList.remove('aspect-16-9', 'aspect-9-16');
    if (modes[aspectIdx][0]) stage.classList.add(modes[aspectIdx][0]);
    $('btn-aspect').textContent = modes[aspectIdx][1];
    setTimeout(() => window.dispatchEvent(new Event('resize')), 300);
  }

  return { toast, tick, openSign, closeSign, openDialogue, closeDialogue, openShop, closeShop, openMainMenu, closeMainMenu, toggleMainMenu,
    switchMenuTab, closeAllModals, closeTopModal, isModalOpen, cycleAspect, esc };
})();
