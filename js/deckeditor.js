/* ============================================================================
   INSULA CHARTARUM - Éditeur de deck et bestiaire
   Règles : 30 cartes exactes, 4 exemplaires maximum d'une même carte
   (hors Énergies, illimitées), dans la limite de la collection.
============================================================================ */
const DeckEditor = (() => {
  let filter = 'ALL';
  let mode = 'deck';
  let previewId = null;
  const $ = id => document.getElementById(id);
  const MAX_COPIES = 4;

  const owned = id => { const c = CARD_MAP[id]; return c.kind === 'Energie' ? 99 : (Game.getState().collection[id] || 0); };
  const inDeck = id => Game.getState().deck.filter(x => x === id).length;

  function matches(c) {
    if (filter === 'ALL') return true;
    if (filter === 'Energie') return c.kind === 'Energie';
    if (filter === 'Stratageme') return c.kind === 'Stratageme';
    return c.element === filter && c.kind === 'Creature';
  }

  function setMode(m) {
    mode = m;
    $('deck-list-panel').classList.toggle('hidden', m === 'album');
    $('btn-auto-deck').classList.toggle('hidden', m === 'album');
    $('deck-ratio-badge').classList.toggle('hidden', m === 'album');
    render();
  }
  function setFilter(f) {
    filter = f;
    document.querySelectorAll('.filter-btn').forEach(b => {
      b.className = 'filter-btn ' + (b.dataset.filter === f ? 'hd-btn-primary' : 'hd-btn') + ' px-2 py-1 rounded';
    });
    AudioEngine.SFX.click();
    render();
  }

  function render() {
    const st = Game.getState();
    const grid = $('collection-grid');
    const list = CARD_CATALOG.filter(matches);
    const uniqueOwned = CARD_CATALOG.filter(c => c.kind === 'Energie' || (st.collection[c.id] || 0) > 0).length;
    $('tab-btn-album').textContent = `📖 Bestiaire (${uniqueOwned}/${CARD_CATALOG.length})`;

    grid.innerHTML = list.map(c => {
      const o = owned(c.id), d = inDeck(c.id);
      const has = o > 0;
      if (mode === 'deck' && !has) return '';
      const canAdd = mode === 'deck' && has && st.deck.length < 30 && (c.kind === 'Energie' || (d < MAX_COPIES && d < o));
      const url = CardRenderer.getCardDataURL(c.id);
      return `
        <div class="rounded-xl p-1.5 bg-stone-950 border ${d ? 'border-amber-400/80' : 'border-stone-700'} flex flex-col items-center ${has ? '' : 'opacity-40'}">
          <button onclick="DeckEditor.preview('${c.id}')" class="w-full" aria-label="Voir ${c.name}">
            <img src="${url}" alt="${c.name}" loading="lazy" class="w-full h-auto rounded-lg ${has ? '' : 'grayscale'}">
          </button>
          <div class="text-[10px] text-stone-300 mt-1 w-full flex justify-between px-0.5">
            <span>${c.kind === 'Energie' ? '∞' : '×' + o}</span><span class="text-amber-300">${d ? 'Deck ' + d : ''}</span>
          </div>
          ${mode === 'deck' ? `<button onclick="DeckEditor.add('${c.id}')" ${canAdd ? '' : 'disabled'} class="hd-btn-primary rounded-lg px-2 py-1 text-[11px] w-full mt-1">+ Ajouter</button>` : ''}
        </div>`;
    }).join('');
    if (mode === 'deck' && !grid.innerHTML.trim()) grid.innerHTML = `<div class="col-span-full text-sm text-stone-400 p-4">Aucune carte de ce type pour l’instant. Rendez visite au Professeur Mason, battez des duellistes ou passez au Négoce.</div>`;

    renderDeckList();
    renderRatio();
    if (!previewId || !CARD_MAP[previewId]) previewId = (st.deck[0] || CARD_CATALOG[5].id);
    drawPreview();
    $('menu-deck-count').textContent = st.deck.length;
  }

  function renderDeckList() {
    const st = Game.getState();
    const counts = {};
    st.deck.forEach(id => { counts[id] = (counts[id] || 0) + 1; });
    const ids = Object.keys(counts).sort((a, b) => CARD_MAP[a].num - CARD_MAP[b].num);
    $('deck-items-list').innerHTML = ids.map(id => {
      const c = CARD_MAP[id];
      const icon = c.kind === 'Energie' ? '💎' : c.kind === 'Stratageme' ? '📜' : (ELEMENTS[c.element] ? ELEMENTS[c.element].icon : '');
      return `<div class="flex items-center justify-between gap-1 px-2 py-1 rounded bg-stone-900 border border-stone-800">
        <button class="truncate text-left flex-1 text-stone-200" onclick="DeckEditor.preview('${id}')">${icon} ${c.name}</button>
        <span class="text-amber-300 font-bold">×${counts[id]}</span>
        <button onclick="DeckEditor.remove('${id}')" class="hd-btn rounded px-1.5 text-[11px]" aria-label="Retirer ${c.name}">−</button></div>`;
    }).join('') || '<div class="text-stone-500">Deck vide.</div>';
  }

  function renderRatio() {
    const st = Game.getState();
    const k = { cr: 0, en: 0, st: 0, base: 0 };
    st.deck.forEach(id => { const c = CARD_MAP[id]; if (c.kind === 'Creature') { k.cr++; if (c.stage === 0) k.base++; } else if (c.kind === 'Energie') k.en++; else k.st++; });
    const ok = st.deck.length === 30 && k.base > 0;
    const b = $('deck-ratio-badge');
    b.textContent = `${st.deck.length}/30 • Créatures ${k.cr} (Base ${k.base}) • Énergies ${k.en} • Dresseurs ${k.st}`;
    b.className = 'text-[11px] px-2 py-1 rounded border ' + (ok ? 'text-emerald-200 bg-emerald-950 border-emerald-600' : 'text-red-200 bg-red-950 border-red-600');
  }

  function preview(id) { previewId = id; AudioEngine.SFX.click(); drawPreview(); }
  function drawPreview() {
    const c = CARD_MAP[previewId]; if (!c) return;
    const cv = $('previewCardCanvas');
    CardRenderer.renderToCanvas(cv, c, {});
    let html = `<div class="font-cinzel font-bold text-amber-200 text-sm">${c.name}</div>`;
    if (c.kind === 'Creature') {
      html += `<div class="text-[11px] text-stone-400">${c.element} • ${c.stage === 0 ? 'Base' : 'Stade ' + c.stage} • ${c.hp} PV • Retraite ${c.retreat || 0}${c.evolvesFrom ? ' • évolue de ' + c.evolvesFrom : ''}</div>`;
      html += `<div class="mt-1 italic text-stone-300">${c.lore || ''}</div>`;
      html += (c.attacks || []).map(a => `<div class="mt-1"><strong>${'💎'.repeat(a.cost)} ${a.name}</strong> - ${a.dmg} DMG<br><span class="text-stone-400">${a.desc}</span></div>`).join('');
      const e = ELEMENTS[c.element]; if (e) html += `<div class="mt-1 text-[11px] text-stone-400">Faiblesse ${e.weak} ×2 • Résistance ${e.res} -20</div>`;
    } else html += `<div class="mt-1 text-stone-300">${c.desc || ''}</div>`;
    $('preview-card-desc').innerHTML = html;
  }

  function add(id) {
    const st = Game.getState(), c = CARD_MAP[id];
    if (st.deck.length >= 30) { UI.toast('Le deck compte déjà 30 cartes : retirez-en une d’abord.'); return; }
    if (c.kind !== 'Energie' && (inDeck(id) >= MAX_COPIES || inDeck(id) >= owned(id))) { UI.toast('Limite d’exemplaires atteinte pour cette carte.'); return; }
    st.deck.push(id); previewId = id;
    AudioEngine.SFX.draw(); render();
  }
  function remove(id) {
    const st = Game.getState(); const i = st.deck.lastIndexOf(id);
    if (i >= 0) st.deck.splice(i, 1);
    AudioEngine.SFX.click(); render();
  }

  /* Constitue un deck légal et cohérent (deux éléments dominants) avec la collection */
  function autoBalance() {
    const st = Game.getState();
    const crs = CARD_CATALOG.filter(c => c.kind === 'Creature' && (st.collection[c.id] || 0) > 0);
    if (!crs.some(c => c.stage === 0)) { UI.toast('Aucune créature de Base en collection : rendez visite au Professeur Mason.'); return; }
    const score = {};
    crs.forEach(c => { score[c.element] = (score[c.element] || 0) + (c.stars || 1) * (st.collection[c.id] || 0); });
    const mains = Object.keys(score).sort((a, b) => score[b] - score[a]).slice(0, 2);
    const deck = [];
    const take = (id, n) => { for (let i = 0; i < n; i++) if (deck.length < 30 && inD(id) < MAX_COPIES && inD(id) < owned(id)) deck.push(id); };
    const inD = id => deck.filter(x => x === id).length;
    const mine = crs.filter(c => mains.includes(c.element));
    const byStars = (a, b) => (b.stars || 1) - (a.stars || 1);
    const byName = name => mine.find(c => c.name === name);
    const creatureCount = () => deck.filter(id => CARD_MAP[id].kind === 'Creature').length;
    // 1. up to two complete Stage II lines (Base, Stage I, Stage II)
    let lines = 0;
    mine.filter(c => c.stage === 2).sort(byStars).forEach(top => {
      const mid = byName(top.evolvesFrom);
      const base = mid && byName(mid.evolvesFrom);
      if (!base || lines >= 2) return;
      take(base.id, 3); take(mid.id, 2); take(top.id, 1);
      lines++;
    });
    // then the other Base creatures of both elements, then their Stage I evolutions
    mine.filter(c => c.stage === 0).sort(byStars).forEach(c => { if (creatureCount() < 14 && !inD(c.id)) take(c.id, Math.min(2, owned(c.id))); });
    mine.filter(c => c.stage === 1).forEach(c => {
      if (creatureCount() < 18 && !inD(c.id) && deck.some(id => CARD_MAP[id].name === c.evolvesFrom)) take(c.id, 1);
    });
    // 2. dresseurs utiles
    ['tr_potion', 'tr_mason', 'tr_via', 'tr_switch', 'trap_speculum', 'trap_fossa', 'tr_amulet', 'trap_rete', 'trap_vortex'].forEach(id => { if (owned(id) > 0 && deck.length < 20) take(id, 1); });
    // 3. énergies selon les éléments principaux
    const en = { Ignis: 'en_ignis', Natura: 'en_natura', Aqua: 'en_aqua', Fulmen: 'en_fulmen', Umbra: 'en_umbra' };
    let k = 0;
    while (deck.length < 30) { deck.push(en[mains[k % mains.length]]); k++; }
    if (!deck.some(id => CARD_MAP[id].kind === 'Creature' && CARD_MAP[id].stage === 0)) { UI.toast('Équilibrage impossible.'); return; }
    st.deck = deck.slice(0, 30);
    AudioEngine.SFX.booster();
    UI.toast(`⚖️ Deck de 30 cartes constitué (${mains.map(m => ELEMENTS[m].icon + ' ' + m).join(' + ')}).`);
    render();
  }

  return { setMode, setFilter, render, preview, add, remove, autoBalance };
})();
