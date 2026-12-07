const Duel = (() => {
  let d = null;
  const $ = id => document.getElementById(id);
  const level = () => (window.Salle ? Salle.difficulty() : 'normal');
  const SUMMON_MS = 1100;

  function buildDeckObjects(cardIds) {
    return cardIds.map((id, idx) => ({
      uid: `${id}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      ...CARD_MAP[id]
    }));
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function createCreatureSlot(card) {
    return {
      card,
      currentHp: card.hp,
      maxHp: card.hp,
      energies: [],
      shield: 0,
      paralyzed: false,
      summonedTurn: 0
    };
  }

  function initSide(deckIds, prizeCount) {
    let deck = shuffle(buildDeckObjects(deckIds));
    let hand = [];
    for (let i = 0; i < 5; i++) hand.push(deck.pop());
    if (!hand.some(c => c.kind === 'Creature' && c.stage === 0)) {
      const basicIdx = deck.findIndex(c => c.kind === 'Creature' && c.stage === 0);
      if (basicIdx !== -1) {
        const [basicCard] = deck.splice(basicIdx, 1);
        deck.unshift(hand.pop());
        hand.push(basicCard);
      }
    }

    const prizes = [];
    for (let i = 0; i < prizeCount; i++) prizes.push(deck.pop());

    const firstBasicIdx = hand.findIndex(c => c.kind === 'Creature' && c.stage === 0);
    const active = firstBasicIdx !== -1 ? createCreatureSlot(hand.splice(firstBasicIdx, 1)[0]) : null;
    const bench = [];
    while (bench.length < 3) {
      const bIdx = hand.findIndex(c => c.kind === 'Creature' && c.stage === 0);
      if (bIdx === -1) break;
      bench.push(createCreatureSlot(hand.splice(bIdx, 1)[0]));
    }

    return { deck, hand, prizes, active, bench, trap: null };
  }

  /* Duel timers only advance from the game loop, so the pause menu freezes them.
     They belong to the current duel and die with it. */
  function later(fn, ms) {
    const timer = { left: ms / 1000, fn };
    d.timers.push(timer);
    return timer;
  }
  function tick(dt) {
    if (!d) return;
    const duel = d;
    for (const timer of [...duel.timers]) {
      if (d !== duel) return;
      timer.left -= dt;
      if (timer.left > 0) continue;
      const i = duel.timers.indexOf(timer);
      if (i === -1) continue;
      duel.timers.splice(i, 1);
      timer.fn();
    }
  }

  /* Short "Invocation !" flourish when a Stage II creature enters play. One press skips it. */
  const flourishing = () => !!(d && d.summon);
  function showSummon(name, byOpponent) {
    const box = $('summon-fx');
    if (!byOpponent) d.summons++;
    $('summon-name').textContent = byOpponent ? `${name} répond à l’appel adverse` : `${name} répond à votre appel`;
    if (d.summon) d.timers.splice(d.timers.indexOf(d.summon), 1);
    box.classList.add('hidden');
    void box.offsetWidth; // restart the CSS animations
    box.classList.remove('hidden');
    AudioEngine.SFX.summon();
    d.summon = later(endSummon, SUMMON_MS);
  }
  function endSummon() {
    $('summon-fx').classList.add('hidden');
    if (!d || !d.summon) return;
    const i = d.timers.indexOf(d.summon);
    if (i !== -1) d.timers.splice(i, 1);
    d.summon = null;
    const next = d.afterSummon;
    d.afterSummon = null;
    if (next) next();
  }

  /* Same evolution rule for the player and the opponent: damage taken is kept, 20 HP are healed. */
  function evolve(slot, card) {
    const dmgTaken = slot.maxHp - slot.currentHp;
    slot.card = card;
    slot.maxHp = card.hp;
    slot.currentHp = Math.min(card.hp, Math.max(20, card.hp - dmgTaken + 20));
    slot.summonedTurn = d.turn;
  }

  function startDuel(npc) {
    const playerState = Game.getState();
    const prizeCount = npc.prizes || 3;
    d = {
      npc,
      turn: 1,
      isPlayerTurn: true,
      energyAttachedThisTurn: false,
      player: initSide(playerState.deck, prizeCount),
      opp: initSide(DECK_PRESETS[npc.deckId], prizeCount),
      logs: [],
      busy: false,
      timers: [],
      summon: null,
      afterSummon: null,
      parkedFocus: null,
      level: null,   // easiest level the opponent played at (records)
      summons: 0     // Stage II summons by the player (records)
    };

    document.getElementById('duel-screen').classList.remove('hidden');
    document.getElementById('duel-opp-name').textContent = npc.name;
    AudioEngine.setBGM(npc.isBoss ? 'boss' : 'duel');
    AudioEngine.SFX.draw();
    log(`Le duel contre ${npc.name} commence ! (${prizeCount} Récompenses)`);
    renderDuel();
    Guide.first('duel');
  }

  function log(msg) {
    if (!d) return;
    d.logs.unshift(msg);
    if (d.logs.length > 35) d.logs.pop();
    const banner = document.getElementById('duel-status-banner');
    if (banner) banner.textContent = msg;
  }

  function renderCreatureCardHTML(slot, isActive) {
    if (!slot) {
      return `<div class="w-24 h-32 rounded-xl border border-dashed border-stone-700 flex items-center justify-center text-[10px] text-stone-500">Vide</div>`;
    }
    const c = slot.card;
    const hpPct = Math.max(0, Math.round((slot.currentHp / slot.maxHp) * 100));
    const url = CardRenderer.getCardDataURL(c.id);
    const sizeCls = isActive ? 'w-28 sm:w-32' : 'w-20 sm:w-24';

    return `
      <div class="relative ${sizeCls} rounded-xl bg-stone-950 border ${isActive ? 'border-amber-400 shadow-lg shadow-amber-950/60' : 'border-stone-600'} p-1 flex flex-col items-center">
        <img src="${url}" alt="${c.name}" class="w-full h-auto rounded-lg">
        <div class="w-full mt-1 bg-stone-800 h-2 rounded-full overflow-hidden">
          <div class="h-full ${hpPct > 50 ? 'bg-emerald-500' : hpPct > 25 ? 'bg-amber-400' : 'bg-red-500'}" style="width:${hpPct}%"></div>
        </div>
        <div class="w-full flex items-center justify-between text-[10px] mt-0.5 px-0.5">
          <span class="font-bold text-stone-200">${slot.currentHp}/${slot.maxHp}</span>
          <span>${slot.energies.map(e => ELEMENTS[e].icon).join('')}</span>
        </div>
        ${slot.shield > 0 ? `<span class="absolute top-1 left-1 px-1 rounded bg-sky-900/90 text-[9px] text-sky-200 border border-sky-400">🛡️-${slot.shield}</span>` : ''}
        ${slot.paralyzed ? `<span class="absolute top-1 right-1 px-1 rounded bg-yellow-900/90 text-[9px] text-yellow-200 border border-yellow-400">⚡Étourdi</span>` : ''}
      </div>
    `;
  }

  function focusKeyOf(el) {
    if (!el || !$('duel-screen').contains(el)) return null;
    for (const group of ['player-hand-row', 'duel-attacks-panel']) {
      const index = [...$(group).querySelectorAll('button')].indexOf(el);
      if (index !== -1) return { group, index };
    }
    return el.id ? { id: el.id } : null;
  }

  function restoreFocus(before) {
    let key = before;
    if (before && before.id === 'btn-end-turn' && d.parkedFocus) key = d.parkedFocus;
    d.parkedFocus = null;
    if (!key) return;
    const list = key.group ? [...$(key.group).querySelectorAll('button')] : [];
    let target = key.group ? list[Math.min(key.index, list.length - 1)] : $(key.id);
    if (!target || target.disabled) {
      const waiting = !d.isPlayerTurn || d.busy;
      const other = list.find(el => !el.disabled);
      if (waiting && key.group) d.parkedFocus = key;
      target = !waiting && other ? other : $('btn-end-turn');
    }
    target.focus({ preventScroll: true });
  }

  function renderDuel() {
    if (!d) return;
    const focused = focusKeyOf(document.activeElement);

    document.getElementById('duel-turn-badge').textContent = `Tour ${d.turn} - ${d.isPlayerTurn ? 'À vous' : 'Adversaire'}`;
    const enInd = document.getElementById('duel-energy-indicator');
    enInd.textContent = d.energyAttachedThisTurn ? '💎 Énergie : Posée ce tour' : '💎 Énergie : Disponible';
    enInd.className = d.energyAttachedThisTurn
      ? 'px-2 py-0.5 rounded bg-stone-900 border border-stone-700 text-stone-400'
      : 'px-2 py-0.5 rounded bg-sky-950 border border-sky-500 text-sky-200 font-semibold';

    document.getElementById('opp-prizes').innerHTML = d.opp.prizes.map(() =>
      `<span class="w-3.5 h-5 rounded-sm bg-gradient-to-b from-amber-400 to-amber-700 border border-yellow-200 inline-block"></span>`
    ).join('');
    document.getElementById('player-prizes').innerHTML = d.player.prizes.map(() =>
      `<span class="w-3.5 h-5 rounded-sm bg-gradient-to-b from-amber-400 to-amber-700 border border-yellow-200 inline-block"></span>`
    ).join('');
    document.getElementById('opp-counts').textContent = `${d.opp.hand.length} / ${d.opp.deck.length}`;
    document.getElementById('player-deck-count').textContent = d.player.deck.length;

    document.getElementById('opp-trap-slot').innerHTML = d.opp.trap
      ? `<img src="${CardRenderer.getCardDataURL('trap_speculum', true, true)}" class="w-11 h-14 rounded shadow">`
      : `<span>Piège</span>`;
    document.getElementById('player-trap-slot').innerHTML = d.player.trap
      ? `<div title="${d.player.trap.name}: ${d.player.trap.desc}" class="text-center">
           <div class="text-purple-300 font-bold text-[10px]">⛨ Verso</div>
           <div class="text-[9px] text-amber-200 truncate w-14">${d.player.trap.name}</div>
         </div>`
      : `<span>Zone Piège</span>`;

    document.getElementById('opp-active-slot').innerHTML = renderCreatureCardHTML(d.opp.active, true);
    document.getElementById('player-active-slot').innerHTML = renderCreatureCardHTML(d.player.active, true);

    document.getElementById('opp-bench-slots').innerHTML = [0, 1, 2].map(i => renderCreatureCardHTML(d.opp.bench[i], false)).join('');
    document.getElementById('player-bench-slots').innerHTML = [0, 1, 2].map(i => renderCreatureCardHTML(d.player.bench[i], false)).join('');

    const handRow = document.getElementById('player-hand-row');
    handRow.innerHTML = d.player.hand.map((card, idx) => {
      const url = CardRenderer.getCardDataURL(card.id);
      return `
        <button onclick="Duel.playHandCard(${idx})" ${!d.isPlayerTurn || d.busy ? 'disabled' : ''}
          class="shrink-0 w-20 sm:w-24 rounded-lg border border-amber-500/50 hover:border-yellow-300 hover:-translate-y-1 transition-all bg-stone-950 p-0.5 shadow-md"
          title="${card.name} - ${card.desc || ''}">
          <img src="${url}" alt="${card.name}" class="w-full h-auto rounded">
        </button>
      `;
    }).join('');

    const atkPanel = document.getElementById('duel-attacks-panel');
    const active = d.player.active;
    if (active && active.card.attacks) {
      atkPanel.innerHTML = active.card.attacks.map((atk, idx) => {
        const hasEnoughEnergy = active.energies.length >= atk.cost;
        const canAttack = d.isPlayerTurn && !d.busy && hasEnoughEnergy && !active.paralyzed;
        return `
          <button onclick="Duel.playerAttack(${idx})" ${!canAttack ? 'disabled' : ''}
            class="w-full text-left p-2.5 rounded-xl border ${canAttack ? 'hd-btn-primary' : 'bg-stone-900/70 border-stone-700 text-stone-400'}">
            <div class="flex items-center justify-between font-bold text-xs sm:text-sm">
              <span>${'💎'.repeat(atk.cost)} ${atk.name}</span>
              <span class="text-yellow-200">${atk.dmg} DMG</span>
            </div>
            <p class="text-[11px] opacity-90 mt-0.5">${atk.desc}</p>
          </button>
        `;
      }).join('');
    } else {
      atkPanel.innerHTML = `<div class="text-xs text-stone-400">Aucune créature Active.</div>`;
    }

    const btnRetreat = document.getElementById('btn-retreat');
    if (btnRetreat && active) {
      const cost = active.card.retreat || 0;
      btnRetreat.textContent = `🔄 Retraite (${cost}💎)`;
      btnRetreat.disabled = !d.isPlayerTurn || d.busy || d.player.bench.length === 0 || active.energies.length < cost || active.paralyzed;
    }

    document.getElementById('duel-log').innerHTML = d.logs.map(l => `<div class="border-b border-stone-800/70 pb-1">• ${l}</div>`).join('');
    restoreFocus(focused);
  }

  const canAct = () => !!d && d.isPlayerTurn && !d.busy && !d.summon;

  function playHandCard(handIdx) {
    if (!canAct()) return;
    const card = d.player.hand[handIdx];
    if (!card) return;

    if (card.kind === 'Energie') {
      if (d.energyAttachedThisTurn) { UI.toast('Vous avez déjà attaché une Énergie ce tour.'); return; }
      if (!d.player.active) return;
      d.player.active.energies.push(card.element);
      d.player.hand.splice(handIdx, 1);
      d.energyAttachedThisTurn = true;
      AudioEngine.SFX.energy();
      log(`Vous attachez ${card.name} à ${d.player.active.card.name}.`);
      renderDuel();
      return;
    }

    if (card.kind === 'Creature' && card.stage === 0) {
      if (d.player.bench.length >= 3) { UI.toast('Votre Banc est plein (3 créatures maximum).'); return; }
      const slot = createCreatureSlot(card);
      slot.summonedTurn = d.turn;
      d.player.bench.push(slot);
      d.player.hand.splice(handIdx, 1);
      AudioEngine.SFX.draw();
      log(`Vous placez ${card.name} sur votre Banc.`);
      renderDuel();
      return;
    }

    if (card.kind === 'Creature' && card.stage > 0) {
      const allSlots = [d.player.active, ...d.player.bench].filter(Boolean);
      const targetSlot = allSlots.find(s => s.card.name === card.evolvesFrom && s.summonedTurn < d.turn);
      if (!targetSlot) {
        UI.toast(`Requiert « ${card.evolvesFrom} » en jeu depuis au moins 1 tour !`);
        return;
      }
      const oldName = targetSlot.card.name;
      evolve(targetSlot, card);
      d.player.hand.splice(handIdx, 1);
      AudioEngine.SFX.evolve();
      log(`✨ Évolution ! ${oldName} évolue en ${card.name} !`);
      renderDuel();
      if (card.stage === 2) showSummon(card.name, false);
      return;
    }

    if (card.kind === 'Stratageme') {
      if (card.subType === 'Piege') {
        if (d.player.trap) { UI.toast('Vous avez déjà un Piège posé face verso !'); return; }
        d.player.trap = card;
        d.player.hand.splice(handIdx, 1);
        AudioEngine.SFX.trap();
        log(`⛨ Vous posez une carte Piège face verso dans votre zone tactique.`);
        renderDuel();
        return;
      }

      d.player.hand.splice(handIdx, 1);
      AudioEngine.SFX.energy();
      if (card.effect === 'heal40' || card.effect === 'heal70') {
        const amt = card.effect === 'heal40' ? 40 : 70;
        if (d.player.active) {
          d.player.active.currentHp = Math.min(d.player.active.maxHp, d.player.active.currentHp + amt);
          log(`🧪 ${card.name} restaure ${amt} PV à ${d.player.active.card.name} !`);
        }
      } else if (card.effect === 'draw2') {
        drawCards(d.player, 2);
        log(`📜 ${card.name} : vous piochez 2 cartes.`);
      } else if (card.effect === 'summonBasic') {
        const idx = d.player.deck.findIndex(c => c.kind === 'Creature' && c.stage === 0);
        if (idx !== -1) {
          const [found] = d.player.deck.splice(idx, 1);
          d.player.hand.push(found);
          log(`📯 ${card.name} ajoute ${found.name} à votre main !`);
        } else {
          log(`📯 Aucune créature de Base restante dans le deck.`);
        }
      } else if (card.effect === 'freeSwitch') {
        if (d.player.bench.length > 0) {
          const next = d.player.bench.shift();
          d.player.bench.push(d.player.active);
          d.player.active = next;
          log(`🔄 ${card.name} : ${next.card.name} passe en Actif !`);
        }
      }
      renderDuel();
    }
  }

  function retreatActive() {
    if (!canAct() || !d.player.active || d.player.bench.length === 0) return;
    const cost = d.player.active.card.retreat || 0;
    if (d.player.active.energies.length < cost) return;
    d.player.active.energies.splice(0, cost);
    const incoming = d.player.bench.shift();
    d.player.bench.push(d.player.active);
    d.player.active = incoming;
    AudioEngine.SFX.draw();
    log(`🔄 Retraite effectuée : ${incoming.card.name} entre au combat !`);
    renderDuel();
  }

  function drawCards(side, count) {
    for (let i = 0; i < count; i++) {
      if (side.deck.length > 0) side.hand.push(side.deck.pop());
    }
  }

  /* Damage before shield and traps. */
  function computeDamage(atkSlot, defSlot, atk) {
    let dmg = atk.dmg;
    const defEl = ELEMENTS[defSlot.card.element];
    const weak = defEl.weak === atkSlot.card.element;
    const resist = defEl.res === atkSlot.card.element;
    if (atkSlot.energies.filter(e => e === atkSlot.card.element).length >= 2) dmg += 10;
    if (weak) dmg *= 2;
    if (resist) dmg = Math.max(10, dmg - 20);
    return { dmg, weak, resist };
  }

  function executeAttack(attackerSide, defenderSide, atk) {
    const atkSlot = attackerSide.active;
    const defSlot = defenderSide.active;
    if (!atkSlot || !defSlot) return;

    const hit = computeDamage(atkSlot, defSlot, atk);
    let dmg = hit.dmg;
    let effectivenessNote = '';
    let cancelled = false;

    if (hit.weak) {
      effectivenessNote = ' (Super efficace ×2 !)';
      AudioEngine.SFX.superEffective();
    } else {
      AudioEngine.SFX.attack();
    }
    if (hit.resist) effectivenessNote += ' (Résistance -20)';

    const shield = defSlot.shield;
    dmg = Math.max(0, dmg - shield);

    // Déclenchement Piège face verso
    if (defenderSide.trap) {
      const trap = defenderSide.trap;
      defenderSide.trap = null;
      AudioEngine.SFX.trap();
      if (trap.trapEffect === 'reflect35') {
        atkSlot.currentHp = Math.max(0, atkSlot.currentHp - 35);
        log(`⛨ PIÈGE ACTIVÉ : ${trap.name} renvoie 35 dégâts à ${atkSlot.card.name} !`);
      } else if (trap.trapEffect === 'reduce40') {
        dmg = Math.max(0, dmg - 40);
        log(`⛨ PIÈGE ACTIVÉ : ${trap.name} absorbe 40 dégâts !`);
      } else if (trap.trapEffect === 'negate') {
        cancelled = true;
        log(`⛨ PIÈGE ACTIVÉ : ${trap.name} annule totalement l’attaque !`);
      } else if (trap.trapEffect === 'negateAndDraw') {
        cancelled = true;
        drawCards(defenderSide, 1);
        log(`⛨ PIÈGE ACTIVÉ : ${trap.name} annule l’attaque et fait piocher 1 carte !`);
      }
    }

    // A cancelled attack does nothing at all: no damage and no effect.
    if (cancelled) {
      log(`${atkSlot.card.name} utilise ${atk.name} : l’attaque est sans effet.`);
      checkKnockouts();
      return;
    }
    if (shield > 0) defSlot.shield = 0;

    defSlot.currentHp = Math.max(0, defSlot.currentHp - dmg);
    log(`${atkSlot.card.name} utilise ${atk.name} → ${dmg} dégâts${effectivenessNote} !`);

    if (atk.effect === 'burn') {
      defSlot.currentHp = Math.max(0, defSlot.currentHp - 10);
      log(`🔥 La brûlure inflige 10 dégâts supplémentaires !`);
    } else if (atk.effect === 'heal20' || atk.effect === 'heal30') {
      const h = atk.effect === 'heal20' ? 20 : 30;
      atkSlot.currentHp = Math.min(atkSlot.maxHp, atkSlot.currentHp + h);
    } else if (atk.effect === 'shield') {
      atkSlot.shield = 20;
    } else if (atk.effect === 'draw1') {
      drawCards(attackerSide, 1);
    } else if (atk.effect === 'bench10') {
      defenderSide.bench.forEach(b => b.currentHp = Math.max(0, b.currentHp - 10));
    } else if (atk.effect === 'paralyze' && Math.random() < 0.5) {
      defSlot.paralyzed = true;
      log(`⚡ ${defSlot.card.name} est étourdi pour son prochain tour !`);
    }

    checkKnockouts();
  }

  /* Removes the creatures of `side` at 0 HP, bench included. Returns true if the duel ended. */
  function resolveKnockouts(side, taker, isOpp) {
    const down = side.bench.filter(s => s.currentHp <= 0);
    side.bench = side.bench.filter(s => s.currentHp > 0);
    if (side.active && side.active.currentHp <= 0) { down.unshift(side.active); side.active = null; }
    if (!down.length) return false;

    for (const slot of down) {
      log(isOpp
        ? `💥 ${slot.card.name} adverse est K.O. ! Vous prenez 1 Carte Récompense !`
        : `💥 Votre ${slot.card.name} est K.O. ! ${d.npc.name} prend 1 Récompense.`);
      if (taker.prizes.length > 0) taker.hand.push(taker.prizes.pop());
      if (taker.prizes.length === 0) { finishDuel(isOpp); return true; }
    }
    if (!side.active) {
      if (!side.bench.length) { finishDuel(isOpp); return true; }
      side.active = side.bench.shift();
      log(isOpp ? `${d.npc.name} envoie ${side.active.card.name} en Actif.` : `Vous envoyez ${side.active.card.name} en première ligne.`);
    }
    return false;
  }

  function checkKnockouts() {
    if (!d) return;
    if (resolveKnockouts(d.opp, d.player, true)) return;
    resolveKnockouts(d.player, d.opp, false);
  }

  function playerAttack(atkIdx) {
    if (!canAct() || !d.player.active || d.player.active.paralyzed) return;
    const atk = d.player.active.card.attacks[atkIdx];
    if (!atk || d.player.active.energies.length < atk.cost) return;

    const duel = d;
    d.busy = true; // one attack per turn, also during the animation delay
    executeAttack(d.player, d.opp, atk);
    if (d === duel) {
      renderDuel();
      later(passTurn, 650);
    }
  }

  function endPlayerTurn() {
    if (!canAct()) return;
    passTurn();
  }

  function passTurn() {
    if (!d || !d.isPlayerTurn) return;
    if (d.player.active) d.player.active.paralyzed = false;
    d.isPlayerTurn = false;
    d.busy = false;
    renderDuel();
    later(runOpponentTurn, 650);
  }

  /* ---------- Opponent AI ----------
     facile: weak attacks, often forgets its trainers.
     normal: strongest attack, one trap or healing item per turn.
     difficile: aims for knock-outs, uses every useful trainer, powers up its bench. */
  function aiBench() {
    while (d.opp.bench.length < 3) {
      const bIdx = d.opp.hand.findIndex(c => c.kind === 'Creature' && c.stage === 0);
      if (bIdx === -1) break;
      const slot = createCreatureSlot(d.opp.hand.splice(bIdx, 1)[0]);
      slot.summonedTurn = d.turn;
      d.opp.bench.push(slot);
      log(`${d.npc.name} place ${slot.card.name} sur son Banc.`);
    }
  }

  /* Draw and search trainers, played before the bench is filled (difficile only). */
  function aiSupportTrainers() {
    for (let i = 0; i < d.opp.hand.length; i++) {
      const st = d.opp.hand[i];
      if (st.kind !== 'Stratageme') continue;
      if (st.effect === 'draw2' && d.opp.deck.length > 0) {
        d.opp.hand.splice(i, 1);
        drawCards(d.opp, 2);
        log(`📜 ${d.npc.name} joue ${st.name} et pioche 2 cartes.`);
        i = -1;
      } else if (st.effect === 'summonBasic' && d.opp.bench.length < 3 && !d.opp.hand.some(c => c.kind === 'Creature' && c.stage === 0)) {
        const found = d.opp.deck.findIndex(c => c.kind === 'Creature' && c.stage === 0);
        if (found === -1) continue;
        d.opp.hand.splice(i, 1);
        d.opp.hand.push(...d.opp.deck.splice(found, 1));
        log(`📯 ${d.npc.name} joue ${st.name} et appelle une créature.`);
        i = -1;
      }
    }
  }

  /* Tries to play the trainer at `idx`; returns false when it is not useful now. */
  function aiPlayTrainer(idx, lvl) {
    const st = d.opp.hand[idx];
    const act = d.opp.active;
    if (st.kind !== 'Stratageme') return false;
    if (st.subType === 'Piege') {
      if (d.opp.trap) return false;
      d.opp.hand.splice(idx, 1);
      d.opp.trap = st;
      log(`⛨ ${d.npc.name} pose une carte Piège face verso !`);
      return true;
    }
    if ((st.effect === 'heal40' || st.effect === 'heal70') && act && act.currentHp <= act.maxHp - 35) {
      d.opp.hand.splice(idx, 1);
      const h = st.effect === 'heal40' ? 40 : 70;
      act.currentHp = Math.min(act.maxHp, act.currentHp + h);
      log(`🧪 ${d.npc.name} utilise ${st.name} (+${h} PV) !`);
      return true;
    }
    if (st.effect === 'freeSwitch' && lvl === 'difficile' && act) {
      const ready = s => (s.card.attacks || []).some(a => s.energies.length >= a.cost);
      if (!act.paralyzed && ready(act)) return false;
      const next = d.opp.bench.findIndex(ready);
      if (next === -1) return false;
      d.opp.hand.splice(idx, 1);
      const [incoming] = d.opp.bench.splice(next, 1);
      act.paralyzed = false;
      d.opp.bench.push(act);
      d.opp.active = incoming;
      log(`🔄 ${d.npc.name} utilise ${st.name} : ${incoming.card.name} passe en Actif !`);
      return true;
    }
    return false;
  }

  function aiTrainers(lvl) {
    if (lvl === 'facile' && Math.random() < 0.6) return;
    for (let i = 0; i < d.opp.hand.length; i++) {
      if (!aiPlayTrainer(i, lvl)) continue;
      if (lvl !== 'difficile') return;
      i = -1;
    }
  }

  function aiAttachEnergy(lvl) {
    const enIdx = d.opp.hand.findIndex(c => c.kind === 'Energie');
    if (enIdx === -1 || !d.opp.active) return;
    const needs = s => s.energies.length < Math.max(0, ...(s.card.attacks || []).map(a => a.cost));
    let target = d.opp.active;
    if (lvl === 'difficile' && !needs(target)) target = d.opp.bench.find(needs) || target;
    const [en] = d.opp.hand.splice(enIdx, 1);
    target.energies.push(en.element);
    log(`${d.npc.name} attache ${en.name} à ${target.card.name}.`);
  }

  function aiScore(atk) {
    const me = d.opp.active, foe = d.player.active;
    if (!foe) return atk.dmg;
    const dmg = Math.max(0, computeDamage(me, foe, atk).dmg - foe.shield) + (atk.effect === 'burn' ? 10 : 0);
    let score = dmg;
    if (dmg >= foe.currentHp) score += 1000 - atk.cost;
    if (atk.effect === 'bench10') score += d.player.bench.reduce((sum, b) => sum + (b.currentHp <= 10 ? 200 : 10), 0);
    if (atk.effect === 'heal20' || atk.effect === 'heal30') score += Math.min(me.maxHp - me.currentHp, atk.effect === 'heal20' ? 20 : 30);
    if (atk.effect === 'shield' || atk.effect === 'paralyze') score += 15;
    if (atk.effect === 'draw1') score += 6;
    return score;
  }

  function aiChooseAttack(usable, lvl) {
    if (lvl === 'difficile') return [...usable].sort((a, b) => aiScore(b) - aiScore(a))[0];
    const byDamage = [...usable].sort((a, b) => b.dmg - a.dmg);
    if (lvl === 'facile' && Math.random() < 0.7) return byDamage[byDamage.length - 1];
    return byDamage[0];
  }

  function runOpponentTurn() {
    if (!d) return;
    const lvl = level();
    d.level = Records.easiest(d.level, lvl);
    drawCards(d.opp, 1);
    if (lvl === 'difficile') aiSupportTrainers();
    aiBench();

    let summoned = null;
    const oppSlots = [d.opp.active, ...d.opp.bench].filter(Boolean);
    for (let i = d.opp.hand.length - 1; i >= 0; i--) {
      const c = d.opp.hand[i];
      if (c.kind === 'Creature' && c.stage > 0) {
        const target = oppSlots.find(s => s.card.name === c.evolvesFrom && s.summonedTurn < d.turn);
        if (target) {
          d.opp.hand.splice(i, 1);
          const old = target.card.name;
          evolve(target, c);
          log(`✨ ${d.npc.name} fait évoluer ${old} en ${c.name} !`);
          if (c.stage === 2) summoned = c.name;
        }
      }
    }

    if (summoned) {
      // The opponent waits for the flourish before going on with its turn.
      renderDuel();
      d.afterSummon = () => finishOpponentTurn(lvl);
      showSummon(summoned, true);
    } else {
      finishOpponentTurn(lvl);
    }
  }

  function finishOpponentTurn(lvl) {
    if (!d) return;
    aiAttachEnergy(lvl);
    aiTrainers(lvl);

    if (d.opp.active && !d.opp.active.paralyzed) {
      const usable = (d.opp.active.card.attacks || []).filter(a => d.opp.active.energies.length >= a.cost);
      if (usable.length > 0) {
        executeAttack(d.opp, d.player, aiChooseAttack(usable, lvl));
      } else {
        log(`${d.npc.name} prépare ses énergies et termine son tour.`);
      }
    } else if (d.opp.active && d.opp.active.paralyzed) {
      log(`${d.opp.active.card.name} adverse est étourdi et ne peut pas attaquer !`);
      d.opp.active.paralyzed = false;
    }

    if (!d) return;
    d.turn++;
    d.isPlayerTurn = true;
    d.energyAttachedThisTurn = false;
    drawCards(d.player, 1);
    renderDuel();
  }

  function closeBoard() {
    d = null;
    $('summon-fx').classList.add('hidden');
    $('duel-screen').classList.add('hidden');
  }

  function finishDuel(playerWon, forfeited) {
    const npc = d.npc;
    const news = Records.duelEnded({
      result: playerWon ? 'win' : forfeited ? 'forfeit' : 'loss',
      level: d.level || level(),
      turns: d.turn,
      summons: d.summons
    });
    closeBoard();
    const st = Game.getState();
    AudioEngine.setBGM(Game.bgmNow());

    if (playerWon) {
      AudioEngine.SFX.victory();
      const r = Game.rewardFor(npc);
      st.gold += r.gold;
      st.wins++;
      st.defeatedNpcs[npc.id] = (st.defeatedNpcs[npc.id] || 0) + 1;

      // Une carte tirée du deck de l'adversaire à chaque victoire (revanche comprise)
      const pool = DECK_PRESETS[npc.deckId].filter(id => CARD_MAP[id].kind !== 'Energie');
      const wonCardId = pool[Math.floor(Math.random() * pool.length)];
      Game.grantCards([wonCardId]);
      Shop.refreshSingles();

      let extraMsg = r.first
        ? `🏆 Victoire contre ${npc.name} ! +${r.gold} Deniers, +${r.xp} XP et une nouvelle carte.`
        : `🏆 Revanche gagnée contre ${npc.name} ! +${r.gold} Deniers, +${r.xp} XP et une carte de plus.`;

      if (npc.grantsMedal && !st.medals[npc.grantsMedal]) {
        st.medals[npc.grantsMedal] = true;
        AudioEngine.SFX.medal();
        const mNames = { ignis: 'Ignis 🔥', natura: 'Natura 🌿', aqua: 'Aqua 💧' };
        extraMsg += ` Vous décrochez la Médaille ${mNames[npc.grantsMedal]} !`;
      }
      if (npc.isChampion && !st.champion) {
        st.champion = true;
        AudioEngine.SFX.medal();
        extraMsg = `👑 FÉLICITATIONS ! Vous êtes sacré Champion d’Insula Prima (+${r.gold} Deniers). La barrière du Portus Australis se lève : le Capitaine Nauta vous attend pour le Deuxième Monde !`;
      }
      if (npc.isEmperor && !st.emperorDefeated) {
        st.emperorDefeated = true;
        AudioEngine.SFX.medal();
        extraMsg = `🌟 LÉGENDE ABSOLUE ! Vous avez vaincu l’Empereur Draconis sur Insula Ultima (+${r.gold} Deniers) !`;
      }

      Game.addXp(r.xp);
      Game.updateHUD();
      Game.saveProgress(false);

      if (news.length) extraMsg += `\n\n${news.join('\n')}`;

      UI.openDialogue(npc.name, 'Victoire en Duel', '🏆', extraMsg, [
        { label: 'Continuer l’aventure', primary: true, action: () => UI.closeDialogue() }
      ], wonCardId);
    } else {
      AudioEngine.SFX.defeat();
      Game.addXp(5);
      Game.saveProgress(false);
      UI.openDialogue(npc.name, 'Fin du Duel', '🛡️',
        'Vous avez été vaincu cette fois-ci, mais vous conservez toutes vos cartes et vos Deniers. Une petite part d’expérience (+5 XP) vous reste acquise. Renforcez votre deck ou revenez quand vous voulez.',
        [{ label: 'Continuer', primary: true, action: () => UI.closeDialogue() }]
      );
    }
  }

  async function forfeit() {
    if (!d) return;
    const duel = d;
    const button = document.activeElement;
    const yes = await Salle.confirm('Abandonner le duel ?\nIl comptera comme une défaite (+5 XP). Vous gardez vos cartes et vos Deniers.',
      { ok: 'Abandonner', cancel: 'Continuer le duel' });
    if (d !== duel) return;
    if (yes) finishDuel(false, true);
    else if (button && $('duel-screen').contains(button)) button.focus({ preventScroll: true });
  }

  /* Leaves the duel without any result (back to the title screen). */
  function abort() {
    if (d) closeBoard();
  }

  return { startDuel, playHandCard, playerAttack, retreatActive, endPlayerTurn, forfeit, abort, tick,
    flourishing, skipFlourish: endSummon };
})();
