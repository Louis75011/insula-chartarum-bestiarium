const Duel = (() => {
  let d = null;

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
      logs: []
    };

    document.getElementById('duel-screen').classList.remove('hidden');
    document.getElementById('duel-opp-name').textContent = npc.name;
    AudioEngine.setBGM(npc.isBoss ? 'boss' : 'duel');
    AudioEngine.SFX.draw();
    log(`Le duel contre ${npc.name} commence ! (${prizeCount} Récompenses)`);
    renderDuel();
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

  function renderDuel() {
    if (!d) return;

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
        <button onclick="Duel.playHandCard(${idx})" ${!d.isPlayerTurn ? 'disabled' : ''}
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
        const canAttack = d.isPlayerTurn && hasEnoughEnergy && !active.paralyzed;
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
      btnRetreat.disabled = !d.isPlayerTurn || d.player.bench.length === 0 || active.energies.length < cost || active.paralyzed;
    }

    document.getElementById('duel-log').innerHTML = d.logs.map(l => `<div class="border-b border-stone-800/70 pb-1">• ${l}</div>`).join('');
  }

  function playHandCard(handIdx) {
    if (!d || !d.isPlayerTurn) return;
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
      const dmgTaken = targetSlot.maxHp - targetSlot.currentHp;
      targetSlot.card = card;
      targetSlot.maxHp = card.hp;
      targetSlot.currentHp = Math.min(card.hp, Math.max(20, card.hp - dmgTaken + 20));
      targetSlot.summonedTurn = d.turn;
      d.player.hand.splice(handIdx, 1);
      AudioEngine.SFX.evolve();
      log(`✨ Évolution ! ${oldName} évolue en ${card.name} !`);
      renderDuel();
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
    if (!d || !d.isPlayerTurn || !d.player.active || d.player.bench.length === 0) return;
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

  function executeAttack(attackerSide, defenderSide, atk) {
    const atkSlot = attackerSide.active;
    const defSlot = defenderSide.active;
    if (!atkSlot || !defSlot) return;

    let dmg = atk.dmg;
    const defEl = ELEMENTS[defSlot.card.element];
    let effectivenessNote = '';

    const matchingEnergies = atkSlot.energies.filter(e => e === atkSlot.card.element).length;
    if (matchingEnergies >= 2) dmg += 10;

    if (defEl.weak === atkSlot.card.element) {
      dmg *= 2;
      effectivenessNote = ' (Super efficace ×2 !)';
      AudioEngine.SFX.superEffective();
    } else {
      AudioEngine.SFX.attack();
    }
    if (defEl.res === atkSlot.card.element) {
      dmg = Math.max(10, dmg - 20);
      effectivenessNote += ' (Résistance -20)';
    }

    if (defSlot.shield > 0) {
      dmg = Math.max(0, dmg - defSlot.shield);
      defSlot.shield = 0;
    }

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
        dmg = 0;
        log(`⛨ PIÈGE ACTIVÉ : ${trap.name} annule totalement l’attaque !`);
      } else if (trap.trapEffect === 'negateAndDraw') {
        dmg = 0;
        drawCards(defenderSide, 1);
        log(`⛨ PIÈGE ACTIVÉ : ${trap.name} annule l’attaque et fait piocher 1 carte !`);
      }
    }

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

  function checkKnockouts() {
    if (!d) return;

    if (d.opp.active && d.opp.active.currentHp <= 0) {
      log(`💥 ${d.opp.active.card.name} adverse est K.O. ! Vous prenez 1 Carte Récompense !`);
      if (d.player.prizes.length > 0) d.player.hand.push(d.player.prizes.pop());
      if (d.player.prizes.length === 0) return finishDuel(true);
      if (d.opp.bench.length > 0) {
        d.opp.active = d.opp.bench.shift();
        log(`${d.npc.name} envoie ${d.opp.active.card.name} en Actif.`);
      } else {
        return finishDuel(true);
      }
    }

    if (d.player.active && d.player.active.currentHp <= 0) {
      log(`💥 Votre ${d.player.active.card.name} est K.O. ! ${d.npc.name} prend 1 Récompense.`);
      if (d.opp.prizes.length > 0) d.opp.hand.push(d.opp.prizes.pop());
      if (d.opp.prizes.length === 0) return finishDuel(false);
      if (d.player.bench.length > 0) {
        d.player.active = d.player.bench.shift();
        log(`Vous envoyez ${d.player.active.card.name} en première ligne.`);
      } else {
        return finishDuel(false);
      }
    }
  }

  function playerAttack(atkIdx) {
    if (!d || !d.isPlayerTurn || !d.player.active) return;
    const atk = d.player.active.card.attacks[atkIdx];
    if (!atk || d.player.active.energies.length < atk.cost) return;

    executeAttack(d.player, d.opp, atk);
    if (d) {
      renderDuel();
      setTimeout(() => { if (d) endPlayerTurn(); }, 650);
    }
  }

  function endPlayerTurn() {
    if (!d || !d.isPlayerTurn) return;
    if (d.player.active) d.player.active.paralyzed = false;
    d.isPlayerTurn = false;
    renderDuel();
    setTimeout(runOpponentTurn, 650);
  }

  function runOpponentTurn() {
    if (!d) return;
    drawCards(d.opp, 1);

    while (d.opp.bench.length < 3) {
      const bIdx = d.opp.hand.findIndex(c => c.kind === 'Creature' && c.stage === 0);
      if (bIdx === -1) break;
      const slot = createCreatureSlot(d.opp.hand.splice(bIdx, 1)[0]);
      slot.summonedTurn = d.turn;
      d.opp.bench.push(slot);
      log(`${d.npc.name} place ${slot.card.name} sur son Banc.`);
    }

    const oppSlots = [d.opp.active, ...d.opp.bench].filter(Boolean);
    for (let i = d.opp.hand.length - 1; i >= 0; i--) {
      const c = d.opp.hand[i];
      if (c.kind === 'Creature' && c.stage > 0) {
        const target = oppSlots.find(s => s.card.name === c.evolvesFrom && s.summonedTurn < d.turn);
        if (target) {
          d.opp.hand.splice(i, 1);
          const old = target.card.name;
          target.card = c;
          target.maxHp = c.hp;
          target.currentHp = Math.min(c.hp, target.currentHp + 30);
          target.summonedTurn = d.turn;
          log(`✨ ${d.npc.name} fait évoluer ${old} en ${c.name} !`);
        }
      }
    }

    const enIdx = d.opp.hand.findIndex(c => c.kind === 'Energie');
    if (enIdx !== -1 && d.opp.active) {
      const [en] = d.opp.hand.splice(enIdx, 1);
      d.opp.active.energies.push(en.element);
      log(`${d.npc.name} attache ${en.name} à ${d.opp.active.card.name}.`);
    }

    const stIdx = d.opp.hand.findIndex(c => c.kind === 'Stratageme');
    if (stIdx !== -1) {
      const st = d.opp.hand[stIdx];
      if (st.subType === 'Piege' && !d.opp.trap) {
        d.opp.hand.splice(stIdx, 1);
        d.opp.trap = st;
        log(`⛨ ${d.npc.name} pose une carte Piège face verso !`);
      } else if (st.subType === 'Objet' && (st.effect === 'heal40' || st.effect === 'heal70') && d.opp.active && d.opp.active.currentHp <= d.opp.active.maxHp - 35) {
        d.opp.hand.splice(stIdx, 1);
        const h = st.effect === 'heal40' ? 40 : 70;
        d.opp.active.currentHp = Math.min(d.opp.active.maxHp, d.opp.active.currentHp + h);
        log(`🧪 ${d.npc.name} utilise ${st.name} (+${h} PV) !`);
      }
    }

    if (d.opp.active && !d.opp.active.paralyzed) {
      const usable = (d.opp.active.card.attacks || []).filter(a => d.opp.active.energies.length >= a.cost);
      if (usable.length > 0) {
        usable.sort((a, b) => b.dmg - a.dmg);
        executeAttack(d.opp, d.player, usable[0]);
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

  function finishDuel(playerWon) {
    const npc = d.npc;
    d = null;
    document.getElementById('duel-screen').classList.add('hidden');
    const st = Game.getState();
    AudioEngine.setBGM(MAPS[st.mapId].bgm || 'island');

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

  function forfeit() {
    if (!d) return;
    finishDuel(false);
  }

  return { startDuel, playHandCard, playerAttack, retreatActive, endPlayerTurn, forfeit };
})();
