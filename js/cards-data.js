const ELEMENTS = {
  Ignis:  { label: 'Ignis',  icon: '🔥', color: '#ef4444', bg: '#450a0a', weak: 'Aqua',   res: 'Natura' },
  Aqua:   { label: 'Aqua',   icon: '💧', color: '#3b82f6', bg: '#172554', weak: 'Fulmen', res: 'Ignis' },
  Natura: { label: 'Natura', icon: '🌿', color: '#22c55e', bg: '#052e16', weak: 'Ignis',  res: 'Aqua' },
  Fulmen: { label: 'Fulmen', icon: '⚡', color: '#eab308', bg: '#422006', weak: 'Natura', res: 'Umbra' },
  Umbra:  { label: 'Umbra',  icon: '🌑', color: '#a855f7', bg: '#2e1065', weak: 'Fulmen', res: 'Natura' }
};

const CARD_CATALOG = [
  // --- ÉNERGIES (5) ---
  { num: 1, id: 'en_ignis',  kind: 'Energie', element: 'Ignis',  name: 'Énergie Ignis',  stars: 1, shape: 'gem_fire',    desc: 'Fournit 1 Énergie Ignis (Feu) à la créature attachée.' },
  { num: 2, id: 'en_natura', kind: 'Energie', element: 'Natura', name: 'Énergie Natura', stars: 1, shape: 'gem_leaf',    desc: 'Fournit 1 Énergie Natura (Plante) à la créature attachée.' },
  { num: 3, id: 'en_aqua',   kind: 'Energie', element: 'Aqua',   name: 'Énergie Aqua',   stars: 1, shape: 'gem_drop',    desc: 'Fournit 1 Énergie Aqua (Eau) à la créature attachée.' },
  { num: 4, id: 'en_fulmen', kind: 'Energie', element: 'Fulmen', name: 'Énergie Fulmen', stars: 1, shape: 'gem_bolt',    desc: 'Fournit 1 Énergie Fulmen (Foudre) à la créature attachée.' },
  { num: 5, id: 'en_umbra',  kind: 'Energie', element: 'Umbra',  name: 'Énergie Umbra',  stars: 1, shape: 'gem_orb',     desc: 'Fournit 1 Énergie Umbra / Astrale universelle.' },

  // --- LIGNÉE IGNIS (8) ---
  { num: 6,  id: 'ig_salamandrax', kind: 'Creature', element: 'Ignis', name: 'Salamandrax', stage: 0, evolvesFrom: null, hp: 60, stars: 1, retreat: 1, shape: 'salamander',
    lore: 'Petit lézard agile dont la queue porte une flamme perpétuelle.',
    attacks: [
      { name: 'Flammèche', cost: 1, dmg: 20, effect: null, desc: 'Projette une étincelle vive.' },
      { name: 'Griffe Braise', cost: 2, dmg: 30, effect: 'burn', desc: 'Inflige +10 dégâts de brûlure.' }
    ]
  },
  { num: 7,  id: 'ig_ignisaur', kind: 'Creature', element: 'Ignis', name: 'Ignisaur', stage: 1, evolvesFrom: 'Salamandrax', hp: 90, stars: 2, retreat: 2, shape: 'ignisaur',
    lore: 'Reptile cuirassé à corne ardente qui charge ses adversaires.',
    attacks: [
      { name: 'Crocs de Lave', cost: 2, dmg: 40, effect: null, desc: 'Morsure incandescente.' },
      { name: 'Souffle Magma', cost: 3, dmg: 60, effect: 'burn', desc: 'Brûle violemment (+10).' }
    ]
  },
  { num: 8,  id: 'ig_pyrodraco', kind: 'Creature', element: 'Ignis', name: 'Pyrodraco', stage: 2, evolvesFrom: 'Ignisaur', hp: 135, stars: 4, retreat: 3, shape: 'pyrodraco',
    lore: 'Dragon ailé majestueux capable de faire fondre la roche d’un souffle.',
    attacks: [
      { name: 'Ailes Solaires', cost: 2, dmg: 50, effect: 'draw1', desc: 'Pioche 1 carte après l’attaque.' },
      { name: 'Cataclysme Ignis', cost: 4, dmg: 95, effect: 'bench10', desc: 'Inflige aussi 10 dégâts au banc adverse.' }
    ]
  },
  { num: 9,  id: 'ig_vulcanochs', kind: 'Creature', element: 'Ignis', name: 'Vulcanochs', stage: 0, evolvesFrom: null, hp: 85, stars: 2, retreat: 2, shape: 'bull',
    lore: 'Taureau d’obsidienne en fusion dont les sabots fendent la terre.',
    attacks: [
      { name: 'Charge Basalte', cost: 2, dmg: 40, effect: null, desc: 'Assaut massif.' },
      { name: 'Armure Volcanique', cost: 3, dmg: 55, effect: 'shield', desc: 'Réduit de 20 les dégâts subis au prochain tour.' }
    ]
  },
  { num: 10, id: 'ig_cineraptor', kind: 'Creature', element: 'Ignis', name: 'Cineraptor', stage: 0, evolvesFrom: null, hp: 65, stars: 2, retreat: 1, shape: 'raptor',
    lore: 'Rapace de braise fondant sur sa proie à la vitesse d’une flèche.',
    attacks: [
      { name: 'Serres Ardentes', cost: 1, dmg: 25, effect: null, desc: 'Frappe rapide.' },
      { name: 'Plongeon Cendre', cost: 2, dmg: 40, effect: 'draw1', desc: 'Pioche 1 carte.' }
    ]
  },
  { num: 11, id: 'ig_flammifer', kind: 'Creature', element: 'Ignis', name: 'Flammifer', stage: 0, evolvesFrom: null, hp: 55, stars: 1, retreat: 1, shape: 'fox_fire',
    lore: 'Renard vif aux oreilles flamboyantes qui illumine les sentiers nocturnes.',
    attacks: [
      { name: 'Feu Follet', cost: 1, dmg: 20, effect: 'draw1', desc: 'Pioche 1 carte.' },
      { name: 'Queue Incandescente', cost: 2, dmg: 30, effect: null, desc: 'Balayage de feu.' }
    ]
  },
  { num: 12, id: 'ig_pyrotigris', kind: 'Creature', element: 'Ignis', name: 'Pyrotigris', stage: 1, evolvesFrom: 'Flammifer', hp: 90, stars: 3, retreat: 1, shape: 'tiger_fire',
    lore: 'Félin royal entouré d’une crinière de flammes dorées.',
    attacks: [
      { name: 'Bond Solaire', cost: 2, dmg: 45, effect: null, desc: 'Assaut fulgurant.' },
      { name: 'Rugissement Braise', cost: 3, dmg: 65, effect: 'burn', desc: 'Brûle la cible (+10).' }
    ]
  },
  { num: 13, id: 'ig_phoenixsolis', kind: 'Creature', element: 'Ignis', name: 'Phénix Solis', stage: 0, evolvesFrom: null, hp: 110, stars: 4, retreat: 2, shape: 'phoenix',
    lore: 'Oiseau mythique des cimes volcaniques qui renaît de ses cendres.',
    attacks: [
      { name: 'Plumes d’Aurore', cost: 2, dmg: 45, effect: 'heal20', desc: 'Soigne 20 PV.' },
      { name: 'Nova Céleste', cost: 4, dmg: 85, effect: 'bench10', desc: 'Frappe l’actif et le banc (10).' }
    ]
  },

  // --- LIGNÉE NATURA (8) ---
  { num: 14, id: 'na_bulbosauris', kind: 'Creature', element: 'Natura', name: 'Bulbosauris', stage: 0, evolvesFrom: null, hp: 65, stars: 1, retreat: 1, shape: 'bulbasaur',
    lore: 'Quadrupède paisible portant sur son dos un bulbe gorgé de lumière.',
    attacks: [
      { name: 'Fouet Liane', cost: 1, dmg: 20, effect: null, desc: 'Coup de liane souple.' },
      { name: 'Photosynthèse', cost: 1, dmg: 10, effect: 'heal20', desc: 'Restaure 20 PV.' }
    ]
  },
  { num: 15, id: 'na_floramantis', kind: 'Creature', element: 'Natura', name: 'Floramantis', stage: 1, evolvesFrom: 'Bulbosauris', hp: 95, stars: 2, retreat: 2, shape: 'mantis',
    lore: 'Mante orchidée aux faux végétales tranchantes comme l’acier.',
    attacks: [
      { name: 'Lame Feuille', cost: 2, dmg: 45, effect: null, desc: 'Entaille précise.' },
      { name: 'Nectar Vital', cost: 2, dmg: 30, effect: 'heal30', desc: 'Soigne 30 PV.' }
    ]
  },
  { num: 16, id: 'na_arborius', kind: 'Creature', element: 'Natura', name: 'Arborius', stage: 2, evolvesFrom: 'Floramantis', hp: 140, stars: 4, retreat: 3, shape: 'treant',
    lore: 'Tréant millénaire gardien des forêts sacrées d’Insula Prima.',
    attacks: [
      { name: 'Écorce Titanesque', cost: 3, dmg: 60, effect: 'shield', desc: 'Bouclier naturel (-20 dégâts subis).' },
      { name: 'Colère de Gaïa', cost: 4, dmg: 90, effect: 'heal20', desc: 'Frappe colossale et soin de 20 PV.' }
    ]
  },
  { num: 17, id: 'na_sylvaceros', kind: 'Creature', element: 'Natura', name: 'Sylvaceros', stage: 0, evolvesFrom: null, hp: 75, stars: 2, retreat: 1, shape: 'stag',
    lore: 'Cerf majestueux dont les bois fleurissent au printemps.',
    attacks: [
      { name: 'Ramure Sylvestre', cost: 2, dmg: 35, effect: 'draw1', desc: 'Pioche 1 carte.' },
      { name: 'Sève Régénérante', cost: 2, dmg: 25, effect: 'heal20', desc: 'Soigne 20 PV.' }
    ]
  },
  { num: 18, id: 'na_bramblex', kind: 'Creature', element: 'Natura', name: 'Bramblex', stage: 0, evolvesFrom: null, hp: 85, stars: 2, retreat: 2, shape: 'bramble_golem',
    lore: 'Golem de ronces et de mousse protégeant les clairières cachées.',
    attacks: [
      { name: 'Poing Ronce', cost: 2, dmg: 40, effect: null, desc: 'Coup lourd.' },
      { name: 'Mur d’Épines', cost: 3, dmg: 50, effect: 'bench10', desc: 'Projette des épines sur le banc (10).' }
    ]
  },
  { num: 19, id: 'na_muscora', kind: 'Creature', element: 'Natura', name: 'Muscora', stage: 0, evolvesFrom: null, hp: 55, stars: 1, retreat: 1, shape: 'mushroom',
    lore: 'Esprit champignon libérant des spores apaisantes ou paralysantes.',
    attacks: [
      { name: 'Spore Douce', cost: 1, dmg: 15, effect: 'paralyze', desc: '50% d’étourdir l’ennemi.' },
      { name: 'Coup Chapeau', cost: 2, dmg: 30, effect: null, desc: 'Charge rebondissante.' }
    ]
  },
  { num: 20, id: 'na_veneflora', kind: 'Creature', element: 'Natura', name: 'Veneflora', stage: 1, evolvesFrom: 'Muscora', hp: 90, stars: 3, retreat: 2, shape: 'carnivore_plant',
    lore: 'Plante carnivore géante aux mâchoires bordées de crocs floraux.',
    attacks: [
      { name: 'Mâchoire Végétale', cost: 2, dmg: 45, effect: 'heal20', desc: 'Absorbe 20 PV.' },
      { name: 'Nuage Toxique', cost: 3, dmg: 60, effect: 'paralyze', desc: '50% d’étourdissement.' }
    ]
  },
  { num: 21, id: 'na_dryadex', kind: 'Creature', element: 'Natura', name: 'Dryadex', stage: 0, evolvesFrom: null, hp: 95, stars: 3, retreat: 1, shape: 'dryad',
    lore: 'Nymphe sylvestre commandant aux lianes et aux vents de la forêt.',
    attacks: [
      { name: 'Danse des Feuilles', cost: 2, dmg: 45, effect: 'draw1', desc: 'Pioche 1 carte.' },
      { name: 'Bénédiction Verte', cost: 3, dmg: 65, effect: 'heal30', desc: 'Restaure 30 PV.' }
    ]
  },

  // --- LIGNÉE AQUA (8) ---
  { num: 22, id: 'aq_testudina', kind: 'Creature', element: 'Aqua', name: 'Testudina', stage: 0, evolvesFrom: null, hp: 65, stars: 1, retreat: 1, shape: 'turtle',
    lore: 'Tortue marine à carapace d’écume, fidèle compagne des marins.',
    attacks: [
      { name: 'Pistolet Écume', cost: 1, dmg: 20, effect: null, desc: 'Jet d’eau sous pression.' },
      { name: 'Repli Carapace', cost: 2, dmg: 25, effect: 'shield', desc: 'Réduit de 20 les dégâts subis.' }
    ]
  },
  { num: 23, id: 'aq_crustalex', kind: 'Creature', element: 'Aqua', name: 'Crustalex', stage: 1, evolvesFrom: 'Testudina', hp: 95, stars: 2, retreat: 2, shape: 'crab',
    lore: 'Crabe cuirassé aux pinces hydrauliques capables de briser le corail.',
    attacks: [
      { name: 'Pince Étau', cost: 2, dmg: 45, effect: null, desc: 'Écrase la défense.' },
      { name: 'Canon Torrent', cost: 3, dmg: 60, effect: 'bench10', desc: 'Éclabousse le banc adverse (10).' }
    ]
  },
  { num: 24, id: 'aq_leviathanus', kind: 'Creature', element: 'Aqua', name: 'Leviathanus', stage: 2, evolvesFrom: 'Crustalex', hp: 140, stars: 4, retreat: 3, shape: 'leviathan',
    lore: 'Dragon des mers souverain des abysses et des courants marins.',
    attacks: [
      { name: 'Marée Souveraine', cost: 2, dmg: 55, effect: 'heal20', desc: 'Soigne 20 PV.' },
      { name: 'Tsunami Impérial', cost: 4, dmg: 95, effect: null, desc: 'Vague titanesque.' }
    ]
  },
  { num: 25, id: 'aq_nautilux', kind: 'Creature', element: 'Aqua', name: 'Nautilux', stage: 0, evolvesFrom: null, hp: 75, stars: 2, retreat: 2, shape: 'nautilus',
    lore: 'Nautile abyssal dont la coquille spiralée brille dans les profondeurs.',
    attacks: [
      { name: 'Spirale d’Eau', cost: 2, dmg: 35, effect: 'shield', desc: 'Armure d’eau (-20 dégâts).' },
      { name: 'Geyser Profond', cost: 3, dmg: 55, effect: null, desc: 'Colonne marine.' }
    ]
  },
  { num: 26, id: 'aq_delphinor', kind: 'Creature', element: 'Aqua', name: 'Delphinor', stage: 0, evolvesFrom: null, hp: 70, stars: 2, retreat: 1, shape: 'dolphin',
    lore: 'Dauphin astral bondissant au-dessus des vagues dorées.',
    attacks: [
      { name: 'Onde Sonar', cost: 1, dmg: 25, effect: 'draw1', desc: 'Pioche 1 carte.' },
      { name: 'Saut Aquatique', cost: 2, dmg: 45, effect: null, desc: 'Frappe agile.' }
    ]
  },
  { num: 27, id: 'aq_corallia', kind: 'Creature', element: 'Aqua', name: 'Corallia', stage: 0, evolvesFrom: null, hp: 55, stars: 1, retreat: 1, shape: 'seahorse',
    lore: 'Hippocampe gracieux camouflé parmi les récifs multicolores.',
    attacks: [
      { name: 'Bulle Soin', cost: 1, dmg: 15, effect: 'heal20', desc: 'Soigne 20 PV.' },
      { name: 'Dard Marin', cost: 2, dmg: 30, effect: null, desc: 'Tir précis.' }
    ]
  },
  { num: 28, id: 'aq_hydroserpens', kind: 'Creature', element: 'Aqua', name: 'Hydroserpens', stage: 1, evolvesFrom: 'Corallia', hp: 90, stars: 3, retreat: 1, shape: 'seaserpent',
    lore: 'Serpent marin couronné qui gouverne les tourbillons côtiers.',
    attacks: [
      { name: 'Tourbillon', cost: 2, dmg: 45, effect: 'paralyze', desc: '50% d’étourdir.' },
      { name: 'Fureur des Flots', cost: 3, dmg: 65, effect: null, desc: 'Assaut torrentiel.' }
    ]
  },
  { num: 29, id: 'aq_undina', kind: 'Creature', element: 'Aqua', name: 'Undina', stage: 0, evolvesFrom: null, hp: 95, stars: 3, retreat: 1, shape: 'mermaid',
    lore: 'Esprit des sources pures dont le chant apaise les tempêtes.',
    attacks: [
      { name: 'Rosée Sacrée', cost: 2, dmg: 40, effect: 'heal30', desc: 'Restaure 30 PV.' },
      { name: 'Vortex Cristallin', cost: 3, dmg: 65, effect: 'draw1', desc: 'Pioche 1 carte.' }
    ]
  },

  // --- LIGNÉE FULMEN (8) ---
  { num: 30, id: 'fu_fulmimys', kind: 'Creature', element: 'Fulmen', name: 'Fulmimys', stage: 0, evolvesFrom: null, hp: 60, stars: 1, retreat: 0, shape: 'mouse_bolt',
    lore: 'Petite souris électrique aux joues étincelantes et à la queue en éclair.',
    attacks: [
      { name: 'Éclair Vif', cost: 1, dmg: 25, effect: null, desc: 'Décharge rapide.' },
      { name: 'Cage Électrique', cost: 2, dmg: 30, effect: 'paralyze', desc: '50% de paralysie.' }
    ]
  },
  { num: 31, id: 'fu_voltcanis', kind: 'Creature', element: 'Fulmen', name: 'Voltcanis', stage: 1, evolvesFrom: 'Fulmimys', hp: 90, stars: 2, retreat: 1, shape: 'wolf_bolt',
    lore: 'Loup d’orage fendant la plaine dans un grondement de tonnerre.',
    attacks: [
      { name: 'Crocs Plasma', cost: 2, dmg: 45, effect: null, desc: 'Morsure survoltée.' },
      { name: 'Arc en Chaîne', cost: 3, dmg: 60, effect: 'bench10', desc: 'Frappe le banc adverse (10).' }
    ]
  },
  { num: 32, id: 'fu_fulgurdraco', kind: 'Creature', element: 'Fulmen', name: 'Fulgurdraco', stage: 2, evolvesFrom: 'Voltcanis', hp: 135, stars: 4, retreat: 2, shape: 'storm_dragon',
    lore: 'Dragon des nuées d’orage maîtrisant la foudre céleste.',
    attacks: [
      { name: 'Souffle Ionique', cost: 2, dmg: 55, effect: 'draw1', desc: 'Pioche 1 carte.' },
      { name: 'Foudre de Jupiter', cost: 4, dmg: 90, effect: 'paralyze', desc: '50% d’étourdir la cible.' }
    ]
  },
  { num: 33, id: 'fu_magnetor', kind: 'Creature', element: 'Fulmen', name: 'Magnetor', stage: 0, evolvesFrom: null, hp: 75, stars: 2, retreat: 2, shape: 'magnet',
    lore: 'Sphère magnétique flanquée de deux aimants en lévitation.',
    attacks: [
      { name: 'Champ Magnétique', cost: 2, dmg: 35, effect: 'shield', desc: 'Réduit de 20 les dégâts subis.' },
      { name: 'Impulsion', cost: 3, dmg: 55, effect: null, desc: 'Décharge métallique.' }
    ]
  },
  { num: 34, id: 'fu_tonitrux', kind: 'Creature', element: 'Fulmen', name: 'Tonitrux', stage: 0, evolvesFrom: null, hp: 85, stars: 3, retreat: 1, shape: 'eagle_bolt',
    lore: 'Aigle foudroyant dont les ailes hérissées crépitent d’électricité.',
    attacks: [
      { name: 'Piqué Statique', cost: 2, dmg: 45, effect: null, desc: 'Assaut aérien.' },
      { name: 'Orage Divin', cost: 3, dmg: 65, effect: 'bench10', desc: 'Éclairs sur le banc (10).' }
    ]
  },
  { num: 35, id: 'fu_sparkimp', kind: 'Creature', element: 'Fulmen', name: 'Sparkimp', stage: 0, evolvesFrom: null, hp: 55, stars: 1, retreat: 1, shape: 'imp_bolt',
    lore: 'Diablotin espiègle bondissant d’étincelle en étincelle.',
    attacks: [
      { name: 'Étincelle', cost: 1, dmg: 20, effect: 'draw1', desc: 'Pioche 1 carte.' },
      { name: 'Choc Statique', cost: 2, dmg: 30, effect: null, desc: 'Décharge vive.' }
    ]
  },
  { num: 36, id: 'fu_electraurus', kind: 'Creature', element: 'Fulmen', name: 'Electraurus', stage: 1, evolvesFrom: 'Sparkimp', hp: 95, stars: 3, retreat: 2, shape: 'minotaur_bolt',
    lore: 'Colosse cornu accumulant l’énergie des tempêtes dans ses cornes.',
    attacks: [
      { name: 'Corne Foudre', cost: 2, dmg: 45, effect: null, desc: 'Charge électrifiée.' },
      { name: 'Surcharge', cost: 3, dmg: 70, effect: null, desc: 'Impact colossal.' }
    ]
  },
  { num: 37, id: 'fu_raijinox', kind: 'Creature', element: 'Fulmen', name: 'Raijinox', stage: 0, evolvesFrom: null, hp: 100, stars: 4, retreat: 1, shape: 'raijin',
    lore: 'Gardien céleste entouré d’anneaux de tambours de tonnerre.',
    attacks: [
      { name: 'Tambour d’Orage', cost: 2, dmg: 50, effect: 'paralyze', desc: '50% de paralysie.' },
      { name: 'Cataclysme Électrique', cost: 3, dmg: 75, effect: null, desc: 'Tonnerre absolu.' }
    ]
  },

  // --- LIGNÉE UMBRA / MYSTICA (8) ---
  { num: 38, id: 'um_umbragast', kind: 'Creature', element: 'Umbra', name: 'Umbragast', stage: 0, evolvesFrom: null, hp: 55, stars: 1, retreat: 1, shape: 'ghost',
    lore: 'Spectre souriant flottant dans une aura de brume violette.',
    attacks: [
      { name: 'Ombre Griffe', cost: 1, dmg: 20, effect: null, desc: 'Attaque furtive.' },
      { name: 'Onde Spectrale', cost: 2, dmg: 25, effect: 'paralyze', desc: '50% d’étourdir.' }
    ]
  },
  { num: 39, id: 'um_noctowlis', kind: 'Creature', element: 'Umbra', name: 'Noctowlis', stage: 1, evolvesFrom: 'Umbragast', hp: 85, stars: 2, retreat: 1, shape: 'owl',
    lore: 'Hibou astral aux yeux d’or perçant toutes les illusions.',
    attacks: [
      { name: 'Regard Astral', cost: 2, dmg: 40, effect: 'draw1', desc: 'Pioche 1 carte.' },
      { name: 'Plumes d’Ombre', cost: 3, dmg: 60, effect: null, desc: 'Salve nocturne.' }
    ]
  },
  { num: 40, id: 'um_dracorex', kind: 'Creature', element: 'Umbra', name: 'Dracorex', stage: 2, evolvesFrom: 'Noctowlis', hp: 135, stars: 4, retreat: 2, shape: 'shadow_dragon',
    lore: 'Dragon antique des ruines d’Insula Ultima au souffle stellaire.',
    attacks: [
      { name: 'Siphon Astral', cost: 2, dmg: 50, effect: 'heal20', desc: 'Absorbe 20 PV.' },
      { name: 'Éclipse Finale', cost: 4, dmg: 95, effect: 'bench10', desc: 'Frappe l’actif et le banc (10).' }
    ]
  },
  { num: 41, id: 'um_aetherfox', kind: 'Creature', element: 'Umbra', name: 'Aetherfox', stage: 0, evolvesFrom: null, hp: 65, stars: 2, retreat: 1, shape: 'kitsune_spirit',
    lore: 'Renard mystique à trois queues d’énergie éthérée.',
    attacks: [
      { name: 'Feu Astral', cost: 1, dmg: 25, effect: 'draw1', desc: 'Pioche 1 carte.' },
      { name: 'Illusion', cost: 2, dmg: 40, effect: 'shield', desc: 'Esquive (-20 dégâts).' }
    ]
  },
  { num: 42, id: 'um_crystallon', kind: 'Creature', element: 'Umbra', name: 'Crystallon', stage: 0, evolvesFrom: null, hp: 85, stars: 2, retreat: 2, shape: 'crystal_golem',
    lore: 'Golem de cristal améthyste réfractant la magie runique.',
    attacks: [
      { name: 'Prisme Runique', cost: 2, dmg: 40, effect: 'shield', desc: 'Barrière cristalline (-20).' },
      { name: 'Éclat Améthyste', cost: 3, dmg: 60, effect: null, desc: 'Rayon concentré.' }
    ]
  },
  { num: 43, id: 'um_ursamajor', kind: 'Creature', element: 'Umbra', name: 'Ursamajor', stage: 0, evolvesFrom: null, hp: 90, stars: 3, retreat: 2, shape: 'bear',
    lore: 'Ours massif constellé d’étoiles brillant sur son pelage sombre.',
    attacks: [
      { name: 'Patte Stellaire', cost: 2, dmg: 45, effect: null, desc: 'Frappe pesante.' },
      { name: 'Constellation', cost: 3, dmg: 65, effect: 'heal20', desc: 'Soigne 20 PV.' }
    ]
  },
  { num: 44, id: 'um_ferrumgolem', kind: 'Creature', element: 'Umbra', name: 'Ferrumgolem', stage: 0, evolvesFrom: null, hp: 95, stars: 3, retreat: 3, shape: 'iron_golem',
    lore: 'Automate antique forgé par les anciens bâtisseurs de l’archipel.',
    attacks: [
      { name: 'Marteau Antique', cost: 2, dmg: 45, effect: null, desc: 'Coup de métal lourd.' },
      { name: 'Forteresse', cost: 3, dmg: 60, effect: 'shield', desc: 'Réduit de 20 les dégâts subis.' }
    ]
  },
  { num: 45, id: 'um_reximperator', kind: 'Creature', element: 'Umbra', name: 'Rex Imperator', stage: 0, evolvesFrom: null, hp: 120, stars: 4, retreat: 2, shape: 'imperator',
    lore: 'Chimère couronnée légendaire du Sanctuaire des Anciens.',
    attacks: [
      { name: 'Décret Royal', cost: 2, dmg: 55, effect: 'draw1', desc: 'Pioche 1 carte.' },
      { name: 'Souveraineté Absolue', cost: 4, dmg: 95, effect: 'heal20', desc: 'Frappe suprême et soin de 20 PV.' }
    ]
  },

  // --- CARTES DRESSEUR / OBJET / PIÈGE (9) ---
  { num: 46, id: 'tr_potion', kind: 'Stratageme', subType: 'Objet', element: 'Aqua', name: 'Potio Vitae', stars: 1, shape: 'icon_potion',
    effect: 'heal40', desc: 'Objet : Soigne immédiatement 40 PV à votre créature Active.' },
  { num: 47, id: 'tr_mason', kind: 'Stratageme', subType: 'Dresseur', element: 'Umbra', name: 'Prof. Mason', stars: 2, shape: 'icon_mason',
    effect: 'draw2', desc: 'Dresseur : Piochez immédiatement 2 cartes depuis votre deck.' },
  { num: 48, id: 'tr_via', kind: 'Stratageme', subType: 'Dresseur', element: 'Natura', name: 'Via Antiqua', stars: 2, shape: 'icon_compass',
    effect: 'summonBasic', desc: 'Dresseur : Cherche une créature de Base dans votre deck et l’ajoute à votre main.' },
  { num: 49, id: 'tr_switch', kind: 'Stratageme', subType: 'Objet', element: 'Fulmen', name: 'Permutatio', stars: 1, shape: 'icon_switch',
    effect: 'freeSwitch', desc: 'Objet : Échange votre créature Active avec une créature de votre Banc sans coût.' },
  { num: 50, id: 'tr_amulet', kind: 'Stratageme', subType: 'Objet', element: 'Ignis', name: 'Amuletum Auri', stars: 3, shape: 'icon_amulet',
    effect: 'heal70', desc: 'Objet : Restaure 70 PV à votre créature Active.' },

  { num: 51, id: 'trap_fossa', kind: 'Stratageme', subType: 'Piege', element: 'Ignis', name: 'Fossa Ignis', stars: 2, shape: 'trap_fire',
    trapEffect: 'reflect35', desc: 'Piège (Face Verso) : Quand l’adversaire attaque, renvoie 35 dégâts à l’attaquant !' },
  { num: 52, id: 'trap_speculum', kind: 'Stratageme', subType: 'Piege', element: 'Umbra', name: 'Speculum Magicum', stars: 2, shape: 'trap_mirror',
    trapEffect: 'reduce40', desc: 'Piège (Face Verso) : Réduit de 40 les dégâts de la prochaine attaque adverse.' },
  { num: 53, id: 'trap_rete', kind: 'Stratageme', subType: 'Piege', element: 'Fulmen', name: 'Rete Ferreum', stars: 3, shape: 'trap_net',
    trapEffect: 'negate', desc: 'Piège (Face Verso) : Annule complètement la prochaine attaque adverse !' },
  { num: 54, id: 'trap_vortex', kind: 'Stratageme', subType: 'Piege', element: 'Aqua', name: 'Vortex Temporis', stars: 3, shape: 'trap_vortex',
    trapEffect: 'negateAndDraw', desc: 'Piège (Face Verso) : Annule l’attaque adverse et vous fait piocher 1 carte !' }
];

