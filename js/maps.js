/* ============================================================================
   INSULA CHARTARUM - Cartes du monde, duellistes et decks
   Codes des tuiles :
    0 eau, 1 sable, 2 herbe, 3 sentier, 4 pont, 5 mur, 6 toit, 7 porte, 8 arbre,
    9 sol labo, 10 comptoir/table, 11 parquet, 12 sol Ignis, 13 brasero,
   14 sol Natura, 15 marbre, 16 ponton, 17 sol volcanique, 18 ruines,
   19 étagère, 20 lit, 21 plante en pot, 22 tapis, 23 barrière du port,
   24 clôture, 26 tonneau, 27 sol Aqua, 28 sable d'arène,
   29 banc d'église, 30 autel, 31 vitrail
============================================================================ */
const BLOCKING_TILES = [0, 5, 6, 8, 10, 13, 19, 20, 21, 23, 24, 26, 29, 30, 31];

/* ---------- Decks (30 cartes exactement) ---------- */
function makeDeck(creatures, energies, trainers) {
  const ids = [];
  Object.entries(creatures).forEach(([id, n]) => { for (let i = 0; i < n; i++) ids.push(id); });
  trainers.forEach(t => ids.push(t));
  let k = 0;
  while (ids.length < 30) ids.push(energies[k++ % energies.length]);
  return ids.slice(0, 30);
}
const E = { ig: 'en_ignis', na: 'en_natura', aq: 'en_aqua', fu: 'en_fulmen', um: 'en_umbra' };
const rep = (id, n) => Array(n).fill(id);

