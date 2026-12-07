/* ============================================================================
   INSULA CHARTARUM - Négoce : boosters, vitrine, rachat des doublons
============================================================================ */
const Shop = (() => {
  let boosterCards = [];
  let revealed = [];
  const SINGLES = 6;

  function refreshSingles() {
    const st = Game.getState();
    const pool = CARD_CATALOG.filter(c => c.kind !== 'Energie');
    const picks = [];
    while (picks.length < SINGLES) {
      const c = pool[Math.floor(Math.random() * pool.length)];
      if (!picks.includes(c.id)) picks.push(c.id);
    }
    st.shopSingles = picks;
  }

  const priceOf = c => (c.stars || 1) * 35;

  function render() {
    const st = Game.getState();
    if (!st.shopSingles || !st.shopSingles.length) refreshSingles();
    document.getElementById('shop-gold').textContent = st.gold;
    renderSingles();
  }

  function renderSingles() {
    const st = Game.getState();
    const row = document.getElementById('shop-singles-row');
    if (!row) return;
    row.innerHTML = st.shopSingles.map(id => {
      const c = CARD_MAP[id];
      const price = priceOf(c);
      const owned = st.collection[id] || 0;
      return `
        <div class="rounded-xl p-2 bg-stone-950 border border-stone-700 flex flex-col items-center text-center">
          <img src="${CardRenderer.getCardDataURL(id)}" alt="${c.name}" class="w-24 h-auto rounded-lg">
          <div class="text-xs font-bold text-amber-200 mt-1 truncate w-full">${c.name}</div>
          <div class="text-[10px] text-stone-400">Possédées : ${owned} • ${'★'.repeat(c.stars || 1)}</div>
          <button onclick="Shop.buySingle('${id}', ${price})" class="hd-btn-primary rounded-lg px-2.5 py-1 text-[11px] w-full mt-1.5">
            Acheter (${price} Deniers)
          </button>
        </div>`;
    }).join('');
  }

  function buySingle(cardId, price) {
    const st = Game.getState();
    if (st.gold < price) { AudioEngine.SFX.error(); UI.toast('Deniers insuffisants. Gagnez des duels ou arpentez l’île pour en réunir.'); return; }
    st.gold -= price;
    st.collection[cardId] = (st.collection[cardId] || 0) + 1;
    AudioEngine.SFX.buy();
    Game.updateHUD();
    render();
    Game.saveProgress(false);
    UI.toast(`🃏 « ${CARD_MAP[cardId].name} » rejoint votre collection.`);
  }

  function poolFor(series) {
    if (series === 'genese') return CARD_CATALOG.filter(c => ['Ignis', 'Natura', 'Aqua'].includes(c.element));
    if (series === 'tempete') return CARD_CATALOG.filter(c => ['Fulmen', 'Umbra'].includes(c.element) || c.kind === 'Stratageme');
    if (series === 'reliques') return CARD_CATALOG.filter(c => (c.stars || 1) >= 2);
    return CARD_CATALOG;
  }

  function buyBooster(series, cost) {
    const st = Game.getState();
    if (st.gold < cost) { AudioEngine.SFX.error(); UI.toast('Deniers insuffisants. Gagnez des duels pour en réunir.'); return; }
    st.gold -= cost;
    Game.updateHUD();
    document.getElementById('shop-gold').textContent = st.gold;
    AudioEngine.SFX.booster();

    const pool = poolFor(series);
    const commons = pool.filter(c => (c.stars || 1) === 1);
    const rares = pool.filter(c => (c.stars || 1) >= 2);
    const ultra = pool.filter(c => (c.stars || 1) >= 3);
    const pick = a => a[Math.floor(Math.random() * a.length)];

    boosterCards = [];
    for (let i = 0; i < 3; i++) boosterCards.push(pick(commons.length ? commons : pool));
    boosterCards.push(pick(rares.length ? rares : pool));
    boosterCards.push(pick((series === 'reliques' || Math.random() < 0.45) && ultra.length ? ultra : (rares.length ? rares : pool)));

    // The cards belong to the player as soon as they are paid; revealing is only for show.
    Game.grantCards(boosterCards.map(c => c.id));

    revealed = boosterCards.map(() => false);
    renderBoosterCards();
    document.getElementById('booster-reveal-zone').classList.remove('hidden');
    Game.saveProgress(false);
  }

  function renderBoosterCards() {
    const row = document.getElementById('booster-cards-row');
    row.innerHTML = boosterCards.map((c, i) => {
      const src = revealed[i] ? CardRenderer.getCardDataURL(c.id) : CardRenderer.getCardDataURL(c.id, true);
      return `<button onclick="Shop.revealCard(${i})" class="w-24 sm:w-28 rounded-lg p-0.5 bg-stone-950 border ${revealed[i] ? 'border-yellow-300' : 'border-amber-600'} hover:-translate-y-1 transition-all" ${revealed[i] ? 'disabled' : ''}>
        <img src="${src}" alt="${revealed[i] ? c.name : 'Carte scellée'}" class="w-full h-auto rounded"></button>`;
    }).join('');
  }

  function revealCard(i) {
    if (revealed[i]) return;
    revealed[i] = true;
    const c = boosterCards[i];
    AudioEngine.SFX.draw();
    if ((c.stars || 1) >= 3) AudioEngine.SFX.medal();
    renderBoosterCards();
    if (revealed.every(Boolean)) AudioEngine.SFX.levelUp();
  }
  function revealAll() { boosterCards.forEach((_, i) => revealCard(i)); }

  function recycleDuplicates() {
    const st = Game.getState();
    const inDeck = {};
    st.deck.forEach(id => { inDeck[id] = (inDeck[id] || 0) + 1; });
    let n = 0;
    Object.keys(st.collection).forEach(id => {
      const c = CARD_MAP[id];
      if (!c || c.kind === 'Energie') return;
      const keep = Math.max(3, inDeck[id] || 0);
      const extra = (st.collection[id] || 0) - keep;
      if (extra > 0) { n += extra; st.collection[id] -= extra; }
    });
    if (!n) { UI.toast('Aucun exemplaire excédentaire à racheter (on garde au moins 3 de chaque).'); return; }
    st.gold += n * 15;
    AudioEngine.SFX.coin();
    Game.updateHUD();
    render();
    Game.saveProgress(false);
    UI.toast(`♻️ ${n} carte(s) rachetée(s) : +${n * 15} Deniers.`);
  }

  return { refreshSingles, render, buySingle, buyBooster, revealCard, revealAll, recycleDuplicates };
})();
