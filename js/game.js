/* ============================================================================
   INSULA CHARTARUM - Exploration du monde (rendu HD-2D sur canvas)
============================================================================ */
const Input = {
  keys: {},
  targetTile: null,
  pad: { x: 0, y: 0 },
  setKey(k, val) { this.keys[k] = val; },
  clear() { this.keys = {}; this.targetTile = null; this.pad.x = 0; this.pad.y = 0; }
};

const Game = (() => {
  const SAVE_KEY = 'insula_chartarum_v3_save';
  const fresh = () => ({
    version: 3, mapId: 'island', px: 21.5, py: 22.4, dir: 'down', walkFrame: 0,
    steps: 0, nextCoinAt: 24, gold: 250, xp: 0, level: 1, wins: 0, outfitColor: '#dc2626',
    hasStarter: false, medals: { ignis: false, natura: false, aqua: false }, champion: false, emperorDefeated: false,
    defeatedNpcs: {}, collection: {}, deck: [], shopSingles: [], seenSigns: {}, totalCoinsWalked: 0
  });
  let state = fresh();

  const grids = {};
  Object.keys(MAPS).forEach(k => grids[k] = MAPS[k].build());

  let canvas, ctx, animId = 0, lastTime = 0, worldTime = 0, fadeAlpha = 0;
  let nearby = null;

  /* ---------- Initialisation ---------- */
  function initCanvas() {
    canvas = document.getElementById('worldCanvas');
    ctx = canvas.getContext('2d');
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    window.addEventListener('keydown', e => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const moveKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyZ', 'KeyQ'];
      if (moveKeys.includes(e.code)) {
        if (!UI.isModalOpen() && inExplore()) { Input.keys[e.code] = true; Input.targetTile = null; e.preventDefault(); }
      }
      if ((e.code === 'Space' || e.code === 'Enter') && inExplore() && !UI.isModalOpen() && !e.repeat) { e.preventDefault(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); interact(); }
      // e.key follows the keyboard layout (AZERTY included); Escape belongs to the pause menu.
      if ((e.key === 'm' || e.key === 'M') && !e.repeat && !e.ctrlKey && !e.metaKey && inExplore()) {
        if (!UI.isModalOpen()) UI.openMainMenu('deck');
        else UI.closeTopModal();
      }
    });
    window.addEventListener('keyup', e => { Input.keys[e.code] = false; });
    window.addEventListener('blur', () => Input.clear());

    canvas.addEventListener('pointerdown', e => {
      if (UI.isModalOpen() || inDuel()) return;
      AudioEngine.init();
      const rect = canvas.getBoundingClientRect();
      const ts = tileSize();
      const cam = camera(rect.width, rect.height, ts);
      Input.targetTile = { x: (e.clientX - rect.left + cam.x) / ts, y: (e.clientY - rect.top + cam.y) / ts };
    });

    if (localStorage.getItem(SAVE_KEY)) document.getElementById('btn-continue').classList.remove('hidden');
    if (!animId) { lastTime = performance.now(); animId = requestAnimationFrame(loop); }
  }

  const inDuel = () => !document.getElementById('duel-screen').classList.contains('hidden');
  const inExplore = () => document.getElementById('title-screen').classList.contains('hidden') && !inDuel();

  function resizeCanvas() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(300, Math.floor(rect.width * dpr));
    canvas.height = Math.max(300, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /* ---------- Progression ---------- */
  function grantCards(list) { list.forEach(id => { state.collection[id] = (state.collection[id] || 0) + 1; }); }
  function xpNeeded() { return state.level * 100; }
  function addXp(amount) {
    state.xp += amount;
    while (state.xp >= xpNeeded()) {
      state.xp -= xpNeeded(); state.level++;
      AudioEngine.SFX.levelUp();
      UI.toast(`⭐ Niveau ${state.level} atteint !`);
    }
    updateHUD();
  }
  function addGold(n) { state.gold += n; updateHUD(); }
  function setOutfit(c) { state.outfitColor = c; AudioEngine.SFX.click(); saveProgress(false); UI.toast('👕 Couleur de cape mise à jour.'); }

  function rewardFor(npc) {
    const n = state.defeatedNpcs[npc.id] || 0;
    const gold = n === 0 ? npc.reward : Math.max(5, Math.round(npc.reward * 0.5));
    const xp = n === 0 ? (npc.xp || 40) : Math.max(8, Math.round((npc.xp || 40) * 0.6));
    return { gold, xp, first: n === 0 };
  }

  async function startNewGame() {
    AudioEngine.init(); AudioEngine.SFX.click();
    if (localStorage.getItem(SAVE_KEY)) {
      const yes = await Salle.confirm('Commencer une nouvelle partie ?\nLa sauvegarde actuelle (niveau, cartes, Deniers, médailles) sera remplacée et ne pourra pas être récupérée.',
        { ok: 'Nouvelle partie' });
      if (!yes) return false;
    }
    state = fresh();
    Shop.refreshSingles();
    enterWorld();
    UI.toast('Bienvenue sur Insula Prima ! Le Laboratoire du Professeur Mason se trouve au sud-ouest.');
    return true;
  }
  /* "Load" from inside a game: it drops whatever happened since the last save. */
  async function reloadSave() {
    if (!localStorage.getItem(SAVE_KEY)) { UI.toast('Aucune sauvegarde à charger.'); return; }
    const yes = await Salle.confirm('Recharger la dernière sauvegarde ?\nLes changements faits depuis seront perdus.', { ok: 'Recharger' });
    if (!yes) return;
    UI.closeAllModals();
    loadSavedGame();
  }
  const inGame = () => document.getElementById('title-screen').classList.contains('hidden');
  const saveIfPlaying = () => { if (inGame()) saveProgress(false); };
  function loadSavedGame() {
    AudioEngine.init(); AudioEngine.SFX.click();
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return startNewGame();
    try {
      const parsed = JSON.parse(raw);
      state = { ...fresh(), ...parsed, medals: { ...fresh().medals, ...(parsed.medals || {}) } };
      if (!MAPS[state.mapId]) { state.mapId = 'island'; state.px = 21.5; state.py = 22.4; }
      if (!state.shopSingles || !state.shopSingles.length) Shop.refreshSingles();
      enterWorld();
      UI.toast('Partie chargée.');
    } catch (e) { startNewGame(); }
  }
  function saveProgress(notify = false) {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { /* stockage plein ou refusé */ }
    Records.track(state);
    if (notify) { AudioEngine.SFX.click(); UI.toast('💾 Partie sauvegardée.'); }
    document.getElementById('btn-continue').classList.remove('hidden');
  }
  function enterWorld() {
    document.getElementById('title-screen').classList.add('hidden');
    document.getElementById('explore-hud').classList.remove('hidden');
    document.getElementById('touch-dpad').classList.remove('hidden');
    const mb = document.getElementById('menu-fab'); if (mb) mb.classList.remove('hidden');
    updateHUD();
    AudioEngine.setBGM(bgmNow());
    Guide.first('exploration');
  }
  function backToTitle() {
    saveIfPlaying();
    Duel.abort();
    Input.clear();
    UI.closeAllModals();
    document.getElementById('title-screen').classList.remove('hidden');
    document.getElementById('explore-hud').classList.add('hidden');
    document.getElementById('touch-dpad').classList.add('hidden');
    const mb = document.getElementById('menu-fab'); if (mb) mb.classList.add('hidden');
    AudioEngine.setBGM('title');
  }

  let inPort = false;
  function bgmNow() {
    const edge = inPort ? 24.6 : 25.6;
    inPort = state.mapId === 'island' && state.px > 26 && state.px < 40 && state.py > edge;
    return inPort ? 'port' : MAPS[state.mapId].bgm;
  }

  function updateHUD() {
    const map = MAPS[state.mapId];
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('hud-world-tag', map.worldTag || 'Monde I'); set('hud-location', map.name);
    set('hud-level', state.level); set('hud-gold', state.gold); set('hud-steps', state.steps);
    const bar = document.getElementById('hud-xp-bar'); if (bar) bar.style.width = Math.round(100 * state.xp / xpNeeded()) + '%';
    const medal = (id, ok, cls) => {
      const el = document.getElementById(id); if (!el) return;
      el.className = ok ? `px-1.5 py-0.5 rounded text-[10px] font-bold ${cls} shadow` : 'px-1.5 py-0.5 rounded text-[10px] font-bold bg-stone-900 text-stone-500 border border-stone-700';
    };
    medal('seal-ignis', state.medals.ignis, 'bg-red-950 text-amber-300 border border-amber-500');
    medal('seal-natura', state.medals.natura, 'bg-emerald-950 text-emerald-300 border border-emerald-500');
    medal('seal-aqua', state.medals.aqua, 'bg-sky-950 text-sky-300 border border-sky-400');
  }

  /* ---------- Géométrie ---------- */
  function tileSize() {
    const r = canvas.getBoundingClientRect();
    return Math.max(38, Math.min(58, Math.floor(Math.min(r.width, r.height) / 11)));
  }
  function camera(vw, vh, ts) {
    const m = MAPS[state.mapId];
    const ww = m.w * ts, wh = m.h * ts;
    let cx = state.px * ts - vw / 2, cy = state.py * ts - vh / 2;
    cx = ww <= vw ? (ww - vw) / 2 : Math.max(0, Math.min(ww - vw, cx));
    cy = wh <= vh ? (wh - vh) / 2 : Math.max(0, Math.min(wh - vh, cy));
    return { x: cx, y: cy };
  }
  /* Viewport rectangle of the player on the canvas (tutorial bubbles). */
  function playerRect() {
    const r = canvas.getBoundingClientRect();
    const ts = tileSize();
    const cam = camera(r.width, r.height, ts);
    return { x: r.left + state.px * ts - cam.x - ts * 0.3, y: r.top + state.py * ts - cam.y - ts * 0.78, w: ts * 0.6, h: ts };
  }
  function tileAt(mapId, tx, ty) {
    const g = grids[mapId]; const m = MAPS[mapId];
    const gx = Math.floor(tx), gy = Math.floor(ty);
    if (gx < 0 || gy < 0 || gx >= m.w || gy >= m.h) return -1;
    return g[gy][gx];
  }
  function walkableIn(mapId, tx, ty, ignoreNpcs) {
    const t = tileAt(mapId, tx, ty);
    if (t < 0 || BLOCKING_TILES.includes(t)) return false;
    const m = MAPS[mapId];
    if (!ignoreNpcs) for (const n of m.npcs) if (Math.hypot(tx - n.x, ty - n.y) < 0.62) return false;
    for (const s of (m.signs || [])) if (Math.hypot(tx - (s.x + 0.5), ty - (s.y + 0.55)) < 0.46) return false;
    return true;
  }
  const isWalkable = (tx, ty) => walkableIn(state.mapId, tx, ty, false);

  /* ---------- Mise à jour ---------- */
  function update(dt) {
    worldTime += dt;
    if (fadeAlpha > 0) fadeAlpha = Math.max(0, fadeAlpha - dt * 3);
    if (!inExplore() || UI.isModalOpen()) { nearby = null; const ip = document.getElementById('interact-prompt'); if (ip) ip.classList.add('hidden'); return; }

    let vx = 0, vy = 0;
    const K = Input.keys;
    if (K.ArrowUp || K.KeyW || K.KeyZ) vy -= 1;
    if (K.ArrowDown || K.KeyS) vy += 1;
    if (K.ArrowLeft || K.KeyA || K.KeyQ) vx -= 1;
    if (K.ArrowRight || K.KeyD) vx += 1;
    if (Math.abs(Input.pad.x) > 0.01 || Math.abs(Input.pad.y) > 0.01) { vx += Input.pad.x; vy += Input.pad.y; }

    if (vx === 0 && vy === 0 && Input.targetTile) {
      const dx = Input.targetTile.x - state.px, dy = Input.targetTile.y - state.py;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.16) { vx = dx / dist; vy = dy / dist; }
      else { Input.targetTile = null; if (nearby) interact(); }
    }

    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      if (len > 1) { vx /= len; vy /= len; }
      if (Math.abs(vx) > Math.abs(vy)) state.dir = vx > 0 ? 'right' : 'left'; else state.dir = vy > 0 ? 'down' : 'up';
      const sp = 4.6 * dt;
      const ox = state.px, oy = state.py;
      const nx = state.px + vx * sp, ny = state.py + vy * sp;
      if (isWalkable(nx, state.py)) state.px = nx;
      if (isWalkable(state.px, ny)) state.py = ny;
      const moved = Math.hypot(state.px - ox, state.py - oy);
      if (moved > 0) {
        stepAcc += moved;
        if (stepAcc >= 1) { stepAcc -= 1; onStep(); }
      } else if (Input.targetTile) { Input.targetTile = null; }
      AudioEngine.setBGM(bgmNow());
      const prev = Math.floor(state.walkFrame);
      state.walkFrame += dt * 7.5;
      if (Math.floor(state.walkFrame) !== prev) AudioEngine.SFX.step();
    } else { state.walkFrame = 0; }

    detectNearby();
  }
  let stepAcc = 0;
  function onStep() {
    state.steps++;
    if (state.steps >= state.nextCoinAt) {
      const gain = 2 + Math.floor(Math.random() * 4) + Math.floor(state.level / 4);
      state.gold += gain;
      state.nextCoinAt = state.steps + 18 + Math.floor(Math.random() * 16);
      const b = document.getElementById('step-coin-bubble');
      b.textContent = `🪙 +${gain} Deniers (marche)`;
      b.classList.remove('hidden', 'step-coin-pop'); void b.offsetWidth; b.classList.add('step-coin-pop');
      AudioEngine.SFX.coin();
    }
    updateHUD();
  }

  function detectNearby() {
    const m = MAPS[state.mapId];
    nearby = null;
    for (const p of m.portals) if (Math.hypot(state.px - (p.x + 0.5), state.py - (p.y + 0.5)) < 1.2) { nearby = { type: 'portal', data: p }; break; }
    if (!nearby) for (const s of (m.signs || [])) if (Math.hypot(state.px - (s.x + 0.5), state.py - (s.y + 0.5)) < 1.25) { nearby = { type: 'sign', data: s }; break; }
    if (!nearby) for (const n of m.npcs) if (Math.hypot(state.px - n.x, state.py - n.y) < 1.5) { nearby = { type: 'npc', data: n }; break; }
    const prompt = document.getElementById('interact-prompt');
    if (nearby) {
      prompt.classList.remove('hidden');
      const d = nearby.data;
      document.getElementById('interact-label').textContent = nearby.type === 'portal' ? (d.harborOffice && state.champion ? 'Entrer : Capitainerie' : d.label) : nearby.type === 'sign' ? `Lire : ${d.title}` : d.prompt || `Parler à ${d.name}`;
    } else prompt.classList.add('hidden');
  }

  /* ---------- Changement de carte ---------- */
  function goTo(mapId, x, y, sound = 'door') {
    state.mapId = mapId; state.px = x; state.py = y; state.dir = 'down';
    Input.targetTile = null; fadeAlpha = 1;
    if (AudioEngine.SFX[sound]) AudioEngine.SFX[sound]();
    updateHUD();
    AudioEngine.setBGM(bgmNow());
    saveProgress(false);
    detectNearby();
  }

  /* ---------- Interactions ---------- */
  function interact() {
    if (!nearby || UI.isModalOpen()) return;
    AudioEngine.SFX.click();
    Input.targetTile = null;
    const d = nearby.data;

    if (nearby.type === 'sign') { AudioEngine.SFX.sign(); state.seenSigns[d.title] = true; UI.openSign(d); return; }

    if (nearby.type === 'portal') {
      if (d.harborOffice && state.champion) return openPortDialogue();
      if (d.locked) { AudioEngine.SFX.error(); UI.toast('🔒 ' + d.locked); return; }
      if (d.requiresAllMedals && !(state.medals.ignis && state.medals.natura && state.medals.aqua)) {
        AudioEngine.SFX.error();
        UI.toast('🔒 La Citadelle reste close : il faut les trois Médailles (Ignis, Natura, Aqua).');
        return;
      }
      const target = MAPS[d.target];
      const tx = d.tx !== undefined ? d.tx : target.spawn.x, ty = d.ty !== undefined ? d.ty : target.spawn.y;
      goTo(d.target, tx, ty, d.sound || 'door');
      return;
    }

    const npc = d;
    switch (npc.action) {
      case 'mason': return openMasonDialogue();
      case 'shop': return UI.openShop();
      case 'clinic': return openClinicDialogue();
      case 'home_rest': return openHomeDialogue();
      case 'home_deck': return UI.openMainMenu('deck');
      case 'port': return openPortDialogue();
      case 'church_priest': return openPriestDialogue();
      case 'church_save': return openPedestalDialogue();
      case 'return_island':
        return UI.openDialogue('Capitaine Nauta', 'Traversée maritime', '⛵', 'Souhaitez-vous lever l’ancre et retourner au port d’Insula Prima ?', [
          { label: '⛵ Embarquer vers Insula Prima', primary: true, action: () => { UI.closeDialogue(); goTo('island', ISLAND_PORT_ARRIVAL.x, ISLAND_PORT_ARRIVAL.y, 'horn'); } },
          { label: 'Rester ici', action: () => UI.closeDialogue() }
        ]);
    }

    if (npc.deckId) return challengeDialogue(npc);
    UI.openDialogue(npc.name, npc.role, '🧭', npc.dialogue, [{ label: 'Merci !', primary: true, action: () => UI.closeDialogue() }]);
  }

  function missingRequirements(npc) {
    if (!npc.requires) return [];
    const all = Object.values(MAPS).flatMap(m => m.npcs);
    return npc.requires.filter(id => !(state.defeatedNpcs[id] > 0)).map(id => (all.find(n => n.id === id) || { name: id }).name);
  }
  function deckProblem() {
    if (!state.hasStarter) return 'Tu n’as pas encore de deck ! Va voir le Professeur Mason dans son laboratoire, au sud-ouest de l’île.';
    if (state.deck.length !== 30) return `Ton deck compte ${state.deck.length} carte(s) : il en faut exactement 30. Ouvre le Menu pour le compléter (bouton « Équilibrer Auto » si besoin).`;
    if (!state.deck.some(id => CARD_MAP[id].kind === 'Creature' && CARD_MAP[id].stage === 0)) return 'Ton deck ne contient aucune créature de Base : ajoute-en au moins une dans le Menu.';
    return null;
  }
  function challengeDialogue(npc) {
    const miss = missingRequirements(npc);
    if (miss.length) {
      UI.openDialogue(npc.name, npc.role, '🔒', `Je ne me bats pas avec n’importe qui. Commence par vaincre : ${miss.join(', ')}.`, [{ label: 'Compris', action: () => UI.closeDialogue() }]);
      return;
    }
    const prob = deckProblem();
    if (prob) { UI.openDialogue(npc.name, npc.role, '🃏', prob, [{ label: 'Compris', action: () => UI.closeDialogue() }, { label: '☰ Ouvrir le Menu', primary: true, action: () => { UI.closeDialogue(); UI.openMainMenu('deck'); } }]); return; }
    const r = rewardFor(npc);
    const times = state.defeatedNpcs[npc.id] || 0;
    const note = times ? `\n\n(Déjà vaincu ${times} fois. Revanche : +${r.gold} Deniers, +${r.xp} XP et une carte, sans aucun risque pour ton deck.)` : '\n\n(Tu ne perds jamais de carte en cas de défaite.)';
    UI.openDialogue(npc.name, npc.role, '⚔️', npc.dialogue + note, [
      { label: `⚔️ Lancer le duel (+${r.gold} Deniers, +${r.xp} XP, 1 carte)`, primary: true, action: () => { UI.closeDialogue(); Duel.startDuel(npc); } },
      { label: 'Plus tard', action: () => UI.closeDialogue() }
    ]);
  }

  function openMasonDialogue() {
    if (!state.hasStarter) {
      UI.openDialogue('Professeur Mason', 'Directeur de l’Officina Masonis', '🧙‍♂️',
        'Bienvenue dans mon laboratoire ! Choisis l’un de mes trois decks de départ, 30 cartes chacun, pour commencer ton voyage sur Insula Prima. Chaque victoire te rapportera des cartes : tu n’en perdras jamais.', [
          { label: '🔥 Deck Ignis (Salamandrax et Feu)', primary: true, action: () => selectStarter('starter_ignis', 'Ignis') },
          { label: '🌿 Deck Natura (Bulbosauris et Plante)', primary: true, action: () => selectStarter('starter_natura', 'Natura') },
          { label: '💧 Deck Aqua (Testudina et Eau)', primary: true, action: () => selectStarter('starter_aqua', 'Aqua') }
        ]);
    } else {
      UI.openDialogue('Professeur Mason', 'Directeur de l’Officina Masonis', '🧙‍♂️',
        `Ton deck est prêt (${state.deck.length}/30). Tu peux affronter chacun autant de fois que tu veux pour gagner de l’expérience : une défaite ne coûte jamais de carte. Passe aussi au Négoce pour dépenser tes Deniers.`, [
          { label: '🃏 Ouvrir mon deck (Menu)', primary: true, action: () => { UI.closeDialogue(); UI.openMainMenu('deck'); } },
          { label: 'Continuer', action: () => UI.closeDialogue() }
        ]);
    }
  }
  function selectStarter(key, label) {
    const cards = [...DECK_PRESETS[key]];
    grantCards(cards);
    state.deck = cards; state.hasStarter = true;
    AudioEngine.SFX.booster();
    UI.closeDialogue(); saveProgress(false); UI.toast(`🎉 Deck ${label} (30 cartes) ajouté à ta collection !`);
  }
  function openClinicDialogue() {
    UI.openDialogue('Sœur Clara', 'Soigneuse du Valetudinarium', '✚', 'Bienvenue au Valetudinarium ! Oh, vos créatures ont la mine toute chiffonnée... Laissez-les-moi un petit instant : une tisane, une prière, et les voilà fraîches comme à la sortie de leur carte.', [
      { label: '✨ Bénir le deck et sauvegarder', primary: true, action: () => { AudioEngine.SFX.energy(); saveProgress(false); UI.closeDialogue(); UI.toast('✚ Vos créatures sont en pleine forme et la partie est sauvegardée.'); } },
      { label: 'Merci', action: () => UI.closeDialogue() }
    ]);
  }
  function openHomeDialogue() {
    UI.openDialogue('Domus Tua', 'Votre demeure', '🏠', 'Vous êtes chez vous. Reposez-vous pour sauvegarder, ou consultez votre profil et vos médailles.', [
      { label: '💾 Se reposer et sauvegarder', primary: true, action: () => { UI.closeDialogue(); saveProgress(true); } },
      { label: '🏅 Profil et registre', action: () => { UI.closeDialogue(); UI.openMainMenu('profile'); } },
      { label: 'Fermer', action: () => UI.closeDialogue() }
    ]);
  }
  function openPriestDialogue() {
    UI.openDialogue('Abbé Benoît', 'Curé de Sainte-Marie', '✝', 'Loué soit Jésus-Christ ! Entrez, la porte de cette église ne se ferme à personne. Priez un instant, puis confiez votre route au socle, près de l’autel.', [
      { label: '🙏 Recevoir la bénédiction', primary: true, action: () => { UI.closeDialogue(); AudioEngine.SFX.bell(); UI.openDialogue('Abbé Benoît', 'Bénédiction', '✝', 'Benedicat te omnipotens Deus,\nPater, et Filius, et Spiritus Sanctus. Amen.\n\nAllez en paix.', [{ label: 'Amen', primary: true, action: () => UI.closeDialogue() }]); } },
      { label: '💾 Aller au socle (sauvegarde)', action: () => { UI.closeDialogue(); openPedestalDialogue(); } },
      { label: 'Merci, Monsieur l’Abbé', action: () => UI.closeDialogue() }
    ]);
  }
  function openPedestalDialogue() {
    const medals = Object.values(state.medals).filter(Boolean).length;
    UI.openDialogue('Socle de sauvegarde', 'Une carte au pied du crucifix', '✝', `Niveau ${state.level}, ${state.gold} Deniers, ${state.wins} victoire(s).\nDeck ${state.deck.length}/30, médailles ${medals}/3.`, [
      { label: '💾 Sauvegarder maintenant', primary: true, action: () => { UI.closeDialogue(); saveProgress(false); AudioEngine.SFX.bell(); UI.toast('✝ Partie sauvegardée au socle.'); } },
      { label: '📂 Charger la sauvegarde', action: () => { reloadSave(); } },
      { label: '☰ Ouvrir le Menu', action: () => { UI.closeDialogue(); UI.openMainMenu('deck'); } },
      { label: 'Fermer', action: () => UI.closeDialogue() }
    ]);
  }
  function openPortDialogue() {
    if (!state.champion) {
      UI.openDialogue('Capitaine Nauta', 'Maître du Port', '⚓', 'La barrière reste baissée. Les eaux de l’Archipel des Anciens sont périlleuses : seul le Champion d’Insula Prima, porteur du Laissez-Passer Maritime, peut embarquer. Triomphe d’abord des trois Clubs, puis du Grand Maître Aurelius à la Citadelle. Mes navires t’attendront.', [
        { label: 'Je reviendrai en Champion', action: () => UI.closeDialogue() }
      ]);
    } else {
      UI.openDialogue('Capitaine Nauta', 'Maître du Port', '⛵', state.emperorDefeated
        ? 'Champion, Empereur vaincu ! Les cartes marines d’un troisième monde se dessinent déjà, mais elles ne sont pas encore prêtes. En attendant, l’Archipel t’est ouvert pour de nouvelles revanches.'
        : 'Salutations, Champion d’Insula Prima ! La barrière est levée : mon navire est prêt à appareiller vers le Deuxième Monde, Insula Ultima.', [
        { label: '⛵ Embarquer vers Insula Ultima', primary: true, action: () => { UI.closeDialogue(); goTo('ultima', MAPS.ultima.spawn.x, MAPS.ultima.spawn.y, 'horn'); UI.toast('⛵ Bienvenue sur Insula Ultima, l’Archipel des Anciens.'); } },
        { label: 'Rester sur Insula Prima', action: () => UI.closeDialogue() }
      ]);
    }
  }

  /* ---------- Rendu ---------- */
  function render() {
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const vw = rect.width, vh = rect.height;
    const ts = tileSize();
    const map = MAPS[state.mapId], grid = grids[state.mapId];
    const cam = camera(vw, vh, ts);
    ctx.fillStyle = map.outdoor ? '#0c4a6e' : '#14100d';
    ctx.fillRect(0, 0, vw, vh);
    if (document.getElementById('title-screen').classList.contains('hidden') === false && !state.hasStarter && false) return;

    ctx.save();
    ctx.translate(-Math.round(cam.x), -Math.round(cam.y));
    const x0 = Math.max(0, Math.floor(cam.x / ts) - 1), x1 = Math.min(map.w - 1, Math.ceil((cam.x + vw) / ts) + 1);
    const y0 = Math.max(0, Math.floor(cam.y / ts) - 1), y1 = Math.min(map.h - 1, Math.ceil((cam.y + vh) / ts) + 1);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) drawTile(grid, grid[y][x], x * ts, y * ts, ts, x, y);

    if (state.mapId === 'island') drawHarbor(ts);
    if (state.mapId === 'ultima') drawReturnShip(ts);
    if (state.mapId === 'church') drawChurchDecor(ts);
    for (const b of (map.buildings || [])) drawBuilding(b, ts);
    for (const s of (map.signs || [])) drawSignPost(s, ts);

    const ents = [
      ...map.npcs.map(n => ({ ...n, isPlayer: false })),
      { name: 'Vous', x: state.px, y: state.py, dir: state.dir, walkFrame: state.walkFrame, color: state.outfitColor, hair: '#292524', isPlayer: true }
    ].sort((a, b) => a.y - b.y);
    for (const e of ents) drawCharacter(e, ts);
    for (const e of ents) if (!e.isPlayer && e.deckId) drawMark(e, ts);

    // lumière des braseros
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (grid[y][x] === 13) {
      const lx = (x + 0.5) * ts, ly = (y + 0.4) * ts, pulse = 1 + Math.sin(worldTime * 6 + x) * 0.08;
      const rg = ctx.createRadialGradient(lx, ly, 2, lx, ly, ts * 2.2 * pulse);
      rg.addColorStop(0, 'rgba(251,191,36,.48)'); rg.addColorStop(1, 'rgba(251,146,60,0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(lx, ly, ts * 2.2 * pulse, 0, Math.PI * 2); ctx.fill();
    }
    // étiquette du panneau le plus proche
    if (nearby && nearby.type === 'sign') {
      const s = nearby.data; const t = s.title;
      ctx.font = `bold ${Math.round(ts * 0.26)}px Cinzel, serif`;
      const w = ctx.measureText(t).width + 18, cx = (s.x + 0.5) * ts, cy = (s.y - 0.35) * ts;
      ctx.fillStyle = 'rgba(28,25,23,.92)'; ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(cx - w / 2, cy - ts * 0.2, w, ts * 0.4, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde68a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, cx, cy);
    }
    ctx.restore();

    if (map.outdoor) {
      const sun = ctx.createLinearGradient(0, 0, vw * 0.85, vh * 0.85);
      sun.addColorStop(0, state.mapId === 'ultima' ? 'rgba(249,115,22,.14)' : 'rgba(253,224,71,.12)');
      sun.addColorStop(1, 'rgba(12,10,9,.18)');
      ctx.fillStyle = sun; ctx.fillRect(0, 0, vw, vh);
    }
    const vig = ctx.createRadialGradient(vw / 2, vh / 2, Math.min(vw, vh) * 0.35, vw / 2, vh / 2, Math.max(vw, vh) * 0.74);
    vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,.45)');
    ctx.fillStyle = vig; ctx.fillRect(0, 0, vw, vh);
    if (fadeAlpha > 0) { ctx.fillStyle = `rgba(12,10,9,${fadeAlpha})`; ctx.fillRect(0, 0, vw, vh); }
  }

  function water(grid, gx, gy) { return gy >= 0 && gx >= 0 && gy < grid.length && gx < grid[0].length && grid[gy][gx] === 0; }

  function drawTile(grid, t, px, py, ts, gx, gy) {
    const c = ctx;
    const r = hash2(gx, gy, 3);
    if (t === 0) {
      c.fillStyle = (gx + gy) % 2 ? '#0369a1' : '#0284c7'; c.fillRect(px, py, ts + 1, ts + 1);
      if (Math.sin(worldTime * 2.4 + gx * 0.8 + gy * 0.55) > 0.3) { c.fillStyle = 'rgba(186,230,253,.35)'; c.fillRect(px + ts * 0.2, py + ts * 0.45, ts * 0.5, 2.5); }
      const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !water(grid, gx + dx, gy + dy) && grid[gy + dy] && grid[gy + dy][gx + dx] !== undefined);
      if (near) { c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 2; c.strokeRect(px + 2 + Math.sin(worldTime * 2 + gx) * 1.5, py + 2, ts - 4, ts - 4); }
    } else if (t === 1) {
      c.fillStyle = '#eab308'; c.fillRect(px, py, ts + 1, ts + 1);
      c.fillStyle = 'rgba(255,255,255,.18)'; if (r < 0.5) c.fillRect(px + ts * r, py + ts * 0.3, 3, 3); c.fillRect(px + ts * (1 - r) * 0.8, py + ts * 0.7, 2, 2);
    } else if (t === 8 && state.mapId === 'ultima') {
      c.fillStyle = (gx + gy) % 2 === 0 ? '#3f3f46' : '#27272a'; c.fillRect(px, py, ts + 1, ts + 1);
      const sway = Math.sin(worldTime * 1.6 + gx) * 1.5;
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(px + ts * 0.5, py + ts * 0.86, ts * 0.34, ts * 0.12, 0, 0, 6.3); c.fill();
      c.fillStyle = '#292524'; c.fillRect(px + ts * 0.44, py + ts * 0.4, ts * 0.12, ts * 0.46);
      c.strokeStyle = '#44403c'; c.lineWidth = 3; c.beginPath(); c.moveTo(px + ts * 0.5, py + ts * 0.55); c.lineTo(px + ts * 0.25 + sway, py + ts * 0.25); c.moveTo(px + ts * 0.5, py + ts * 0.5); c.lineTo(px + ts * 0.78 + sway, py + ts * 0.2); c.moveTo(px + ts * 0.5, py + ts * 0.4); c.lineTo(px + ts * 0.5 + sway, py + ts * 0.1); c.stroke();
      c.fillStyle = '#7c3aed'; for (const [ox, oy] of [[0.25, 0.25], [0.78, 0.2], [0.5, 0.1]]) { c.beginPath(); c.arc(px + ts * ox + sway, py + ts * oy, 4, 0, 6.3); c.fill(); }
    } else if (t === 2 || t === 8) {
      c.fillStyle = (gx + gy) % 2 === 0 ? '#15803d' : '#166534'; c.fillRect(px, py, ts + 1, ts + 1);
      c.fillStyle = '#22c55e'; c.fillRect(px + ts * 0.25, py + ts * 0.3, 2, 4); c.fillRect(px + ts * 0.7, py + ts * 0.65, 2, 4);
      if (t === 2 && r < 0.09) { c.fillStyle = ['#fde047', '#f472b6', '#fff', '#a78bfa'][Math.floor(r * 100) % 4]; c.beginPath(); c.arc(px + ts * (0.2 + r * 6), py + ts * 0.6, 2.2, 0, 6.3); c.fill(); }
      if (t === 8) drawTree(px, py, ts, gx);
    } else if (t === 3) {
      c.fillStyle = '#a8a29e'; c.fillRect(px, py, ts + 1, ts + 1);
      c.strokeStyle = '#78716c'; c.lineWidth = 1; c.strokeRect(px + 1.5, py + 1.5, ts - 3, ts - 3);
      c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(px + ts * 0.5, py + 1, 1, ts - 2); c.fillRect(px + 1, py + ts * 0.5, ts - 2, 1);
    } else if (t === 4 || t === 16) {
      c.fillStyle = t === 4 ? '#92400e' : '#a16207'; c.fillRect(px, py, ts + 1, ts + 1);
      c.fillStyle = '#78350f'; for (let i = 0; i < 4; i++) c.fillRect(px, py + i * (ts / 4), ts, 2);
      if (t === 4) { c.fillStyle = '#451a03'; c.fillRect(px, py, 3, ts); c.fillRect(px + ts - 3, py, 3, ts); }
      else if (gx === 32 || gx === 35) { c.fillStyle = '#451a03'; c.fillRect(gx === 32 ? px : px + ts - 4, py, 4, ts); }
    } else if (t === 5 || t === 6 || t === 7) {
      c.fillStyle = '#44403c'; c.fillRect(px, py, ts + 1, ts + 1);
    } else if ([9, 11, 12, 14, 15, 27, 28].includes(t)) {
      const floors = { 9: ['#334155', '#1e293b'], 11: ['#92561d', '#7a4515'], 12: ['#4a2020', '#361616'], 14: ['#0c5a42', '#0a4a36'], 15: ['#e7e5e4', '#d6d3d1'], 27: ['#1d4e89', '#163d6e'], 28: ['#d6b36a', '#c9a456'] };
      const p = floors[t]; c.fillStyle = (gx + gy) % 2 === 0 ? p[0] : p[1]; c.fillRect(px, py, ts + 1, ts + 1);
      if (t === 11) { c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(px, py + ts * 0.5, ts, 1); }
    } else if (t === 10) {
      floorUnder(px, py, ts); c.fillStyle = '#92400e'; c.fillRect(px + 3, py + 6, ts - 6, ts - 12);
      c.fillStyle = '#b45309'; c.fillRect(px + 3, py + 6, ts - 6, 5); c.strokeStyle = '#fbbf24'; c.strokeRect(px + 3, py + 6, ts - 6, ts - 12);
    } else if (t === 13) {
      c.fillStyle = '#2c1313'; c.fillRect(px, py, ts + 1, ts + 1);
      c.fillStyle = '#78350f'; c.beginPath(); c.arc(px + ts / 2, py + ts * 0.62, ts * 0.26, 0, 6.3); c.fill();
      flameShape(px + ts / 2, py + ts * 0.5, ts * 0.9);
    } else if (t === 17) {
      c.fillStyle = (gx + gy) % 2 === 0 ? '#292524' : '#1c1917'; c.fillRect(px, py, ts + 1, ts + 1);
      if ((gx * 7 + gy) % 9 === 0) { c.fillStyle = '#ea580c'; c.fillRect(px + ts * 0.3, py + ts * 0.4, ts * 0.35, 3); }
    } else if (t === 18) {
      c.fillStyle = (gx + gy) % 2 === 0 ? '#3f3f46' : '#27272a'; c.fillRect(px, py, ts + 1, ts + 1);
      c.strokeStyle = '#52525b'; c.strokeRect(px + 3, py + 3, ts - 6, ts - 6);
    } else if (t === 19) { // étagère
      floorUnder(px, py, ts); c.fillStyle = '#5b3a1e'; c.fillRect(px + 1, py + 2, ts - 2, ts - 4);
      for (let i = 0; i < 3; i++) { c.fillStyle = '#3b2412'; c.fillRect(px + 1, py + 4 + i * (ts / 3.2), ts - 2, 2); for (let k = 0; k < 4; k++) { c.fillStyle = ['#ef4444', '#3b82f6', '#fbbf24', '#22c55e', '#a855f7'][(k + i + gx) % 5]; c.fillRect(px + 4 + k * (ts / 5), py + 6 + i * (ts / 3.2), ts / 8, ts / 5); } }
    } else if (t === 20) { // lit
      floorUnder(px, py, ts); c.fillStyle = '#7f1d1d'; c.fillRect(px + 3, py + 4, ts - 6, ts - 8); c.fillStyle = '#fef3c7'; c.fillRect(px + 5, py + 6, ts - 10, ts * 0.32); c.strokeStyle = '#451a03'; c.strokeRect(px + 3, py + 4, ts - 6, ts - 8);
    } else if (t === 21) { // plante en pot
      floorUnder(px, py, ts); c.fillStyle = '#9a3412'; c.fillRect(px + ts * 0.3, py + ts * 0.6, ts * 0.4, ts * 0.3);
      c.fillStyle = '#16a34a'; c.beginPath(); c.arc(px + ts * 0.5, py + ts * 0.42, ts * 0.26, 0, 6.3); c.fill(); c.fillStyle = '#4ade80'; c.beginPath(); c.arc(px + ts * 0.42, py + ts * 0.36, ts * 0.14, 0, 6.3); c.fill();
    } else if (t === 22) { // tapis
      c.fillStyle = (gx + gy) % 2 ? '#7f1d1d' : '#991b1b'; c.fillRect(px, py, ts + 1, ts + 1); c.strokeStyle = 'rgba(251,191,36,.45)'; c.strokeRect(px + 3, py + 3, ts - 6, ts - 6);
    } else if (t === 23) { // barrière du port
      c.fillStyle = '#a16207'; c.fillRect(px, py, ts + 1, ts + 1); c.fillStyle = '#78350f'; for (let i = 0; i < 4; i++) c.fillRect(px, py + i * (ts / 4), ts, 2);
      c.fillStyle = '#451a03'; c.fillRect(px + ts * 0.42, py + ts * 0.15, ts * 0.16, ts * 0.8);
      if (!state.champion) { c.strokeStyle = '#ef4444'; c.lineWidth = 3; c.beginPath(); c.moveTo(px, py + ts * 0.35); c.lineTo(px + ts, py + ts * 0.35); c.stroke(); if (gx === 33) { c.fillStyle = '#fff'; c.font = `bold ${Math.round(ts * 0.2)}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FERMÉ', px + ts, py + ts * 0.65); } }
    } else if (t === 24) { // clôture
      c.fillStyle = (gx + gy) % 2 === 0 ? '#15803d' : '#166534'; c.fillRect(px, py, ts + 1, ts + 1);
      c.fillStyle = '#a16207'; c.fillRect(px + ts * 0.42, py + ts * 0.15, ts * 0.16, ts * 0.75); c.fillRect(px, py + ts * 0.35, ts, ts * 0.1); c.fillRect(px, py + ts * 0.6, ts, ts * 0.1);
    } else if (t === 29) { // banc d'église
      floorUnder(px, py, ts); c.fillStyle = '#5b3a1e'; c.fillRect(px, py + ts * 0.22, ts + 1, ts * 0.22);
      c.fillStyle = '#92561d'; c.fillRect(px, py + ts * 0.46, ts + 1, ts * 0.26); c.fillStyle = '#3b2412'; c.fillRect(px + 2, py + ts * 0.7, 4, ts * 0.2); c.fillRect(px + ts - 6, py + ts * 0.7, 4, ts * 0.2);
    } else if (t === 30) { // autel nappé
      floorUnder(px, py, ts); c.fillStyle = '#a8a29e'; c.fillRect(px, py + ts * 0.3, ts + 1, ts * 0.6);
      c.fillStyle = '#fafaf9'; c.fillRect(px, py + ts * 0.18, ts + 1, ts * 0.3); c.fillStyle = '#fbbf24'; c.fillRect(px, py + ts * 0.46, ts + 1, 3);
    } else if (t === 31) { // vitrail
      c.fillStyle = '#57534e'; c.fillRect(px, py, ts + 1, ts + 1);
      c.save(); c.beginPath(); c.moveTo(px + ts * 0.2, py + ts * 0.9); c.lineTo(px + ts * 0.2, py + ts * 0.4); c.quadraticCurveTo(px + ts * 0.5, py - ts * 0.1, px + ts * 0.8, py + ts * 0.4); c.lineTo(px + ts * 0.8, py + ts * 0.9); c.closePath(); c.clip();
      ['#2563eb', '#dc2626', '#fbbf24', '#2563eb', '#16a34a', '#dc2626'].forEach((col, i) => { c.fillStyle = col; c.fillRect(px + ts * 0.2 + (i % 2) * ts * 0.3, py + ts * 0.05 + Math.floor(i / 2) * ts * 0.29, ts * 0.3, ts * 0.29); });
      c.restore(); c.strokeStyle = '#1c1917'; c.lineWidth = 2; c.beginPath(); c.moveTo(px + ts * 0.5, py + ts * 0.15); c.lineTo(px + ts * 0.5, py + ts * 0.9); c.stroke();
    } else if (t === 26) { // tonneau
      floorUnder(px, py, ts); c.fillStyle = '#92400e'; c.beginPath(); c.ellipse(px + ts / 2, py + ts * 0.55, ts * 0.32, ts * 0.38, 0, 0, 6.3); c.fill(); c.strokeStyle = '#451a03'; c.lineWidth = 2; c.stroke(); c.beginPath(); c.moveTo(px + ts * 0.2, py + ts * 0.4); c.lineTo(px + ts * 0.8, py + ts * 0.4); c.moveTo(px + ts * 0.2, py + ts * 0.7); c.lineTo(px + ts * 0.8, py + ts * 0.7); c.stroke();
    }
  }
  function floorUnder(px, py, ts) { const f = { lab: '#334155', clinic: '#e7e5e4', home: '#92561d', shop: '#92561d', club: '#4a2020', citadel: '#d6d3d1', church: '#d6d3d1' }; const m = MAPS[state.mapId]; ctx.fillStyle = f[m.theme] || '#3f3f46'; ctx.fillRect(px, py, ts + 1, ts + 1); }
  function flameShape(x, y, s) {
    const c = ctx, f = 1 + Math.sin(worldTime * 12 + x) * 0.1;
    c.fillStyle = '#f97316'; c.beginPath(); c.moveTo(x, y + s * 0.15); c.quadraticCurveTo(x - s * 0.22, y - s * 0.05, x - s * 0.06, y - s * 0.32 * f); c.quadraticCurveTo(x + s * 0.02, y - s * 0.1, x + s * 0.2, y - s * 0.06); c.quadraticCurveTo(x + s * 0.2, y + s * 0.1, x, y + s * 0.15); c.fill();
    c.fillStyle = '#fde047'; c.beginPath(); c.ellipse(x, y, s * 0.07, s * 0.12, 0, 0, 6.3); c.fill();
  }
  /* Latin cross with corpus and titulus; (x, y) is the top of the upright. */
  function drawCrucifix(x, y, h) {
    const c = ctx;
    c.fillStyle = '#451a03'; c.fillRect(x - h * 0.05, y, h * 0.1, h); c.fillRect(x - h * 0.3, y + h * 0.2, h * 0.6, h * 0.09);
    c.fillStyle = '#fef3c7'; c.fillRect(x - h * 0.08, y + h * 0.04, h * 0.16, h * 0.08);
    c.strokeStyle = '#fed7aa'; c.lineWidth = Math.max(1.5, h * 0.04); c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - h * 0.25, y + h * 0.25); c.lineTo(x, y + h * 0.36); c.lineTo(x + h * 0.25, y + h * 0.25); c.moveTo(x, y + h * 0.34); c.lineTo(x, y + h * 0.62); c.lineTo(x - h * 0.03, y + h * 0.76); c.stroke(); c.lineCap = 'butt';
    c.fillStyle = '#fed7aa'; c.beginPath(); c.arc(x + h * 0.01, y + h * 0.29, h * 0.055, 0, 6.3); c.fill();
    c.fillStyle = '#f8fafc'; c.fillRect(x - h * 0.06, y + h * 0.5, h * 0.12, h * 0.09);
  }
  function drawChurchDecor(ts) {
    const c = ctx, cx = 7 * ts;
    const halo = c.createRadialGradient(cx, ts * 1.1, 4, cx, ts * 1.1, ts * 2.6);
    halo.addColorStop(0, 'rgba(253,224,71,.4)'); halo.addColorStop(1, 'rgba(253,224,71,0)');
    c.fillStyle = halo; c.beginPath(); c.arc(cx, ts * 1.1, ts * 2.6, 0, 6.3); c.fill();
    drawCrucifix(cx, ts * 0.12, ts * 2.05);
    for (const x of [5.3, 5.8, 8.2, 8.7]) {
      c.fillStyle = '#fbbf24'; c.fillRect(x * ts - 2, ts * 2.02, 4, ts * 0.2);
      c.fillStyle = '#fafaf9'; c.fillRect(x * ts - 2.5, ts * 1.72, 5, ts * 0.32);
      flameShape(x * ts, ts * 1.68, ts * 0.5);
    }
  }
  function drawPriest(e, ts, cx, cy, bob) {
    const c = ctx;
    c.fillStyle = '#0c0a09'; c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(cx - ts * 0.15, cy - ts * 0.47 - bob); c.lineTo(cx + ts * 0.15, cy - ts * 0.47 - bob); c.lineTo(cx + ts * 0.23, cy + ts * 0.14); c.lineTo(cx - ts * 0.23, cy + ts * 0.14); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#44403c'; c.fillRect(cx - ts * 0.18, cy - ts * 0.22 - bob, ts * 0.36, ts * 0.06);
    c.fillStyle = '#a8a29e'; for (let i = 0; i < 5; i++) c.fillRect(cx - 1, cy - ts * 0.38 + i * ts * 0.1, 2, 2);
    c.fillStyle = '#fed7aa'; c.beginPath(); c.arc(cx, cy - ts * 0.58 - bob, ts * 0.14, 0, 6.3); c.fill();
    c.fillStyle = '#ffffff'; c.fillRect(cx - ts * 0.07, cy - ts * 0.47 - bob, ts * 0.14, ts * 0.045);
    c.fillStyle = e.hair; c.beginPath(); c.arc(cx, cy - ts * 0.61 - bob, ts * 0.145, Math.PI, 0); c.fill();
    c.fillStyle = '#0c0a09'; c.fillRect(cx - ts * 0.13, cy - ts * 0.8 - bob, ts * 0.26, ts * 0.11); c.strokeRect(cx - ts * 0.13, cy - ts * 0.8 - bob, ts * 0.26, ts * 0.11);
    c.beginPath(); c.arc(cx, cy - ts * 0.82 - bob, ts * 0.035, 0, 6.3); c.fill();
    c.fillStyle = '#1c1917'; c.fillRect(cx - 4, cy - ts * 0.58 - bob, 2, 3); c.fillRect(cx + 2, cy - ts * 0.58 - bob, 2, 3);
  }
  /* Sister Clara: pink hair in two side loops, nurse cap with a green cross, white habit. */
  function drawNurse(e, ts, cx, cy, bob) {
    const c = ctx, head = cy - ts * 0.58 - bob;
    c.fillStyle = '#cbd5e1'; c.beginPath(); c.moveTo(cx - ts * 0.15, head - ts * 0.06); c.lineTo(cx + ts * 0.15, head - ts * 0.06); c.lineTo(cx + ts * 0.2, head + ts * 0.25); c.lineTo(cx - ts * 0.2, head + ts * 0.25); c.closePath(); c.fill(); // short veil
    c.strokeStyle = e.hair; c.lineWidth = Math.max(3, ts * 0.075);
    for (const side of [-1, 1]) { c.beginPath(); c.arc(cx + side * ts * 0.2, head + ts * 0.07, ts * 0.075, 0, 6.3); c.stroke(); } // hair loops
    c.fillStyle = e.color; c.strokeStyle = '#94a3b8'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(cx - ts * 0.14, cy - ts * 0.46 - bob); c.lineTo(cx + ts * 0.14, cy - ts * 0.46 - bob); c.lineTo(cx + ts * 0.22, cy + ts * 0.12); c.lineTo(cx - ts * 0.22, cy + ts * 0.12); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#92561d'; c.fillRect(cx - 1, cy - ts * 0.36 - bob, 2, ts * 0.15); c.fillRect(cx - ts * 0.045, cy - ts * 0.32 - bob, ts * 0.09, 2); // wooden pendant cross
    c.fillStyle = '#fed7aa'; c.beginPath(); c.arc(cx, head, ts * 0.14, 0, 6.3); c.fill();
    c.fillStyle = e.hair; c.beginPath(); c.arc(cx, head - ts * 0.03, ts * 0.15, Math.PI, 0); c.fill();
    c.fillRect(cx - ts * 0.15, head - ts * 0.035, ts * 0.045, ts * 0.1); c.fillRect(cx + ts * 0.105, head - ts * 0.035, ts * 0.045, ts * 0.1);
    c.fillStyle = '#1c1917'; c.fillRect(cx - 4, head, 2, 3); c.fillRect(cx + 2, head, 2, 3);
    c.strokeStyle = '#be185d'; c.beginPath(); c.arc(cx, head + ts * 0.05, ts * 0.035, 0.3, Math.PI - 0.3); c.stroke();
    c.fillStyle = '#ffffff'; c.strokeStyle = '#94a3b8';
    c.beginPath(); c.moveTo(cx - ts * 0.1, head - ts * 0.11); c.lineTo(cx - ts * 0.13, head - ts * 0.26); c.lineTo(cx + ts * 0.13, head - ts * 0.26); c.lineTo(cx + ts * 0.1, head - ts * 0.11); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#16a34a'; c.fillRect(cx - ts * 0.02, head - ts * 0.245, ts * 0.04, ts * 0.12); c.fillRect(cx - ts * 0.06, head - ts * 0.205, ts * 0.12, ts * 0.04);
  }
  function drawPedestal(ts, cx, cy) {
    const c = ctx, glow = c.createRadialGradient(cx, cy - ts * 0.5, 2, cx, cy - ts * 0.5, ts * (1 + Math.sin(worldTime * 2) * 0.08));
    glow.addColorStop(0, 'rgba(253,224,71,.5)'); glow.addColorStop(1, 'rgba(253,224,71,0)');
    c.fillStyle = glow; c.beginPath(); c.arc(cx, cy - ts * 0.5, ts * 1.1, 0, 6.3); c.fill();
    c.fillStyle = '#a8a29e'; c.fillRect(cx - ts * 0.36, cy + ts * 0.02, ts * 0.72, ts * 0.14);
    c.fillStyle = '#d6d3d1'; c.fillRect(cx - ts * 0.24, cy - ts * 0.34, ts * 0.48, ts * 0.38);
    c.fillStyle = '#f5f5f4'; c.fillRect(cx - ts * 0.36, cy - ts * 0.44, ts * 0.72, ts * 0.12);
    c.strokeStyle = '#78716c'; c.lineWidth = 1; c.strokeRect(cx - ts * 0.36, cy - ts * 0.44, ts * 0.72, ts * 0.12);
    drawCrucifix(cx + ts * 0.1, cy - ts * 1.18, ts * 0.74);
    c.save(); c.translate(cx - ts * 0.19, cy - ts * 0.64); c.rotate(-0.14);
    c.fillStyle = '#fbbf24'; c.fillRect(-ts * 0.13, -ts * 0.19, ts * 0.26, ts * 0.38);
    c.fillStyle = '#312e81'; c.fillRect(-ts * 0.105, -ts * 0.165, ts * 0.21, ts * 0.33);
    c.fillStyle = '#fde68a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? ts * 0.034 : ts * 0.08; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill();
    c.restore();
  }
  function drawTree(px, py, ts, gx) {
    const c = ctx, sway = Math.sin(worldTime * 2 + gx) * 1.5;
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(px + ts * 0.5, py + ts * 0.86, ts * 0.36, ts * 0.13, 0, 0, 6.3); c.fill();
    c.fillStyle = '#78350f'; c.fillRect(px + ts * 0.43, py + ts * 0.5, ts * 0.14, ts * 0.36);
    c.fillStyle = '#14532d'; c.beginPath(); c.arc(px + ts * 0.5 + sway, py + ts * 0.36, ts * 0.38, 0, 6.3); c.fill();
    c.fillStyle = '#22c55e'; c.beginPath(); c.arc(px + ts * 0.45 + sway, py + ts * 0.3, ts * 0.26, 0, 6.3); c.fill();
    c.fillStyle = '#4ade80'; c.beginPath(); c.arc(px + ts * 0.38 + sway, py + ts * 0.24, ts * 0.1, 0, 6.3); c.fill();
  }

  /* ---------- Bâtiments : chaque style a sa silhouette ---------- */
  function drawBuilding(b, ts) {
    const c = ctx;
    const bx = b.x * ts, by = b.y * ts, bw = b.w * ts, bh = b.h * ts;
    const dx = (b.door - b.x) * ts;
    const locked = b.lockedUntilMedals && !(state.medals.ignis && state.medals.natura && state.medals.aqua);
    c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(bx + 4, by + bh - 2, bw, ts * 0.22);

    // style particulier derrière le mur (tours, cheminées)
    if (b.style === 'citadel') {
      for (const sx of [bx - ts * 0.35, bx + bw - ts * 0.65]) {
        c.fillStyle = '#d6d3d1'; c.fillRect(sx, by - ts * 0.35, ts, bh * 0.85); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1.5; c.strokeRect(sx, by - ts * 0.35, ts, bh * 0.85);
        for (let i = 0; i < 3; i++) { c.fillStyle = '#d6d3d1'; c.fillRect(sx + i * ts * 0.4, by - ts * 0.6, ts * 0.22, ts * 0.28); }
        c.fillStyle = '#1e293b'; c.fillRect(sx + ts * 0.38, by + ts * 0.3, ts * 0.24, ts * 0.5);
        const wv = Math.sin(worldTime * 3 + sx) * 3; c.fillStyle = '#b91c1c'; c.beginPath(); c.moveTo(sx + ts * 0.5, by - ts * 0.6); c.lineTo(sx + ts * 0.5, by - ts * 1.1); c.lineTo(sx + ts * 0.95 + wv, by - ts * 0.95); c.lineTo(sx + ts * 0.5, by - ts * 0.8); c.fill(); c.fillStyle = '#451a03'; c.fillRect(sx + ts * 0.48, by - ts * 1.15, 2, ts * 0.6);
      }
    }
    if (b.style === 'home' || b.style === 'lab') { // cheminée
      const cx = bx + bw * (b.style === 'home' ? 0.76 : 0.2);
      c.fillStyle = '#7c2d12'; c.fillRect(cx, by - ts * 0.3, ts * 0.32, ts * 0.8);
      for (let i = 0; i < 3; i++) { const t = (worldTime * 0.7 + i / 3) % 1; c.fillStyle = b.style === 'lab' ? `rgba(74,222,128,${0.5 * (1 - t)})` : `rgba(226,232,240,${0.55 * (1 - t)})`; c.beginPath(); c.arc(cx + ts * 0.16 + Math.sin(t * 6 + i) * 4, by - ts * 0.4 - t * ts * 0.9, 4 + t * 6, 0, 6.3); c.fill(); }
    }
    if (b.style === 'lab') { // coupole et télescope
      c.fillStyle = '#334155'; c.beginPath(); c.arc(bx + bw * 0.72, by + ts * 0.15, ts * 0.52, Math.PI, 0); c.fill(); c.strokeStyle = '#94a3b8'; c.lineWidth = 2; c.stroke();
      c.strokeStyle = '#cbd5e1'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx + bw * 0.72, by - ts * 0.15); c.lineTo(bx + bw * 0.72 + ts * 0.5, by - ts * 0.65); c.stroke(); c.lineCap = 'butt';
    }

    if (b.style === 'church') { // clocher, cloche et croix
      const tx = bx + bw / 2;
      c.fillStyle = b.wall; c.fillRect(tx - ts * 0.5, by - ts * 0.7, ts, ts * 1.2); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1.5; c.strokeRect(tx - ts * 0.5, by - ts * 0.7, ts, ts * 1.2);
      c.fillStyle = '#1c1917'; c.beginPath(); c.moveTo(tx - ts * 0.22, by - ts * 0.08); c.lineTo(tx - ts * 0.22, by - ts * 0.4); c.quadraticCurveTo(tx, by - ts * 0.72, tx + ts * 0.22, by - ts * 0.4); c.lineTo(tx + ts * 0.22, by - ts * 0.08); c.closePath(); c.fill();
      const swing = Math.sin(worldTime * 2.2) * 3; c.fillStyle = '#d97706'; c.beginPath(); c.moveTo(tx - ts * 0.13 + swing, by - ts * 0.16); c.quadraticCurveTo(tx + swing * 0.4, by - ts * 0.62, tx + ts * 0.13 + swing, by - ts * 0.16); c.closePath(); c.fill();
      c.fillStyle = b.roof; c.beginPath(); c.moveTo(tx - ts * 0.6, by - ts * 0.7); c.lineTo(tx, by - ts * 1.3); c.lineTo(tx + ts * 0.6, by - ts * 0.7); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#fbbf24'; c.fillRect(tx - 2, by - ts * 1.8, 4, ts * 0.52); c.fillRect(tx - ts * 0.15, by - ts * 1.66, ts * 0.3, 4);
    }

    // toit
    const roofBot = by + ts * 1.3;
    c.fillStyle = b.roof; c.beginPath();
    c.moveTo(bx - 6, roofBot); c.lineTo(bx + ts * 0.4, by + ts * 0.05); c.lineTo(bx + bw - ts * 0.4, by + ts * 0.05); c.lineTo(bx + bw + 6, roofBot); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1;
    for (let i = 1; i < 4; i++) { const yy = by + ts * 0.05 + i * ts * 0.3; c.beginPath(); c.moveTo(bx + ts * 0.4 - i * 2, yy); c.lineTo(bx + bw - ts * 0.4 + i * 2, yy); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(bx + ts * 0.5, by + ts * 0.1, bw - ts, 3);

    // murs
    c.fillStyle = b.wall; c.fillRect(bx + 2, roofBot, bw - 4, bh - ts * 1.3);
    c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(bx + 2, by + bh - ts * 0.3, bw - 4, ts * 0.3);
    c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1.5; c.strokeRect(bx + 2, roofBot, bw - 4, bh - ts * 1.3);

    // fenêtres (sauf devant la porte)
    const winY = roofBot + ts * 0.3;
    for (let i = 0; i < b.w; i++) {
      const wx = bx + i * ts + ts * 0.27;
      if (Math.abs(i * ts + ts / 2 - dx - ts / 2) < ts * 0.9) continue;
      if (b.style === 'closed') { c.fillStyle = '#57534e'; c.fillRect(wx, winY, ts * 0.46, ts * 0.52); c.strokeStyle = '#292524'; c.lineWidth = 1; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(wx, winY + k * ts * 0.13); c.lineTo(wx + ts * 0.46, winY + k * ts * 0.13); c.stroke(); } continue; }
      if (b.style === 'church') { // vitraux en ogive
        c.fillStyle = '#1d4ed8'; c.beginPath(); c.moveTo(wx + ts * 0.06, winY + ts * 0.7); c.lineTo(wx + ts * 0.06, winY + ts * 0.2); c.quadraticCurveTo(wx + ts * 0.23, winY - ts * 0.18, wx + ts * 0.4, winY + ts * 0.2); c.lineTo(wx + ts * 0.4, winY + ts * 0.7); c.closePath(); c.fill(); c.strokeStyle = '#78716c'; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#dc2626'; c.fillRect(wx + ts * 0.09, winY + ts * 0.26, ts * 0.13, ts * 0.18); c.fillStyle = '#fbbf24'; c.fillRect(wx + ts * 0.24, winY + ts * 0.46, ts * 0.13, ts * 0.18);
        continue;
      }
      const glow = b.style === 'lab' ? '#67e8f9' : b.style === 'home' ? '#fde68a' : b.style === 'ignis' ? '#fb923c' : '#7dd3fc';
      c.fillStyle = glow; c.fillRect(wx, winY, ts * 0.46, ts * 0.52); c.strokeStyle = '#1c1917'; c.lineWidth = 1.5; c.strokeRect(wx, winY, ts * 0.46, ts * 0.52);
      c.beginPath(); c.moveTo(wx + ts * 0.23, winY); c.lineTo(wx + ts * 0.23, winY + ts * 0.52); c.moveTo(wx, winY + ts * 0.26); c.lineTo(wx + ts * 0.46, winY + ts * 0.26); c.stroke();
      if (b.style === 'home') { c.fillStyle = '#16a34a'; c.fillRect(wx - 2, winY + ts * 0.54, ts * 0.5, ts * 0.1); for (let k = 0; k < 3; k++) { c.fillStyle = ['#f472b6', '#fde047', '#fb7185'][k]; c.beginPath(); c.arc(wx + 3 + k * ts * 0.18, winY + ts * 0.54, 2.4, 0, 6.3); c.fill(); } }
    }

    // porte
    const doorX = b.door * ts, doorY = (b.y + b.h - 1) * ts;
    c.fillStyle = b.style === 'closed' || locked ? '#44403c' : '#451a03';
    c.beginPath(); c.moveTo(doorX + ts * 0.15, doorY + ts); c.lineTo(doorX + ts * 0.15, doorY + ts * 0.3); c.quadraticCurveTo(doorX + ts * 0.5, doorY - ts * 0.1, doorX + ts * 0.85, doorY + ts * 0.3); c.lineTo(doorX + ts * 0.85, doorY + ts); c.closePath(); c.fill();
    c.strokeStyle = b.style === 'closed' ? '#78716c' : '#fbbf24'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = '#fbbf24'; c.beginPath(); c.arc(doorX + ts * 0.7, doorY + ts * 0.65, 2.2, 0, 6.3); c.fill();
    if (b.style === 'closed') { c.strokeStyle = '#a8a29e'; c.lineWidth = 3; c.beginPath(); c.moveTo(doorX + ts * 0.15, doorY + ts * 0.4); c.lineTo(doorX + ts * 0.85, doorY + ts * 0.85); c.moveTo(doorX + ts * 0.85, doorY + ts * 0.4); c.lineTo(doorX + ts * 0.15, doorY + ts * 0.85); c.stroke(); }
    if (locked) {
      c.strokeStyle = '#d4d4d8'; c.lineWidth = 3; c.beginPath(); c.moveTo(doorX, doorY + ts * 0.35); c.lineTo(doorX + ts, doorY + ts * 0.65); c.moveTo(doorX, doorY + ts * 0.65); c.lineTo(doorX + ts, doorY + ts * 0.35); c.stroke();
      c.fillStyle = '#fbbf24'; c.fillRect(doorX + ts * 0.34, doorY + ts * 0.42, ts * 0.32, ts * 0.26); c.strokeStyle = '#fbbf24'; c.lineWidth = 2.5; c.beginPath(); c.arc(doorX + ts * 0.5, doorY + ts * 0.42, ts * 0.12, Math.PI, 0); c.stroke();
    }

    // détails propres à chaque style
    const roofC = bx + bw / 2;
    switch (b.style) {
      case 'ignis':
        for (const fx of [bx + ts * 0.3, bx + bw - ts * 0.3]) flameShape(fx, by + ts * 0.15, ts * 1.4);
        for (const fx of [doorX - ts * 0.35, doorX + ts * 1.35]) { c.fillStyle = '#44403c'; c.fillRect(fx - 3, doorY + ts * 0.45, 6, ts * 0.55); c.fillStyle = '#78350f'; c.beginPath(); c.arc(fx, doorY + ts * 0.42, 7, 0, Math.PI); c.fill(); flameShape(fx, doorY + ts * 0.3, ts * 0.9); }
        break;
      case 'clinic':
        c.fillStyle = '#16a34a'; c.fillRect(roofC - ts * 0.15, by + ts * 0.2, ts * 0.3, ts * 0.8); c.fillRect(roofC - ts * 0.4, by + ts * 0.45, ts * 0.8, ts * 0.3);
        c.fillStyle = '#16a34a'; c.fillRect(bx + ts * 0.2, doorY + ts * 0.5, ts * 0.12, ts * 0.5); for (let k = 0; k < 4; k++) { c.fillStyle = ['#f472b6', '#fff', '#fde047', '#a78bfa'][k]; c.beginPath(); c.arc(bx + ts * 0.15 + k * 5, doorY + ts * 0.9, 2.4, 0, 6.3); c.fill(); }
        break;
      case 'citadel':
        for (let i = 0; i < b.w * 2 - 1; i++) { c.fillStyle = b.roof; c.fillRect(bx + ts * 0.5 + i * ts * 0.45, by - ts * 0.12, ts * 0.26, ts * 0.22); }
        c.strokeStyle = '#fbbf24'; c.lineWidth = 3; c.beginPath(); c.moveTo(doorX - ts * 0.1, doorY + ts); c.lineTo(doorX - ts * 0.1, doorY + ts * 0.25); c.quadraticCurveTo(doorX + ts * 0.5, doorY - ts * 0.3, doorX + ts * 1.1, doorY + ts * 0.25); c.lineTo(doorX + ts * 1.1, doorY + ts); c.stroke();
        break;
      case 'aqua':
        c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); for (let x = bx + ts * 0.6; x < bx + bw - ts * 0.6; x += 4) c.lineTo(x, by + ts * 0.35 + i * ts * 0.26 + Math.sin(x * 0.2 + worldTime * 2) * 2); c.stroke(); }
        { const fx = bx - ts * 0.55, fy = doorY + ts * 0.7; c.fillStyle = '#bae6fd'; c.beginPath(); c.ellipse(fx, fy, ts * 0.4, ts * 0.17, 0, 0, 6.3); c.fill(); c.strokeStyle = '#0369a1'; c.stroke(); c.strokeStyle = '#e0f2fe'; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(fx, fy); c.quadraticCurveTo(fx + i * 6, fy - ts * 0.55 - Math.sin(worldTime * 4 + i) * 2, fx + i * 12, fy); c.stroke(); } }
        break;
      case 'lab':
        c.fillStyle = '#4ade80'; c.beginPath(); c.moveTo(bx + ts * 0.25, doorY + ts * 0.3); c.lineTo(bx + ts * 0.5, doorY + ts * 0.3); c.lineTo(bx + ts * 0.62, doorY + ts * 0.7); c.lineTo(bx + ts * 0.13, doorY + ts * 0.7); c.closePath(); c.fill(); c.strokeStyle = '#14532d'; c.stroke();
        c.fillStyle = '#a7f3d0'; c.beginPath(); c.arc(bx + ts * 0.4 + Math.sin(worldTime * 3) * 2, doorY + ts * 0.25 - Math.abs(Math.sin(worldTime * 2)) * 6, 2.3, 0, 6.3); c.fill();
        break;
      case 'natura':
        for (let i = 0; i < b.w * 3; i++) { c.fillStyle = ['#16a34a', '#22c55e', '#15803d'][i % 3]; c.beginPath(); c.arc(bx + ts * 0.3 + i * ts * 0.35, by + ts * 0.5 + Math.sin(i) * 4, ts * 0.2, 0, 6.3); c.fill(); }
        for (let i = 0; i < 6; i++) { c.fillStyle = ['#f472b6', '#fde047', '#fff'][i % 3]; c.beginPath(); c.arc(bx + ts * 0.6 + i * ts * 0.65, by + ts * 0.55, 2.6, 0, 6.3); c.fill(); }
        c.strokeStyle = '#15803d'; c.lineWidth = 3; c.beginPath(); c.moveTo(bx + 6, roofBot); for (let y = roofBot; y < by + bh; y += 6) c.lineTo(bx + 6 + Math.sin(y * 0.3) * 4, y); c.stroke();
        c.fillStyle = '#dc2626'; c.beginPath(); c.arc(bx + bw - ts * 0.25, doorY + ts * 0.85, ts * 0.13, Math.PI, 0); c.fill(); c.fillStyle = '#fff'; c.fillRect(bx + bw - ts * 0.3, doorY + ts * 0.85, 3, ts * 0.12);
        break;
      case 'shop': {
        const aw = bw - ts * 0.2, ax = bx + ts * 0.1, ay = roofBot - ts * 0.05;
        const stripes = b.w * 2;
        for (let i = 0; i < stripes; i++) { c.fillStyle = i % 2 ? '#fef3c7' : '#dc2626'; c.beginPath(); c.moveTo(ax + i * aw / stripes, ay); c.lineTo(ax + (i + 1) * aw / stripes, ay); c.lineTo(ax + (i + 1) * aw / stripes, ay + ts * 0.26); c.arc(ax + (i + 0.5) * aw / stripes, ay + ts * 0.26, aw / stripes / 2, 0, Math.PI); c.closePath(); c.fill(); }
        c.fillStyle = '#92400e'; c.fillRect(bx + ts * 0.15, doorY + ts * 0.55, ts * 0.5, ts * 0.45); c.fillStyle = '#16a34a'; c.fillRect(bx + ts * 0.2, doorY + ts * 0.45, ts * 0.4, ts * 0.12);
        c.fillStyle = '#92400e'; c.beginPath(); c.arc(bx + bw - ts * 0.4, doorY + ts * 0.7, ts * 0.22, 0, 6.3); c.fill(); c.fillStyle = '#fbbf24'; c.beginPath(); c.arc(bx + bw - ts * 0.4, doorY + ts * 0.5, ts * 0.1, 0, 6.3); c.fill();
        c.strokeStyle = '#fbbf24'; c.lineWidth = 2; const sx = bx + bw - ts * 0.15; c.beginPath(); c.moveTo(sx, roofBot + ts * 0.5); c.lineTo(sx, roofBot + ts * 1.1); c.stroke(); c.beginPath(); c.moveTo(sx - 8, roofBot + ts * 1.1); c.lineTo(sx + 8, roofBot + ts * 1.1); c.stroke();
        break; }
      case 'palaestra':
        for (const px2 of [bx + 2, bx + bw - ts * 0.3]) { c.fillStyle = '#f5f5f4'; c.fillRect(px2, roofBot, ts * 0.28, bh - ts * 1.3); c.strokeStyle = '#a8a29e'; c.lineWidth = 1; c.strokeRect(px2, roofBot, ts * 0.28, bh - ts * 1.3); }
        c.strokeStyle = '#78350f'; c.lineWidth = 3; c.beginPath(); c.moveTo(roofC - ts * 0.35, by + ts * 0.9); c.lineTo(roofC + ts * 0.35, by + ts * 0.2); c.moveTo(roofC + ts * 0.35, by + ts * 0.9); c.lineTo(roofC - ts * 0.35, by + ts * 0.2); c.stroke();
        break;
      case 'church': // fronton de pierre, croix de façade
        c.fillStyle = b.wall; c.beginPath(); c.moveTo(roofC - ts * 1.15, roofBot + 1); c.lineTo(roofC, by + ts * 0.02); c.lineTo(roofC + ts * 1.15, roofBot + 1); c.closePath(); c.fill();
        c.strokeStyle = '#78716c'; c.lineWidth = 2; c.beginPath(); c.moveTo(roofC - ts * 1.15, roofBot); c.lineTo(roofC, by + ts * 0.02); c.lineTo(roofC + ts * 1.15, roofBot); c.stroke();
        break;
      case 'harbor':
        c.strokeStyle = '#0f766e'; c.lineWidth = 3; c.beginPath(); c.arc(bx + bw - ts * 0.35, roofBot + ts * 0.5, ts * 0.2, 0, 6.3); c.stroke(); c.fillStyle = '#e2e8f0'; c.beginPath(); c.arc(bx + bw - ts * 0.35, roofBot + ts * 0.5, ts * 0.12, 0, 6.3); c.fill();
        break;
    }

    // plaque au-dessus de la porte
    c.font = `bold ${Math.max(8, Math.round(ts * 0.17))}px Cinzel, serif`;
    const tw = c.measureText(b.plaque).width + 12, pcx = doorX + ts / 2, pcy = doorY - ts * 0.2;
    c.fillStyle = '#3b2412'; c.beginPath(); c.roundRect(pcx - tw / 2, pcy - ts * 0.15, tw, ts * 0.3, 4); c.fill();
    c.strokeStyle = '#fbbf24'; c.lineWidth = 1.3; c.stroke();
    c.fillStyle = '#fde68a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.plaque, pcx, pcy + 1);

    if (b.style === 'church') { // rosace à la place du médaillon
      const ry = by + ts * 0.82;
      for (let i = 0; i < 8; i++) { c.fillStyle = ['#1d4ed8', '#dc2626', '#fbbf24', '#16a34a'][i % 4]; c.beginPath(); c.moveTo(roofC, ry); c.arc(roofC, ry, ts * 0.34, i * Math.PI / 4, (i + 1) * Math.PI / 4); c.closePath(); c.fill(); }
      c.strokeStyle = '#57534e'; c.lineWidth = 3; c.beginPath(); c.arc(roofC, ry, ts * 0.34, 0, 6.3); c.stroke();
      c.fillStyle = '#fde68a'; c.beginPath(); c.arc(roofC, ry, ts * 0.09, 0, 6.3); c.fill();
      return;
    }

    // médaillon
    const my = by + ts * 0.62;
    c.fillStyle = '#1c1917'; c.beginPath(); c.arc(roofC, my, ts * 0.3, 0, 6.3); c.fill(); c.strokeStyle = '#fbbf24'; c.lineWidth = 1.5; c.stroke();
    c.font = `${Math.round(ts * 0.34)}px sans-serif`; if (b.style === 'clinic') c.fillStyle = '#22c55e'; c.fillText(b.badge, roofC, my + 1);
  }

  function drawSignPost(s, ts) {
    const c = ctx, sx = (s.x + 0.5) * ts, sy = (s.y + 0.5) * ts;
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(sx, sy + ts * 0.34, ts * 0.22, ts * 0.08, 0, 0, 6.3); c.fill();
    c.fillStyle = '#78350f'; c.fillRect(sx - 2.5, sy - ts * 0.02, 5, ts * 0.36);
    c.fillStyle = '#b45309'; c.strokeStyle = '#fde68a'; c.lineWidth = 1.4;
    c.beginPath(); c.roundRect(sx - ts * 0.3, sy - ts * 0.36, ts * 0.6, ts * 0.38, 4); c.fill(); c.stroke();
    c.font = `${Math.round(ts * 0.26)}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; if (s.icon === '✚') c.fillStyle = '#bbf7d0'; c.fillText(s.icon || '🪧', sx, sy - ts * 0.16);
    if (!state.seenSigns[s.title]) { const bob = Math.sin(worldTime * 4) * 2; c.fillStyle = '#fde047'; c.font = `bold ${Math.round(ts * 0.3)}px sans-serif`; c.fillText('!', sx + ts * 0.3, sy - ts * 0.42 + bob); }
  }

  function drawShip(x, y, scale, hull, sail, flag, idx) {
    const c = ctx, ts = scale;
    const bob = Math.sin(worldTime * 2 + idx * 1.7) * 3, tilt = Math.sin(worldTime * 1.6 + idx) * 0.04;
    c.save(); c.translate(x, y + bob); c.rotate(tilt);
    c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, ts * 0.46, ts * 1.1, ts * 0.12, 0, 0, 6.3); c.fill();
    c.fillStyle = hull; c.strokeStyle = '#1c0f06'; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(-ts * 1.0, 0); c.lineTo(ts * 1.15, 0); c.quadraticCurveTo(ts * 1.0, ts * 0.5, ts * 0.5, ts * 0.52); c.lineTo(-ts * 0.6, ts * 0.52); c.quadraticCurveTo(-ts * 0.95, ts * 0.45, -ts * 1.0, 0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fbbf24'; c.fillRect(-ts * 0.95, ts * 0.04, ts * 2.05, 3);
    for (let i = 0; i < 4; i++) { c.fillStyle = '#1c1917'; c.beginPath(); c.arc(-ts * 0.55 + i * ts * 0.45, ts * 0.24, 3, 0, 6.3); c.fill(); }
    c.fillStyle = '#451a03'; c.fillRect(-2, -ts * 1.45, 4, ts * 1.45);
    c.fillStyle = sail; c.strokeStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.moveTo(3, -ts * 1.35); c.quadraticCurveTo(ts * 0.85 + Math.sin(worldTime * 2 + idx) * 3, -ts * 0.8, 3, -ts * 0.15); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-3, -ts * 1.2); c.quadraticCurveTo(-ts * 0.55, -ts * 0.75, -3, -ts * 0.25); c.closePath(); c.fill(); c.stroke();
    const wv = Math.sin(worldTime * 5 + idx) * 3; c.fillStyle = flag; c.beginPath(); c.moveTo(2, -ts * 1.45); c.lineTo(ts * 0.5 + wv, -ts * 1.38); c.lineTo(2, -ts * 1.3); c.fill();
    c.fillStyle = '#fde68a'; c.beginPath(); c.arc(ts * 0.9, ts * 0.0, 3, 0, 6.3); c.fill();
    c.restore();
  }
  function drawHarbor(ts) {
    drawShip(29.8 * ts, 31.0 * ts, ts * 0.9, '#78350f', '#f8fafc', '#dc2626', 0);
    drawShip(37.6 * ts, 30.0 * ts, ts * 0.8, '#7c2d12', '#fef3c7', '#2563eb', 1);
    drawShip(38.2 * ts, 32.4 * ts, ts * 0.55, '#92400e', '#bae6fd', '#16a34a', 2);
    // lanternes du ponton
    for (const [lx, ly] of [[32.2, 28.2], [35.6, 28.2]]) { const px = lx * ts, py = ly * ts; ctx.fillStyle = '#451a03'; ctx.fillRect(px - 2, py - ts * 0.4, 4, ts * 0.5); ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(px, py - ts * 0.45, 5 + Math.sin(worldTime * 5 + lx) * 0.6, 0, 6.3); ctx.fill(); const g = ctx.createRadialGradient(px, py - ts * 0.45, 1, px, py - ts * 0.45, ts * 0.9); g.addColorStop(0, 'rgba(253,224,71,.35)'); g.addColorStop(1, 'rgba(253,224,71,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py - ts * 0.45, ts * 0.9, 0, 6.3); ctx.fill(); }
    ctx.fillStyle = '#fff'; ctx.font = `bold ${Math.round(ts * 0.2)}px Cinzel, serif`; ctx.textAlign = 'center'; ctx.fillText('PORTUS AUSTRALIS', 33.5 * ts, 27.15 * ts);
  }
  function drawReturnShip(ts) { drawShip(3.6 * ts, 24.2 * ts, ts * 0.9, '#78350f', '#f8fafc', '#dc2626', 0); }

  function drawCharacter(e, ts) {
    const c = ctx, cx = e.x * ts, cy = e.y * ts;
    const bob = e.walkFrame ? Math.abs(Math.sin(e.walkFrame)) * 3.5 : Math.sin(worldTime * 3 + e.x) * 1.2;
    c.fillStyle = 'rgba(0,0,0,.42)'; c.beginPath(); c.ellipse(cx, cy + ts * 0.14, ts * 0.26, ts * 0.11, 0, 0, 6.3); c.fill();
    if (e.isPriest) drawPriest(e, ts, cx, cy, bob);
    else if (e.isNurse) drawNurse(e, ts, cx, cy, bob);
    else if (e.isPedestal) drawPedestal(ts * 1.45, cx, cy);
    else if (e.isMachine) {
      c.fillStyle = '#1e293b'; c.strokeStyle = '#38bdf8'; c.lineWidth = 2; c.fillRect(cx - ts * 0.24, cy - ts * 0.65, ts * 0.48, ts * 0.72); c.strokeRect(cx - ts * 0.24, cy - ts * 0.65, ts * 0.48, ts * 0.72);
      c.fillStyle = Math.sin(worldTime * 4) > 0 ? '#38bdf8' : '#0ea5e9'; c.fillRect(cx - ts * 0.16, cy - ts * 0.55, ts * 0.32, ts * 0.24);
    } else {
      const sw = e.walkFrame ? Math.sin(e.walkFrame) * 4 : 0;
      c.fillStyle = '#1c1917'; c.fillRect(cx - ts * 0.11, cy - ts * 0.14 + sw, ts * 0.08, ts * 0.22); c.fillRect(cx + ts * 0.03, cy - ts * 0.14 - sw, ts * 0.08, ts * 0.22);
      c.fillStyle = e.color; c.beginPath(); c.roundRect(cx - ts * 0.17, cy - ts * 0.46 - bob, ts * 0.34, ts * 0.36, 5); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = '#fed7aa'; c.beginPath(); c.arc(cx, cy - ts * 0.58 - bob, ts * 0.14, 0, 6.3); c.fill();
      c.fillStyle = e.hair; c.beginPath(); c.arc(cx, cy - ts * 0.61 - bob, ts * 0.145, Math.PI, 0); c.fill();
      c.fillStyle = '#1c1917';
      if (e.dir !== 'up') { const ox = e.dir === 'left' ? -3 : e.dir === 'right' ? 3 : 0; c.fillRect(cx - 4 + ox, cy - ts * 0.58 - bob, 2, 3); c.fillRect(cx + 2 + ox, cy - ts * 0.58 - bob, 2, 3); }
    }
    if (!e.isPlayer) {
      c.font = 'bold 10px Inter, sans-serif'; const tw = c.measureText(e.name).width;
      c.fillStyle = 'rgba(12,10,9,.8)'; c.beginPath(); c.roundRect(cx - tw / 2 - 5, cy - ts * (e.isPedestal ? 2 : e.isNurse ? 1.26 : 0.98), tw + 10, 15, 4); c.fill();
      c.fillStyle = '#fde68a'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(e.name, cx, cy - ts * (e.isPedestal ? 2 : e.isNurse ? 1.26 : 0.98) + 11);
    }
  }
  function drawMark(e, ts) {
    const c = ctx, cx = e.x * ts, cy = e.y * ts - ts * 1.18 + Math.sin(worldTime * 4 + e.x) * 2;
    const won = state.defeatedNpcs[e.id] > 0, locked = missingRequirements(e).length > 0;
    c.font = `bold ${Math.round(ts * 0.3)}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = locked ? '#a8a29e' : won ? '#4ade80' : '#fde047';
    c.fillText(locked ? '🔒' : won ? '✔' : '⚔', cx, cy);
  }

  /* ---------- Boucle ---------- */
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    if (typeof Pad !== 'undefined') Pad.poll(dt);
    if (!window.Salle || !Salle.isOpen()) { update(dt); Duel.tick(dt); UI.tick(dt); }
    if (inExplore() || !document.getElementById('title-screen').classList.contains('hidden')) render();
    animId = requestAnimationFrame(loop);
  }

  /* ---------- Vérification des cartes (pour les tests) ---------- */
  function reachabilityReport() {
    const out = [];
    for (const id of Object.keys(MAPS)) {
      const m = MAPS[id]; const start = [Math.floor(m.spawn.x), Math.floor(m.spawn.y)];
      const seen = new Set([start.join(',')]); const q = [start];
      while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; const k = nx + ',' + ny; if (seen.has(k)) continue; if (!walkableIn(id, nx + 0.5, ny + 0.5, true)) continue; seen.add(k); q.push([nx, ny]); } }
      const near = (px, py, r) => { const R = Math.ceil(r); for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) if (Math.hypot(dx, dy) <= r && seen.has((Math.floor(px) + dx) + ',' + (Math.floor(py) + dy))) return true; return false; };
      m.portals.forEach(p => { if (!near(p.x + 0.5, p.y + 0.5, 1.1)) out.push(`${id}: portail inaccessible ${p.label} (${p.x},${p.y})`); });
      (m.signs || []).forEach(s => { if (!near(s.x + 0.5, s.y + 0.5, 1.2)) out.push(`${id}: panneau inaccessible ${s.title}`); });
      m.npcs.forEach(n => { if (!walkableIn(id, n.x, n.y, true)) out.push(`${id}: PNJ sur tuile bloquée ${n.name} (${n.x},${n.y})`); else if (!near(n.x, n.y, 1.4)) out.push(`${id}: PNJ inaccessible ${n.name}`); });
    }
    return out;
  }

  return {
    SAVE_KEY, initCanvas, startNewGame, loadSavedGame, reloadSave, saveIfPlaying, bgmNow, saveProgress, interact, updateHUD, addXp, addGold, setOutfit, grantCards, rewardFor, backToTitle,
    deckProblem, playerRect, getState: () => state, reachabilityReport, walkableIn, grids, xpNeeded, enterWorld
  };
})();