const DECK_PRESETS = {
  starter_ignis: makeDeck({ ig_salamandrax: 3, ig_ignisaur: 2, ig_pyrodraco: 1, ig_flammifer: 3, ig_pyrotigris: 2, ig_vulcanochs: 2 },
    [E.ig], ['tr_potion', 'tr_potion', 'tr_mason', 'tr_via', 'trap_fossa', 'trap_speculum']),
  starter_aqua: makeDeck({ aq_testudina: 3, aq_crustalex: 2, aq_leviathanus: 1, aq_corallia: 3, aq_hydroserpens: 2, aq_nautilux: 2 },
    [E.aq], ['tr_potion', 'tr_potion', 'tr_mason', 'tr_switch', 'trap_speculum', 'trap_vortex']),
  starter_natura: makeDeck({ na_bulbosauris: 3, na_floramantis: 2, na_arborius: 1, na_muscora: 3, na_veneflora: 2, na_sylvaceros: 2 },
    [E.na], ['tr_potion', 'tr_potion', 'tr_mason', 'tr_via', 'trap_speculum', 'trap_fossa']),
  novice_mix: makeDeck({ ig_flammifer: 3, aq_testudina: 3, na_bulbosauris: 3, fu_fulmimys: 2 },
    [E.ig, E.aq, E.na], ['tr_potion', 'tr_potion', 'tr_mason', 'trap_speculum']),
  shadow_spark: makeDeck({ fu_fulmimys: 3, fu_voltcanis: 2, fu_fulgurdraco: 1, um_umbragast: 3, um_noctowlis: 2, um_aetherfox: 2 },
    [E.fu, E.um], ['tr_potion', 'tr_mason', 'trap_rete', 'trap_fossa', 'tr_switch', 'tr_via']),
  // Aventuriers de plein air
  field_flora: makeDeck({ na_larvula: 3, na_lepidopta: 2, na_muscora: 3, na_bulbosauris: 2, na_sylvaceros: 1 }, [E.na], ['tr_potion', 'tr_mason', 'tr_via']),
  field_vulcan: makeDeck({ ig_scorpyrus: 3, ig_magmacanis: 3, ig_flammifer: 2, ig_salamandrax: 2 }, [E.ig], ['tr_potion', 'trap_fossa', 'tr_via']),
  field_marcus: makeDeck({ aq_medusalis: 3, aq_octopina: 2, aq_corallia: 3, aq_delphinor: 2 }, [E.aq], ['tr_potion', 'tr_via', 'trap_vortex']),
  field_pastor: makeDeck({ fu_ovibolt: 3, fu_ovifulgur: 2, fu_felitonus: 2, fu_sparkimp: 3 }, [E.fu], ['tr_potion', 'trap_speculum', 'tr_via']),
  field_nox: makeDeck({ um_vespertilio: 3, um_serpentumbra: 3, um_umbragast: 2, um_sphinxus: 2, um_aetherfox: 1 }, [E.um], ['tr_mason', 'trap_fossa', 'tr_via']),
  // Palestre
  pal_tiro: makeDeck({ ig_flammifer: 2, na_bulbosauris: 2, aq_testudina: 2, fu_fulmimys: 2, um_umbragast: 1 }, [E.ig, E.na, E.aq, E.fu], ['tr_potion', 'tr_potion']),
  pal_maximus: makeDeck({ ig_vulcanochs: 2, aq_squalus: 2, na_bramblex: 2, fu_magnetor: 2, um_crystallon: 2 }, [E.ig, E.aq, E.na, E.fu, E.um], ['tr_potion', 'tr_mason', 'trap_speculum']),
  pal_lucilla: makeDeck({ ig_flammifer: 2, ig_pyrotigris: 2, na_bulbosauris: 2, na_floramantis: 2, fu_sparkimp: 2, fu_electraurus: 2 }, [E.ig, E.na, E.fu], ['tr_amulet', 'tr_mason', 'trap_rete', 'tr_via']),
  // Clubs
  adept_ignis: makeDeck({ ig_salamandrax: 3, ig_ignisaur: 2, ig_flammifer: 3, ig_cineraptor: 2, ig_vulcanochs: 2 }, [E.ig], ['tr_potion', 'tr_mason', 'trap_fossa', 'trap_fossa', 'tr_via', 'tr_switch']),
  master_ignis: makeDeck({ ig_salamandrax: 3, ig_ignisaur: 2, ig_pyrodraco: 2, ig_vulcanochs: 2, ig_phoenixsolis: 2 }, [E.ig], ['tr_amulet', 'tr_mason', 'trap_fossa', 'trap_rete', 'tr_via', 'tr_switch']),
  adept_natura: makeDeck({ na_bulbosauris: 3, na_floramantis: 2, na_muscora: 3, na_sylvaceros: 2, na_bramblex: 2 }, [E.na], ['tr_potion', 'tr_potion', 'tr_mason', 'trap_speculum', 'tr_via', 'tr_switch']),
  master_natura: makeDeck({ na_bulbosauris: 3, na_floramantis: 2, na_arborius: 2, na_dryadex: 2, na_bramblex: 2 }, [E.na], ['tr_amulet', 'tr_mason', 'trap_speculum', 'trap_rete', 'tr_via', 'tr_switch']),
  adept_aqua: makeDeck({ aq_testudina: 3, aq_crustalex: 2, aq_corallia: 3, aq_delphinor: 2, aq_nautilux: 2 }, [E.aq], ['tr_potion', 'tr_potion', 'tr_mason', 'trap_vortex', 'tr_switch', 'tr_via']),
  master_aqua: makeDeck({ aq_testudina: 3, aq_crustalex: 2, aq_leviathanus: 2, aq_undina: 2, aq_nautilux: 2 }, [E.aq], ['tr_amulet', 'tr_mason', 'trap_vortex', 'trap_rete', 'tr_via', 'tr_switch']),
  grand_champion: makeDeck({ um_umbragast: 3, um_noctowlis: 2, um_dracorex: 2, fu_tonitrux: 2, um_crystallon: 2 }, [E.um, E.um, E.fu], ['tr_amulet', 'tr_mason', 'trap_rete', 'trap_vortex', 'trap_fossa', 'tr_via']),
  // Monde II
  ult_sablon: makeDeck({ ig_scorpyrus: 2, ig_magmacanis: 2, ig_pyrotigris: 2, ig_flammifer: 2, ig_cineraptor: 2 }, [E.ig], ['tr_amulet', 'tr_mason', 'trap_fossa', 'tr_via']),
  ult_nereis: makeDeck({ aq_squalus: 2, aq_octopina: 2, aq_hydroserpens: 2, aq_corallia: 2, aq_undina: 1 }, [E.aq], ['tr_amulet', 'tr_mason', 'trap_vortex', 'tr_via']),
  ult_sylva: makeDeck({ na_lepidopta: 2, na_larvula: 2, na_veneflora: 2, na_muscora: 2, na_dryadex: 2 }, [E.na], ['tr_amulet', 'tr_mason', 'trap_speculum', 'tr_via']),
  ult_fulgur: makeDeck({ fu_ovifulgur: 2, fu_ovibolt: 2, fu_felitonus: 2, fu_electraurus: 2, fu_sparkimp: 2 }, [E.fu], ['tr_amulet', 'tr_mason', 'trap_rete', 'tr_via']),
  elite_umbra: makeDeck({ um_umbragast: 3, um_noctowlis: 2, um_dracorex: 2, um_ursamajor: 2, um_ferrumgolem: 2 }, [E.um], ['tr_amulet', 'tr_mason', 'trap_rete', 'trap_speculum', 'tr_via', 'tr_switch']),
  elite_ignis: makeDeck({ ig_salamandrax: 3, ig_ignisaur: 2, ig_pyrodraco: 2, ig_phoenixsolis: 2, ig_pyrotigris: 2, ig_flammifer: 1 }, [E.ig], ['tr_amulet', 'tr_mason', 'trap_fossa', 'trap_rete', 'tr_via', 'tr_switch']),
  elite_aqua: makeDeck({ aq_testudina: 3, aq_crustalex: 2, aq_leviathanus: 2, aq_undina: 2, aq_hydroserpens: 2, aq_corallia: 1 }, [E.aq], ['tr_amulet', 'tr_mason', 'trap_vortex', 'trap_rete', 'tr_via', 'tr_switch']),
  elite_natura: makeDeck({ na_bulbosauris: 3, na_floramantis: 2, na_arborius: 2, na_dryadex: 2, na_veneflora: 2, na_muscora: 1 }, [E.na], ['tr_amulet', 'tr_mason', 'trap_speculum', 'trap_rete', 'tr_via', 'tr_switch']),
  emperor_legend: makeDeck({ um_reximperator: 2, ig_phoenixsolis: 2, fu_raijinox: 2, um_umbragast: 2, um_noctowlis: 2, um_dracorex: 2 }, [E.um, E.um, E.um, E.ig, E.fu], ['tr_amulet', 'tr_mason', 'trap_rete', 'trap_vortex', 'trap_fossa', 'tr_via'])
};

/* ---------- Utilitaires de cartes ---------- */
const WORLD_SEED = 1337;
function hash2(x, y, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) >>> 0) / 4294967296; }

function carve(g, x0, y0, w, h, tile) { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (g[y] && g[y][x] !== undefined) g[y][x] = tile; }
function putHouse(g, b) {
  for (let yy = b.y; yy < b.y + b.h; yy++) for (let xx = b.x; xx < b.x + b.w; xx++) g[yy][xx] = yy === b.y ? 6 : 5;
  g[b.y + b.h - 1][b.door] = 7;
}
function door(b) { return { x: b.door, y: b.y + b.h - 1 }; }

