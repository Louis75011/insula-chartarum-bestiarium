# Insula Chartarum : Bestiarium TCG

Jeu d'exploration et de duels de cartes en HD-2D, jouable directement dans le navigateur. On parcourt **Insula Prima**, on visite laboratoire, centre médical, maison, négoce, clubs et palestre, on rassemble un deck de 30 cartes, puis on embarque au port vers l'**Archipel des Anciens** (Insula Ultima).

**Jouer en ligne : https://insula-chartarum-bestiarium.vercel.app**

## Le principe

- **Deux mondes** : Insula Prima (douze bâtiments, un fleuve à trois ponts, un port) et Insula Ultima (quatre gardiens, quatre Élites, un Empereur). Le port reste fermé tant que le Champion de la Citadelle n'est pas sacré ; trois navires y attendent.
- **67 cartes** : 5 Énergies, 53 créatures en cinq éléments (Ignis, Natura, Aqua, Fulmen, Umbra) avec évolutions, et 9 stratagèmes (objets, dresseurs, pièges face verso). Chaque créature a sa propre silhouette, son visage et sa palette.
- **Duels** au tour par tour : 3 cartes Récompenses (4 contre les boss), Faiblesse ×2, Résistance -20, évolutions, retraite, pièges.
- **Aucune perte** : une défaite ne coûte jamais ni carte ni denier. Chaque victoire rapporte des Deniers, de l'expérience et **une carte** tirée du deck adverse. On peut rejouer le même duelliste autant de fois qu'on veut (revanche : moins de Deniers, mais l'expérience et la carte restent).
- **31 duellistes** : dresseurs de plein air, disciples et maîtres des trois clubs, palestre, citadelle, gardiens et Élites du second monde.
- **Négoce** : boosters scellés, vitrine de cartes à l'unité renouvelée après chaque duel, rachat des doublons. Les Deniers viennent des duels et, en petite quantité, des pas.
- **Pancartes** devant chaque bâtiment, qui disent qui l'habite et quels duellistes y attendent.
- **Musique générative** : treize thèmes (titre, île, laboratoire, clinique, maison, négoce, clubs, citadelle, église, port, duel, boss, archipel) de deux à trois minutes, sans aucun fichier audio.
- **Invocation !** : un bref cercle d'invocation salue l'entrée en jeu d'une créature de Stade II (un clic, Entrée ou A le passe).
- Église Sainte-Marie, ouverte dès le début : curé en soutane, bénédiction et socle de sauvegarde au crucifix.
- Sauvegarde dans le navigateur.

## Commandes

| Action | Clavier | Manette | Tactile |
|---|---|---|---|
| Marcher | ZQSD, WASD ou flèches | stick gauche ou croix | pavé à l'écran, ou toucher le sol |
| Interagir (porte, panneau, personnage) | Espace ou Entrée | A | bouton OK |
| Menu de jeu (deck, bestiaire, profil, sauvegarde) | M | Y ou Select | bouton MENU |
| Pause et réglages | Échap | Start | bouton ⏸ (Réglages à l'écran titre) |
| Changer d'onglet du menu | souris | LB / RB | toucher |
| Naviguer dans les fenêtres et le duel | flèches | croix ou stick | toucher |
| Fermer une fenêtre | Échap | B | bouton Fermer |
| Plein écran | F | - | bouton ⛶ |

## Pause et réglages

Le menu de pause, commun aux jeux de la salle, fige le monde et le duel (adversaire compris). On y règle la musique, les bruitages et la difficulté, on revoit les commandes, on revient au titre ou à la salle de jeux. La progression est enregistrée en quittant ; un duel en cours ne l'est pas.

La difficulté ne change que le jeu de l'adversaire en duel : en **Facile** il frappe souvent avec sa technique la plus faible et oublie ses dresseurs ; en **Normal** il choisit la plus forte et joue au plus un piège ou un soin par tour ; en **Difficile** il cherche le K.O., emploie tous ses dresseurs utiles et prépare son banc.

## Installer comme une application

Le jeu est une application web progressive (PWA) : il s'installe et fonctionne ensuite hors ligne.

- **Ordinateur** (Chrome, Edge) : icône d'installation dans la barre d'adresse.
- **iPhone** (Safari) : Partager puis « Sur l'écran d'accueil ».
- **Android** (Chrome) : menu ⋮ puis « Installer l'application ».

## Lancer en local

Aucune dépendance pour jouer, aucune étape de compilation.

```bash
git clone https://github.com/Louis75011/insula-chartarum-bestiarium.git
cd insula-chartarum-bestiarium
python3 -m http.server 8080
# puis ouvrir http://localhost:8080
```

## Structure

```
index.html              la page : écrans, fenêtres (pancarte, dialogue, négoce, menu), plateau de duel
css/tailwind.css        feuille Tailwind compilée (aucun CDN)
js/socle.js             menu de pause et de réglages commun aux jeux de la salle
js/cards-data.js        éléments et catalogue des 67 cartes
js/cardart.js           dessin de chaque créature (têtes, corps, palettes, effets)
js/cards-render.js      rendu des cartes sur canvas
js/audio.js             musique générative et bruitages (Web Audio)
js/maps.js              cartes, bâtiments, pancartes, personnages et decks
js/game.js              exploration, déplacement, rendu de l'île, progression
js/duel.js              moteur de duel
js/shop.js              négoce
js/ui.js                fenêtres, menu, profil et quêtes
js/deckeditor.js        éditeur de deck et bestiaire
js/pad.js               manette et navigation au clavier dans les fenêtres
js/extras.js            plein écran, version, service worker, démarrage
sw.js                   service worker (réseau d'abord, cache en secours)
manifest.webmanifest    PWA
vercel.json             en-têtes
```

Pour modifier les styles Tailwind, recompiler la feuille :

```bash
npx tailwindcss@3 -i in.css -o css/tailwind.css --minify
```

(avec un `in.css` contenant les trois directives `@tailwind`, et `content` pointant sur `index.html` et `js/*.js`). Aucune classe ne doit être construite par concaténation de chaînes.

## Déploiement

Site statique, aucun réglage : importer le dépôt dans Vercel (« Import Git Repository », puis « Deploy »). Chaque `git push` sur `main` redéploie. Pour forcer une mise à jour chez les joueurs, incrémenter `APP_VERSION` dans `js/extras.js` et `VERSION` dans `sw.js`.

## Pistes d'évolution

- Un troisième monde derrière l'Archipel, annoncé par le Capitaine Nauta.
- Échanges de cartes et duels à deux.
- Quêtes secondaires et maison aujourd'hui close (Domus Corvi).

## Licence

MIT, voir [LICENSE](LICENSE).
