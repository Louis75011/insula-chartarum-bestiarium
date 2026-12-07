/* ============================================================================
   INSULA CHARTARUM - Tutorial bubbles (drawn and driven by js/socle.js)
   Two kinds of play, each shown once per device: exploration and card duel.
   The "Comment jouer" button of the title screen shows an overview and arms
   both again.
============================================================================ */
const Guide = (() => {
  const $ = id => document.getElementById(id);

  // Input device in use, so the bubbles name the right controls.
  let device = window.matchMedia && window.matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys';
  window.addEventListener('pointerdown', e => { device = e.pointerType === 'mouse' ? 'keys' : 'touch'; }, true);
  window.addEventListener('keydown', () => { device = 'keys'; }, true);
  const used = kind => { device = kind; };
  const say = (touch, pad, keys) => (device === 'touch' ? touch : device === 'pad' ? pad : keys);

  const shown = el => !!el && el.getClientRects().length > 0;
  // On a phone the duel board and its side panel scroll on their own.
  const reveal = get => () => {
    const el = get();
    if (shown(el)) el.scrollIntoView({ block: 'center', inline: 'nearest' });
    return el;
  };

  function exploration() {
    const dpad = () => $('touch-dpad');
    const ok = () => $('touch-dpad').querySelector('button.hd-btn-primary');
    const deck = Game.getState().hasStarter;
    const touch = device === 'touch';   // wording and targets must agree
    return [
      {
        title: 'Marcher',
        text: say('Marchez avec les flèches, ou touchez le sol pour vous y rendre.',
          'Marchez avec le stick gauche ou la croix.',
          'Marchez avec les flèches ou ZQSD, ou cliquez le sol pour vous y rendre.'),
        at: () => (touch && shown(dpad()) ? dpad() : Game.playerRect())
      },
      {
        title: deck ? 'Votre but' : 'D’abord, un deck',
        text: deck
          ? 'Battez les duellistes marqués ⚔ et décrochez les 3 Médailles des Clubs. Elles ouvrent la Citadelle, puis la route d’un second monde.'
          : 'Le Professeur Mason, au sud-ouest, vous offre 30 cartes. Battez ensuite les duellistes ⚔ pour gagner les 3 Médailles des Clubs.',
        at: () => $('seal-ignis').parentElement
      },
      {
        title: 'Parler, entrer, lire',
        text: say('Près d’une porte, d’une pancarte ou d’un personnage, touchez OK.',
          'Près d’une porte, d’une pancarte ou d’un personnage, appuyez sur A.',
          'Près d’une porte, d’une pancarte ou d’un personnage, appuyez sur Espace.') + '\nC’est ainsi qu’on défie un duelliste.',
        at: () => (touch && shown(ok()) ? ok() : Game.playerRect())
      },
      {
        title: 'Le menu',
        text: say('Deck, bestiaire et profil sont dans le MENU.',
          'Deck, bestiaire et profil sont dans le MENU (Y ou Select).',
          'Deck, bestiaire et profil sont dans le MENU (touche M).') + '\nPerdre un duel ne vous coûte aucune carte.',
        at: '#menu-fab'
      }
    ];
  }

  function duel() {
    // A phone held sideways leaves room for a small bubble only under the hand.
    const low = window.innerHeight < 500;
    return [
      {
        title: 'Le but du duel',
        text: 'Chaque créature adverse mise K.O. vous donne une de ces Récompenses. Prenez-les toutes, ou videz le camp adverse, pour gagner.',
        at: reveal(() => $('player-prizes').parentElement)
      },
      {
        title: 'Votre main',
        text: say('Touchez une carte pour la jouer', 'Choisissez une carte avec la croix, puis A', 'Cliquez une carte pour la jouer')
          + (low ? '.' : ' : l’Énergie va sur votre créature Active, la créature de Base sur le Banc.') + '\nUne seule Énergie par tour !',
        at: reveal(() => $('player-hand-row'))
      },
      {
        title: 'Attaquer',
        text: 'Avec assez d’Énergie 💎, ' + say('touchez une technique.', 'choisissez une technique, puis A.', 'cliquez une technique.')
          + '\nAttaquer termine votre tour ; l’Énergie reste sur la créature.',
        at: reveal(() => $('duel-attacks-panel'))
      },
      {
        title: 'Fin du tour et évolutions',
        text: 'Rien à lancer ? « Fin du Tour ».\nUne évolution se joue sur sa créature d’origine, en jeu depuis au moins un tour.',
        at: reveal(() => $('btn-end-turn'))
      }
    ];
  }

  function overviewSteps() {
    return [
      { title: 'L’aventure', text: 'Explorez l’île, recevez un deck chez le Professeur Mason et défiez les duellistes ⚔.\nTrois Médailles ouvrent la Citadelle, puis le port vers un second monde.' },
      { title: 'Le duel de cartes', text: 'Mettre K.O. une créature adverse vous donne une Récompense.\nIl en faut 3 pour gagner (4 contre le Grand Maître et l’Empereur).' },
      { title: 'À votre tour', text: 'Une Énergie par tour sur votre créature Active, puis une technique.\nAttaquer termine le tour.' },
      { title: 'Sans risque', text: 'Une défaite ne coûte jamais de carte ni de denier.\nL’aide à l’écran reviendra à votre prochaine partie et à votre prochain duel.' }
    ];
  }

  /* Title screen: the overview, and the on-screen help comes back at the next game. */
  function overview() {
    Salle.resetGuides();
    return Salle.guide(overviewSteps());
  }

  /* Steps for the screen the player is on (pause menu, "Comment jouer"). */
  function current() {
    if (!$('title-screen').classList.contains('hidden')) {
      Salle.resetGuides();
      return overviewSteps();
    }
    return $('duel-screen').classList.contains('hidden') ? exploration() : duel();
  }

  const first = kind => Salle.firstGuide(kind, kind === 'duel' ? duel() : exploration());

  return { used, current, overview, first };
})();