/* ---------- Île principale : Insula Prima ---------- */
const ISLAND_BUILDINGS = [
  // Nord du fleuve
  { id: 'club_ignis', x: 4, y: 8, w: 5, h: 4, door: 6, style: 'ignis', roof: '#b91c1c', wall: '#fee2e2', badge: '🔥', plaque: 'CLUB IGNIS', kind: 'Arène du Feu' },
  { id: 'clinic', x: 12, y: 8, w: 5, h: 4, door: 14, style: 'clinic', roof: '#e2e8f0', wall: '#ffffff', badge: '✚', plaque: 'VALETUDINARIUM', kind: 'Centre médical' },
  { id: 'citadel', x: 18, y: 3, w: 7, h: 5, door: 21, style: 'citadel', roof: '#b45309', wall: '#fde68a', badge: '👑', plaque: 'ARX MAGISTRORUM', kind: 'Citadelle des Maîtres', lockedUntilMedals: true },
  { id: 'church', x: 23, y: 8, w: 5, h: 4, door: 25, style: 'church', roof: '#334155', wall: '#f1e9d6', badge: '⛪', plaque: 'ECCLESIA S. MARIAE', kind: 'Église, ouverte à tous' },
  { id: 'home', x: 29, y: 8, w: 5, h: 4, door: 31, style: 'home', roof: '#ea580c', wall: '#ffedd5', badge: '🏠', plaque: 'DOMUS TUA', kind: 'Votre maison' },
  { id: 'house_c', x: 35, y: 8, w: 4, h: 4, door: 36, style: 'closed', roof: '#57534e', wall: '#e7e5e4', badge: '🔒', plaque: 'DOMUS CORVI', kind: 'Maison fermée', closed: true },
  { id: 'club_aqua', x: 36, y: 3, w: 5, h: 4, door: 38, style: 'aqua', roof: '#0369a1', wall: '#e0f2fe', badge: '💧', plaque: 'CLUB AQUA', kind: 'Arène des Flots' },
  // Sud du fleuve
  { id: 'lab', x: 4, y: 16, w: 5, h: 4, door: 6, style: 'lab', roof: '#1e3a8a', wall: '#cbd5e1', badge: '⚗️', plaque: 'OFFICINA MASONIS', kind: 'Laboratoire' },
  { id: 'club_natura', x: 12, y: 16, w: 5, h: 4, door: 14, style: 'natura', roof: '#166534', wall: '#dcfce7', badge: '🌿', plaque: 'CLUB NATURA', kind: 'Arène des Forêts' },
  { id: 'shop', x: 24, y: 16, w: 7, h: 4, door: 27, style: 'shop', roof: '#991b1b', wall: '#fef3c7', badge: '⚖️', plaque: 'MERCATUS & TABERNA', kind: 'Négoce' },
  { id: 'palaestra', x: 37, y: 16, w: 4, h: 4, door: 38, style: 'palaestra', roof: '#a16207', wall: '#fef9c3', badge: '⚔️', plaque: 'PALAESTRA', kind: 'Salle d’entraînement' },
  { id: 'harbor_office', x: 26, y: 23, w: 4, h: 3, door: 28, style: 'harbor', roof: '#0f766e', wall: '#e2e8f0', badge: '⚓', plaque: 'CAPITAINERIE', kind: 'Port', closed: true }
];

function buildIsland() {
  const W = 44, H = 34;
  const g = Array.from({ length: H }, () => Array(W).fill(0));
  for (let y = 2; y <= 28; y++) for (let x = 2; x <= 41; x++) g[y][x] = (y === 2 || y === 28 || x === 2 || x === 41) ? 1 : 2;
  // fleuve est-ouest et trois ponts larges
  for (let x = 2; x <= 41; x++) g[14][x] = 0;
  [[8, 10], [20, 22], [33, 35]].forEach(([a, b]) => { for (let x = a; x <= b; x++) g[14][x] = 4; });
  // berges
  for (let x = 4; x <= 40; x++) { g[13][x] = 3; g[12][x] = 3; g[15][x] = 3; }
  // axes nord-sud
  for (let y = 8; y <= 13; y++) { g[y][21] = 3; g[y][22] = 3; }
  for (let y = 7; y <= 13; y++) g[y][38] = 3;
  for (let y = 15; y <= 21; y++) { g[y][9] = 3; g[y][21] = 3; g[y][22] = 3; g[y][34] = 3; }
  // grande rue du sud
  for (let x = 5; x <= 40; x++) { g[20][x] = 3; g[21][x] = 3; }
  // route du port
  for (let y = 21; y <= 27; y++) { g[y][33] = 3; g[y][34] = 3; }
  for (let x = 28; x <= 34; x++) g[26][x] = 3;
  // ponton et portail du port
  for (let y = 27; y <= 33; y++) for (let x = 32; x <= 35; x++) g[y][x] = 16;
  for (let x = 32; x <= 35; x++) g[30][x] = 23;
  // étang décoratif au sud-ouest
  carve(g, 5, 24, 4, 3, 0);
  // bâtiments
  ISLAND_BUILDINGS.forEach(b => putHouse(g, b));
  // devant des bâtiments : sentier jusqu'à la rue
  ISLAND_BUILDINGS.forEach(b => { const d = door(b); for (let y = d.y + 1; y <= d.y + 1; y++) if (g[y][d.x] !== 0) g[y][d.x] = 3; });
  for (let y = 7; y <= 8; y++) { g[y][21] = 3; g[y][22] = 3; }
  // clôtures autour de la maison du joueur
  for (let x = 29; x <= 33; x++) if (g[12][x] === 3 && x !== 31 && x !== 30 && x !== 32) { /* garder le passage */ }
  // arbres déterministes (hors chemins, bâtiments et abords)
  const reserved = (x, y) => ISLAND_BUILDINGS.some(b => x >= b.x - 1 && x <= b.x + b.w && y >= b.y - 1 && y <= b.y + b.h + 2);
  for (let y = 3; y <= 27; y++) for (let x = 3; x <= 40; x++) {
    if (g[y][x] !== 2 || reserved(x, y)) continue;
    if (hash2(x, y, WORLD_SEED) < 0.07) g[y][x] = 8;
  }
  // dégager les abords des personnages et des panneaux
  [[30, 21], [36, 24], [7, 22], [16, 5], [30, 5], [19, 10], [23, 22], [30, 6]].forEach(([x, y]) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (g[y + dy] && g[y + dy][x + dx] === 8) g[y + dy][x + dx] = 2; });
  // barrière de verger à l'est
  for (let y = 22; y <= 26; y++) g[y][38] = 24;
  return g;
}

