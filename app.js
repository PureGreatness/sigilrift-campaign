{
const $ = s => document.querySelector(s), KEY = 'ember-rift-1', fresh = () => ({ done:[], choice:null, gifts:[], stars:{} }), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 120) : ms * speed));
let speed = 1, ALL = { rift:'ember', ember:fresh(), root:fresh() }, S = ALL.ember, R = RIFTS.ember, sel = null, g = null, D = null, talking = false;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(ALL)); } catch {} };
const art = id => `img/${id}.webp`, scene = id => C[id]?.t === 'Action' || C[id]?.t === 'Element';

/* ---------- cards ---------- */
const frame = id => C[id].t === 'Element' ? `element-${C[id].r || 'ember'}` : `frame-${kindOf(id)}`;
function useRift(id) {
  ALL.rift = id; S = ALL[id]; R = RIFTS[id]; FIGHTS = R.fights; GIFTS = R.gifts; CHESTS = R.chests; sel = null; document.body.className = id;
  $('h1').innerHTML = `Rift ${R.no}: ${R.n}<small>${R.sub}</small>`; save(); drawMap();
}
function card(id, o = {}) {
  const c = C[id], u = o.u, el = c.t === 'Element', tag = o.tag || 'div', cls = ['card', el && 'el', kindOf(id), o.cls].filter(Boolean).join(' ');
  const a = u ? u.atk + u.tmp : c.a, h = u ? u.hp : c.h, up = (x, b) => x > b ? ' up' : x < b ? ' down' : '';
  const text = c.x;
  return `<${tag} class="${cls}" ${o.attr || ''} aria-label="${c.n}${c.t === 'Unit' ? `, attack ${a}, life ${h}` : ''}. ${c.x}">
    <span class="art ${scene(id) ? 'full' : ''}"><img src="${art(id)}" alt="" draggable="false"></span><img class="fr" src="${art(frame(id))}" alt="" draggable="false">
    <em class="nm" ${c.n.length > 13 ? 'style="font-size:8.4cqw"' : ''}>${c.n}</em>${el ? '<em class="kind">Element</em>' : `<em class="co">${o.cost ?? c.c}</em><em class="pi">${'<i></i>'.repeat(c.e || 0)}</em>`}
    <em class="tx">${c.x.length > 44 && !u ? `<span style="font-size:7.6cqw">${text}</span>` : text}</em>
    ${c.t === 'Unit' ? `<em class="at${up(a, c.a)}">${a}</em><em class="hp${u ? up(h, u.max) : ''}">${h}</em>` : ''}</${tag}>`;
}
function zoom(node, id, why) {
  const z = $('#zoom'); if (!node) { if (!z.hidden) { z.hidden = true; bubble(); } return; }
  const words = Object.keys(WORDS).filter(w => new RegExp(`\\b${w}\\b`).test(C[id].x));
  const u = node.dataset.u && [...g.me.board, ...g.foe.board].find(x => x.u == node.dataset.u), state = !u ? '' : g.dark && g.me.board.includes(u) ? 'The light is out: it has no text this turn.' : u.tired ? 'Tired: it cannot attack or block until its owner’s next turn.' : g.me.board.includes(u) && g.who === 'me' && !g.attacked && !g.canAttack(u) && g.A(u) && !u.k.includes('Anchored') ? 'It can attack from your next turn.' : '';
  z.innerHTML = card(id) + `<div class="help"><p>${HELP[id]}</p>${words.length ? `<ul>${words.map(w => `<li><b>${w}:</b> ${WORDS[w]}</li>`).join('')}</ul>` : ''}${why || state ? `<p class="state">${why || state}</p>` : ''}</div>`; z.hidden = false; $('#tip').hidden = $('#tipline').hidden = true;
  const r = node.getBoundingClientRect(), h = z.offsetHeight, right = r.right + 262 < innerWidth;
  z.style.left = (right ? r.right + 10 : Math.max(6, r.left - 260)) + 'px'; z.style.top = Math.max(6, Math.min(innerHeight - h - 6, r.top - 60)) + 'px';
}
addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const n = e.target.closest('#duel [data-id]'); zoom(n, n?.dataset.id); });
let held, wasHeld = false, touch = false;
addEventListener('pointerdown', e => { wasHeld = false; touch = e.pointerType !== 'mouse'; if (!touch) return; const n = e.target.closest('#duel [data-id]'); clearTimeout(held); if (n) held = setTimeout(() => { wasHeld = true; zoom(n, n.dataset.id); }, 380); });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { clearTimeout(held); if (e.pointerType !== 'mouse') zoom(null); });
addEventListener('contextmenu', e => { if (e.target.closest('#duel')) e.preventDefault(); });

/* ---------- three knocks ---------- */
let audio;
function thud(at, high) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume();
    const t = audio.currentTime + at, o = audio.createOscillator(), v = audio.createGain(), n = audio.createBufferSource(), f = audio.createBiquadFilter(), w = audio.createGain(), len = high ? .16 : .5;
    o.frequency.setValueAtTime(high ? 230 : 95, t); o.frequency.exponentialRampToValueAtTime(high ? 130 : 40, t + len * .6);
    v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(high ? .3 : .6, t + .006); v.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(v).connect(audio.destination); o.start(t); o.stop(t + len + .05);
    const b = audio.createBuffer(1, audio.sampleRate * .08, audio.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
    n.buffer = b; f.type = 'lowpass'; f.frequency.value = high ? 1400 : 420; w.gain.value = high ? .18 : .35; n.connect(f).connect(w).connect(audio.destination); n.start(t);
  } catch {}
}
// back: the player's own three knocks. Always written on screen too, never sound alone.
async function knocks(back) {
  const k = $('#knock'); k.className = back ? 'back' : ''; k.innerHTML = '<div><i></i><i></i><i></i></div><p></p>'; k.hidden = false;
  for (let i = 0; i < 3; i++) {
    if (!ALL.mute && speed === 1) { thud(0, back); if (!back) try { navigator.vibrate?.(45); } catch {} }
    k.querySelectorAll('i')[i].className = 'on'; k.querySelector('p').textContent = back ? 'You knock back.' : ['Knock.', 'Knock. Knock.', 'Knock. Knock. Knock.'][i];
    if (!calm && !back) for (const q of ['#duel', '#map']) $(q).animate([{ transform:'none' }, { transform:'translateY(5px)' }, { transform:'none' }], { duration:170 });
    await wait(back ? 260 : 420);
  }
  await wait(450); k.hidden = true;
}

