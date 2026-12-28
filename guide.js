// Guided fights: the first six of each rift. Fixed cards on both sides, and one instruction at a time until you win.
// Steps: el | play card [> target [> target]] | send a + b | end | block mine < theirs, ... | take | power [> unit] | say where|title|text
// Text after | is the reason. "What to tap" is written by cueOf. name:3 means the one with 3 life.
const GUIDE = { ember: {
  f1: { order:['ember-element','ember-whelp','ember-element','guardian-badger','ember-element','ember-whelp','ember-element'], fight:{ deck:['old-stump','giant-armadillo'], one:1 },
    learned:['An Element gives you 1 more Energy every turn.', 'Units attack from the turn after you play them.', 'Each blocker stops only one attacker.'],
    steps:[
      'say #foe .life|This is how you win|Every Riftwalker has life. Bring this number to 0 before yours gets there.',
      'el|An Element gives you 1 more Energy, now and on every turn after this. You can use one each turn.',
      'play ember-whelp|You have 1 Energy, and the number in the corner says it costs 1. The left number is its attack, the right one is its life.',
      'end|A unit has to wait a turn before it can attack. There is nothing else to do now.',
      'el|Your Energy came back by itself. With this Element you have 2.',
      'send ember-whelp|It has waited a turn, so it is ready. Nobody can block it: 2 damage.',
      'play ember-whelp|You can still play cards after an attack. You have 2 Energy, and this costs 1.',
      'end|Your first Whelp is Tired now, because it attacked. It wakes up on your next turn.',
      'say #foerow .unit|A blocker|Old Stump has 0 attack, so it cannot hurt you. But it can stand in front of one of your attackers.',
      'el|Now you have 3 Energy. That is enough for a bigger unit.',
      'play guardian-badger|3 attack and 3 life. It will be ready next turn.',
      'send ember-whelp + ember-whelp|The Stump can only stop one of them. The other one gets through.',
      'end|Damage stays on units. Look at the Stump: it has 1 life left.',
      'say #foe .life|Only 4 life left|You have three attackers and it has one blocker. Count with me: it will stop the Badger, and 2 + 2 gets through.',
      'send ember-whelp + ember-whelp + guardian-badger|Send everyone. This wins the fight.'] },
  f2: { order:['ember-element','ember-whelp','ember-element','cinder-fox','guardian-badger','sparkwing','ember-element','ember-element','cinder-fox'], fight:{ life:14, bold:1, deck:['sparkling','cinder-fox','rift-dragon','guardian-badger'] },
    learned:['A blocker takes the hit and hits back.', 'A Tired unit cannot block, so think before you send everyone.', 'Hit: something happens when the unit damages the enemy Riftwalker.'],
    steps:[
      'el|One Element every turn. It is always the first thing to do.',
      'play ember-whelp|It costs 1. This time we will use it to defend.',
      'end|',
      'el|Now you have 2 Energy.',
      'play cinder-fox|2 attack, 2 life, and a useful trick you will see next turn.',
      'say #merow .unit|Stay home this turn|Your Whelp could attack. But then it would be Tired, and a Tired unit cannot block. The thief is about to attack, so we wait.',
      'end|Both of your units stay ready to block.',
      'block cinder-fox < sparkling|It attacks with 1 attack and 1 life. Your Fox takes 1 damage and lives, and its 2 attack defeats the Sparkling.',
      'say #merow [data-id=cinder-fox]|You did not lose any life|The Fox has 1 life left. Damage stays on a unit for the rest of the fight.',
      'el|3 Energy.',
      'play guardian-badger|A strong blocker for the next attack.',
      'send cinder-fox|This is the trick. “Hit” means: when it damages the enemy Riftwalker, you get a Sparkling. Only the Fox goes. The others stay home to block.',
      'end|The Fox is Tired, but the Badger, the Whelp and the new Sparkling can still block.',
      'block guardian-badger < cinder-fox|The Badger has 3 life, so it survives 2 damage. Its 3 attack is enough to defeat their Fox.',
      'say #foerow|Nobody is left to block|You blocked well, and now its side is empty. This is the moment to attack with everyone.',
      'el|4 Energy.',
      'play sparkwing|Sparkwing gets +1 attack every time it attacks. It will be ready next turn.',
      'send cinder-fox + ember-whelp + guardian-badger + sparkling|Its side is empty, so all of the damage gets through.',
      'end|Everyone who attacked is Tired. Sparkwing and the new Sparkling can still block.',
      'say #foe .life|Almost there|It has one blocker and very little life left. It cannot stop all of you.',
      'send cinder-fox + ember-whelp + guardian-badger + sparkling + sparkwing + sparkling|Send everyone and win.'] },
  f3: { order:['ember-element','ember-whelp','ember-element','cinder-fox','magma-jet','magma-jet','ember-element','ember-element','sparkwing'], fight:{ deck:['basalt-golem','old-stump','guardian-badger','rift-dragon'] },
    learned:['Actions do one thing, right away, and are gone.', 'Damage stays, so two small hits are as good as a big one.', 'Remove the dangerous unit before it attacks.'],
    steps:[
      'say #foerow .unit|A wall|It starts with an Old Stump. As long as it stands there, it stops one attacker every turn.',
      'el|', 'play ember-whelp|', 'end|',
      'el|', 'play cinder-fox|',
      'send ember-whelp|The Stump will block. That is fine: it has 0 attack, so your Whelp is safe, and the damage stays on it.',
      'end|The Stump has 1 life left. The Whelp needs one more hit.',
      'say #foerow|Now there are two|It played another Stump. Two blockers would stop both of your units. Time for something new.',
      'el|3 Energy.',
      'play magma-jet > old-stump:3|This is an Action. It is not a unit: it does one thing right away, and then it is gone. 3 damage is exactly the life of the new Stump.',
      'send ember-whelp + cinder-fox|Only the damaged Stump is left. It stops one of you, and the other one gets through.',
      'end|The Fox hit, so you have a Sparkling again.',
      'say #foerow .unit|Careful with this one|Basalt Golem has Echo: it hits twice when it attacks. We will not let it attack even once.',
      'el|4 Energy.',
      'play magma-jet > basalt-golem|It has only 2 life. 3 damage removes it before it can do anything.',
      'send ember-whelp + cinder-fox + sparkling|The way is open.',
      'end|',
      'say #foe .life|Finish it|One blocker against four attackers.',
      'send ember-whelp + cinder-fox + sparkling + sparkling|Send everyone and win.'] },
  f4a: { order:['ember-element','blazing-gryphon','ember-element','cinder-fox','guardian-badger','ember-element','blazing-gryphon','ember-element'], fight:{ deck:['rift-dragon','cinder-fox','rift-dragon'] },
    learned:['The flames on a card show how much Ember you need. Ember is never spent.', 'Rush: attack on the same turn.', 'Hit hard when the other side is empty.'],
    steps:[
      'el|You get 1 Energy and also 1 Ember. The Ember count is next to your life.',
      'say #hand [data-id=blazing-gryphon]|Two things to look at|Blazing Gryphon costs 3 Energy, and the two flames mean that you need 2 Ember. Energy is spent and comes back every turn. Ember only goes up.',
      'end|Nothing costs 1 today. That is fine: the next turns will be stronger.',
      'el|2 Energy and 2 Ember.', 'play cinder-fox|', 'end|',
      'el|3 Energy and 3 Ember. Now the Gryphon can come.',
      'play blazing-gryphon|It has Rush. That means it does not have to wait a turn.',
      'send blazing-gryphon + cinder-fox|You played the Gryphon a moment ago, and it can already attack. Nobody is there to block: 6 damage.',
      'end|',
      'say #foerow .unit|Too late|It finally has a blocker. One is not enough against you.',
      'el|4 Energy.',
      'play blazing-gryphon|A second one. Because of Rush, it joins this attack.',
      'send blazing-gryphon + blazing-gryphon + cinder-fox + sparkling|It can stop one of the four. The rest wins the fight.'] },
  f5: { order:['ember-element','ember-whelp','ember-element','geyser-toad','ember-element','cinder-fox','ember-element','guardian-badger'], fight:{ life:12, deck:['ember-whelp','geyser-toad','rift-dragon'] },
    learned:['Every Element also gives you a Spark.', 'With 4 Sparks, use your Riftwalker power. Nobody can block it.', 'Element: something happens each time you use an Element.'],
    steps:[
      'say #rule|A special rule|Some opponents bring their own rule. Here the ground hurts you for 1 damage every third turn. It is small, but do not take too long.',
      'el|Look next to your life: you also got a Spark. With 4 Sparks you can use my power.',
      'play ember-whelp|', 'end|',
      'el|Your second Spark.',
      'play geyser-toad|“Element” on a card means: every time you use an Element. This one then deals 1 damage to the enemy Riftwalker.',
      'send ember-whelp|Nobody can block it yet.', 'end|',
      'el|Watch the enemy life. The Toad deals 1 damage because you used an Element.',
      'play cinder-fox|',
      'send geyser-toad + ember-whelp|If its Whelp blocks, it loses its only unit. So it will let you through.',
      'end|',
      'take|Your Fox could block, but both would die. 2 life is a small price for you. And a unit that attacks is Tired afterwards.',
      'el|This is your fourth Spark. And the Toad hits again.',
      'power|2 damage to the enemy Riftwalker. It costs no Energy, and nobody can block it. You can use it once each turn, with 4 Sparks.',
      'play guardian-badger|You still have Energy, so use it.',
      'send ember-whelp + geyser-toad + cinder-fox|Its Whelp attacked, so it is Tired and cannot block. Three attackers, one blocker, and only 2 life left.'] },
  f6: { order:['ember-element','ember-whelp','ember-element','cinder-fox','lava-tortoise','guardian-badger','ember-element','ember-element','ember-element'], fight:{ bold:4, deck:['ember-whelp','ember-flock','giant-armadillo','cinder-fox','rift-dragon','rift-dragon'] },
    learned:['You do not have to block everything. Your life is there to be used.', 'Survive: the unit gets stronger when it is hurt and lives.', 'Defend first, then attack while they are Tired.'],
    steps:[
      'el|', 'play ember-whelp|', 'end|',
      'el|', 'play cinder-fox|',
      'send ember-whelp|If its Whelp blocks, both die. It does not want that, so you get through.',
      'end|',
      'take|You could block with the Fox, but both would die. The Fox is worth more than 2 life, and you have plenty. Let it through.',
      'el|', 'play guardian-badger|We are building a wall for the big attack.',
      'send cinder-fox|Its small units would die if they blocked. You get a hit and a Sparkling.',
      'end|',
      'say #foerow|Many small bites|It has four units now, and next turn they will all come at once. We will be ready.',
      'el|4 Energy.',
      'play lava-tortoise|5 life. “Survive” means: each time it takes damage and lives, it gets +1 attack forever. It wants to be hit.',
      'end|Nobody attacks this turn. Everyone stays home to block.',
      'block lava-tortoise < cinder-fox, guardian-badger < ember-whelp, cinder-fox < sparkling|You choose one blocker for each attacker. Give the strongest attackers to your toughest units. One Sparkling gets through for 1 damage, and that is all.',
      'say #merow [data-id=lava-tortoise]|It got stronger|The Tortoise survived, so it has 4 attack now. And the units that attacked you are Tired: they cannot block.',
      'el|',
      'send lava-tortoise + guardian-badger + cinder-fox + ember-whelp + sparkling|First defend, then strike back. Nobody can stop this attack.'] }
}, root: {
  f1: { order:['root-element','moss-slug','root-element','gentle-blossom','root-element','moss-slug','gentle-blossom','root-element','gentle-blossom'], start:{ life:21 }, fight:{ life:9, deck:['moss-slug','gentle-blossom','moss-giant'] },
    learned:['Enter: something happens once, when the card comes into play.', 'Healing never goes above your starting life.', 'Small units win together.'],
    steps:[
      'say #me .life|You are tired from the climb|You start this fight with 21 life, not 25. I know a flower that helps.',
      'el|', 'play moss-slug|1 attack and 2 life. Slow, but it survives small hits.', 'end|',
      'el|',
      'play gentle-blossom|“Enter” means: once, when it comes into play. This one heals you for 2. Watch your life.',
      'send moss-slug|Nobody can block it.', 'end|',
      'el|3 Energy: enough for two cards.',
      'play gentle-blossom|2 more life. You are back to 25, and that is the most you can have.',
      'play moss-slug|And 1 Energy for this one.',
      'send gentle-blossom|Their Slug would die if it blocked. It will let the Blossom through.', 'end|',
      'el|',
      'send gentle-blossom + gentle-blossom + moss-slug + moss-slug|You have four attackers against two blockers.', 'end|',
      'take|All of your units are Tired, so nobody can block. You have plenty of life for this.',
      'play gentle-blossom|You are hurt again, so it heals you again.',
      'send gentle-blossom + gentle-blossom + moss-slug|They attacked, so now they are the Tired ones. Nobody can block you.'] },
  f2: { order:['grove-sprout','root-element','dew-snail','root-element','root-element','grove-sprout','root-element','dew-snail','root-element'], start:{ life:20, max:2, energy:2, ember:2 }, fight:{ life:9, bold:1, deck:['sparkling','moss-giant'] },
    learned:['Each turn: something happens at the start of every turn of yours.', 'The order matters: play the Snail before you use your Element.', 'Growing units are worth waiting for.'],
    steps:[
      'say #foerow .unit|It cannot attack|Rooted Thornback is Anchored: it only blocks. So we have time, and time is what Grove Sprout needs.',
      'el|You start this fight with 2 Energy. Now you have 3.',
      'play grove-sprout|“Each turn” means: at the start of every turn of yours. The Sprout gets +1/+1 each time, forever.',
      'end|The Sprout should not fight yet. Let it grow.',
      'say #merow [data-id=grove-sprout]|It has started|It was 1/3, and now it is 2/4. It costs you nothing, every turn.',
      'play dew-snail|Play the Snail before you use your Element. It heals you for 1 every time you use an Element.',
      'el|The Snail is already here, so you heal 1. The other way around, you would have missed it.',
      'end|',
      'el|1 more life.', 'play grove-sprout|A second one. The sooner it comes, the bigger it gets.', 'end|',
      'block dew-snail < sparkling|The Snail has 4 life. This is what it is for. The Sprouts do not need to fight yet.',
      'say #merow [data-id=grove-sprout]|Big enough|4/6. If something small blocks it now, it dies. Time to attack.',
      'el|', 'play dew-snail|',
      'send grove-sprout|Only the big one. The young one stays home and keeps growing.', 'end|',
      'say #foe .life|One blocker, many of you|It can only stop one attacker. Everything else gets through.',
      'send grove-sprout + grove-sprout + dew-snail + dew-snail|Send everyone and win.'] },
  f3: { order:['root-element','dew-snail','fresh-sap','root-element','root-element','gentle-blossom','fresh-sap','root-element'], start:{ max:2, energy:2, ember:2 }, fight:{ life:12, deck:['moss-slug','old-stump'] },
    learned:['Fresh Sap makes a unit bigger forever.', 'Give it to a unit that will stay alive.', 'One big unit makes room for the small ones.'],
    steps:[
      'play dew-snail|1 attack, but 4 life. Very hard to kill. Remember that for later.',
      'el|The Snail heals you when you are hurt. Now you are not, so nothing happens.',
      'end|',
      'el|4 Energy.',
      'play fresh-sap > dew-snail|+2/+2, forever. If the unit dies, the Sap is lost. So give it to the one with the most life.',
      'play gentle-blossom|You have 2 Energy left.',
      'send dew-snail|3 attack and 6 life now. Nobody is there to block it.', 'end|',
      'el|5 Energy.',
      'play fresh-sap > dew-snail|Once more on the same unit: 5 attack and 8 life.',
      'send dew-snail + gentle-blossom|Their Slug can only block one of you, and it would die.', 'end|',
      'take|Both of your units are Tired. 1 damage does not matter.',
      'el|You are hurt now, so the Snail heals you.',
      'say #foerow|They have to choose|Only one of them can block. If it stops the Snail, the Blossom gets through. If it stops the Blossom, the Snail does.',
      'send dew-snail + gentle-blossom|Attack together again.'] },
  f4a: { order:['leaf-larva','root-element','root-element','dew-snail','moss-slug','leaf-larva','root-element','root-element'], start:{ max:2, energy:2, ember:2 }, fight:{ life:14, bold:1, deck:['moss-slug','gentle-blossom','moss-giant'] },
    learned:['Leaf Larva becomes a butterfly after two of your turns.', 'Stealth: almost nothing can block it.', 'Protect weak units while they change.'],
    steps:[
      'el|You start this fight with 2 Energy. Now you have 3.',
      'play leaf-larva|It is weak today. After two of your turns, it will be a 5/4 butterfly.',
      'play moss-slug|1 Energy left for a blocker.',
      'end|Be patient. The Larva stays home.',
      'say #merow [data-id=leaf-chrysalis]|It is changing|The Larva is a Chrysalis now: 0 attack, but 5 life. On your next turn it will be a butterfly.',
      'el|4 Energy: enough for two cards.',
      'play leaf-larva|A second one. Then there will be two butterflies.',
      'play dew-snail|Somebody has to block while the others change.', 'end|',
      'say #merow [data-id=isle-butterfly]|There it is|5 attack, 4 life and Stealth. Stealth means that only units with Stealth or Sentinel can block it. They have none.',
      'el|',
      'send isle-butterfly|It was already in play, so it can attack at once. They have a blocker, and it does not matter.', 'end|',
      'block dew-snail < moss-slug|The Snail does not even feel it. Never block with a unit that is still changing.',
      'say #merow|Two butterflies|The second one is ready as well: 5 + 5, and nobody can block.',
      'send isle-butterfly + isle-butterfly + dew-snail + moss-slug|Send everyone and win.'] },
  f5: { order:['root-element','bramble-boar','root-element','root-element','gentle-blossom','bramble-boar','root-element'], start:{ max:3, energy:3, ember:3, spark:3 }, fight:{ wall:1, units:['old-stump'], rule:'Starts with an Old Stump in play.', deck:['moss-slug','moss-giant'] },
    learned:['Orla’s power: one of your units gets +1/+1 and Penetration, forever.', 'Echo: it hits twice when it attacks.', 'Penetration: extra damage goes past the blocker.'],
    steps:[
      'el|You start with 3 Sparks here, and this is the fourth. With 4 you can use my power.',
      'play bramble-boar|It has Echo: when it attacks, it hits twice.',
      'power > bramble-boar|My power is not the same as Odile’s. It gives one unit +1/+1 and Penetration, forever.',
      'end|',
      'say #foerow .unit|A wall that will not help|The Stump has 3 life and your Boar has 4 attack. Because of Penetration, the extra damage goes through to the enemy Riftwalker.',
      'el|',
      'send bramble-boar|The first hit breaks the Stump and 1 damage goes through. The second hit finds nobody: 4 more.',
      'play bramble-boar|', 'play gentle-blossom|', 'end|',
      'say #foe .life|Count with me|Two Boars that hit twice, and a Blossom. One small blocker is not going to be enough.',
      'el|',
      'send bramble-boar + bramble-boar + gentle-blossom|Send everyone and win.'] },
  f6: { order:['root-element','bramble-boar','turf-war','root-element','fresh-sap','bramble-boar','turf-war','root-element'], start:{ max:3, energy:3, ember:3, spark:3 }, fight:{ units:['bramble-boar','bramble-boar'], rule:'Starts with two Bramble Boars in play.', deck:['moss-giant','moss-giant'] },
    learned:['Turf War: your unit and theirs hit each other.', 'Make your unit bigger first, then send it to fight.', 'When nobody is left to block, attack with everyone.'],
    steps:[
      'say #foerow|Two of them|Each one hits twice when it attacks. If we attack now, they win. So first we remove them, one by one.',
      'el|Your fourth Spark.', 'play bramble-boar|3 attack and 4 life, the same as theirs.',
      'power > bramble-boar|Now yours is 4/5: a little bigger. That makes all the difference.',
      'end|They see your bigger Boar, and they do not dare to attack.',
      'el|',
      'play turf-war > bramble-boar > bramble-boar|A unit of yours and one of theirs hit each other. Yours deals 4 and takes 3. Theirs dies, yours lives.',
      'play bramble-boar|You have 3 Energy left. Now you have two as well.', 'end|',
      'play fresh-sap > bramble-boar:2|No Element this time, but 5 Energy is enough for two cards. The order matters. Your hurt Boar has only 2 life. The Sap makes it 6/4, strong enough for one more fight.',
      'play turf-war > bramble-boar:4+6 > bramble-boar|It deals 6 and takes 3. Theirs dies, and yours lives with 1 life.',
      'say #foerow|Nobody is left|Now look at your two Boars. Each of them hits twice.',
      'send bramble-boar + bramble-boar|6 + 6 and 3 + 3. This wins the fight.'] }
} };
for (const r in GUIDE) for (const id in GUIDE[r]) Object.assign(GUIDE[r][id].fight, { order:true, deck:[...GUIDE[r][id].fight.deck, ...Array(9).fill('rift-dragon')] }); // cards it can never pay for
for (const r in GUIDE) GUIDE[r].f4b = GUIDE[r].f4a;
const guideFor = (rift, id) => GUIDE[rift][id];
function readGuide(list) {
  return list.map(s => { const [head, a, b] = s.split('|'), [k, ...rest] = head.split(' '), arg = rest.join(' ').replace(/^> /, '');
    if (k === 'say') return { k, at:arg, title:a, why:b };
    if (k === 'block') return { k, pairs:arg.split(', ').map(p => p.split(' < ')), why:a };
    return { k, ids:arg ? arg.split(k === 'send' ? ' + ' : ' > ') : [], why:a }; });
}
// name, name:life or name:life+attack
const isUnit = (g, u, key) => { const [id, n] = key.split(':'); if (u.id !== id) return false; if (!n) return true; const [h, a] = n.split('+'); return u.hp == h && (!a || g.A(u) == a); };
const match = (g, keys, pool) => { const left = [...pool]; return keys.map(k => { const i = left.findIndex(u => isUnit(g, u, k)); return i < 0 ? null : left.splice(i, 1)[0]; }); };
// What to tap right now: { sel, act, why, last }. { broken } if the fight does not match the script.
function cueOf(g, D) {
  const s = D.guide?.[D.gi]; if (!s) return null; const n = x => C[x.id].n, bad = { broken:true }, U = u => `[data-u="${u.u}"]`, both = { say:s.k === 'say' };
  if (s.k === 'say') return { ...both, sel:null, at:s.at, act:s.title, why:s.why, last:true };
  if (!!g.pending !== ['block', 'take'].includes(s.k)) return bad;
  if (s.k === 'end') return { sel:'#end', act:'Tap End turn.', why:s.why || 'You have done everything you can this turn.', last:true };
  if (s.k === 'take') return { sel:'#end', act:'Tap No block.', why:s.why, last:true };
  if (s.k === 'el') { const c = g.me.hand.find(c => c.id === g.el); if (!c || g.me.used) return bad; return { sel:`[data-c="${c.u}"]`, act:`Tap ${n(c)}.`, why:s.why || `One each turn. Now you will have ${g.me.max + 1} Energy.`, last:true }; }
  if (s.k === 'power') {
    if (!g.canPower()) return bad; if (D.pick !== 'power') return { sel:'.use', act:'Tap Use power.', why:s.why, last:!s.ids.length };
    const [u] = match(g, s.ids, g.me.board); return u ? { sel:U(u), act:`Now tap ${n(u)}.`, why:s.why, last:true } : bad;
  }
  if (s.k === 'play') {
    const c = g.me.hand.find(c => c.id === s.ids[0] && !g.why(c)); if (!c) return bad;
    if (s.ids.length === 1 || D.pick !== c) return { sel:`[data-c="${c.u}"]`, act:`Tap ${n(c)}.`, why:s.why || HELP[c.id], last:s.ids.length === 1 };
    const duel = C[c.id].aim === 'duel', own = C[c.id].aim === 'mine' || duel && !D.first, [u] = match(g, [s.ids[duel && D.first ? 2 : 1]], own ? g.me.board : g.foe.board);
    return u ? { sel:U(u), act:own ? `Now tap your ${n(u)}.` : `Now tap the enemy ${n(u)}.`, why:s.why, last:!duel || !!D.first } : bad;
  }
  if (s.k === 'send') {
    const l = match(g, s.ids, g.me.board.filter(u => g.canAttack(u))); if (g.attacked || l.includes(null)) return bad; const u = l.find(u => !D.atk.has(u));
    return u ? { sel:U(u), act:`Tap ${n(u)} to send it.`, why:s.why } : { sel:'#end', act:'Now tap Attack.', why:s.why, last:true };
  }
  const mine = match(g, s.pairs.map(p => p[0]), g.me.board.filter(u => !u.tired)), foes = match(g, s.pairs.map(p => p[1]), g.pending); if (mine.includes(null) || foes.includes(null)) return bad;
  const i = foes.findIndex((a, i) => D.blocks.get(a) !== mine[i]); if (i < 0) return { sel:'#end', act:'Now tap Block.', why:s.why, last:true };
  return D.blocker === mine[i] ? { sel:U(foes[i]), act:`Now tap the attacking ${n(foes[i])}.`, why:s.why } : { sel:U(mine[i]), act:`Tap ${n(mine[i])} to block ${n(foes[i])}.`, why:s.why };
}