const SIGNS_ISLAND = ISLAND_BUILDINGS.map(b => {
  const d = door(b);
  return { building: b.id, x: d.x + 1, y: d.y + 1, icon: b.badge, title: b.plaque, kind: b.kind };
});

const SIGN_TEXT = {
  lab: ['Centre de recherche du Professeur Mason. Vous y recevez votre premier Deck de 30 cartes et pouvez vous entraîner contre le Simulateur Arcanique.', '• Professeur Mason (decks de départ)\n• Simulateur Arcanique (entraînement)'],
  shop: ['Négoce de l’île. Achetez des boosters scellés et des cartes à l’unité, revendez vos doublons. Les vitrines se renouvellent après chaque duel.', '• Marchande Valéria (boutique)\n• Duelliste Cassian (Fulmen et Umbra)'],
  club_natura: ['Arène des créatures de la forêt. Battez le disciple, puis la maîtresse, pour la Médaille Natura.', '• Disciple Sylvestre\n• Disciple Lichen\n• Maîtresse Silvana (Médaille Natura)'],
  clinic: ['Centre médical de Sœur Clara : soins, bénédiction du deck et sauvegarde.', '• Sœur Clara (soins)\n• Apothicaire Galen (duel)'],
  home: ['Votre maison. Reposez-vous pour sauvegarder, composez votre deck et admirez vos médailles.', '• Lit de repos (sauvegarde)\n• Atelier de cartes (deck)'],
  club_ignis: ['Temple des maîtres du Feu. Battez les disciples, puis le maître, pour la Médaille Ignis.', '• Disciple Pyra\n• Disciple Cinder\n• Maître Ignatius (Médaille Ignis)'],
  club_aqua: ['Pavillon marin bordé de fontaines. Battez les disciples, puis la maîtresse, pour la Médaille Aqua.', '• Disciple Ondine\n• Disciple Marée\n• Maîtresse Marina (Médaille Aqua)'],
  citadel: ['Forteresse des Grands Maîtres, close tant que vous ne portez pas les trois Médailles des Clubs.', '• Grand Maître Aurelius (Champion de l’île)'],
  palaestra: ['Salle d’entraînement ouverte à tous : trois adversaires de force croissante, idéaux pour gagner de l’expérience et des cartes.', '• Novice Tiro\n• Gladiateur Maximus\n• Maîtresse d’armes Lucilla'],
  church: ['L’ancienne maison de Livia, relevée en église Sainte-Marie. La porte reste ouverte à tous : on y prie, et le socle près de l’autel garde la mémoire du voyage.', '• Abbé Benoît (curé)\n• Socle au crucifix (sauvegarde)'],
  house_c: ['La maison de Corvus. Une chaîne rouille sur la porte.', '• Fermée'],
  harbor_office: ['Bureau du port. Les registres ne s’ouvriront qu’au Champion de l’île, qui obtiendra le Laissez-Passer Maritime.', '• Fermée (ouvre après la Citadelle)']
};