/* ---------- progress ---------- */
const status = id => S.done.includes(id) ? 'done' : id === 'f4a' && S.choice === 'forge' || id === 'f4b' && S.choice === 'nest' ? 'shut' : id === 'f1' ? 'open'
  : ORDER.some(p => S.done.includes(p) && FIGHTS[p].next.includes(id)) && (!id.startsWith('f4') || S.choice) ? 'open' : 'shut';
function kinds(upTo) {
  const out = [], n = upTo ? ORDER.indexOf(upTo) : 99;
  ORDER.forEach((id, i) => { if (upTo ? i <= n && (i === n || S.done.includes(id)) : S.done.includes(id) || status(id) === 'open') out.push(...FIGHTS[id].cards); });
  return [...new Set(out)];
}
const elements = k => Math.max(8, Math.round(k * 3 * .67));
// The boss card joins last; the finished deck is always exactly 60 cards.
const deckList = () => { const l = kinds().map(c => [c, 3]), end = S.done.includes('f9'); if (end) l.push([R.reward, R.copies]); return [[R.el, end ? 60 - l.reduce((n, x) => n + x[1], 0) : elements(l.length)], ...l]; };
const deckFor = id => { const k = kinds(id); return [...Array(elements(k.length)).fill(R.el), ...k.flatMap(x => [x, x, x])]; };

/* ---------- map ---------- */
const no1 = id => R.no + '-' + id.replace(/\D/g, ''), stars = id => S.stars?.[id] || [], count = (s = S) => Object.values(s.stars || {}).flat().filter(Boolean).length;
const starRow = l => [0, 1, 2].map(i => `<i class="star ${l[i] ? 'on' : ''}"></i>`).join('');
const svg = (cls, box, body) => `<svg class="mark ${cls}" viewBox="0 0 ${box}" aria-hidden="true">${body}</svg>`;
const LOCK = svg('lock', '24 26', '<path d="M6 12V8a6 6 0 0 1 12 0v4" fill="none" stroke="#c4ccd2" stroke-width="3"/><rect x="3" y="11" width="18" height="14" rx="2.5" fill="#8f9aa3" stroke="#20272d"/><path d="M12 15.5v5" stroke="#20272d" stroke-width="3" stroke-linecap="round"/>');
const WON = svg('won', '24 24', '<circle cx="12" cy="12" r="11" fill="#23713d" stroke="#f0dca8" stroke-width="1.6"/><path d="M6.5 12.5l4 4 7.5-8.5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>');
const blade = '<path d="M4 2l3 .6L20.4 18l-2.2 2.2L3.4 5z" fill="#fff3cf" stroke="#4a2b0a"/><path d="M15.6 21.6l6-6M20 20l4 4" stroke="#4a2b0a" stroke-width="4" stroke-linecap="round"/><path d="M15.6 21.6l6-6M20 20l4 4" stroke="#e8b64c" stroke-width="2.2" stroke-linecap="round"/>';
const SWORDS = svg('fight', '28 28', `${blade}<g transform="matrix(-1 0 0 1 28 0)">${blade}</g>`);
const links = d => `<path d="${d}" fill="none" stroke="#14181c" stroke-width="7"/><path d="${d}" fill="none" stroke="#8b959d" stroke-width="4.6" stroke-dasharray="7 3" stroke-linecap="round"/>`;
const CHAIN = svg('chain', '100 100', links('M4 20Q50 62 96 24') + links('M8 84Q50 44 94 80'));
const CHEST = '<svg viewBox="0 0 46 38" aria-hidden="true"><path d="M4 16q0-12 12-12h14q12 0 12 12z" fill="#8a4b1c" stroke="#2a1406" stroke-width="2"/><path d="M4 17h38v17H4z" fill="#6d3813" stroke="#2a1406" stroke-width="2"/><path d="M11 5v29M35 5v29M4 17h38" stroke="#e8b64c" stroke-width="3.4"/><rect x="18.5" y="13" width="9" height="10" rx="1.5" fill="#ffd36b" stroke="#2a1406"/></svg>';
function drawMap() {
  const p = id => FIGHTS[id].map;
  const lines = ORDER.flatMap(a => FIGHTS[a].next.map(b => { const [x, y] = p(a), [u, v] = p(b); const lit = S.done.includes(a) && status(b) !== 'shut'; return `<path class="leg ${lit ? 'lit' : ''}" d="M${x} ${y}Q${(x + u) / 2 + (v - y) * .22} ${(y + v) / 2 - Math.abs(x - u) * .18} ${u} ${v}"/>`; })).join('');
  sel ??= ORDER.find(id => status(id) === 'open') || 'f9'; const have = count();
  $('#total').innerHTML = `<i class="star on"></i>${have}/27`;
  $('#isle').innerHTML = `<svg class="road" viewBox="0 0 100 100" aria-hidden="true">${lines}</svg>` + ORDER.map(id => { const f = FIGHTS[id], s = status(id);
    return `<button class="spot ${s} ${f.boss ? 'boss' : ''} ${sel === id ? 'sel' : ''}" data-spot="${id}" style="left:${f.map[0]}%;top:${f.map[1]}%" aria-label="${no1(id)}, ${f.n}, ${s === 'shut' ? 'locked' : s === 'done' ? `won, ${stars(id).filter(Boolean).length} stars` : 'ready'}"><i><img src="${art(f.art)}" alt=""></i>${s === 'done' ? WON : s === 'open' ? SWORDS : (f.boss ? CHAIN : '') + LOCK}<span class="tagname" style="font-style:normal"><u>${f.boss ? 'Boss' : no1(id)}</u><b>${f.n}</b>${s === 'done' ? `<span>${starRow(stars(id))}</span>` : ''}</span></button>`; }).join('');
  $('#chests').innerHTML = '<p>Rift<br>rewards</p>' + CHESTS.map(([n, name], i) => `${i ? `<i class="bar2 ${have >= n ? 'on' : ''}"></i>` : ''}<button data-chest="${i}" class="${have >= n ? 'got' : ''}" aria-label="${name}, ${n} stars">${CHEST}<span>${n}<i class="star on"></i></span></button>`).join('');
  const s = status(sel), Gd = s !== 'done' && guideFor(ALL.rift, sel), f = { ...FIGHTS[sel], ...Gd?.fight }, rule = f.ruleAngry && S.choice === 'forge' ? f.ruleAngry : f.rule, got = stars(sel);
  const lost = sel === 'f4a' && S.choice === 'forge' || sel === 'f4b' && S.choice === 'nest';
  $('#info').innerHTML = `<div class="who"><img src="${art(f.art)}" alt=""><div><p>${f.boss ? 'Final Trial' : `Trial ${no1(sel)}${f.side ? ` · ${f.side}` : ''}`}</p><h2>${f.n}</h2><p>${f.life} life</p></div></div>
    ${rule ? `<p class="rule">${rule}</p>` : ''}<p class="learn"><b>You learn:</b> ${f.lesson}.${Gd ? ` ${R.guide} tells you every move.` : ''}</p>
    <div><h3>Goals</h3><ul class="goals">${goals(f).map((x, i) => `<li><i class="star ${got[i] ? 'on' : ''}"></i>${x}</li>`).join('')}</ul></div>
    ${f.cards.length || f.boss ? `<div><h3>${s === 'done' ? 'Added to your deck' : f.boss ? `Reward for winning, ${R.copies === 1 ? '1 copy' : `${R.copies} copies`}` : 'New in your deck, 3 of each'}</h3><div class="news">${(f.boss ? [R.reward] : f.cards).map(c => card(c)).join('')}</div></div>` : ''}
    ${s === 'open' ? `<div class="acts"><button class="gold" id="go">Fight</button><button class="quiet" id="skip">Skip (preview only)</button></div>` : s === 'done' ? `<div class="acts"><button class="stone" id="go">${guideFor(ALL.rift, sel) ? 'Fight alone' : 'Fight again'}</button>${guideFor(ALL.rift, sel) ? '<button class="quiet" id="again">Guided again</button>' : ''}</div>` : `<p>${lost ? 'You took the other path.' : sel.startsWith('f4') ? 'Win the fight before the fork, then choose a path.' : 'Win the fights before this one first.'}</p>`}`;
}
$('#chests').onclick = e => { const b = e.target.closest('[data-chest]'); if (!b) return; const [n, name, x] = CHESTS[b.dataset.chest], left = n - count(); show(`<h2>${name}</h2><p>${x}</p><p>${left > 0 ? `${left} more ${left === 1 ? 'star' : 'stars'} to open this chest. You can repeat any fight for its missing stars.` : 'Yours. It is a sample in this preview.'}</p><button class="gold" data-close>Close</button>`); };
$('#isle').onclick = e => { const b = e.target.closest('[data-spot]'); if (b) { sel = b.dataset.spot; drawMap(); if (innerWidth <= 820) $('#info').scrollIntoView({ behavior:calm ? 'auto' : 'smooth', block:'nearest' }); } };
$('#info').onclick = async e => { if (e.target.id === 'go') { const id = sel; if (await talk(FIGHTS[id].before, FIGHTS[id])) start(id, S.done.includes(id)); } if (e.target.id === 'again') start(sel); if (e.target.id === 'skip') won(sel); };
$('#deckbtn').onclick = () => { const l = deckList(), have = Object.fromEntries(l), all = [R.el, ...new Set(ORDER.flatMap(i => FIGHTS[i].cards)), R.reward];
  show(`<h2>${R.deck}</h2><p>${l.reduce((n, x) => n + x[1], 0)} of 60 cards. You start with two simple units, and each Trial adds the card it teaches. ${S.done.includes('f9') ? 'Your deck is complete and ready to play against friends.' : ''}</p>
  <div class="cards">${all.map(c => `<div class="${have[c] ? '' : 'later'}">${card(c)}${have[c] ? 'x' + have[c] : 'Later'}</div>`).join('')}</div><button class="gold" data-close>Close</button>`); };
