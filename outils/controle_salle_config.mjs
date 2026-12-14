/* Insula Chartarum: game-specific part of controle_salle.mjs. */
export default {
  url: '/',
  storage: { 'salle_guide_insula-chartarum-bestiarium': JSON.stringify({ exploration: 1, duel: 1 }) },
  ready: (page) => page.waitForFunction(() => window.__insula && typeof Pad !== 'undefined' && !document.getElementById('title-screen').classList.contains('hidden'), null, { timeout: 8000 }).then(() => true).catch(() => false),
  // The pad cursor is the real keyboard focus inside the open window.
  focusId: () => { const el = document.activeElement; return el && el !== document.body && el.closest('#title-screen') ? (el.id || el.textContent.trim().slice(0, 24)) : ''; },
  target: '⚔️ Nouvelle Aventure',
  targetEffectLabel: 'l\'aventure commence (l\'écran titre disparaît)',
  targetEffect: () => document.getElementById('title-screen').classList.contains('hidden'),
  states: [
    { name: 'titre', pauseSelectors: ['#title-screen button[title^="Pause"]'], enter: async () => {} },
    { name: 'titre (téléphone 390x844)', viewport: { width: 390, height: 844 }, pauseSelectors: ['#title-screen button[title^="Pause"]'], enter: async () => {} },
    {
      name: 'exploration',
      pauseSelectors: ['#btn-pause'],
      enter: async (page) => { await page.evaluate(() => Game.startNewGame()); await page.waitForTimeout(800); },
      extra: async (page, t) => {
        // Walking: the stick of the second pad alone (the first is idle) must reach the game's input.
        await t.plug(page, true, true);
        await page.evaluate(() => { window.__pads[1].axes[0] = 1; });
        await page.waitForTimeout(500);
        const walk = await page.evaluate(() => Input.pad.x);
        await page.evaluate(() => { window.__pads[1].axes[0] = 0; });
        await page.waitForTimeout(300);
        t.check('exploration : le stick de la manette 2 fait marcher le héros (puis relâché)', walk === 1 && (await page.evaluate(() => Input.pad.x)) === 0, String(walk));
        // Start used to be swallowed (or used to close the game menu) over a window: it must open the pause.
        await page.evaluate(() => UI.openMainMenu('deck'));
        await page.waitForTimeout(400);
        await t.plug(page, true, true);
        await t.press(page, 0, t.START);
        await page.waitForTimeout(400);
        t.check('exploration, menu du jeu ouvert : Start ouvre quand même le menu Pause', await t.salleOpen(page));
        await t.press(page, 0, t.START);
        await page.waitForTimeout(300);
        // Y closes the game menu, still.
        t.check('exploration, menu du jeu ouvert : la pause refermée, le menu du jeu est encore là', await page.evaluate(() => UI.isModalOpen()));
        await t.press(page, 1, 3);
        await page.waitForTimeout(300);
        t.check('exploration : Y (manette 2) referme le menu du jeu', await page.evaluate(() => !UI.isModalOpen()));
      }
    }
  ]
};
