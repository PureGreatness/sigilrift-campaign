// The duel screen, laid out like the game's own table: phases, plates, six slots a side, crystals, piles and the END TURN medal.
const kindOf = id => NEUTRAL.includes(id) ? 'neutral' : C[id].r || 'ember';
const SLOTS = [2, 3, 1, 4, 0, 5];
function unitCard(u, o) {
  const c = C[u.id], k = kindOf(u.id), a = u.atk + u.tmp, cls = (x, b) => x > b ? 'up' : x < b ? 'down' : '';
  const words = [u.tired && !o.note && 'Tired', ...u.k.filter(w => !(w === 'Carapace' && u.shell)), u.pen && !u.k.includes('Penetration') && 'Penetration', /^(Hit|Attack|Survive|Element|Each turn)(?=:)/.exec(c.x)?.[0]].filter(Boolean).join(', ');
  return `<button class="unit ${k} ${o.cls} ${u.tired ? 'tired' : ''}" data-u="${u.u}" data-id="${u.id}" aria-label="${c.n}, attack ${a}, life ${u.hp}. ${c.x} ${o.note}"><span class="art"><img src="img/${u.id}.webp" alt="" draggable="false"></span><img class="fr" src="img/unit-${k}.webp" alt="" draggable="false">
    ${o.note || words ? `<em class="kw ${o.note ? 'note' : ''}">${o.note || words}</em>` : ''}<em class="nm">${c.n}</em><b class="at ${cls(a, c.a)}">${a}</b><b class="hp ${cls(u.hp, u.max)}">${u.hp}</b></button>`;
}
function row(list, turn, make) {
  const spots = Array(6).fill(null);
  for (const u of list) if (u.slot != null && !spots[u.slot]) spots[u.slot] = u; else u.slot = null;
  for (const u of list) if (u.slot == null) { u.slot = SLOTS.find(i => !spots[i]); spots[u.slot] = u; }
  return spots.map(u => `<div class="slot ${turn ? 'turn' : ''} ${u ? 'full' : ''}">${u ? make(u) : ''}</div>`).join('');
}
const crystals = (now, max) => Array.from({ length:10 }, (_, i) => `<i class="${i < now ? 'on' : i < max ? 'spent' : ''}">${i + 1}</i>`).join('');
const piles = p => `<div><span class="arch">${p.dead ? `<img src="img/${p.lastDead}.webp" alt="">` : ''}</span>Graveyard (${p.dead || 0})</div><div><span class="deck"></span>Deck (${p.deck.length})</div>`;
const sparks = n => `Spark ${[0, 1, 2, 3].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}`;
function duelView(g, v) {
  const $ = s => document.querySelector(s), m = g.me, f = g.foe, r = v.rift;
  $('#phases').innerHTML = ['Element', 'Play', 'Combat', 'End'].map(p => `<span class="${p === v.phase ? 'on' : ''}">${p}</span>`).join('');
  $('#turnno').textContent = `${g.who === 'me' ? 'Your' : 'Enemy'} turn ${g.turn}`;
  $('#foe').innerHTML = `<div class="nums"><h3>${v.fight.n}</h3><span>${f.hand.length} in hand</span></div><img class="face" src="img/${v.fight.art}.webp" alt=""><b class="life">${f.life}</b>`;
  $('#foetray').innerHTML = crystals(f.energy, f.max); $('#metray').innerHTML = crystals(m.energy, m.max);
  $('#foepiles').innerHTML = piles(f); $('#mepiles').innerHTML = piles(m);
  $('#rule').innerHTML = v.rule ? `<span>${v.rule}</span>` : '';
  $('#foerow').innerHTML = row(f.board, false, u => unitCard(u, v.look(u, 'foe'))); $('#merow').innerHTML = row(m.board, v.my, u => unitCard(u, v.look(u, 'me')));
  $('#foerow').style.setProperty('--n', f.board.length); $('#merow').style.setProperty('--n', m.board.length);
  $('#me').innerHTML = `<img class="face" src="img/${r.face}.webp" alt=""><b class="life">${m.life}</b><div class="nums"><span class="aff" aria-label="${r.n} ${m.ember}"><img src="img/sign-${v.id}.webp" alt="">${m.ember}</span>${!g.powerOn ? '' : m.spark >= 4 ? `<button class="use" data-act="power" ${v.my && g.canPower() ? '' : 'disabled'}>Use power</button>` : `<span class="spark">${sparks(m.spark)}</span>`}</div>`;
  $('#chips').innerHTML = (v.scout ? '<button data-act="scout">Scout: 1 Energy</button>' : '') + g.gifts.map(k => `<span>${r.gifts[k].n}</span>`).join('');
  const left = m.energy ? `${m.energy} Energy left` : '';
  $('#end').className = `${v.main === 'End turn' && v.idle ? 'glow' : ''} ${v.hintMain ? 'hint' : ''}`; $('#end').disabled = !v.on;
  $('#end').innerHTML = `<strong>${v.on ? v.main : 'Enemy turn'}</strong>${v.on && v.main === 'End turn' && left ? `<small>${left}</small>` : ''}`;
}