const sound = () => { $('#mute').textContent = ALL.mute ? 'Sound off' : 'Sound on'; };
$('#mute').onclick = () => { ALL.mute = !ALL.mute; save(); sound(); if (!ALL.mute) thud(0); };
$('#story').onclick = () => { const all = R.journal.filter(([id]) => !id || S.done.includes(id)), left = 9 - S.done.length;
  show(`<h2>Your journal</h2><div class="journal">${all.map(([id, n, x]) => `<article><h3>${n}${id ? `<small>${id === 'f9' ? FIGHTS[id].n : no1(id)}</small>` : ''}</h3><p>${x}</p></article>`).join('') || '<p>Your first page is still empty.</p>'}</div>${left ? '<p>Each Trial you win adds a page.</p>' : ''}<button class="gold" data-close>Close</button>`); };
$('#rifts').onclick = async () => {
  const open = ALL.ember.done.includes('f9'), tile = (id, art, x) => `<button data-v="${id}" class="${ALL.rift === id ? 'on' : ''}"><img class="full" src="img/${art}.webp" alt=""><h3>${RIFTS[id].no}. ${RIFTS[id].n}</h3><p>${x}</p></button>`;
  const v = await ask(`<h2>The rifts</h2><div class="pick">${tile('ember', 'map', `${count(ALL.ember)}/27 stars`)}${tile('root', 'map-root', open ? `${count(ALL.root)}/27 stars` : 'Opens after Ember. You can enter now, in this preview only.')}</div><p>Tide and Abyss come next.</p><div class="acts"><button class="quiet" data-v="reset">Start ${R.n} over</button><button class="gold" data-v="">Close</button></div>`);
  if (v === 'reset') { if (await ask(`<h2>Start ${R.n} over?</h2><p>Your progress in this rift will be lost.</p><div class="acts"><button class="gold" data-v="1">Start over</button><button class="stone" data-v="">Keep playing</button></div>`)) { ALL[ALL.rift] = fresh(); useRift(ALL.rift); } }
  else if (v) useRift(v);
};

/* ---------- windows ---------- */
function show(html) { const m = $('#modal'); m.innerHTML = `<div class="win" role="dialog">${html}</div>`; m.hidden = false; m.scrollTop = 0; m.onclick = e => { if (e.target.closest('[data-close]') || e.target === m) m.hidden = true; }; }
const ask = html => new Promise(r => { show(html); $('#modal').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { $('#modal').hidden = true; r(b.dataset.v); } }; });

