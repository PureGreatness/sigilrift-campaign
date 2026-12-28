// Cards: names, costs and stats come from the real game.
const C = {
  'ember-element': { n:'Ember Element', t:'Element', x:'+1 Ember, +1 Energy.' },
  'ember-whelp': { n:'Ember Whelp', c:1, e:1, a:2, h:1, x:'' },
  'guardian-badger': { n:'Guardian Badger', c:3, e:0, a:3, h:3, x:'' },
  'cinder-fox': { n:'Cinder Fox', c:2, e:1, a:2, h:2, x:'Hit: Create a 1/1 Sparkling.' },
  'sparkwing': { n:'Sparkwing', c:2, e:1, a:2, h:2, x:'Attack: +1/+0 forever.' },
  'magma-jet': { n:'Magma Jet', t:'Action', c:2, e:1, x:'Deal 3 damage to a unit.' },
  'blazing-gryphon': { n:'Blazing Gryphon', c:3, e:2, a:4, h:2, k:['Rush'], x:'Rush.' },
  'geyser-toad': { n:'Geyser Toad', c:2, e:1, a:2, h:3, x:'Element: Deal 1 damage to the enemy Riftwalker.' },
  'lava-tortoise': { n:'Lava Tortoise', c:4, e:2, a:3, h:5, x:'Survive: +1/+0 forever.' },
  'ember-flock': { n:'Ember Flock', t:'Action', c:2, e:1, x:'Create two 1/1 Sparklings.' },
  'basalt-golem': { n:'Basalt Golem', c:2, e:1, a:3, h:2, k:['Echo'], x:'Echo.' },
  'volcanos-fury': { n:"Volcano's Fury", t:'Action', c:3, e:2, x:'Your units get +2/+0 and Penetration this turn.' },
  'rift-dragon': { n:'Rift Dragon', c:6, e:3, a:7, h:5, k:['Penetration'], x:'Penetration.' },
  'sparkling': { n:'Sparkling', c:1, e:0, a:1, h:1, x:'' },
  'old-stump': { n:'Old Stump', c:1, e:0, a:0, h:3, x:'' },
  'answer': { n:'Answer', t:'Action', c:0, e:0, x:'Give a card from your hand, then draw a card. The next knock does nothing.' },
  'magma-ape': { n:'Magma Ape', c:4, e:2, a:3, h:5, x:'When another unit of yours that costs 4 or more enters, it gets +2/+0 forever.' },
  'giant-armadillo': { n:'Giant Armadillo', c:5, e:0, a:5, h:5, k:['Echo'], x:'Echo.' }
};
for (const id in C) C[id].t ??= 'Unit';
const NEUTRAL = ['answer', 'guardian-badger', 'old-stump', 'giant-armadillo', 'sparkling'];
const WORDS = {
  Rush:'Attacks the turn it enters.', Echo:'When it attacks, it always hits twice.',
  Penetration:'Extra damage goes through to the enemy Riftwalker.', Hit:'When it damages the enemy Riftwalker.',
  Attack:'When it attacks.', Survive:'When it takes damage and survives.', Element:'When you use an Element.'
};
// First Flame: 60 cards, legal in the real game. 24 Elements and 12 cards, 3 copies each.
const START = ['ember-whelp', 'guardian-badger'];

let GIFTS = {
  kindling: { n:'Kindling', x:'The first unit you play each turn costs 1 less.', art:'ember-whelp' },
  flame: { n:'Living Flame', x:'Each turn: Deal 1 damage to a random enemy unit.', art:'living-vent' },
  wings: { n:'First Wings', x:'The first unit you play each fight has Rush.', art:'blazing-gryphon' }
};

