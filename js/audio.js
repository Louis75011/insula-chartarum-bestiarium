/* ============================================================================
   INSULA CHARTARUM - Moteur sonore
   Musique générative composée : chaque thème enchaîne plusieurs sections de huit
   mesures (A, B, C...), avec basse, nappe, arpège, mélodie à deux voix et batterie.
   Un thème dure de une minute et demie à trois minutes avant de se répéter.
============================================================================ */
const AudioEngine = (() => {
  let ctx = null, master = null, musicBus = null, sfxBus = null, delay = null;
  let musicMuted = false, sfxMuted = false;
  let levels = null; // slider values of the pause menu (0..1); 0.8 is the original loudness
  const MUTE_KEY = 'insula_chartarum_mute';
  try {
    const saved = JSON.parse(localStorage.getItem(MUTE_KEY) || '{}');
    musicMuted = !!saved.music; sfxMuted = !!saved.sfx;
  } catch (e) { /* storage refused: start unmuted */ }
  let wanted = null, current = null, timer = null;
  let noiseBuf = null;

  const MODES = {
    major: [0, 2, 4, 5, 7, 9, 11],
    minor: [0, 2, 3, 5, 7, 8, 10],
    dorian: [0, 2, 3, 5, 7, 9, 10],
    mixo: [0, 2, 4, 5, 7, 9, 10],
    phrygian: [0, 1, 3, 5, 7, 8, 10],
    harmonic: [0, 2, 3, 5, 7, 8, 11],
    lydian: [0, 2, 4, 6, 7, 9, 11]
  };
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  function rngOf(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  function init() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
      musicBus = ctx.createGain(); musicBus.connect(master);
      sfxBus = ctx.createGain(); sfxBus.connect(master);
      applyGains();
      // écho léger pour donner de l'espace à la musique
      delay = ctx.createDelay(1); delay.delayTime.value = 0.27;
      const fb = ctx.createGain(); fb.gain.value = 0.27;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
      const wet = ctx.createGain(); wet.gain.value = 0.28;
      delay.connect(lp); lp.connect(fb); fb.connect(delay); lp.connect(wet); wet.connect(musicBus);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    if (wanted && !current) startTrack(wanted);
  }

  /* ---------- Voix ---------- */
  function tone(bus, t, freq, dur, type, vol, opts = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (opts.detune) o.detune.value = opts.detune;
    if (opts.slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * opts.slide), t + dur);
    const a = opts.attack || 0.012, r = opts.release || Math.min(0.25, dur * 0.5);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + a);
    g.gain.setValueAtTime(vol * (opts.sustain || 0.75), t + Math.max(a + 0.01, dur - r));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + r * 0.4);
    o.connect(g); g.connect(bus);
    if (opts.send) { const s = ctx.createGain(); s.gain.value = opts.send; g.connect(s); s.connect(delay); }
    o.start(t); o.stop(t + dur + r * 0.4 + 0.05);
  }
  function noise(bus, t, dur, vol, hp, lpf) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); let last = f;
    if (lpf) { const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = lpf; f.connect(l); last = l; }
    last.connect(g); g.connect(bus); s.start(t); s.stop(t + dur + 0.02);
  }
  function kick(bus, t, vol) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.22);
  }

  /* ---------- Composition ---------- */
  const RHY = [
    [[0, 2], [2, 1], [3, 1], [4, 2], [6, 2]],
    [[0, 1], [1, 1], [2, 2], [4, 2], [6, 1], [7, 1]],
    [[0, 3], [3, 1], [4, 2], [6, 2]],
    [[0, 2], [2, 2], [4, 1], [5, 1], [6, 2]],
    [[0, 1], [1, 1], [2, 1], [3, 1], [4, 4]],
    [[1, 1], [2, 1], [3, 2], [4, 2], [6, 2]],
    [[0, 4], [4, 2], [6, 2]],
    [[0, 2], [2, 1], [3, 1], [4, 1], [5, 1], [6, 2]],
    [[0, 1], [2, 1], [3, 1], [4, 2], [6, 1], [7, 1]]
  ];
  const CAD = [[[0, 2], [2, 2], [4, 4]], [[0, 2], [2, 1], [3, 1], [4, 4]], [[0, 1], [1, 1], [2, 2], [4, 4]]];

  function patternOffsets(R, rh, lastOnChord) {
    const offs = []; let prev = [0, 2, 4, 7][Math.floor(R() * 4)];
    rh.forEach(([slot], i) => {
      if (slot === 0 || slot === 4) {
        const c = [0, 2, 4, 7, -3]; prev = c[Math.floor(R() * c.length)];
      } else {
        const step = [-2, -1, -1, 1, 1, 2][Math.floor(R() * 6)]; prev = Math.max(-4, Math.min(8, prev + step));
      }
      offs.push(prev);
    });
    if (lastOnChord) offs[offs.length - 1] = [0, 2, 4][Math.floor(R() * 3)];
    return offs;
  }

  function buildSection(theme, sec, seed) {
    const sc = MODES[theme.mode];
    const idxToMidi = idx => theme.root + 12 * Math.floor(idx / 7) + sc[((idx % 7) + 7) % 7];
    const R = rngOf(seed);
    const bars = [];
    const mkPhrase = () => {
      const r1 = RHY[Math.floor(R() * RHY.length)], r2 = RHY[Math.floor(R() * RHY.length)], cad = CAD[Math.floor(R() * CAD.length)];
      return { r: [r1, r2, r1, cad], o: [patternOffsets(R, r1), patternOffsets(R, r2), null, patternOffsets(R, cad, true)] };
    };
    const p1 = mkPhrase(), p2 = mkPhrase();
    p1.o[2] = p1.o[0].map(v => v + (R() < 0.5 ? 1 : 0));
    p2.o[2] = p2.o[0].map(v => v + (R() < 0.5 ? 2 : 0));
    p2.r[0] = p1.r[0]; p2.o[0] = p1.o[0]; // la seconde phrase reprend le motif de départ
    for (let b = 0; b < 8; b++) {
      const ph = b < 4 ? p1 : p2, k = b % 4;
      const chord = sec.prog[b];
      const lead = [], harm = [];
      ph.r[k].forEach(([slot, len], i) => {
        const base = 7 + chord + ph.o[k][i];
        let idx = base; while (idx > 7 * 2 + 5) idx -= 7; while (idx < 7 + -2) idx += 7;
        const m = idxToMidi(idx + (theme.leadShift || 0));
        lead.push({ slot, len, midi: m });
        if (theme.harmony && (slot === 0 || slot === 4) && len >= 2) harm.push({ slot, len, midi: idxToMidi(idx - 2) });
      });
      const chordNotes = [0, 2, 4].map(d => idxToMidi(chord + d));
      bars.push({ chord, lead, harm, chordNotes, rootMidi: idxToMidi(chord) - 12 });
    }
    return bars;
  }

  const THEMES = {
    title: { bpm: 84, root: 62, mode: 'dorian', wave: 'triangle', pad: true, arp: 'slow', bass: 'root', drums: 0, harmony: true, seed: 11,
      secs: [{ prog: [0, 5, 3, 4, 0, 5, 1, 4] }, { prog: [3, 0, 4, 5, 3, 0, 4, 4] }, { prog: [5, 4, 3, 0, 5, 3, 1, 4] }], form: [0, 1, 0, 2, 1, 2] },
    island: { bpm: 112, root: 60, mode: 'major', wave: 'triangle', pad: true, arp: 'run', bass: 'walk', drums: 1, harmony: true, seed: 21,
      secs: [{ prog: [0, 4, 5, 2, 3, 0, 3, 4] }, { prog: [5, 3, 0, 4, 5, 3, 1, 4] }, { prog: [3, 4, 2, 5, 3, 4, 0, 0] }, { prog: [0, 2, 3, 0, 5, 3, 1, 4] }, { prog: [1, 4, 0, 5, 3, 4, 0, 0] }],
      form: [0, 1, 0, 2, 3, 1, 4, 2, 0, 3] },
    lab: { bpm: 100, root: 57, mode: 'lydian', wave: 'sine', pad: true, arp: 'run', bass: 'root', drums: 0, harmony: false, seed: 31,
      secs: [{ prog: [0, 1, 0, 4, 0, 1, 3, 4] }, { prog: [5, 3, 0, 1, 5, 3, 1, 4] }, { prog: [0, 4, 5, 1, 3, 1, 4, 0] }], form: [0, 1, 0, 2, 1, 2] },
    clinic: { bpm: 72, root: 65, mode: 'major', wave: 'sine', pad: true, arp: 'slow', bass: 'root', drums: 0, harmony: true, seed: 41,
      secs: [{ prog: [0, 3, 0, 4, 5, 3, 1, 4] }, { prog: [3, 4, 0, 5, 3, 1, 4, 0] }, { prog: [0, 5, 3, 4, 0, 2, 3, 4] }], form: [0, 1, 0, 2, 1, 2, 0] },
    home: { bpm: 88, root: 55, mode: 'major', wave: 'triangle', pad: true, arp: 'slow', bass: 'root', drums: 0, harmony: true, seed: 51,
      secs: [{ prog: [0, 3, 4, 0, 5, 3, 4, 0] }, { prog: [5, 4, 3, 0, 1, 4, 0, 0] }, { prog: [0, 2, 5, 3, 0, 4, 5, 4] }], form: [0, 1, 0, 2, 1, 0] },
    shop: { bpm: 126, root: 62, mode: 'mixo', wave: 'square', pad: false, arp: 'off', bass: 'walk', drums: 1, harmony: false, seed: 61, leadVol: 0.5,
      secs: [{ prog: [0, 0, 3, 0, 4, 3, 0, 4] }, { prog: [5, 5, 3, 4, 0, 6, 3, 4] }, { prog: [0, 3, 0, 5, 3, 4, 0, 0] }, { prog: [4, 3, 0, 0, 5, 3, 4, 4] }],
      form: [0, 1, 0, 2, 3, 1, 2, 0] },
    club: { bpm: 92, root: 57, mode: 'minor', wave: 'triangle', pad: true, arp: 'run', bass: 'root', drums: 1, harmony: true, seed: 71,
      secs: [{ prog: [0, 5, 3, 4, 0, 5, 6, 4] }, { prog: [3, 4, 0, 0, 5, 3, 4, 4] }, { prog: [0, 2, 5, 3, 0, 5, 4, 0] }], form: [0, 1, 0, 2, 1, 2] },
    citadel: { bpm: 78, root: 55, mode: 'harmonic', wave: 'triangle', pad: true, arp: 'slow', bass: 'root', drums: 0, harmony: true, seed: 81,
      secs: [{ prog: [0, 3, 4, 0, 5, 3, 4, 0] }, { prog: [5, 4, 0, 3, 5, 4, 0, 0] }, { prog: [0, 6, 5, 3, 4, 3, 4, 0] }], form: [0, 1, 0, 2, 1, 2] },
    church: { bpm: 60, root: 62, mode: 'dorian', wave: 'sine', pad: true, arp: 'off', bass: 'root', drums: 0, harmony: true, seed: 131, leadVol: 0.55,
      secs: [{ prog: [0, 3, 0, 6, 0, 3, 4, 0] }, { prog: [3, 4, 3, 0, 6, 3, 4, 0] }, { prog: [0, 6, 3, 4, 5, 3, 6, 0] }], form: [0, 1, 0, 2, 1, 0] },
    port: { bpm: 120, root: 57, mode: 'dorian', wave: 'triangle', pad: false, arp: 'off', bass: 'walk', drums: 1, harmony: true, seed: 91,
      secs: [{ prog: [0, 0, 3, 0, 4, 3, 0, 0] }, { prog: [5, 5, 4, 4, 3, 3, 0, 4] }, { prog: [0, 3, 0, 4, 5, 3, 4, 0] }, { prog: [3, 3, 0, 0, 4, 4, 0, 0] }],
      form: [0, 1, 0, 2, 3, 1, 2, 0] },
    duel: { bpm: 138, root: 57, mode: 'minor', wave: 'sawtooth', pad: false, arp: 'run', bass: 'pulse', drums: 2, harmony: false, seed: 101, leadVol: 0.42,
      secs: [{ prog: [0, 0, 5, 5, 3, 3, 4, 4] }, { prog: [0, 6, 5, 6, 3, 4, 0, 4] }, { prog: [5, 3, 0, 4, 5, 3, 4, 4] }, { prog: [0, 2, 3, 4, 5, 3, 4, 0] }],
      form: [0, 1, 0, 2, 3, 1, 2, 3] },
    boss: { bpm: 152, root: 52, mode: 'harmonic', wave: 'sawtooth', pad: true, arp: 'run', bass: 'pulse', drums: 2, harmony: true, seed: 111, leadVol: 0.42,
      secs: [{ prog: [0, 0, 5, 5, 3, 4, 0, 4] }, { prog: [0, 5, 6, 3, 4, 3, 4, 4] }, { prog: [5, 4, 3, 4, 0, 5, 3, 4] }, { prog: [0, 3, 5, 4, 0, 3, 4, 0] }],
      form: [0, 1, 2, 0, 3, 1, 2, 3] },
    ultima: { bpm: 90, root: 53, mode: 'phrygian', wave: 'triangle', pad: true, arp: 'slow', bass: 'root', drums: 1, harmony: true, seed: 121,
      secs: [{ prog: [0, 1, 0, 5, 0, 1, 3, 4] }, { prog: [3, 4, 0, 0, 5, 4, 1, 0] }, { prog: [0, 6, 5, 3, 1, 3, 4, 0] }, { prog: [5, 1, 0, 3, 5, 6, 1, 0] }],
      form: [0, 1, 0, 2, 3, 1, 2, 3] }
  };

  const ALIASES = { interior: 'home', victory: 'island' };

  function prepare(name) {
    const th = THEMES[ALIASES[name] || name];
    if (!th) return null;
    if (!th._secs) th._secs = th.secs.map((s, i) => buildSection(th, s, th.seed * 97 + i * 31));
    return th;
  }

  /* ---------- Lecture ---------- */
  function startTrack(name) {
    stopTrack(true);
    const th = prepare(name);
    if (!th || !ctx) return;
    const bus = ctx.createGain(); bus.gain.value = 1; bus.connect(musicBus);
    const eighth = 60 / th.bpm / 2;
    current = { name, th, bus, eighth, next: ctx.currentTime + 0.15, bar: 0, form: 0 };
    const tick = () => {
      if (!current || current.th !== th || current.bus !== bus) return;
      if (ctx.state === 'running') {
        while (current.next < ctx.currentTime + 0.5) { scheduleBar(current); }
      } else { current.next = ctx.currentTime + 0.15; }
      timer = setTimeout(tick, 120);
    };
    tick();
  }

  function stopTrack(fast) {
    if (timer) { clearTimeout(timer); timer = null; }
    if (current) {
      const old = current; current = null;
      try { old.bus.gain.cancelScheduledValues(ctx.currentTime); old.bus.gain.setValueAtTime(old.bus.gain.value, ctx.currentTime); old.bus.gain.linearRampToValueAtTime(0, ctx.currentTime + (fast ? 0.25 : 0.8)); } catch (e) { /* rien */ }
      setTimeout(() => { try { old.bus.disconnect(); } catch (e) { /* rien */ } }, 1200);
    }
  }

  function scheduleBar(st) {
    const th = st.th, secIdx = th.form[st.form % th.form.length], sec = th._secs[secIdx];
    const bar = sec[st.bar];
    const t0 = st.next, e = st.eighth, bus = st.bus;
    const lv = (th.leadVol || 0.62);
    // mélodie
    bar.lead.forEach(n => tone(bus, t0 + n.slot * e, mtof(n.midi), n.len * e * 0.95, th.wave, 0.075 * lv, { attack: 0.01, send: 0.35, detune: 5, sustain: 0.6 }));
    bar.lead.forEach(n => tone(bus, t0 + n.slot * e, mtof(n.midi), n.len * e * 0.95, th.wave, 0.04 * lv, { attack: 0.012, detune: -6, sustain: 0.55 }));
    if (th.harmony) bar.harm.forEach(n => tone(bus, t0 + n.slot * e, mtof(n.midi), n.len * e * 0.9, 'sine', 0.05, { attack: 0.03, send: 0.25 }));
    // nappe
    if (th.pad) bar.chordNotes.forEach(m => tone(bus, t0, mtof(m - 12), 8 * e * 0.98, 'sine', 0.032, { attack: 0.25, release: 0.5, sustain: 0.9 }));
    // arpège
    if (th.arp !== 'off') {
      const cn = bar.chordNotes.map(m => m - 12);
      const order = th.arp === 'slow' ? [0, null, 1, null, 2, null, 1, null] : [0, 1, 2, 1, 0, 1, 2, 1];
      order.forEach((k, i) => { if (k !== null) tone(bus, t0 + i * e, mtof(cn[k] + (th.arp === 'run' && i % 4 === 2 ? 12 : 0)), e * 1.4, 'triangle', 0.028, { attack: 0.008, send: 0.4 }); });
    }
    // basse
    const r = bar.rootMidi - 12, fifth = r + 7;
    const bt = (slot, m, len, v = 0.1) => tone(bus, t0 + slot * e, mtof(m), len * e, th.bass === 'pulse' ? 'square' : 'sine', th.bass === 'pulse' ? v * 0.55 : v, { attack: 0.01, sustain: 0.8 });
    if (th.bass === 'root') { bt(0, r, 3.6); bt(4, fifth, 3.4, 0.085); }
    else if (th.bass === 'walk') { [0, 2, 4, 6].forEach((s, i) => bt(s, i % 2 ? fifth : r, 1.7, 0.09)); }
    else { for (let s = 0; s < 8; s++) bt(s, s % 4 === 3 ? fifth : r, 0.9, 0.09); }
    // batterie
    if (th.drums) {
      for (let s = 0; s < 8; s++) {
        const t = t0 + s * e;
        if (th.drums >= 1 && (s === 0 || s === 4)) kick(bus, t, th.drums === 2 ? 0.34 : 0.22);
        if (th.drums === 2 && (s === 2 || s === 6)) noise(bus, t, 0.14, 0.09, 1400, 6000);
        if (th.drums === 1 && s === 4) noise(bus, t, 0.08, 0.035, 2200, 7000);
        if (th.drums === 2 && s === 7 && st.bar % 2) kick(bus, t, 0.24);
        if (s % 2 === 1 || th.drums === 2) noise(bus, t, 0.04, th.drums === 2 ? 0.03 : 0.018, 7000);
      }
    }
    st.next += 8 * e;
    st.bar++;
    if (st.bar >= 8) { st.bar = 0; st.form++; }
  }

  function setBGM(name) {
    wanted = name || null;
    if (!wanted) { stopTrack(); return; }
    if (current && current.name === wanted) return;
    if (ctx) startTrack(wanted);
  }

  /* ---------- Bruitages ---------- */
  function sfx(freq, dur = 0.14, type = 'triangle', vol = 0.08, delayS = 0, opts) {
    if (sfxMuted) return;
    init();
    if (!ctx || ctx.state !== 'running') return;
    tone(sfxBus, ctx.currentTime + delayS, freq, dur, type, vol, opts);
  }
  const seq = (freqs, dur, type, vol, gap) => freqs.forEach((f, i) => sfx(f, dur, type, vol, i * gap));
  const SFX = {
    step: () => sfx(135 + Math.random() * 25, 0.045, 'sine', 0.022),
    click: () => sfx(540, 0.07, 'triangle', 0.07),
    coin: () => { sfx(987.7, 0.08, 'sine', 0.08); sfx(1318.5, 0.16, 'triangle', 0.08, 0.06); },
    draw: () => { sfx(392, 0.08, 'sine', 0.08); sfx(587.3, 0.11, 'triangle', 0.07, 0.05); },
    energy: () => { sfx(440, 0.12, 'sine', 0.09); sfx(659.2, 0.18, 'triangle', 0.09, 0.08); },
    attack: () => { sfx(185, 0.18, 'sawtooth', 0.11); sfx(110, 0.24, 'square', 0.09, 0.06); if (!sfxMuted && ctx && ctx.state === 'running') noise(sfxBus, ctx.currentTime, 0.12, 0.08, 800); },
    superEffective: () => { sfx(330, 0.11, 'sawtooth', 0.11); sfx(494, 0.13, 'sawtooth', 0.11, 0.06); sfx(740, 0.26, 'square', 0.1, 0.13); },
    trap: () => { sfx(261.6, 0.14, 'square', 0.1); sfx(196, 0.2, 'sawtooth', 0.1, 0.09); sfx(392, 0.24, 'triangle', 0.1, 0.18); },
    evolve: () => seq([330, 440, 554.3, 659.2, 880], 0.15, 'triangle', 0.09, 0.075),
    summon: () => { seq([587.3, 740, 880, 1174.7], 0.16, 'square', 0.05, 0.07); sfx(146.8, 0.8, 'triangle', 0.09, 0.28); },
    booster: () => seq([523.2, 659.2, 784, 1046.5], 0.2, 'triangle', 0.1, 0.085),
    levelUp: () => seq([392, 493.9, 587.3, 784, 987.7], 0.22, 'triangle', 0.1, 0.09),
    medal: () => seq([523.2, 659.2, 784, 659.2, 784, 1046.5], 0.22, 'square', 0.08, 0.11),
    victory: () => seq([523.2, 523.2, 523.2, 659.2, 587.3, 659.2, 784], 0.22, 'triangle', 0.11, 0.13),
    defeat: () => seq([392, 349.2, 311.1, 261.6], 0.3, 'triangle', 0.09, 0.18),
    bell: () => [0, 0.9].forEach(t => { sfx(392, 1.4, 'sine', 0.09, t); sfx(784, 1.0, 'sine', 0.04, t); sfx(1175, 0.5, 'sine', 0.02, t); }),
    door: () => { sfx(220, 0.1, 'square', 0.06); sfx(330, 0.12, 'triangle', 0.07, 0.07); },
    sign: () => { sfx(660, 0.06, 'triangle', 0.06); sfx(880, 0.08, 'triangle', 0.06, 0.05); },
    buy: () => { sfx(784, 0.07, 'triangle', 0.08); sfx(1046.5, 0.12, 'triangle', 0.08, 0.06); sfx(1568, 0.16, 'sine', 0.07, 0.12); },
    horn: () => { sfx(110, 0.9, 'sawtooth', 0.06, 0, { attack: 0.08, slide: 0.94 }); sfx(165, 0.9, 'sawtooth', 0.04, 0, { attack: 0.1 }); },
    error: () => { sfx(180, 0.12, 'square', 0.07); sfx(150, 0.16, 'square', 0.07, 0.09); }
  };

  function applyGains() {
    if (musicBus) musicBus.gain.value = musicMuted ? 0 : 0.55 * (levels ? levels.music / 0.8 : 1);
    if (sfxBus) sfxBus.gain.value = sfxMuted ? 0 : (levels ? levels.sfx / 0.8 : 1);
  }
  function syncMuteButtons() {
    const paint = (kind, muted, on, off, label) => document.querySelectorAll(`[data-mute="${kind}"]`).forEach(b => {
      const icon = muted ? off : on;
      b.textContent = b.hasAttribute('data-long') ? `${icon} ${label}` : icon;
      b.setAttribute('aria-pressed', String(muted));
    });
    paint('music', musicMuted, '🎵', '🚫', 'Musique');
    paint('sfx', sfxMuted, '🔊', '🔇', 'Bruitages');
  }
  function muteChanged() {
    applyGains();
    syncMuteButtons();
    try { localStorage.setItem(MUTE_KEY, JSON.stringify({ music: musicMuted, sfx: sfxMuted })); } catch (e) { /* storage refused */ }
  }
  /* Sliders of the pause menu. Moving the slider of a muted channel unmutes it. */
  function setVolume(next) {
    const first = !levels;
    const sfxMoved = !first && next.sfx !== levels.sfx;
    if (!first && next.music !== levels.music) musicMuted = false;
    if (sfxMoved) sfxMuted = false;
    levels = { music: next.music, sfx: next.sfx };
    muteChanged();
    if (sfxMoved) SFX.click();
  }
  function toggleMusic() {
    musicMuted = !musicMuted;
    muteChanged();
    if (!musicMuted) init();
  }
  function toggleSfx() {
    sfxMuted = !sfxMuted;
    muteChanged();
    if (!sfxMuted) { init(); SFX.click(); }
  }
  syncMuteButtons();
  function themeInfo() {
    return Object.keys(THEMES).map(k => { const t = THEMES[k]; return { name: k, seconds: Math.round(t.form.length * 8 * 8 * 60 / t.bpm / 2) }; });
  }

  return { init, SFX, setBGM, setVolume, toggleMusic, toggleSfx, themeInfo, isMusicMuted: () => musicMuted };
})();