/* ---------- dialogue ---------- */
async function talk(list, f) {
  if (talking) return false; talking = true; const t = $('#talk'); let skip = false; const queue = [...list];
  while (queue.length) {
    let line = queue.shift();
    if (line[0] === 'nest' || line[0] === 'forge') { if (line[0] !== (S.choice || 'nest')) continue; line = line.slice(1); }
    if (line[0] === 'choice') { t.hidden = true; if (!S.choice) await choose(); continue; }
    if (line[0] === 'gift') { t.hidden = true; if (!S.gifts.length) await gift(); continue; }
    if (line[0] === 'gave') { if (!ALL.gave) continue; line = [line[1], line[2].replace('{card}', C[ALL.gave].n.toLowerCase())]; }
    if (skip) continue; if (line[0] === 'knock') { t.hidden = true; await knocks(); continue; } t.hidden = false;
    if (line[0] === 'ask') { // optional questions: ask as many as you like, then move on
      const left = line[1]; if (!left.length) continue;
      t.innerHTML = `<div class="box" role="dialog"><img class="pic round" src="img/${R.face}.webp" alt=""><div><h2>Ask ${R.guide}</h2><div class="asks">${left.map((q, i) => `<button data-q="${i}">${q[0]}</button>`).join('')}</div></div><div class="acts"><button class="gold" data-q="">Move on</button></div></div>`;
      const q = await new Promise(done => { t.onclick = e => { const b = e.target.closest('[data-q]'); if (b) done(b.dataset.q); }; });
      if (q !== '') queue.unshift(...left[q][1].map(x => ['o', x]), ['ask', left.filter((_, i) => i !== +q)]); continue;
    }
    const [w, text] = line;
    t.innerHTML = `<div class="box ${w === 'v' ? 'tell below' : w ? '' : 'tell'}" role="dialog">${w === 'o' ? `<img class="pic round" src="img/${R.face}.webp" alt="">` : w === 'f' ? `<img class="pic" src="${art(f.art)}" alt="">` : ''}<div>${w ? `<h2>${w === 'o' ? R.guide : w === 'v' ? 'From far below' : f.n}</h2>` : ''}<p></p></div><div class="acts"><button class="quiet" data-skip>Skip</button><button class="gold" data-next>Next</button></div></div>`;
    const p = t.querySelector('p'); t.querySelector('[data-next]').focus({ preventScroll:true });
    await new Promise(done => { let i = calm ? text.length : 0; const tick = setInterval(() => { p.textContent = text.slice(0, ++i); if (i >= text.length) clearInterval(tick); }, 16);
      t.onclick = e => { if (e.target.closest('[data-skip]')) { skip = true; clearInterval(tick); done(); } else if (i < text.length) { i = text.length; p.textContent = text; clearInterval(tick); } else done(); }; });
  }
  t.hidden = true; talking = false; return true;
}
async function choose() {
  S.choice = await ask(`<h2>Which way?</h2><p>Your choice changes the next fight, and how ${R.boss} meets you.</p><div class="pick">${R.paths.map(([a, n, x], i) => `<button data-v="${['nest', 'forge'][i]}"><img class="${scene(a) ? 'full' : ''}" src="${art(a)}" alt=""><h3>${n}</h3><p>${x}</p></button>`).join('')}</div>`); save();
}
async function gift() {
  const n = S.choice === 'forge' ? 2 : 1; const got = [];
  while (got.length < n) got.push(await ask(`<h2>${n === 2 ? (got.length ? 'Choose your second gift' : 'Choose two gifts') : 'Choose a gift'}</h2><p>It starts working after your last guided Trial, and lasts until the end of this rift.</p><div class="pick">${Object.entries(GIFTS).filter(([k]) => !got.includes(k)).map(([k, x]) => `<button data-v="${k}"><img class="${x.art === 'living-vent' || scene(x.art) ? 'full' : ''}" src="${art(x.art)}" alt=""><h3>${x.n}</h3><p>${x.x}</p></button>`).join('')}</div>`));
  S.gifts = got; save();
}
async function won(id) {
  const first = !S.done.includes(id); $('#duel').hidden = true; $('#tip').hidden = $('#tipline').hidden = true; $('#map').hidden = false; if (first) S.done.push(id);
  await talk(FIGHTS[id].after, FIGHTS[id]); save(); sel = first ? ORDER.find(x => status(x) === 'open') || id : id; drawMap();
  if (first && id === 'f9') { const n = R.nextRift; const go = await ask(`<h2>Conqueror of ${R.n}</h2><p>${R.end}</p><div class="cards"><div style="--w:190px">${card(R.reward)}x${R.copies}</div></div><p>${R.deck} is complete: 60 cards, ready to play against friends.</p><div class="acts">${n ? `<button class="gold" data-v="${n}">Go to ${RIFTS[n].n}</button><button class="stone" data-v="">Back to the map</button>` : '<button class="gold" data-v="">Back to the map</button>'}</div>`); if (go) useRift(go); }
}

