const CardRenderer = (() => {
  const cache = new Map();

  function drawArt(ctx, card, x, y, w, h) {
    const el = ELEMENTS[card.element] || ELEMENTS.Umbra;
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, el.bg);
    grad.addColorStop(0.55, '#1c1917');
    grad.addColorStop(1, el.color + '66');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    // Aura radiale
    const rad = ctx.createRadialGradient(x + w * 0.5, y + h * 0.5, 4, x + w * 0.5, y + h * 0.5, w * 0.52);
    rad.addColorStop(0, el.color + '99');
    rad.addColorStop(1, 'transparent');
    ctx.fillStyle = rad;
    ctx.fillRect(x, y, w, h);

    const cx = x + w * 0.5;
    const cy = y + h * 0.53;
    ctx.save();
    ctx.translate(cx, cy);

    const s = card.shape;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // --- ÉNERGIES ---
    if (card.kind === 'Energie') {
      ctx.fillStyle = el.color;
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      if (s === 'gem_drop') {
        ctx.moveTo(0, -h * 0.32);
        ctx.bezierCurveTo(w * 0.25, 0, w * 0.22, h * 0.28, 0, h * 0.28);
        ctx.bezierCurveTo(-w * 0.22, h * 0.28, -w * 0.25, 0, 0, -h * 0.32);
      } else if (s === 'gem_bolt') {
        ctx.moveTo(w * 0.06, -h * 0.32);
        ctx.lineTo(-w * 0.16, h * 0.02);
        ctx.lineTo(w * 0.02, h * 0.02);
        ctx.lineTo(-w * 0.08, h * 0.32);
        ctx.lineTo(w * 0.18, -h * 0.04);
        ctx.lineTo(0, -h * 0.04);
        ctx.closePath();
      } else if (s === 'gem_leaf') {
        ctx.moveTo(0, -h * 0.3);
        ctx.quadraticCurveTo(w * 0.28, -h * 0.05, 0, h * 0.28);
        ctx.quadraticCurveTo(-w * 0.28, -h * 0.05, 0, -h * 0.3);
      } else {
        ctx.moveTo(0, -h * 0.31);
        ctx.lineTo(w * 0.23, -h * 0.05);
        ctx.lineTo(w * 0.14, h * 0.27);
        ctx.lineTo(-w * 0.14, h * 0.27);
        ctx.lineTo(-w * 0.23, -h * 0.05);
        ctx.closePath();
      }
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      return;
    }

    // --- DRESSEURS, OBJETS & PIÈGES ---
    if (card.kind === 'Stratageme') {
      const isTrap = card.subType === 'Piege';
      ctx.strokeStyle = isTrap ? '#e879f9' : '#fbbf24';
      ctx.fillStyle = isTrap ? '#4a044e' : '#78350f';
      ctx.lineWidth = 2;

      if (s === 'icon_potion' || s === 'icon_amulet') {
        // Fiole ou médaillon
        ctx.beginPath();
        ctx.arc(0, 6, h * 0.22, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(-5, -h * 0.24, 10, 10);
      } else if (s === 'icon_mason') {
        // Portrait Prof. Mason
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath(); ctx.roundRect(-16, 2, 32, 24, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fed7aa';
        ctx.beginPath(); ctx.arc(0, -10, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.8;
        ctx.strokeRect(-8, -13, 6, 4); ctx.strokeRect(2, -13, 6, 4);
      } else if (s === 'icon_compass' || s === 'icon_switch') {
        ctx.beginPath(); ctx.arc(0, 0, h * 0.27, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(0, -h * 0.2); ctx.lineTo(6, 0); ctx.lineTo(0, h * 0.2); ctx.lineTo(-6, 0); ctx.closePath();
        ctx.fill();
      } else {
        // Sceau Piège runique
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          const px = Math.cos(a) * h * 0.28;
          const py = Math.sin(a) * h * 0.28;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.font = `bold ${Math.round(h * 0.24)}px serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('⛨', 0, 2);
      }
      ctx.restore();
      return;
    }

    ctx.restore();
    CreatureArt.draw(ctx, card, x, y, w, h);
  }

  function drawEyes(ctx, x1, y1, x2, y2) {
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(x1, y1, 2.1, 0, Math.PI * 2);
    ctx.arc(x2, y2, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }

  function renderToCanvas(canvas, card, options = {}) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    if (options.faceDown) {
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#1e1b4b');
      bg.addColorStop(0.5, '#311042');
      bg.addColorStop(1, '#1c1917');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(w / 2, h / 2, w * 0.28, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.font = `bold ${Math.round(w * 0.15)}px Cinzel, serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(options.trapLabel ? 'PIÈGE' : 'IC', w / 2, h / 2);
      return;
    }

    const el = ELEMENTS[card.element] || ELEMENTS.Umbra;
    ctx.fillStyle = '#181412';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = card.stars >= 4 ? '#fde047' : card.stars === 3 ? '#f59e0b' : '#92400e';
    ctx.lineWidth = Math.max(2, w * 0.025);
    ctx.strokeRect(2, 2, w - 4, h - 4);

    // En-tête
    ctx.fillStyle = el.bg;
    ctx.fillRect(6, 6, w - 12, h * 0.12);
    ctx.fillStyle = '#fef3c7';
    ctx.font = `bold ${Math.max(9, Math.round(w * 0.066))}px Inter, sans-serif`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const shortName = card.name.length > 16 ? card.name.slice(0, 15) + '…' : card.name;
    ctx.fillText(shortName, 10, 6 + h * 0.06);

    if (card.kind === 'Creature') {
      ctx.fillStyle = '#fca5a5';
      ctx.textAlign = 'right';
      ctx.fillText(`${card.hp} PV`, w - 10, 6 + h * 0.06);
    }

    // Illustration
    const artX = 8, artY = 8 + h * 0.12, artW = w - 16, artH = h * 0.38;
    drawArt(ctx, card, artX, artY, artW, artH);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(artX, artY, artW, artH);

    // Bandeau Stade / Étoiles
    const barY = artY + artH + 4;
    ctx.fillStyle = '#292524';
    ctx.fillRect(8, barY, w - 16, h * 0.075);
    ctx.fillStyle = '#fcd34d';
    ctx.font = `bold ${Math.max(8, Math.round(w * 0.054))}px Inter, sans-serif`;
    ctx.textAlign = 'left';
    const stageTxt = card.kind === 'Creature'
      ? (card.stage === 0 ? 'Base' : card.stage === 1 ? 'Stade I' : 'Stade II')
      : (card.subType || card.kind);
    ctx.fillText(`${el.icon} ${stageTxt}`, 11, barY + h * 0.038);

    ctx.textAlign = 'right';
    ctx.fillText('★'.repeat(card.stars || 1), w - 11, barY + h * 0.038);

    // Attaques ou Description
    const bodyY = barY + h * 0.09;
    ctx.textAlign = 'left';
    if (card.kind === 'Creature' && card.attacks) {
      card.attacks.forEach((atk, idx) => {
        const ay = bodyY + idx * (h * 0.14);
        ctx.fillStyle = '#fef3c7';
        ctx.font = `bold ${Math.max(8, Math.round(w * 0.058))}px Inter, sans-serif`;
        ctx.fillText(`${'●'.repeat(atk.cost)} ${atk.name}`, 10, ay + 6);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#fbbf24';
        ctx.fillText(`${atk.dmg}`, w - 10, ay + 6);
        ctx.textAlign = 'left';
        ctx.fillStyle = '#a8a29e';
        ctx.font = `${Math.max(7, Math.round(w * 0.047))}px Inter, sans-serif`;
        const dTxt = atk.desc.length > 28 ? atk.desc.slice(0, 27) + '…' : atk.desc;
        ctx.fillText(dTxt, 10, ay + 19);
      });

      const footY = h - 13;
      ctx.fillStyle = '#a8a29e';
      ctx.font = `${Math.max(7, Math.round(w * 0.047))}px Inter, sans-serif`;
      ctx.fillText(`Faib: ${ELEMENTS[el.weak].icon}×2  Rés: ${ELEMENTS[el.res].icon}-20`, 10, footY);
    } else {
      ctx.fillStyle = '#e7e5e4';
      ctx.font = `${Math.max(8, Math.round(w * 0.055))}px Inter, sans-serif`;
      wrapText(ctx, card.desc, 10, bodyY + 8, w - 20, Math.max(11, Math.round(w * 0.072)));
    }
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      if (ctx.measureText(testLine).width > maxWidth && n > 0) {
        ctx.fillText(line, x, y);
        line = words[n] + ' ';
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, y);
  }

  function getCardDataURL(cardId, faceDown = false, trapLabel = false) {
    const key = `${cardId}_${faceDown}_${trapLabel}`;
    if (cache.has(key)) return cache.get(key);
    const c = document.createElement('canvas');
    c.width = 180; c.height = 252;
    renderToCanvas(c, CARD_MAP[cardId], { faceDown, trapLabel });
    const url = c.toDataURL('image/png');
    cache.set(key, url);
    return url;
  }

  return { renderToCanvas, getCardDataURL };
})();