// say: [who, text]. who 'o' = Odile, 'f' = the opponent, '' = narrator
let FIGHTS = {
  f1: { n:'Stray Whelp', art:'ember-whelp', life:8, map:[87,69], par:7, next:['f2'], lesson:'Elements, Energy and your first attack', slow:1,
    deck:['old-stump','sparkling','sparkling','sparkling'], order:true, cards:START,
    before:[["", "Low Lantern is the lowest isle in the sky. Every child there knows the sound: three knocks under the floor, at night. The old people call it the settling."], ["knock"], ["", "This winter, Low Lantern began to sink. A hand’s width a day. The sigils that hold the isles up are going dark, and Ember was the first."], ["", "So you took a lamp and a rope, and you crossed the rift. That makes you a Riftwalker. You expected fire here. There is frost on the stone."], ["o", "You made it across. I am Odile. I beat the Trials of this rift twenty years ago. Today I only walk beside you."], ["o", "The great fire is gone. They say the Rift Dragon took it. We are going to ask."], ["f", "Grrk! Mine! My warm rock!"], ["o", "A whelp, cold and cross. A good first Trial. Do as I say, and nobody gets hurt."]],
    after:[["f", "...warm rock can be shared."], ["o", "Look at that. You used an Element, it gave you Energy, and Energy brought you a friend. Everything else grows from there."]] },
  f2: { n:'Cinder Thief', art:'cinder-fox', life:10, slow:0, one:1, skip:3, hand:2, map:[66,80], par:8, next:['f3'], bold:1, lesson:'Blocking', cards:['cinder-fox','sparkwing'], 
    deck:['sparkling','cinder-fox','sparkling','cinder-fox','ember-whelp','sparkwing','sparkling'], order:true,
    before:[['f','Toll road! One ember each. Two if you are slow.'],
      ['o','It will attack you. When it does, choose who stands in the way. A blocker takes the hit, and hits back.'],
      ['o','A unit that attacked is tired. It cannot block until your next turn. So never send everyone.']],
    after:[["f", "Keep your embers! They are nearly out anyway. All of them are."], ["o", "All of them? That is not one dragon’s appetite."]] },
  f3: { n:'The Bridge Golem', art:'basalt-golem', life:10, slow:1, one:1, skip:4, hand:2, map:[48,73], par:9, next:['f4a','f4b'], lesson:'Actions: remove what is in your way', cards:['magma-jet'],
    rule:'Starts with an Old Stump in play.', units:['old-stump'], deck:['ember-whelp','old-stump','sparkwing','ember-whelp','old-stump','basalt-golem'],
    before:[['f','NONE. CROSS.'],['o','It hides behind walls. You have Magma Jet now: 3 damage to any unit, no attack needed.'],['o','Damage stays on a unit until it leaves. Two small hits are as good as one big one.']],
    after:[["f", "CROSS. THEN. BRING. FIRE. BACK."], ["f", "AND. TELL. IT. TO. STOP. KNOCKING."], ["knock"], ["", "You hear it then, under the bridge. Three knocks. You have known that sound all your life."], ["o", "Old stone settles. Come on."], ["", "She says it a little too quickly. Ahead, the path splits. On one side, small voices cry in a nest. On the other, the last forge still glows."], ["o", "The dragon’s hatchlings are alone, and something is circling them. But that forge is about to go out, and its fire would serve you well."], ["o", "We only have time for one."], ["choice"]] },
  f4a: { n:'Nest Robber', art:'rummaging-raccoon', life:12, slow:1, one:1, skip:3, hand:2, map:[50,55], par:8, next:['f5'], lesson:'Rush: attack right away', cards:['blazing-gryphon'], side:'The nest',
    deck:['cinder-fox','ember-whelp','guardian-badger','cinder-fox','sparkwing','magma-jet','guardian-badger'],
    before:[['f','Dragon eggs! Warm, round, and nobody home!'],['o','Be quick. Blazing Gryphon has Rush, so it attacks the turn it enters.']],
    after:[["", "The hatchlings press against your legs. One of them decides to come along."], ["o", "The dragon will know their scent on you. That may matter more than fire."]] },
  f4b: { n:'Forge Keeper', art:'signal-salamander', life:12, slow:1, one:1, skip:3, hand:2, map:[29,60], par:8, next:['f5'], lesson:'Rush: attack right away', cards:['blazing-gryphon'], side:'The forge',
    deck:['basalt-golem','ember-whelp','guardian-badger','sparkwing','guardian-badger','magma-jet','basalt-golem'],
    before:[['f','This is the last lit forge. I will not hand it to a stranger.'],['o','Be quick. Blazing Gryphon has Rush, so it attacks the turn it enters.']],
    after:[["f", "Then take it. But you will be back one day, sorry. The last one who took fire from here never came back at all."], ["", "You lift the last fire from the forge. Odile looks away. Far behind you, the crying stops."], ["o", "You are stronger now. And the dragon will smell what you carry."]] },
  f5: { n:'Geyser Warden', art:'geyser-toad', life:13, slow:1, one:1, skip:3, hand:2, map:[11,51], par:7, next:['f6'], lesson:'Your Riftwalker power', cards:['geyser-toad'],
    rule:'Boiling ground: every third turn, it deals 1 damage to you.', hot:1, deck:['geyser-toad','ember-whelp','geyser-toad','sparkwing','guardian-badger','magma-jet','geyser-toad'],
    before:[['f','Stay off the vents. They bite harder since the fire left.'],['o','Every Element you use also gives you a Spark. With 4 Sparks, you may use my power: 2 damage to the enemy Riftwalker.'],['o','Once each turn, and nobody can block it.']],
    after:[["f", "First the water below went quiet. Then it went dark. Something down there drinks light."], ["o", "Quiet first, then dark... Come. There is an old shrine here. It gives a gift to those who pass."], ["gift"], ["", "You rest by the shrine. For once, Odile does not hurry you."], ["ask", [["What are the Trials for?", ["The first Riftwalkers made them. A sigil lights a whole isle. They wanted to be sure that whoever reached one would know how to ask, and not only how to take.", "I was always better at taking."]], ["Why did you stop walking?", ["There were four of us. Orla, Pella, Ysolde and me. We relit all four sigils in one summer. People still sing about it.", "Then we went home, and we never walked together again. Ask me why when you know me better."]], ["What is under the rifts?", ["Cloud. Then more cloud. Then Abyss, which is an isle like the others, only darker.", "And under Abyss, nothing. That is what we told everyone."]]]]] },
  f6: { n:'Ash Hunter', art:'magma-hedgehog', life:15, slow:0, one:1, skip:0, hand:3, map:[31,41], par:7, next:['f7'], lesson:'Survive: units that grow when hurt', cards:['lava-tortoise'],
    deck:['ember-whelp','sparkling','ember-flock','cinder-fox','ember-whelp','ember-flock','sparkwing','cinder-fox'],
    before:[['f','Dragon hide sells for a fortune. Move.'],['o','Many small bites. Let them bite Lava Tortoise. Each time it survives damage, it gets stronger, forever.']],
    after:[['f','Fine! Go! You will see. It does not even fight back. It just curls up around something.'],['o','Around something?']] },
  f7: { n:'The Lone Ape', art:'magma-ape', life:16, slow:1, one:1, skip:3, hand:3, map:[56,40], par:7, next:['f8'], lesson:'Go wide: more attackers than blockers', cards:['ember-flock'],
    rule:'Starts with a Magma Ape in play.', units:['magma-ape'], deck:['old-stump','magma-ape','guardian-badger','magma-jet','old-stump','magma-ape','guardian-badger'], 
    before:[['f','HRAAAH!'],['o','You know the basics now. From here on, you decide. I will only speak up when something is new.'],['o','One giant can only block one attacker. Ember Flock gives you two more. Count its blockers, then bring more than that.']],
    after:[["o", "It was guarding the pass. From us, I thought. But it was facing the other way: into the rift."], ["o", "Twenty years ago it let me through without a fight. It must have thought I had come to help."]] },
  f8: { n:'The Shell Gate', art:'giant-armadillo', life:18, slow:1, one:1, skip:3, hand:2, map:[84,41], par:7, next:['f9'], knock:1, lesson:'Echo, Penetration, and the three knocks', cards:['basalt-golem','volcanos-fury'],
    rule:'Three knocks: every third turn, the light goes out. Your cards have no text on your next turn.', units:['old-stump','old-stump'], deck:['guardian-badger','old-stump','giant-armadillo','guardian-badger','magma-jet','giant-armadillo'], 
    before:[['f','No one opens me. No one closes me. I am very tired.'],['knock'],['f','There. It knocks, the light goes out, and everybody forgets what they can do. Then the light comes back. A little weaker, every time.'],['o','...Old stone.'],['f','Old stone does not stop at three.'],['','You think of Low Lantern, and of all those nights in bed. In all those years, nobody ever knocked back.'],['o','Basalt Golem has Echo: it hits twice when it attacks. Volcano’s Fury gives your units Penetration, so extra damage goes straight through the wall.'],['o','This is the last lesson I have. After this, there is only the dragon.']],
    after:[["f", "Go on, then. Tell the dragon the gate held as long as it could."], ["f", "You, I remember. You left with a coal from the great fire. You did not look back."], ["o", "...One coal. A trophy. I thought nobody would miss it."], ["ask", [["Do you still have the coal?", ["It is in my mantle, between the stones. In twenty years it never went out. I took that as a compliment."]], ["Why tell me now?", ["Because the dragon will. I would rather you heard it from me."]]]]] },
  f9: { n:'The Rift Dragon', art:'rift-dragon', life:24, slow:1, one:1, skip:0, hand:3, map:[69,21], par:8, next:[], boss:true, lesson:'Everything you learned', cards:[],
    rule:'Three knocks: every third turn, the light goes out and the rift erupts for 1 damage to all units.', ruleAngry:'Three knocks: every third turn, the light goes out and the rift erupts for 2 damage to all units.', knock:1, erupt:1,
    deck:['ember-whelp','cinder-fox','sparkwing','lava-tortoise','magma-jet','guardian-badger','blazing-gryphon','rift-dragon','lava-tortoise','cinder-fox','rift-dragon'], order:true,
    before:[["", "At the edge of the rift, the Rift Dragon lies coiled. Between its claws there is a single, tiny light."], ["nest", "f", "You smell of my little ones. You brought them back. Then why do you still come armed?"], ["forge", "f", "You took the last fire. You left my little ones crying. BURN FOR IT."], ["knock"], ["f", "And you, Scorchmantle. You heard the knocking too. You told no one."], ["o", "It is right. But it will not let anyone near that light until it trusts them. So we earn it."], ["o", "Every third turn, it hears the knocking and it erupts. It is afraid. That hurts every unit, even its own. Remember who likes to be hurt."]],
    after:[["nest", "f", "Enough. You fight like someone with something to protect. Look, then."], ["forge", "f", "...Enough. You are strong. Be sorry later. Look, now."], ["f", "I did not steal the fire. I hid it. This is the last ember of the sigil. Something under the rift knocks three times, and then it drinks."], ["o", "Everyone asked why you took it. Nobody asked what you were afraid of. And I knew, and I said nothing."], ["", "Odile pulls the old coal out from between the stones of her mantle and lays it beside the ember. The two lights lean together, and become one."], ["", "The sigil of Ember lights the sky again. Far below, Low Lantern stops sinking. That night, nothing knocks."], ["f", "Take a spark with you. Do not keep it. Lend it."], ["", "Far away, over the forests of Root, another light flickers. And goes out."]] }
};
// Three stars per fight: win, win fast, stay healthy. Chests only hold looks, never cards.
const goals = f => ['Win the fight', `Win by turn ${f.par}`, `Finish with ${f.boss ? 10 : 15} life or more`];
const starsFor = (f, turn, life) => [true, turn <= f.par, life >= (f.boss ? 10 : 15)];
let CHESTS = [[9, 'Ember card back', 'A dark card back with a glowing Ember sigil.'], [18, 'Hatchling portrait', 'The little one from the nest, as your portrait.'], [27, 'Sleeping Fire table', 'Play every match over the relit isles of Ember.']];
const ORDER = ['f1','f2','f3','f4a','f4b','f5','f6','f7','f8','f9'];