/* Créatures ajoutées pour la version 2 (plus de variété et d'adversaires) */
CARD_CATALOG.push(
  { id: 'ig_magmacanis', kind: 'Creature', element: 'Ignis', name: 'Magmacanis', stage: 0, evolvesFrom: null, hp: 70, stars: 2, retreat: 1, shape: 'hound',
    lore: 'Chien de garde des forges, le pelage parcouru de veines de lave.',
    attacks: [
      { name: 'Morsure de Braise', cost: 1, dmg: 25, effect: null, desc: 'Mordille avec des crocs brûlants.' },
      { name: 'Hurlement Magmatique', cost: 3, dmg: 55, effect: 'bench10', desc: 'Onde de chaleur : 10 dégâts au banc.' }
    ] },
  { id: 'ig_scorpyrus', kind: 'Creature', element: 'Ignis', name: 'Scorpyrus', stage: 0, evolvesFrom: null, hp: 75, stars: 2, retreat: 1, shape: 'scorpion',
    lore: 'Scorpion de cendre dont le dard rougeoie comme un tison.',
    attacks: [
      { name: 'Pinces Ardentes', cost: 2, dmg: 40, effect: null, desc: 'Étau de métal chauffé.' },
      { name: 'Dard Brûlant', cost: 2, dmg: 30, effect: 'burn', desc: 'Brûle la cible (+10).' }
    ] },
  { id: 'na_larvula', kind: 'Creature', element: 'Natura', name: 'Larvula', stage: 0, evolvesFrom: null, hp: 45, stars: 1, retreat: 1, shape: 'caterpillar',
    lore: 'Chenille potelée qui grignote les feuilles tendres du matin.',
    attacks: [
      { name: 'Mastication', cost: 1, dmg: 20, effect: null, desc: 'Croque tout ce qui est vert.' },
      { name: 'Cocon Protecteur', cost: 1, dmg: 10, effect: 'shield', desc: 'Réduit de 20 les dégâts subis.' }
    ] },
  { id: 'na_lepidopta', kind: 'Creature', element: 'Natura', name: 'Lepidopta', stage: 1, evolvesFrom: 'Larvula', hp: 80, stars: 3, retreat: 1, shape: 'butterfly',
    lore: 'Papillon aux ailes d’émeraude dont la poudre endort les plus vaillants.',
    attacks: [
      { name: 'Poudre Endormante', cost: 2, dmg: 30, effect: 'paralyze', desc: 'Peut étourdir la cible.' },
      { name: 'Tempête d’Ailes', cost: 3, dmg: 60, effect: 'draw1', desc: 'Pioche 1 carte.' }
    ] },
  { id: 'aq_medusalis', kind: 'Creature', element: 'Aqua', name: 'Medusalis', stage: 0, evolvesFrom: null, hp: 60, stars: 2, retreat: 1, shape: 'jellyfish',
    lore: 'Méduse translucide dont les ombrelles scintillent dans l’abysse.',
    attacks: [
      { name: 'Voile Toxique', cost: 1, dmg: 20, effect: 'paralyze', desc: 'Peut étourdir la cible.' },
      { name: 'Pulsation Marine', cost: 2, dmg: 40, effect: null, desc: 'Onde de choc liquide.' }
    ] },
  { id: 'aq_squalus', kind: 'Creature', element: 'Aqua', name: 'Squalus', stage: 0, evolvesFrom: null, hp: 90, stars: 3, retreat: 2, shape: 'shark',
    lore: 'Requin des profondeurs qui flaire le moindre tremblement de l’eau.',
    attacks: [
      { name: 'Morsure Abyssale', cost: 2, dmg: 50, effect: null, desc: 'Mâchoires d’acier.' },
      { name: 'Frénésie Sanguinaire', cost: 3, dmg: 70, effect: null, desc: 'Assaut sans retenue.' }
    ] },
  { id: 'aq_octopina', kind: 'Creature', element: 'Aqua', name: 'Octopina', stage: 0, evolvesFrom: null, hp: 75, stars: 2, retreat: 2, shape: 'octopus',
    lore: 'Pieuvre rusée qui se dérobe dans un nuage d’encre.',
    attacks: [
      { name: 'Encre Noire', cost: 1, dmg: 20, effect: 'shield', desc: 'Réduit de 20 les dégâts subis.' },
      { name: 'Étreinte Tentaculaire', cost: 3, dmg: 55, effect: 'draw1', desc: 'Pioche 1 carte.' }
    ] },
  { id: 'fu_felitonus', kind: 'Creature', element: 'Fulmen', name: 'Felitonus', stage: 0, evolvesFrom: null, hp: 70, stars: 2, retreat: 0, shape: 'thundercat',
    lore: 'Félin d’orage dont chaque bond laisse une traînée d’étincelles.',
    attacks: [
      { name: 'Griffe Ionique', cost: 1, dmg: 25, effect: null, desc: 'Coup de patte électrisé.' },
      { name: 'Rugissement Foudre', cost: 2, dmg: 45, effect: 'paralyze', desc: 'Peut étourdir la cible.' }
    ] },
  { id: 'fu_ovibolt', kind: 'Creature', element: 'Fulmen', name: 'Ovibolt', stage: 0, evolvesFrom: null, hp: 50, stars: 1, retreat: 1, shape: 'sheep',
    lore: 'Agneau à la laine chargée d’électricité statique.',
    attacks: [
      { name: 'Laine Statique', cost: 1, dmg: 15, effect: 'shield', desc: 'Réduit de 20 les dégâts subis.' },
      { name: 'Éclair Doux', cost: 2, dmg: 30, effect: null, desc: 'Petite décharge.' }
    ] },
  { id: 'fu_ovifulgur', kind: 'Creature', element: 'Fulmen', name: 'Ovifulgur', stage: 1, evolvesFrom: 'Ovibolt', hp: 90, stars: 3, retreat: 2, shape: 'ram',
    lore: 'Bélier majestueux, ses cornes spiralées crépitent d’orages.',
    attacks: [
      { name: 'Pelage Électrique', cost: 2, dmg: 45, effect: 'shield', desc: 'Réduit de 20 les dégâts subis.' },
      { name: 'Tonnerre Laineux', cost: 3, dmg: 70, effect: 'paralyze', desc: 'Peut étourdir la cible.' }
    ] },
  { id: 'um_vespertilio', kind: 'Creature', element: 'Umbra', name: 'Vespertilio', stage: 0, evolvesFrom: null, hp: 55, stars: 1, retreat: 0, shape: 'bat',
    lore: 'Chauve-souris des catacombes, chasseuse silencieuse du crépuscule.',
    attacks: [
      { name: 'Ultrason', cost: 1, dmg: 20, effect: null, desc: 'Cri strident.' },
      { name: 'Morsure Crépuscule', cost: 2, dmg: 30, effect: 'heal20', desc: 'Soigne 20 PV.' }
    ] },
  { id: 'um_serpentumbra', kind: 'Creature', element: 'Umbra', name: 'Serpentumbra', stage: 0, evolvesFrom: null, hp: 70, stars: 2, retreat: 1, shape: 'nightsnake',
    lore: 'Serpent d’ombre glissant sans bruit entre les colonnes.',
    attacks: [
      { name: 'Venin Nocturne', cost: 1, dmg: 25, effect: null, desc: 'Crochets venimeux.' },
      { name: 'Étreinte d’Ombre', cost: 2, dmg: 40, effect: 'paralyze', desc: 'Peut étourdir la cible.' }
    ] },
  { id: 'um_sphinxus', kind: 'Creature', element: 'Umbra', name: 'Sphinxus', stage: 0, evolvesFrom: null, hp: 100, stars: 3, retreat: 2, shape: 'sphinx',
    lore: 'Gardien des énigmes, il ne laisse passer que les esprits subtils.',
    attacks: [
      { name: 'Énigme Fatale', cost: 2, dmg: 50, effect: 'draw1', desc: 'Pioche 1 carte.' },
      { name: 'Jugement Ancien', cost: 3, dmg: 70, effect: 'heal20', desc: 'Frappe et soigne 20 PV.' }
    ] }
);

/* Ordre du bestiaire : énergies, créatures par élément, puis dresseurs et pièges ; numérotation continue */
(function finalizeCatalog() {
  const KIND = { Energie: 0, Creature: 1, Stratageme: 2 };
  const EL = ['Ignis', 'Natura', 'Aqua', 'Fulmen', 'Umbra'];
  const sorted = CARD_CATALOG.map((c, i) => ({ c, i })).sort((a, b) =>
    (KIND[a.c.kind] - KIND[b.c.kind]) ||
    (a.c.kind === 'Creature' ? EL.indexOf(a.c.element) - EL.indexOf(b.c.element) : 0) ||
    (a.i - b.i)
  );
  CARD_CATALOG.length = 0;
  sorted.forEach((o, k) => { o.c.num = k + 1; CARD_CATALOG.push(o.c); });
})();

const CARD_MAP = Object.fromEntries(CARD_CATALOG.map(c => [c.id, c]));