const MAPS = {
  island: {
    name: 'Insula Prima - Île Principale', worldTag: 'Monde I', bgm: 'island', outdoor: true, w: 44, h: 34,
    spawn: { x: 21.5, y: 22.4 },
    build: buildIsland,
    buildings: ISLAND_BUILDINGS,
    signs: SIGNS_ISLAND.map(s => ({ ...s, desc: SIGN_TEXT[s.building][0], duelists: SIGN_TEXT[s.building][1] })).concat([
      { x: 31, y: 25, icon: '⛵', title: 'PORTUS AUSTRALIS', kind: 'Port maritime',
        desc: 'Embarcadère vers le Deuxième Monde, l’Archipel des Anciens. Trois navires attendent le Champion d’Insula Prima.',
        duelists: '• Capitaine Nauta (embarquement après la Citadelle)' }
    ]),
    portals: [
      { x: 6, y: 19, target: 'lab', label: 'Entrer : Officina Masonis' },
      { x: 14, y: 19, target: 'club_natura', label: 'Entrer : Club Natura' },
      { x: 27, y: 19, target: 'shop', label: 'Entrer : Mercatus & Négoce' },
      { x: 38, y: 19, target: 'palaestra', label: 'Entrer : Palaestra' },
      { x: 6, y: 11, target: 'club_ignis', label: 'Entrer : Club Ignis' },
      { x: 14, y: 11, target: 'clinic', label: 'Entrer : Valetudinarium' },
      { x: 21, y: 7, target: 'citadel', label: 'Entrer : Citadelle des Grands Maîtres', requiresAllMedals: true },
      { x: 25, y: 11, target: 'church', label: 'Entrer : Église Sainte-Marie', sound: 'bell' },
      { x: 31, y: 11, target: 'home', label: 'Entrer : Domus Tua (votre maison)' },
      { x: 36, y: 11, locked: 'La maison de Corvus est verrouillée par une chaîne.', label: 'Porte close' },
      { x: 38, y: 6, target: 'club_aqua', label: 'Entrer : Club Aqua' },
      { x: 28, y: 25, harborOffice: true, locked: 'La Capitainerie est fermée : le Capitaine Nauta n’ouvre qu’au Champion.', label: 'Porte close' }
    ],
    npcs: [
      { id: 'scout_leo', name: 'Éclaireur Léo', role: 'Guide d’Insula Prima', x: 23.8, y: 22.6, color: '#38bdf8', hair: '#fde047',
        dialogue: 'Salut ! Lis les pancartes devant chaque bâtiment : elles disent qui t’attend à l’intérieur. Commence par le Laboratoire du Professeur Mason, au sud-ouest. Et l’église Sainte-Marie, près de la Citadelle, est toujours ouverte. Le Menu (bouton MENU, touche M, ou Y à la manette) ouvre ton deck.' },
      { id: 'captain_nauta', name: 'Capitaine Nauta', role: 'Maître du Port', x: 33.6, y: 28.2, color: '#0284c7', hair: '#f8fafc', action: 'port' },
      { id: 'field_flora', name: 'Jardinière Flora', role: 'Dresseuse des prés (+30 Deniers)', x: 7.5, y: 22.6, color: '#86efac', hair: '#365314',
        deckId: 'field_flora', reward: 30, xp: 25, dialogue: 'Mes chenilles deviendront de beaux papillons. Un petit duel entre les fleurs ?' },
      { id: 'field_marcus', name: 'Pêcheur Marcus', role: 'Dresseur de la côte (+30 Deniers)', x: 36.5, y: 24.5, color: '#38bdf8', hair: '#78350f',
        deckId: 'field_marcus', reward: 30, xp: 25, dialogue: 'Méduses, pieuvres et hippocampes, voilà ma pêche du jour. Ça te dit de la tenter ?' },
      { id: 'field_aria', name: 'Randonneuse Aria', role: 'Voyageuse (+35 Deniers)', x: 19.4, y: 10.6, color: '#f472b6', hair: '#581c87',
        deckId: 'novice_mix', reward: 35, xp: 30, dialogue: 'J’ai tout vu de l’île, mais jamais de duel aussi tranquille. Je te défie !' },
      { id: 'field_pastor', name: 'Berger Pastor', role: 'Dresseur des collines (+40 Deniers)', x: 16.4, y: 5.6, color: '#a8a29e', hair: '#78350f',
        deckId: 'field_pastor', reward: 40, xp: 35, dialogue: 'Mes moutons ont la laine chargée d’orage. Gare à l’étincelle !' },
      { id: 'field_vulcan', name: 'Forgeron Vulcan', role: 'Dresseur des forges (+40 Deniers)', x: 40.2, y: 23.4, color: '#f97316', hair: '#292524',
        deckId: 'field_vulcan', reward: 40, xp: 35, dialogue: 'Mes scorpions de cendre mordent plus fort que mon marteau.' },
      { id: 'field_nox', name: 'Veilleur Nox', role: 'Garde de nuit (+50 Deniers)', x: 30.4, y: 5.6, color: '#7c3aed', hair: '#1e1b4b',
        deckId: 'field_nox', reward: 50, xp: 40, dialogue: 'Les chauves-souris chassent au crépuscule. Tu es bien courageux de te promener ici.' }
    ]
  },

  /* ----- Intérieurs d'Insula Prima ----- */
  lab: interior('Officina Masonis - Laboratoire', 9, 'lab', { x: 6.5, y: 2.3 }, (g) => {
    for (let x = 2; x <= 4; x++) { g[1][x] = 19; g[1][x + 7] = 19; }
    g[4][3] = 10; g[4][4] = 10; g[6][9] = 21; g[7][2] = 21; g[2][1] = 21; g[2][12] = 21;
    carve(g, 5, 5, 4, 2, 22);
  }, 'island', { bx: 6, by: 19 }, [
    { id: 'prof_mason', name: 'Professeur Mason', role: 'Grand Chercheur', x: 6.5, y: 2.6, color: '#f8fafc', hair: '#94a3b8', action: 'mason' },
    { id: 'sim_machine', name: 'Simulateur Arcanique', role: 'Entraînement (+35 Deniers)', x: 10.5, y: 4.5, color: '#38bdf8', hair: '#0284c7', isMachine: true,
      deckId: 'novice_mix', reward: 35, xp: 35, dialogue: 'Module d’entraînement activé ! Affrontez mon deck polyvalent pour gagner de l’expérience, des Deniers et une carte.' }
  ]),
  clinic: interior('Valetudinarium - Centre Médical', 15, 'clinic', null, (g) => {
    [2, 3, 10, 11].forEach(x => g[2][x] = 20); g[8][1] = 21; g[8][12] = 21; g[5][1] = 21; carve(g, 5, 4, 4, 3, 22);
  }, 'island', { bx: 14, by: 11 }, [
    { id: 'nurse_clara', name: 'Sœur Clara', role: 'Soigneuse du Valetudinarium', x: 6.5, y: 2.4, color: '#ffffff', hair: '#f472b6', isNurse: true, action: 'clinic' },
    { id: 'apothecary_galen', name: 'Apothicaire Galen', role: 'Botaniste (+50 Deniers)', x: 3.2, y: 5.5, color: '#10b981', hair: '#fef08a',
      deckId: 'adept_natura', reward: 50, xp: 45, dialogue: 'Mes créatures régénèrent leurs blessures à chaque tour. Voyons si ton deck peut percer ma défense !' }
  ]),
  home: interior('Domus Tua - Maison Personnelle', 11, 'home', null, (g) => {
    g[2][2] = 20; g[2][3] = 20; g[2][10] = 10; g[2][11] = 10; g[1][6] = 19; g[1][7] = 19; g[7][1] = 21; g[7][12] = 21; carve(g, 5, 4, 4, 3, 22);
  }, 'island', { bx: 31, by: 11 }, [
    { id: 'home_journal', name: 'Lit & Journal de Repos', role: 'Sauvegarde et trophées', x: 3.5, y: 3.4, color: '#f59e0b', hair: '#78350f', action: 'home_rest' },
    { id: 'home_desk', name: 'Atelier de Cartes', role: 'Composition du deck', x: 10.5, y: 3.4, color: '#3b82f6', hair: '#1d4ed8', action: 'home_deck' }
  ]),
  church: interior('Ecclesia Sanctae Mariae - Église', 15, 'church', null, (g) => {
    [2, 3, 10, 11].forEach(x => g[0][x] = 31); [3, 6].forEach(y => { g[y][0] = 31; g[y][13] = 31; });
    carve(g, 6, 3, 2, 6, 22);
    for (let x = 5; x <= 8; x++) g[2][x] = 30;
    [5, 7].forEach(y => { [2, 3, 4, 9, 10, 11].forEach(x => g[y][x] = 29); });
    g[1][1] = 21; g[1][12] = 21;
  }, 'island', { bx: 25, by: 11 }, [
    { id: 'abbe_benoit', name: 'Abbé Benoît', role: 'Curé de Sainte-Marie', x: 4.2, y: 3.5, color: '#0c0a09', hair: '#a8a29e', isPriest: true, action: 'church_priest' },
    { id: 'save_pedestal', name: 'Socle de sauvegarde', role: 'Carte et crucifix', x: 9.8, y: 3.5, color: '#d6d3d1', hair: '#78716c', isPedestal: true, prompt: 'Sauvegarder au socle', action: 'church_save' }
  ]),
  shop: interior('Mercatus & Taberna - Négoce', 11, 'shop', null, (g) => {
    for (let x = 4; x <= 8; x++) g[3][x] = 10; for (let x = 1; x <= 3; x++) g[1][x] = 19; for (let x = 10; x <= 12; x++) g[1][x] = 19;
    g[7][1] = 26; g[7][2] = 26; g[7][12] = 26; g[5][12] = 26; carve(g, 5, 5, 4, 3, 22);
  }, 'island', { bx: 27, by: 19 }, [
    { id: 'merchant_valeria', name: 'Marchande Valéria', role: 'Négociante en cartes', x: 6.5, y: 2.2, color: '#f59e0b', hair: '#7c2d12', action: 'shop' },
    { id: 'duelist_cassian', name: 'Duelliste Cassian', role: 'Collectionneur Fulmen et Umbra (+55 Deniers)', x: 3.0, y: 5.5, color: '#a855f7', hair: '#1e1b4b',
      deckId: 'shadow_spark', reward: 55, xp: 50, dialogue: 'J’ai déniché des cartes Fulmen et Umbra rares. Prêt pour un duel à 55 Deniers ?' }
  ]),
  club_ignis: interior('Club Ignis - Temple des Flammes', 12, 'club', null, (g) => {
    [[2, 2], [11, 2], [2, 6], [11, 6]].forEach(([x, y]) => g[y][x] = 13); carve(g, 5, 3, 4, 5, 22);
  }, 'island', { bx: 6, by: 11 }, [
    { id: 'disciple_pyra', name: 'Disciple Pyra', role: 'Adepte Ignis (+45 Deniers)', x: 4.0, y: 6.2, color: '#f97316', hair: '#7f1d1d', deckId: 'adept_ignis', reward: 45, xp: 40, dialogue: 'Mes Salamandrax vont embraser le terrain !' },
    { id: 'disciple_cinder', name: 'Disciple Cinder', role: 'Adepte des cendres (+45 Deniers)', x: 9.4, y: 6.2, color: '#78716c', hair: '#fca5a5', deckId: 'field_vulcan', reward: 45, xp: 40, dialogue: 'Les scorpions de cendre, voilà la vraie puissance du Club !' },
    { id: 'master_ignatius', name: 'Maître Ignatius', role: 'Champion Club Ignis (+95 Deniers)', x: 6.5, y: 2.4, color: '#ef4444', hair: '#fef08a',
      deckId: 'master_ignis', reward: 95, xp: 80, grantsMedal: 'ignis', isBoss: true, requires: ['disciple_pyra', 'disciple_cinder'],
      dialogue: 'Le feu consume tout sur son passage ! Prouve ta valeur pour décrocher la Médaille Ignis !' }
  ]),
  club_natura: interior('Club Natura - Sanctuaire Sylvestre', 14, 'club', null, (g) => {
    g[3][2] = 8; g[3][11] = 8; g[6][2] = 21; g[6][11] = 21; carve(g, 5, 3, 4, 5, 22);
  }, 'island', { bx: 14, by: 19 }, [
    { id: 'disciple_sylvestre', name: 'Disciple Sylvestre', role: 'Adepte Natura (+45 Deniers)', x: 9.2, y: 6.2, color: '#22c55e', hair: '#14532d', deckId: 'adept_natura', reward: 45, xp: 40, dialogue: 'Mes Bulbosauris ne plient jamais !' },
    { id: 'disciple_lichen', name: 'Disciple Lichen', role: 'Adepte des sous-bois (+45 Deniers)', x: 4.0, y: 6.2, color: '#84cc16', hair: '#365314', deckId: 'field_flora', reward: 45, xp: 40, dialogue: 'Chenilles, papillons, champignons : le sous-bois est de mon côté.' },
    { id: 'master_silvana', name: 'Maîtresse Silvana', role: 'Championne Club Natura (+95 Deniers)', x: 6.5, y: 2.4, color: '#16a34a', hair: '#dcfce7',
      deckId: 'master_natura', reward: 95, xp: 80, grantsMedal: 'natura', isBoss: true, requires: ['disciple_sylvestre', 'disciple_lichen'],
      dialogue: 'La force des racines millénaires est inébranlable. Affronte-moi pour la Médaille Natura !' }
  ]),
  club_aqua: interior('Club Aqua - Pavillon des Flots', 27, 'club', null, (g) => {
    carve(g, 5, 4, 4, 2, 0); g[3][2] = 21; g[3][11] = 21;
  }, 'island', { bx: 38, by: 6 }, [
    { id: 'disciple_ondine', name: 'Disciple Ondine', role: 'Adepte Aqua (+45 Deniers)', x: 3.5, y: 6.2, color: '#38bdf8', hair: '#e0f2fe', deckId: 'adept_aqua', reward: 45, xp: 40, dialogue: 'Mes Testudina encaissent tous les assauts !' },
    { id: 'disciple_maree', name: 'Disciple Marée', role: 'Adepte des abysses (+45 Deniers)', x: 10.2, y: 6.2, color: '#6366f1', hair: '#c7d2fe', deckId: 'field_marcus', reward: 45, xp: 40, dialogue: 'Les méduses dansent, et mes adversaires tombent.' },
    { id: 'master_marina', name: 'Maîtresse Marina', role: 'Championne Club Aqua (+95 Deniers)', x: 6.5, y: 2.3, color: '#0284c7', hair: '#bae6fd',
      deckId: 'master_aqua', reward: 95, xp: 80, grantsMedal: 'aqua', isBoss: true, requires: ['disciple_ondine', 'disciple_maree'],
      dialogue: 'Les marées balaient les imprudents. Surmonte mes vagues pour obtenir la Médaille Aqua !' }
  ]),
  palaestra: interior('Palaestra - Salle d’entraînement', 28, 'club', null, (g) => {
    for (let x = 1; x <= 12; x += 3) g[1][x] = 24; [[2, 4], [11, 4], [2, 7], [11, 7]].forEach(([x, y]) => g[y][x] = 26);
  }, 'island', { bx: 38, by: 19 }, [
    { id: 'pal_tiro', name: 'Novice Tiro', role: 'Gladiateur débutant (+35 Deniers)', x: 3.6, y: 5.0, color: '#a3e635', hair: '#3f6212', deckId: 'pal_tiro', reward: 35, xp: 30, dialogue: 'Je débute, mais je me bats comme un lion. En garde !' },
    { id: 'pal_maximus', name: 'Gladiateur Maximus', role: 'Vétéran de l’arène (+60 Deniers)', x: 9.6, y: 4.2, color: '#dc2626', hair: '#292524', deckId: 'pal_maximus', reward: 60, xp: 50, dialogue: 'Cinq éléments, cinq façons de te faire plier. Qui l’emportera ?' },
    { id: 'pal_lucilla', name: 'Maîtresse d’armes Lucilla', role: 'Instructrice (+75 Deniers)', x: 6.5, y: 2.4, color: '#f59e0b', hair: '#fffbeb', deckId: 'pal_lucilla', reward: 75, xp: 60, isBoss: true, requires: ['pal_tiro', 'pal_maximus'],
      dialogue: 'Tu as battu mes élèves. Voyons si tu tiens devant la maîtresse !' }
  ]),
  citadel: interior('Arx Magistrorum - Citadelle', 15, 'citadel', null, (g) => {
    g[2][3] = 13; g[2][10] = 13; g[6][3] = 13; g[6][10] = 13; carve(g, 5, 3, 4, 5, 22);
  }, 'island', { bx: 21, by: 7 }, [
    { id: 'grand_master', name: 'Grand Maître Aurelius', role: 'Souverain d’Insula Prima (+250 Deniers)', x: 6.5, y: 2.5, color: '#fbbf24', hair: '#fffbeb',
      deckId: 'grand_champion', reward: 250, xp: 150, prizes: 4, isChampion: true, isBoss: true,
      dialogue: 'Tu portes les trois Médailles des Clubs ! Triomphe de mon deck légendaire pour recevoir le Laissez-Passer Maritime vers l’Archipel des Anciens !' }
  ]),

  /* ----- Deuxième monde : Insula Ultima ----- */
  ultima: {
    name: 'Insula Ultima - Archipel des Anciens', worldTag: 'Monde II', bgm: 'ultima', outdoor: true, w: 38, h: 28,
    spawn: { x: 6.5, y: 21.5 },
    build() {
      const g = Array.from({ length: this.h }, () => Array(this.w).fill(0));
      for (let y = 2; y < 25; y++) for (let x = 2; x < 35; x++) g[y][x] = (x > 19 && y < 13) ? 17 : 18;
      for (let x = 6; x <= 30; x++) { g[17][x] = 3; g[17][x + 0] = 3; }
      for (let y = 5; y <= 21; y++) { g[y][6] = 3; g[y][28] = 3; g[y][17] = 3; }
      for (let x = 6; x <= 28; x++) g[6][x] = 3;
      for (let y = 22; y <= 26; y++) for (let x = 4; x <= 8; x++) g[y][x] = 16;
      [[10, 4], [26, 4], [10, 15], [26, 15], [17, 11], [17, 21]].forEach(([x, y]) => g[y][x] = 13);
      [[12, 9], [24, 9], [12, 20], [30, 20], [8, 12], [32, 12]].forEach(([x, y]) => g[y][x] = 8);
      return g;
    },
    buildings: [],
    signs: [{ x: 9, y: 21, icon: '🏛️', title: 'INSULA ULTIMA', kind: 'Archipel des Anciens',
      desc: 'Archipel légendaire réservé aux Champions. Quatre Gardiens protègent les secrets des Dragons Antiques, et l’Empereur règne sur le sommet.',
      duelists: '• Sablon, Néréis, Sylva et Fulgur (gardiens)\n• Les quatre Élites des éléments\n• Empereur Draconis (boss ultime)' }],
    portals: [],
    npcs: [
      { id: 'captain_return', name: 'Capitaine Nauta', role: 'Navire de retour vers Insula Prima', x: 6.4, y: 23.6, color: '#0284c7', hair: '#f8fafc', action: 'return_island' },
      { id: 'ult_sablon', name: 'Pèlerin Sablon', role: 'Gardien des cendres (+80 Deniers)', x: 11.5, y: 17.9, color: '#f97316', hair: '#7c2d12', deckId: 'ult_sablon', reward: 80, xp: 70, dialogue: 'Les cendres de cet archipel nourrissent mes scorpions.' },
      { id: 'ult_nereis', name: 'Nymphe Néréis', role: 'Gardienne des récifs (+80 Deniers)', x: 22.5, y: 18.3, color: '#06b6d4', hair: '#cffafe', deckId: 'ult_nereis', reward: 80, xp: 70, dialogue: 'Chaque marée apporte un nouvel adversaire.' },
      { id: 'ult_sylva', name: 'Sylphe Sylva', role: 'Gardienne des mousses (+80 Deniers)', x: 11.5, y: 8.3, color: '#4ade80', hair: '#14532d', deckId: 'ult_sylva', reward: 80, xp: 70, dialogue: 'Le papillon est plus fort que le dragon, quand il sait attendre.' },
      { id: 'ult_fulgur', name: 'Prêtre Fulgur', role: 'Gardien des orages (+80 Deniers)', x: 23.5, y: 5.3, color: '#fde047', hair: '#78350f', deckId: 'ult_fulgur', reward: 80, xp: 70, dialogue: 'Le tonnerre précède toujours mes béliers.' },
      { id: 'elite_vesper', name: 'Archimage Vesper', role: 'Élite Umbra (+140 Deniers)', x: 6.5, y: 11.5, color: '#7c3aed', hair: '#e9d5ff', deckId: 'elite_umbra', reward: 140, xp: 110, isBoss: true, dialogue: 'Les ombres de l’Archipel mettent à l’épreuve les plus grands stratèges !' },
      { id: 'elite_solis', name: 'Pyromancienne Solis', role: 'Élite Ignis (+150 Deniers)', x: 28.5, y: 14.5, color: '#dc2626', hair: '#fde047', deckId: 'elite_ignis', reward: 150, xp: 120, isBoss: true, dialogue: 'Mes Phénix et Pyrodracos règnent sur ces terres de lave !' },
      { id: 'elite_thalassa', name: 'Oracle Thalassa', role: 'Élite Aqua (+150 Deniers)', x: 17.5, y: 15.3, color: '#0ea5e9', hair: '#ffffff', deckId: 'elite_aqua', reward: 150, xp: 120, isBoss: true, dialogue: 'Léviathanus lui-même répond à mon appel !' },
      { id: 'elite_arbor', name: 'Gardien Arbor', role: 'Élite Natura (+150 Deniers)', x: 17.5, y: 5.3, color: '#15803d', hair: '#bbf7d0', deckId: 'elite_natura', reward: 150, xp: 120, isBoss: true, dialogue: 'La nature ancestrale d’Insula Ultima est indomptable !' },
      { id: 'emperor_draconis', name: 'Empereur Draconis', role: 'Légende suprême (+400 Deniers)', x: 28.5, y: 5.3, color: '#f59e0b', hair: '#fef08a', deckId: 'emperor_legend', reward: 400, xp: 250, prizes: 4, isBoss: true, isEmperor: true,
        requires: ['elite_vesper', 'elite_solis', 'elite_thalassa', 'elite_arbor'],
        dialogue: 'Tu as traversé deux mondes pour te dresser devant moi. Affronte Rex Imperator et mes Dragons Souverains !' }
    ]
  }
};

/* ---------- Fabrique d'intérieurs ---------- */
function interior(name, floor, theme, _unused, furnish, exitMap, exit, npcs) {
  const w = 14, h = 10;
  const bgm = { lab: 'lab', clinic: 'clinic', home: 'home', shop: 'shop', club: 'club', citadel: 'citadel', church: 'church' }[theme] || 'home';
  return {
    name, worldTag: 'Monde I', bgm, outdoor: false, w, h, interior: true, floor, theme,
    spawn: { x: 6.5, y: 8.2 },
    build() {
      const g = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => (y === 0 || y === h - 1 || x === 0 || x === w - 1) ? 5 : floor));
      g[h - 1][6] = 7; g[h - 1][7] = 7;
      furnish(g);
      return g;
    },
    exitTo: { map: exitMap, x: exit.bx + 0.5, y: exit.by + 1.5 },
    portals: [6, 7].map(x => ({ x, y: h - 1, target: exitMap, tx: exit.bx + 0.5, ty: exit.by + 1.5, label: 'Sortir vers l’île' })),
    buildings: [], signs: [], npcs
  };
}

/* Retour du port : le point d'arrivée dépend de l'île */
const ISLAND_PORT_ARRIVAL = { x: 33.6, y: 26.6 };
