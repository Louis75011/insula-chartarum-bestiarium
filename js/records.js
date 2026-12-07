/* ============================================================================
   INSULA CHARTARUM - Records, shown by the common pause menu.
   Stored through Salle (js/socle.js), so they travel with the save code.
============================================================================ */
const Records = (() => {
  const LEVELS = ['facile', 'normal', 'difficile'];

  /* A duel counts for the easiest level the opponent actually played at. */
  const easiest = (a, b) => (a === null || LEVELS.indexOf(b) < LEVELS.indexOf(a) ? b : a);

  /* result: 'win' | 'loss' | 'forfeit'. Returns the lines to show when a record is beaten.
     A duel left without a result (title, hub, closed page) never reaches this. */
  function duelEnded({ result, level, turns, summons }) {
    const news = [];
    if (result === 'win') {
      Salle.add('won');
      const streak = Salle.add('streak_' + level);
      // A first value is not a beaten record: announce only when there was one before.
      const oldStreak = Salle.stat('bestStreak_' + level, null);
      if (Salle.best('bestStreak_' + level, streak, 'max') && oldStreak !== null) {
        news.push(`🏅 Nouveau record ! Série de ${streak} victoires en ${level}.`);
      }
      const oldTurns = Salle.stat('fastest_' + level, null);
      if (Salle.best('fastest_' + level, turns, 'min') && oldTurns !== null) {
        news.push(`🏅 Nouveau record ! Victoire en ${turns} ${turns > 1 ? 'tours' : 'tour'} en ${level}.`);
      }
    } else {
      Salle.add('lost');
      Salle.set('streak_' + level, 0);
    }
    if (result !== 'forfeit' && summons) Salle.add('summons', summons);
    return news;
  }

  /* Keeps the best collection ever reached, so a new game does not erase it. */
  function track(st) {
    const collection = st.collection || {};
    // Same count as the Bestiaire tab: Energies are always available once you own cards.
    const cards = Object.values(collection).some(n => n > 0)
      ? CARD_CATALOG.filter(c => c.kind === 'Energie' || collection[c.id] > 0).length : 0;
    const medals = Object.values(st.medals || {}).filter(Boolean).length;
    const duelists = Object.values(st.defeatedNpcs || {}).filter(n => n > 0).length;
    Object.entries({ cards, medals, duelists }).forEach(([name, value]) => { if (value > 0) Salle.best(name, value, 'max'); });
  }

  /* An existing save counts even before it is loaded. */
  function trackSave() {
    try {
      const raw = localStorage.getItem(Game.SAVE_KEY);
      if (raw) track(JSON.parse(raw));
    } catch (e) { /* unreadable save: nothing to count */ }
  }

  function rows() {
    trackSave();
    const perLevel = prefix => {
      const values = LEVELS.map(level => Salle.stat(prefix + level, '-'));
      // non-breaking spaces: the three values stay on one line on a phone
      return values.every(v => v === '-') ? '-' : values.join(' / ');
    };
    const outOf = (name, total) => (Salle.stat(name) ? `${Salle.stat(name)}/${total}` : '-');
    const won = Salle.stat('won'), lost = Salle.stat('lost');
    const duelists = Object.values(MAPS).flatMap(m => m.npcs).filter(n => n.deckId).length;
    return [
      ['Duels gagnés / perdus', won || lost ? `${won} / ${lost}` : '-'],
      ['Meilleure série (facile / normal / difficile)', perLevel('bestStreak_')],
      ['Victoire éclair, en tours (facile / normal / difficile)', perLevel('fastest_')],
      ['Cartes du Bestiaire', outOf('cards', CARD_CATALOG.length)],
      ['Médailles des Clubs', outOf('medals', 3)],
      ['Duellistes battus', outOf('duelists', duelists)],
      ['Invocations réussies', Salle.stat('summons') || '-']
    ];
  }

  return { easiest, duelEnded, track, trackSave, rows };
})();
