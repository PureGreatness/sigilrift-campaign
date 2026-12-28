// Simplified duel with the real rules: one attack per turn, one blocker per attacker, damage stays, units tire.
class Duel {
  constructor(o) {
    Object.assign(this, { fight:o.fight, cards:o.C, gifts:o.gifts || [], angry:!!o.angry, rift:o.rift, el:o.rift.el, rnd:o.rnd || Math.random, on:o.on || (async () => {}) });
    this.uid = 0; this.turn = 1; this.who = 'me'; this.over = null; this.pending = null; this.attacked = false;
    const f = o.fight;
    const side = life => ({ life, start:life, energy:0, max:0, ember:0, spark:0, hand:[], deck:[], board:[], used:false, power:false, scouts:2, unitsTurn:0, unitsAll:0 });
    this.me = side(o.life || 25); this.foe = side(f.life);
    this.me.deck = (o.order || this.opening(o.deck, o.must)).map(id => ({ id, u:++this.uid }));
    const fd = f.order ? [...f.deck] : this.shuffle(f.deck);
    this.foe.deck = [...fd, ...this.shuffle(f.deck), ...this.shuffle(f.deck), ...this.shuffle(f.deck)].map(id => ({ id, u:++this.uid }));
    for (let i = 0; i < 5; i++) this.me.hand.push(this.me.deck.shift());
    for (let i = 0; i < (f.hand ?? 1); i++) this.foe.hand.push(this.foe.deck.shift());
    for (const id of f.units || []) this.foe.board.push(this.unit(id));
    for (const id of o.units || []) this.me.board.push(Object.assign(this.unit(id), { fresh:false }));
    if (this.gifts.includes('well')) this.me.max = this.me.energy = 1;
    Object.assign(this.me, o.start);
  }
  shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  // The first five cards always hold two or three Elements, so nobody loses a lesson to a bad draw.
  opening(deck, must) { let d; for (let i = 0; i < 200; i++) { d = this.shuffle(deck); const n = d.slice(0, 5).filter(x => x === this.el).length; if ((n === 2 || n === 3) && (!must || d.slice(0, 5).includes(must))) break; } return d; }
  unit(id) { const c = this.cards[id]; return { u:++this.uid, id, atk:c.a, hp:c.h, max:c.h, tired:false, fresh:true, tmp:0, pen:false, k:[...(c.k || [])] }; }
  other(s) { return s === 'me' ? 'foe' : 'me'; }
  A(u) { return u.atk + u.tmp; }
  // After three knocks the light goes out: your cards have no text for one turn.
  lit(s) { return s === 'foe' || !this.dark; }
  has(u, k) { if (this.dark && this.me.board.includes(u)) return false; return u.k.includes(k) || (k === 'Penetration' && u.pen); }
  cost(s, card) { const c = this.cards[card.id]; return Math.max(0, c.c - (s === 'me' && c.t === 'Unit' && this.gifts.includes('kindling') && !this.me.unitsTurn ? 1 : 0)); }
  // Why a card cannot be played right now, or null.
  why(card) {
    const c = this.cards[card.id], m = this.me;
    if (this.over || this.who !== 'me') return 'Wait for your turn.';
    if (card.id === 'answer') return this.answered ? 'You already answered.' : m.hand.length < 2 ? 'You need another card to give.' : null;
    if (this.dark && c.t === 'Action') return `The light is out. ${c.n} has no text this turn.`;
    if (c.t === 'Element') return m.used ? 'You already used an Element this turn.' : null;
    if ((c.e || 0) > m.ember) return `${c.n} needs ${c.e} ${this.rift.n}. You have ${m.ember}. Use more Elements.`;
    if (this.cost('me', card) > m.energy) return `${c.n} costs ${this.cost('me', card)} Energy. You have ${m.energy}.`;
    if (c.t === 'Unit' && m.board.length >= 6) return 'Your side is full: six units at most.';
    if (c.aim === 'any' && !m.board.length && !this.foe.board.length) return 'There is no unit to hit.';
    if (c.aim === 'mine' && !m.board.length) return 'You need a unit of yours in play first.';
    if (c.aim === 'duel' && !(m.board.length && this.foe.board.length)) return 'You need a unit of yours and an enemy unit.';
    return null;
  }
  async hurt(s, n, from) { const p = this[s]; p.life = Math.max(0, p.life - n); await this.on('life', { s, n, from }); if (p.life <= 0 && !this.over) this.over = s === 'me' ? 'lost' : 'won'; }
  async heal(s, n) { const p = this[s]; n = Math.min(n, p.start - p.life); if (n > 0 && !this.over) { p.life += n; await this.on('heal', { s, n }); } }
  async raise(s, u, n, h = n) { u.atk += n; u.hp += h; u.max += h; await this.on('grow', { s, u, n }); }
  // Bonuses and damage stay when a unit becomes another card.
  async morph(s, u) {
    const a = this.cards[u.id], id = a.to, b = this.cards[id], hurt = u.max - u.hp;
    u.atk += b.a - a.a; u.max += b.h - a.h; u.hp = Math.max(1, u.max - hurt); u.k = [...new Set([...u.k, ...(b.k || [])])]; u.id = id; await this.on('morph', { s, u });
  }
  async turnStart(s) {
    if (s === 'me' && this.gifts.includes('dew')) await this.heal('me', 1);
    if (this.lit(s)) for (const u of [...this[s].board]) { if (u.id === 'grove-sprout') await this.raise(s, u, 1); else if (this.cards[u.id].to) await this.morph(s, u); }
  }
  canBlock(a, b) { return !b.tired && (!this.has(a, 'Stealth') || this.has(b, 'Stealth') || this.has(b, 'Sentinel')); }
  ignoresLure(blocks) { const used = b => [...blocks].find(([, x]) => x === b)?.[0]; return this.pending.some(a => this.has(a, 'Lure') && !blocks.has(a) && this.me.board.some(b => this.canBlock(a, b) && !(used(b) && this.has(used(b), 'Lure')))); }
  // Best targets for a card or power, used by the opponent and by the tests.
  suggest(s, id) {
    const v = u => this.A(u) + u.hp, mine = [...this[s].board].sort((a, b) => v(b) - v(a)), opp = [...this[this.other(s)].board];
    if (id === 'turf-war') { let best = null; for (const a of mine) for (const b of opp) { const kills = this.A(a) >= b.hp && !(this.has(b, 'Carapace') && !b.shell), dies = this.A(b) >= a.hp, w = (kills ? v(b) : 0) - (dies ? v(a) : 0); if (w > 2 && (!best || w > best[0])) best = [w, a, b]; } return best && best.slice(1); }
    if (id === 'magma-jet') { const t = opp.sort((a, b) => (b.hp <= 3) - (a.hp <= 3) || this.A(b) - this.A(a))[0]; return t ? [t] : null; }
    const t = mine.find(u => !u.k.includes('Anchored') && !this.cards[u.id].to && (this.A(u) > 0)) || null; return t && [t];
  }
  async wound(s, u, n) {
    if (n <= 0) return; if (this.has(u, 'Carapace') && !u.shell) { u.shell = true; await this.on('shell', { s, u }); return; } u.hp -= n; await this.on('wound', { s, u, n });
    if (u.hp > 0 && u.id === 'lava-tortoise' && this.lit(s)) { u.atk++; await this.on('grow', { s, u }); }
  }
  async sweep() { for (const s of ['me', 'foe']) for (const u of [...this[s].board]) if (u.hp <= 0) { await this.on('die', { s, u }); this[s].dead = (this[s].dead || 0) + 1; this[s].lastDead = u.id; this[s].board = this[s].board.filter(x => x !== u); } }
  async enter(s, id) {
    const p = this[s]; if (p.board.length >= 6) return null;
    const u = this.unit(id); p.board.push(u);
    if (s === 'me' && this.gifts.includes('wings') && !p.unitsAll && !u.k.includes('Rush')) u.k.push('Rush');
    if (this.cards[id].c >= 4) for (const a of p.board) if (a !== u && a.id === 'magma-ape') u.atk += 2;
    if (s === 'me' && this.gifts.includes('growth') && !p.unitsAll) { u.atk += 2; u.hp += 2; u.max += 2; }
    await this.on('enter', { s, u }); return u;
  }
  async element(card) {
    const m = this.me; m.hand = m.hand.filter(c => c !== card); m.used = true; m.ember++; m.spark++;
    if (m.max < 10) { m.max++; m.energy++; }
    await this.on('element', { card });
    if (this.lit('me')) for (const u of m.board) if (u.id === 'geyser-toad' && !this.over) await this.hurt('foe', 1, u); else if (u.id === 'dew-snail') await this.heal('me', 1);
  }
  canScout() { const m = this.me; return this.who === 'me' && !this.over && !m.used && m.scouts > 0 && m.energy >= 1 && m.hand.some(c => c.id !== 'answer') && !m.hand.some(c => c.id === this.el) && m.deck.some(c => c.id === this.el); }
  async scout(card) { const m = this.me; m.scouts--; m.energy--; m.used = true; m.hand = m.hand.filter(c => c !== card); m.deck.push(card); const i = m.deck.findIndex(c => c.id === this.el); m.hand.push(m.deck.splice(i, 1)[0]); await this.on('scout', {}); }
  // The player's reply: a card goes down, and the next knock does nothing.
  async answer(card) { const m = this.me; m.hand = m.hand.filter(c => c !== card && c.id !== 'answer'); if (m.deck.length) m.hand.push(m.deck.shift()); this.answered = card.id; await this.on('answer', { card }); }
  async play(s, card, target, target2) {
    const p = this[s], c = this.cards[card.id];
    p.energy -= this.cost(s, card); p.hand = p.hand.filter(x => x !== card);
    await this.on('play', { s, card, target }); if (c.t === 'Action') { p.dead = (p.dead || 0) + 1; p.lastDead = card.id; }
    if (c.t === 'Unit') {
      const u = await this.enter(s, card.id); p.unitsTurn++; p.unitsAll++;
      if (this.lit(s)) {
      if (card.id === 'gentle-blossom') await this.heal(s, 2);
      if (card.id === 'rain-tender') p.max = Math.min(10, p.max + 1);
      if (card.id === 'grove-shepherd') { const t = p.board.filter(x => x !== u && !x.k.includes('Anchored')).sort((a, b) => this.A(b) - this.A(a))[0]; if (t) await this.raise(s, t, 1); }
      }
    }
    else if (card.id === 'fresh-sap') await this.raise(s, target, 2);
    else if (card.id === 'full-bloom') { for (const u of p.board) await this.raise(s, u, 1); }
    else if (card.id === 'turf-war') { const o = this.other(s), x = this.A(target), y = this.A(target2); await this.on('strike', { s, a:target, b:target2, h:0 }); await this.wound(o, target2, x); await this.wound(s, target, y); await this.sweep(); }
    else if (card.id === 'magma-jet') { const o = this.me.board.includes(target) ? 'me' : 'foe'; await this.wound(o, target, 3); await this.sweep(); }
    else if (card.id === 'ember-flock') { await this.enter(s, 'sparkling'); await this.enter(s, 'sparkling'); }
    else if (card.id === 'volcanos-fury') { for (const u of p.board) { u.tmp += 2; u.pen = true; } await this.on('fury', { s }); }
  }
  canPower() { return this.who === 'me' && !this.over && !this.me.power && this.me.spark >= 4 && this.powerOn && (this.rift.power === 'burn' || this.me.board.length > 0); }
  async power(u) { this.me.power = true; this.me.spark -= 4; await this.on('power', {}); if (this.rift.power === 'raise') { if (!u.k.includes('Penetration')) u.k.push('Penetration'); return this.raise('me', u, 1); } await this.hurt('foe', 2, 'power'); }
  canAttack(u) { return !u.tired && (!u.fresh || this.has(u, 'Rush')) && this.A(u) > 0 && !u.k.includes('Anchored'); }
  async attack(s, list) {
    this.attacked = true;
    for (const u of list) { u.tired = true; if (u.id === 'sparkwing' && this.lit(s)) { u.atk++; await this.on('grow', { s, u }); } }
    await this.on('attack', { s, list });
  }
  // blocks: Map attacker -> blocker
  async fightOut(s, list, blocks) {
    const o = this.other(s);
    for (const a of list) {
      if (this.over || a.hp <= 0) continue;
      const b = blocks.get(a), hits = this.has(a, 'Echo') ? 2 : 1;
      for (let h = 0; h < hits && a.hp > 0 && !this.over; h++) {
        await this.on('strike', { s, a, b, h });
        if (b) {
          const dmg = this.A(a), left = Math.max(0, b.hp), back = h === 0 && b.hp > 0 ? this.A(b) : 0;
          if (left > 0) await this.wound(o, b, dmg);
          if (this.has(a, 'Penetration') && dmg > left) await this.hurt(o, dmg - left, a);
          await this.wound(s, a, back);
        } else {
          await this.hurt(o, this.A(a), a);
          if (a.id === 'cinder-fox' && this.lit(s) && !this.over) await this.enter(s, 'sparkling');
        }
      }
    }
    await this.sweep();
  }
  async myAttack(list) { await this.attack('me', list); const b = this.foeBlocks(list); await this.on('blocks', { s:'foe', blocks:b }); await this.fightOut('me', list, b); }
  foeBlocks(list) {
    const free = this.foe.board.filter(u => !u.tired), blocks = new Map();
    let coming = list.reduce((n, a) => n + this.A(a) * (this.has(a, 'Echo') ? 2 : 1), 0);
    for (const a of list.filter(a => this.has(a, 'Lure'))) { const b = free.filter(b => this.canBlock(a, b)).sort((x, y) => this.A(x) + x.hp - this.A(y) - y.hp)[0]; if (b) { blocks.set(a, b); free.splice(free.indexOf(b), 1); coming -= this.A(a); } }
    for (const a of [...list].sort((x, y) => this.A(y) - this.A(x))) {
      if (blocks.has(a)) continue;
      const worth = b => { const kills = this.A(b) >= a.hp, dies = this.A(a) * (this.has(a, 'Echo') ? 2 : 1) >= b.hp; const v = u => this.A(u) + u.hp; return (kills ? v(a) : 0) - (dies ? v(b) : 0) + (this.A(b) === 0 ? 1.5 : 0) + (!dies ? 1 : 0); };
      const best = free.filter(b => this.canBlock(a, b)).map(b => [worth(b), b]).sort((x, y) => y[0] - x[0])[0]; if (!best) continue;
      if (best[0] > 0 || this.fight.wall || coming >= this.foe.life) { blocks.set(a, best[1]); free.splice(free.indexOf(best[1]), 1); coming -= this.A(a); }
    }
    return blocks;
  }
  clear(s) { for (const u of this[s].board) { u.tmp = 0; u.pen = false; } }
  async endTurn() {
    this.dark = false; this.me.hand = this.me.hand.filter(c => c.id !== 'answer');
    this.clear('me'); this.who = 'foe'; this.attacked = false; const f = this.foe;
    if (this.turn > (this.fight.slow || 0)) f.max = Math.min(10, f.max + 1); f.energy = f.max;
    for (const u of f.board) { u.tired = false; u.fresh = false; }
    if (this.turn > 1 && !(this.fight.skip && this.turn % this.fight.skip === 0) && f.deck.length) f.hand.push(f.deck.shift());
    await this.on('turn', { s:'foe' });
    await this.turnStart('foe');
    for (let n = 0; n < (this.fight.one ? 1 : 6) && !this.over; n++) {
      const can = f.hand.filter(c => this.cards[c.id].c <= f.energy).map(c => [c, this.foeTarget(c)]).filter(([c, t]) => t !== false).sort((a, b) => this.cards[b[0].id].c - this.cards[a[0].id].c);
      if (!can.length) break; await this.play('foe', can[0][0], ...(can[0][1] || []));
    }
    const list = this.over ? [] : this.foeAttackers();
    if (list.length) { await this.attack('foe', list); this.pending = list; return list; }
    await this.foeEnd(); return null;
  }
  foeTarget(c) {
    if (c.id === 'magma-jet') { const t = this.me.board.filter(u => u.hp <= 3).sort((a, b) => (this.A(b) + b.hp) - (this.A(a) + a.hp))[0]; return t && this.A(t) + t.hp >= 4 ? [t] : false; }
    if (this.cards[c.id].aim) return this.suggest('foe', c.id) || false;
    return this.foe.board.length >= (c.id === 'ember-flock' ? 5 : 6) ? false : null;
  }
  foeAttackers() {
    const able = this.foe.board.filter(u => this.canAttack(u)), wall = this.me.board.filter(u => !u.tired);
    if (able.map(u => this.A(u)).sort((a, b) => a - b).slice(0, Math.max(0, able.length - wall.length)).reduce((a, b) => a + b, 0) >= this.me.life) return able;
    return able.filter(a => { const v = u => this.A(u) + u.hp; const bad = wall.filter(b => this.A(b) >= a.hp && (this.A(a) < b.hp || v(b) < v(a))); return !bad.length || (this.fight.bold && this.turn >= this.fight.bold ? true : able.length > wall.length + 1); });
  }
  async block(blocks) { const l = this.pending; this.pending = null; await this.on('blocks', { s:'me', blocks }); await this.fightOut('foe', l, blocks); if (!this.over) await this.foeEnd(); }
  async foeEnd() {
    this.clear('foe');
    if (this.fight.hot && this.turn % 3 === 0 && !this.over) { await this.on('rule', { x:'Boiling ground' }); await this.hurt('me', this.fight.hot, 'rule'); }
    const quiet = this.answered;
    if (this.fight.knock && this.turn % 3 === 0 && !this.over) { await this.on('knock', { gave:quiet }); if (!quiet) this.dark = true; }
    if (!quiet && this.fight.erupt && this.turn % 3 === 0 && !this.over) { await this.on('erupt', {}); const n = this.angry ? 2 : 1; for (const s of ['me', 'foe']) for (const u of [...this[s].board]) await this.wound(s, u, n); await this.sweep(); }
    if (!quiet && this.fight.grow && this.turn % 3 === 0 && !this.over && this.foe.board.length) { await this.on('rule', { x:'Overgrowth' }); for (const u of this.foe.board) await this.raise('foe', u, this.angry ? 2 : 1, 1); }
    if (this.over) return;
    const m = this.me; this.answered = null; this.turn++; this.who = 'me'; this.attacked = false; m.used = m.power = false; m.unitsTurn = 0; m.energy = m.max;
    for (const u of m.board) { u.tired = false; u.fresh = false; }
    await this.on('turn', { s:'me' }); await this.turnStart('me');
    if (this.gifts.includes('flame') && this.foe.board.length) { const u = this.foe.board[Math.floor(this.rnd() * this.foe.board.length)]; await this.on('rule', { x:'Living Flame' }); await this.wound('foe', u, 1); await this.sweep(); }
    if (m.deck.length) { const c = m.deck.shift(); if (m.hand.length < 10) m.hand.push(c); await this.on('draw', { card:c }); } else await this.hurt('me', 2, 'empty');
    if (this.fight.knock && this.turn % 3 === 0 && !this.over) { const c = { id:'answer', u:++this.uid }; m.hand.push(c); await this.on('draw', { card:c }); }
  }
}