/* ---------- duel ---------- */
async function start(id, free) {
  const G = free ? null : guideFor(ALL.rift, id), f = { ...FIGHTS[id], ...G?.fight }, deck = deckFor(id); $('#map').hidden = true; $('#duel').hidden = false; zoom(null);
  D = { id, f, G, busy:false, pick:null, atk:new Set(), blocks:new Map(), blocker:null, guide:G && readGuide(G.steps), gi:0, tips:new Set(), msg:'', quit:false, warned:false };
  const mine = D;
  // In a guided fight the first cards are fixed; the rest of the deck follows.
  g = new Duel({ C, rift:R, fight:f, deck, must:f.cards[0], order:G ? [...G.order, ...deck] : null, start:G?.start, gifts:S.gifts.length && !G && ORDER.indexOf(id) > 5 ? S.gifts : [], angry:S.choice === 'forge', units:f.boss && S.choice !== 'forge' ? [R.ally] : [], on:(n, d) => mine.quit ? null : onEvent(n, d) });
  g.powerOn = ORDER.indexOf(id) >= 5; D.msg = G ? 'Your turn.' : 'Your turn. Use an Element first.'; tips(); draw();
}
// The current instruction. If a fight ever leaves the script, the player simply goes on alone.
function cue() { if (!D?.guide || D.busy || g.over || g.who !== 'me' && !g.pending) return null; const c = cueOf(g, D); if (!c || c.broken) { D.guide = null; return null; } return c; }
function nudge() { const t = $('#tip'); t.classList.remove('no'); void t.offsetWidth; t.classList.add('no'); }
const node = u => document.querySelector(`#duel [data-u="${u.u}"]`), face = s => $(s === 'me' ? '#me .life' : '#foe .life');
function pop(el, text, color) { if (!el) return; const r = el.getBoundingClientRect(), n = document.createElement('div'); n.className = 'float'; n.textContent = text; if (color) n.style.color = color; n.style.left = r.left + r.width / 2 - 18 + 'px'; n.style.top = r.top + r.height / 3 + 'px'; document.body.append(n); setTimeout(() => n.remove(), 1400); n.animate([{ transform:'translateY(0)' }, { transform:'translateY(-46px)', opacity:0 }], { duration:900, easing:'ease-out' }).onfinish = () => n.remove(); }
const move = (el, frames, ms) => el && !calm ? Promise.race([el.animate(frames, { duration:ms * speed, easing:'ease-in-out' }).finished.catch(() => {}), wait(ms + 60)]) : null;
async function onEvent(n, d) {
  if (n === 'strike') { const a = node(d.a), t = d.b ? node(d.b) : face(d.s === 'me' ? 'foe' : 'me'); if (a && t) { const p = a.getBoundingClientRect(), q = t.getBoundingClientRect(); a.style.zIndex = 9; move(a, [{ transform:'none' }, { transform:`translate(${(q.left + q.width / 2 - p.left - p.width / 2) * .75}px,${(q.top + q.height / 2 - p.top - p.height / 2) * .75}px) scale(1.06)` }, { transform:'none' }], 460); await wait(230); } return; }
  if (n === 'wound') { pop(node(d.u), '-' + d.n); draw(); return wait(260); }
  if (n === 'life') { draw(); pop(face(d.s), '-' + d.n); return wait(320); }
  if (n === 'grow') { draw(); pop(node(d.u), '+' + (d.n || 1), '#8df0a0'); return wait(260); }
  if (n === 'heal') { draw(); pop(face(d.s), '+' + d.n, '#8df0a0'); return wait(260); }
  if (n === 'shell') { pop(node(d.u), 'No damage', '#ffe08a'); draw(); return wait(500); }
  if (n === 'morph') { draw(); move(node(d.u), [{ transform:'rotateY(90deg)' }, { transform:'none' }], 320); return wait(340); }
  if (n === 'die') { await move(node(d.u), [{ opacity:1 }, { opacity:0, transform:'scale(.6) rotate(8deg)' }], 260); return; }
  if (n === 'erupt') { D.msg = 'The rift erupts!'; draw(); if (!calm) { $('#duel').classList.add('quake'); setTimeout(() => $('#duel').classList.remove('quake'), 600); } return wait(700); }
  if (n === 'answer') { ALL.gave = d.card.id; save(); D.msg = `You give ${C[d.card.id].n}, and you knock back.`; draw(); return knocks(true); }
  if (n === 'knock') { D.msg = 'Three knocks...'; draw(); await knocks(); if (d.gave) { D.msg = ALL.rift === 'root' ? `From far below: “${C[d.gave].n}...?” The light stays on.` : 'Something listens. The light stays on.'; draw(); return wait(1500); } D.msg = 'The light goes out.'; $('#duel').classList.add('dark'); draw(); return wait(700); }
  if (n === 'rule') { D.msg = d.x + '.'; draw(); return wait(600); }
  if (n === 'play' && d.s === 'foe') { D.msg = `${D.f.n} plays ${C[d.card.id].n}.`; draw(); return wait(850); }
  if (n === 'attack' && d.s === 'foe') { D.msg = `${D.f.n} attacks!`; draw(); return wait(300); }
  if (n === 'blocks' && d.s === 'foe') { if (d.blocks.size) { D.msg = [...d.blocks].map(([a, b]) => `${C[b.id].n} blocks ${C[a.id].n}.`).join(' '); draw(); return wait(850); } return; }
  if (n === 'turn') { D.msg = d.s === 'foe' ? `${D.f.n}’s turn.` : 'Your turn.'; draw(); return wait(d.s === 'foe' ? 550 : 350); }
  draw(); if (n === 'enter') { move(node(d.u), [{ transform:'scale(1.35)', opacity:0 }, { transform:'none', opacity:1 }], 260); return wait(200); }
}
// Short lessons that show up once, when they first matter.
function tips() {
  const m = g.me, has = id => m.hand.some(c => c.id === id && !g.why(c)), once = (k, when, t) => { if (when && !D.tips.has(k)) { D.tips.add(k); D.tip = t; D.at = AT[k] ?? '#me'; if (C[D.at]) see(D.at); return true; } }, see = id => { S.seen ??= []; if (!S.seen.includes(id)) { S.seen.push(id); save(); } };
  if (g.who !== 'me' || D.guide) return; D.name = ''; const id = D.id, able = m.board.filter(u => g.canAttack(u)).length, on = x => m.board.some(u => u.id === x); D.tip = '';
  const list = [['knock', m.hand.some(c => c.id === 'answer'), 'It will knock after the enemy turn. Tap Answer, then give a card you do not need. You draw a new one, and the light stays on.'], ['dark', g.dark, 'The light is out. Your cards have no text this turn, and you cannot play Actions. Units can still attack and block.'], ...(ALL.rift === 'ember' ? [
    ['tired', id === 'f2' && able, 'Attacking makes a unit tired, so it cannot block. Keep one at home if you are worried.'],
    ['fox', id === 'f2' && m.board.some(u => u.id === 'cinder-fox' && g.canAttack(u)), 'If Cinder Fox damages the enemy Riftwalker, you get a Sparkling.'],
    ['jet', has('magma-jet'), 'Tap Magma Jet, then tap the unit you want to hit. Old Stump has exactly 3 life.'],
    ['aff', id.startsWith('f4') && m.ember < 2, 'Blazing Gryphon shows two flames: you need 2 Ember. Ember is never spent.'],
    ['rush', has('blazing-gryphon'), 'Play Blazing Gryphon and attack with it right now. That is Rush.'],
    ['power', g.canPower(), 'You have 4 Sparks. Tap Use power: 2 damage to the enemy Riftwalker.'],
    ['tort', on('lava-tortoise'), 'Block with Lava Tortoise. Every hit it survives gives it +1 attack.'],
    ['wide', id === 'f7' && able > g.foe.board.filter(u => !u.tired).length, 'You have more attackers than it has blockers. Some will get through.'],
    ['echo', id === 'f8' && m.board.some(u => u.id === 'basalt-golem' && g.canAttack(u)), 'Basalt Golem hits twice when it attacks. The blocker only hits back once.'],
    ['fury', has('volcanos-fury') && able > 1, 'Play Volcano’s Fury before you attack: +2 attack, and the extra damage goes through blockers.'],
    ['boom', id === 'f9' && g.turn % 3 === 0, 'The rift erupts at the end of the dragon’s turn, unless you answer the knock. Small units will not survive it.']
  ] : [
    ['bloom', has('gentle-blossom') && m.life < m.start, 'Gentle Blossom heals 2 when it enters. You are hurt, so play it now.'],
    ['keep', has('gentle-blossom') && m.life === m.start && id === 'f1', 'You are not hurt yet. Gentle Blossom heals 2, so you may keep it for later.'],
    ['sprout', on('grove-sprout'), 'Grove Sprout gets +1/+1 at the start of each of your turns. Keep it safe for a while.'],
    ['snail', on('dew-snail'), 'With Dew Snail in play, every Element you use heals you.'],
    ['sap', has('fresh-sap'), 'Tap Fresh Sap, then tap your unit. +2/+2 stays forever.'],
    ['larva', on('leaf-larva'), 'Leaf Larva is weak now. Do not block with it: in two turns it is a 5/4 butterfly.'],
    ['fly', on('isle-butterfly'), 'Your butterfly has Stealth. Only units with Stealth or Sentinel can block it. Attack!'],
    ['power', g.canPower(), 'You have 4 Sparks. Tap Use power, then your best unit: +1/+1 and Penetration, forever.'],
    ['war', has('turf-war') && g.suggest('me', 'turf-war'), 'Turf War: tap your bigger unit, then the enemy it should fight.'],
    ['rain', has('rain-tender'), 'Play Rain Tender early. The extra Energy starts next turn and never stops.'],
    ['lure', m.board.some(u => u.id === 'showy-peacock' && g.canAttack(u)), 'Attack with Showy Peacock and your other units together. It must be blocked, so the others get through.'],
    ['full', has('full-bloom') && m.board.length > 1, 'Full Bloom gives all your units +1/+1 forever. The more units, the better.'],
    ['grow', id === 'f9' && g.turn % 3 === 0, 'After its next turn, its whole side grows, unless you answer the knock.']
  ])];
  list.push(['scout', g.canScout() && m.max < 6, 'No Element in hand? Scout: pay 1 Energy, give up a card, and take your next Element.']);
  for (const [k, when, t] of list) if (once(k, when, t)) return;
  // Then explain each card the first time it is in your hand, the ones you can play first.
  const fresh = m.hand.filter(c => !S.seen?.includes(c.id)).sort((a, b) => !!g.why(a) - !!g.why(b))[0];
  if (fresh) { see(fresh.id); D.at = fresh.id; D.tip = HELP[fresh.id]; D.name = C[fresh.id].n; }
}
// What each short lesson points at.
const AT = { knock:'answer', dark:'#rule', fox:'cinder-fox', jet:'magma-jet', aff:'blazing-gryphon', rush:'blazing-gryphon', power:'.use', tort:'lava-tortoise', echo:'basalt-golem', fury:'volcanos-fury', boom:'#rule', bloom:'gentle-blossom', keep:'gentle-blossom', sprout:'grove-sprout', snail:'dew-snail', sap:'fresh-sap', larva:'leaf-larva', fly:'isle-butterfly', war:'turf-war', rain:'rain-tender', lure:'showy-peacock', full:'full-bloom', grow:'#rule', scout:'[data-act=scout]' };
// The guide's floating box: goes to the emptiest spot near what it talks about, with a line to it.
function bubble() {
  const b = $('#tip'), line = $('#tipline'); if (!g || !D || $('#duel').hidden) { b.hidden = line.hidden = true; return; }
  const c = cue(), my = g.who === 'me' && !g.over && !D.busy, text = c ? c.why : my && !g.pending && !D.pick && !D.scouting ? D.tip : '';
  const to = c ? $(c.say ? `#duel ${c.at}` : `#duel ${c.sel}`) : C[D.at] ? $(`#hand [data-id="${D.at}"]`) || $(`#merow [data-id="${D.at}"]`) : $(`#duel ${D.at}`);
  if (!text || !$('#zoom').hidden) { b.hidden = line.hidden = true; return; }
  const html = `<img src="img/${R.face}.webp" alt=""><p>${c || D.name ? `<b>${c ? c.act : D.name}</b>` : ''}${text}${c ? `<small>Step ${D.gi + 1} of ${D.guide.length}</small>` : ''}</p>${c ? c.say ? '<u>Next</u>' : '' : '<i aria-hidden="true"></i>'}`;
  if (b.dataset.html !== html) { b.className = c ? c.say ? 'guide say' : 'guide fixed' : ''; b.innerHTML = b.dataset.html = html; } b.hidden = false;
  const box = q => q.getBoundingClientRect(), t = box(to || $('#me')), w = b.offsetWidth, h = b.offsetHeight, H = innerHeight, W = innerWidth;
  const busy = [...document.querySelectorAll('#duel .unit, #hand .card, #end, #say, #me, #foe, #metray, #foetray, #rule span, #chips>*, #phases, #leave')].map(q => [box(q), q === to ? 4 : 1]);
  let best = 1e9, X = 0, Y = 0;
  for (let y = 6; y <= H - h - 6; y += 12) for (let x = 6; x <= W - w - 6; x += 16) {
    const dx = Math.max(t.left - x - w, x - t.right, 0), dy = Math.max(t.top - y - h, y - t.bottom, 0); let s = Math.hypot(dx, dy) * 22 + Math.abs(x + w / 2 - t.left - t.width / 2) * 3;
    for (const [q, k] of busy) { const ox = Math.min(x + w, q.right) - Math.max(x, q.left), oy = Math.min(y + h, q.bottom) - Math.max(y, q.top); if (ox > 0 && oy > 0) s += ox * oy * k; }
    if (s < best) { best = s; X = x; Y = y; }
  }
  b.style.left = X + 'px'; b.style.top = Y + 'px';
  const near = (v, a, z) => Math.max(a, Math.min(z, v)), x2 = t.left + t.width / 2, y2 = near(Y + h / 2, t.top + 6, t.bottom - 6), x1 = near(x2, X + 16, X + w - 16), y1 = near(y2, Y + 2, Y + h - 2), len = Math.hypot(x2 - x1, y2 - y1);
  line.hidden = len < 8 || !!c && !c.say; line.style.cssText = `left:${x1}px;top:${y1}px;width:${len}px;transform:rotate(${Math.atan2(y2 - y1, x2 - x1)}rad)`;
}
addEventListener('resize', bubble);
$('#tip').onclick = () => { if (!D) return; if (D.guide) { if (cue()?.say) { D.gi++; draw(); } return; } D.tip = D.name = ''; tips(); draw(); };
const aimOf = p => p === 'power' ? 'mine' : C[p.id].aim;
function draw() {
  if (!g || !D) return; const m = g.me, f = g.foe, my = g.who === 'me' && !g.over && !D.busy, blk = !!g.pending && !D.busy, c0 = cue(), left = 3 - (g.turn - 1) % 3, foe = R.boss.replace(/^t/, 'T');
  const when = left === 1 ? 'after its next turn' : `in ${left} turns`, k = g.angry ? 2 : 1;
  const rule = D.f.knock ? g.answered ? 'You answered. The light stays on' : g.dark ? 'The light is out: your cards have no text this turn' : `Three knocks ${when}: the light goes out${D.f.erupt ? `, ${k} damage to all units` : D.f.grow ? `, its units get +${k}/+1` : ''}` : D.f.hot ? `Boiling ground ${when}: 1 damage to you` : '';
  const look = (u, s) => { let cls = '', note = ''; const b = s === 'me' ? [...D.blocks].find(([, x]) => x === u) : null;
    if (D.pick) { const a = aimOf(D.pick), ok = a === 'any' || a === 'mine' && s === 'me' || a === 'duel' && (D.first ? s === 'foe' : s === 'me'); return { cls:u === D.first ? 'sel' : ok ? 'aim' : '', note }; }
    if (s === 'me') { if (D.atk.has(u) || D.blocker === u) cls = 'sel'; else if (my && !g.attacked && g.canAttack(u) || blk && !u.tired && !b) cls = 'ready'; if (b) note = `Blocks ${C[b[0].id].n}`; }
    else if (g.pending?.includes(u)) { cls = 'aim'; note = D.blocks.has(u) ? 'Blocked' : 'Attacking'; } return { cls, note }; };
  const main = blk ? (D.blocks.size ? 'Block' : 'No block') : D.pick || D.scouting ? 'Cancel' : D.atk.size ? 'Attack' : 'End turn', element = m.hand.some(c => c.id === R.el);
  duelView(g, { rift:R, id:ALL.rift, fight:D.f, my, look, rule, main, on:my || blk, scout:my && g.canScout() && !D.scouting, hintMain:false, idle:!D.guide && !m.hand.some(c => !g.why(c)) && (g.attacked || !m.board.some(u => g.canAttack(u))),
    phase:g.pending || D.atk.size ? 'Combat' : g.who === 'foe' ? 'Play' : !m.used && element ? 'Element' : g.attacked ? 'End' : 'Play' });
  $('#hand').style.setProperty('--n', m.hand.length);
  $('#hand').innerHTML = m.hand.map((c, i) => { const ok = my && !g.why(c); let cls = D.pick === c || D.scouting === c ? 'sel' : D.scouting ? 'aim' : ok ? 'can' : my ? 'off' : ''; return card(c.id, { cost:C[c.id].c ? g.cost('me', c) : undefined, cls, tag:'button', attr:`style="--i:${i - (m.hand.length - 1) / 2}" data-c="${c.u}" data-id="${c.id}"` }); }).join('');
  $('#duel').classList.toggle('dark', !!g.dark);
  if (c0?.sel) $(`#duel ${c0.sel}`)?.classList.add('hint'); $('#duel').classList.toggle('guided', !!c0);
  $('#say').textContent = c0 ? (blk ? 'It attacks!' : 'Your turn.') : D.note || D.msg; bubble();
}
function no(t) { D.note = t; draw(); const s = $('#say'); s.classList.remove('no'); void s.offsetWidth; s.classList.add('no'); }
const cancel = () => { D.pick = D.first = null; D.scouting = false; };
async function act(fn) { const mine = D; D.busy = true; D.note = D.tip = ''; zoom(null); draw(); await fn(); if (mine.quit || mine !== D) return; D.busy = false; if (g.over) return finish(); if (g.who === 'me') { D.msg = g.me.hand.some(c => !g.why(c)) ? (g.attacked ? 'You can still play cards. Then end your turn.' : 'Your turn.') : g.attacked || !g.me.board.some(u => g.canAttack(u)) ? 'Nothing left to do. End your turn.' : 'Tap your units to choose who attacks.'; tips(); } draw(); }
async function finish() {
  const { id, f } = D; await wait(500); D.quit = true;
  if (g.over === 'won') { const now = starsFor(f, g.turn, g.me.life), old = stars(id); S.stars = { ...S.stars, [id]:now.map((x, i) => x || !!old[i]) };
    await ask(`<h2>Trial won</h2>${D.G ? `<ul class="lessons">${D.G.learned.map(x => `<li>${x}</li>`).join('')}</ul>` : `<p>${f.lesson}: learned.</p>`}<ul class="goals big">${goals(f).map((x, i) => `<li><i class="star ${now[i] ? 'on' : ''}"></i>${x}</li>`).join('')}</ul><button class="gold" data-v="1">Continue</button>`); D = null; won(id); }
  else { const v = await ask(`<h2>Not this time</h2><p>${(ALL.rift === 'root' ? { f2:'Hold Grove Sprout back for three or four turns before it fights.', f3:'Put Fresh Sap on a unit that is already hard to kill.', f8:'Use Answer before each knock. Attack with Showy Peacock and the rest of your units in the same attack.', f9:'Use Answer before each knock, so its side does not grow. Save Turf War for its biggest unit.' } : { f2:'Keep one unit at home to block.', f7:'Do not run small units into the ape one by one. Wait until you have more attackers than it has blockers.', f8:'Use Answer before each knock, and save Volcano’s Fury for a turn with two or more attackers.', f9:'Use Answer before each knock: then there is no eruption either.' })[id] || 'Use an Element every turn, and trade your small units for bigger ones.'}</p><p>You only repeat this fight.</p><div class="acts"><button class="gold" data-v="1">Try again</button><button class="stone" data-v="">Back to the map</button></div>`); const alone = !D.G; D = null; if (v) start(id, alone); else { $('#duel').hidden = true; $('#tip').hidden = $('#tipline').hidden = true; $('#map').hidden = false; drawMap(); } }
}
$('#duel').onclick = async e => {
  if (!D || wasHeld) return; const act1 = e.target.closest('[data-act]')?.dataset.act, cn = e.target.closest('[data-c]'), un = e.target.closest('[data-u]');
  if (act1 === 'quit') { D.quit = true; D = null; g = null; $('#duel').hidden = true; $('#tip').hidden = $('#tipline').hidden = true; $('#map').hidden = false; drawMap(); return; }
  if (D.busy || g.over) return; const m = g.me; D.note = '';
  const c0 = cue();
  if (c0) { // only the shown move counts
    if (c0.say || !e.target.closest(c0.sel)) return nudge();
    const id = e.target.closest('[data-id]')?.dataset.id; if (id && !(S.seen ??= []).includes(id)) { S.seen.push(id); save(); } if (c0.last) D.gi++;
  }
  if (g.pending) {
    if (act1 === 'main') { const b = D.blocks; if (g.ignoresLure(b)) return no('You must block the unit with Lure.'); D.blocks = new Map(); D.blocker = null; return act(() => g.block(b)); }
    if (!un) return; const u = [...m.board, ...g.foe.board].find(x => x.u == un.dataset.u);
    if (m.board.includes(u)) { const old = [...D.blocks].find(([, b]) => b === u); if (old) { D.blocks.delete(old[0]); return draw(); } if (u.tired) return no('Tired units cannot block.'); const free = g.pending.filter(a => !D.blocks.has(a) && g.canBlock(a, u)); if (!free.length) return no(g.pending.every(a => D.blocks.has(a)) ? 'Every attacker is already blocked.' : 'Only Stealth or Sentinel can block that unit.'); if (free.length === 1) { D.blocks.set(free[0], u); D.blocker = null; } else { D.blocker = u; D.note = 'Now tap the attacker it should block.'; } return draw(); }
    if (g.pending.includes(u)) { if (!D.blocker) return no('Tap one of your units first, then the attacker.'); if (!g.canBlock(u, D.blocker)) return no('Only Stealth or Sentinel can block that unit.'); D.blocks.set(u, D.blocker); D.blocker = null; return draw(); } return;
  }
  if (g.who !== 'me') return;
  if (act1 === 'main') {
    if (D.pick || D.scouting) { cancel(); return draw(); }
    if (D.atk.size) { const l = m.board.filter(u => D.atk.has(u)); D.atk = new Set(); return act(async () => { await g.myAttack(l); }); }
    if (!c0 && D.warned !== g.turn && !m.used && m.hand.some(c => c.id === R.el)) { D.warned = g.turn; return no('You still have an Element to use. Tap End turn again if you are sure.'); }
    return act(async () => { const inc = await g.endTurn(); if (inc && !D.quit) { D.msg = D.guide ? 'It attacks!' : 'It attacks! Tap a unit to block, or press No block.'; D.tip = ''; } });
  }
  if (act1 === 'power' && g.canPower()) { if (R.power === 'burn') return act(() => g.power()); cancel(); D.pick = 'power'; D.atk = new Set(); D.note = 'Tap the unit you want to raise.'; return draw(); }
  if (act1 === 'scout') { cancel(); D.scouting = true; D.note = 'Tap the card you want to give up.'; return draw(); }
  if (cn) {
    const c = m.hand.find(x => x.u == cn.dataset.c);
    if (D.scouting) { const ans = D.scouting !== true; if (c.id === 'answer') { cancel(); return draw(); } D.scouting = false; return act(() => ans ? g.answer(c) : g.scout(c)); }
    const w = g.why(c); if (w) { no(w); if (touch) zoom($(`#hand [data-c="${c.u}"]`), c.id, w); return; }
    if (c.id === 'answer') { cancel(); D.atk = new Set(); D.scouting = c; D.note = 'Tap the card you want to give.'; return draw(); }
    if (c.id === R.el) { cancel(); return act(() => g.element(c)); }
    if (C[c.id].aim) { const same = D.pick === c; cancel(); D.pick = same ? null : c; D.note = same ? '' : { any:'Tap the unit you want to hit.', mine:'Tap the unit of yours that should grow.', duel:'Tap your unit first, then the enemy it fights.' }[C[c.id].aim]; D.atk = new Set(); return draw(); }
    cancel(); return act(() => g.play('me', c));
  }
  if (un) {
    const u = [...m.board, ...g.foe.board].find(x => x.u == un.dataset.u);
    if (D.pick) {
      const c = D.pick, a = aimOf(c), own = m.board.includes(u);
      if (a === 'mine' && !own || a === 'duel' && !D.first && !own) return no('Tap one of your own units.');
      if (a === 'duel') { if (own) { D.first = u; D.note = 'Now tap the enemy it should fight.'; return draw(); } const x = D.first; cancel(); return act(() => g.play('me', c, x, u)); }
      cancel(); return act(() => c === 'power' ? g.power(u) : g.play('me', c, u));
    }
    if (!m.board.includes(u)) { if (touch) zoom(un, u.id); return; }
    if (D.atk.has(u)) D.atk.delete(u); else { if (g.attacked) return no('You already attacked this turn.'); if (u.tired) return no('It is tired until your next turn.'); if (u.k.includes('Anchored')) return no('Anchored units never attack.'); if (!g.canAttack(u)) return no(g.A(u) ? 'Units cannot attack the turn they enter.' : 'It has no attack.'); D.atk.add(u); }
    if (D.atk.size) D.note = 'Tap more units to send them too, then press Attack.'; return draw();
  }
};

/* ---------- boot ---------- */
async function boot(d) {
  let old; try { old = JSON.parse(localStorage.getItem(KEY)); } catch {} const x = d?.ember || d?.done ? d : old;
  if (x?.ember) ALL = { ...ALL, ...x }; else if (x?.done) ALL.ember = { ...fresh(), ...x }; // saves from before Root existed
  sound(); useRift(RIFTS[ALL.rift] ? ALL.rift : 'ember');
}
self.claude?.hot?.snapshot?.(() => ALL); self.claude?.hot?.ready ? self.claude.hot.ready(boot) : boot(self.claude?.hot?.data);
self.__test = { get g() { return g; }, get D() { return D; }, set speed(v) { speed = v; }, get S() { return S; } };
}
