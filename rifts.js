// Second rift, and the table that ties each rift to its guide, deck, gifts and rewards.
const ROOT_CARDS = {
  'root-element': { n:'Root Element', t:'Element', x:'+1 Root, +1 Energy.' },
  'moss-slug': { n:'Moss Slug', c:1, e:1, a:1, h:2, x:'' },
  'gentle-blossom': { n:'Gentle Blossom', c:2, e:1, a:2, h:2, x:'Enter: Heal 2.' },
  'dew-snail': { n:'Dew Snail', c:2, e:1, a:1, h:4, x:'Element: Heal 1.' },
  'grove-sprout': { n:'Grove Sprout', c:3, e:1, a:1, h:3, x:'Each turn: +1/+1 forever.' },
  'fresh-sap': { n:'Fresh Sap', t:'Action', c:2, e:1, aim:'mine', x:'A unit of yours gets +2/+2 forever.' },
  'leaf-larva': { n:'Leaf Larva', c:2, e:1, a:1, h:2, to:'leaf-chrysalis', x:'Each turn: This becomes a Leaf Chrysalis, then a 5/4 Isle Butterfly.' },
  'leaf-chrysalis': { n:'Leaf Chrysalis', c:3, e:0, a:0, h:5, to:'isle-butterfly', x:'Each turn: This becomes a 5/4 Isle Butterfly.' },
  'isle-butterfly': { n:'Isle Butterfly', c:4, e:0, a:5, h:4, k:['Stealth'], x:'Stealth.' },
  'bramble-boar': { n:'Bramble Boar', c:3, e:2, a:3, h:4, k:['Echo'], x:'Echo.' },
  'turf-war': { n:'Turf War', t:'Action', c:2, e:1, aim:'duel', x:'A unit of yours fights an enemy unit.' },
  'rain-tender': { n:'Rain Tender', c:3, e:1, a:2, h:3, x:'Enter: +1 Energy every turn.' },
  'moss-giant': { n:'Moss Giant', c:6, e:3, a:6, h:7, x:'' },
  'showy-peacock': { n:'Showy Peacock', c:4, e:2, a:3, h:6, k:['Lure'], x:'Lure.' },
  'full-bloom': { n:'Full Bloom', t:'Action', c:4, e:2, x:'Your units get +1/+1 forever.' },
  'grove-shepherd': { n:'Grove Shepherd', c:4, e:2, a:3, h:4, x:'Enter: Another unit of yours gets +1/+1 forever.' },
  'rooted-thornback': { n:'Rooted Thornback', c:2, e:1, a:2, h:3, k:['Anchored', 'Sentinel'], x:'Anchored, Sentinel.' },
  'grove-behemoth': { n:'Grove Behemoth', c:7, e:3, a:7, h:8, k:['Carapace'], x:'Carapace. Unique.' }
};
for (const id in ROOT_CARDS) { ROOT_CARDS[id].t ??= 'Unit'; ROOT_CARDS[id].r = 'root'; }
Object.assign(C, ROOT_CARDS); C['magma-jet'].aim = 'any';
Object.assign(WORDS, { Enter:'When it comes into play.', 'Each turn':'At the start of your turn.', Stealth:'Can only be blocked by Stealth or Sentinel.', Sentinel:'Blocks units with Stealth.',
  Lure:'Must be blocked when it attacks, if possible.', Carapace:'Prevents all damage the first time.', Anchored:"Can't attack.", Unique:'You can only have one in play.', fights:'Both units deal their attack to each other.' });

const ROOT_FIGHTS = {
  f1: { n:'Lost Slug', art:'moss-slug', life:11, slow:1, one:1, skip:2, hand:2, map:[88,63], par:8, next:['f2'], lesson:'Enter: effects when a card comes into play', cards:['moss-slug','gentle-blossom'],
    deck:['moss-slug','old-stump','moss-slug','gentle-blossom','moss-slug'], order:true,
    before:[["", "Root should be the loudest forest in the sky. Today, not a single leaf moves."], ["o", "Slowly, please. I am Orla. I grew here. Odile wrote to me about you, and about the coal. Good. It was heavy for her."], ["o", "You carry a spark of Ember. Keep it warm. Our light went out, and the forest is holding its breath. Everything is scared. So everything bites."], ["f", "Too dark. Go away."], ["o", "Gentle Blossom heals you when it enters. A small kindness, at the right time."]],
    after:[['f','Less dark, with you here.'],['o','Moss slugs live down in the deep roots. They never leave the deep roots. Something made them leave.']] },
  f2: { n:'Thorn Keeper', art:'rooted-thornback', life:11, slow:1, one:1, skip:2, hand:2, map:[68,77], par:9, next:['f3'], lesson:'Units that grow every turn', cards:['grove-sprout','dew-snail'],
    rule:'Starts with a Rooted Thornback in play.', units:['rooted-thornback'], deck:['moss-slug','gentle-blossom','rooted-thornback','moss-slug','grove-sprout','gentle-blossom'], order:true,
    before:[['f','Nothing goes down. Nothing comes up. Not again.'],['o','Thorns cannot walk, so they never attack. That gives us time.'],['o','Grove Sprout gets stronger every turn. Do not rush it into a fight. Let it grow.']],
    after:[['f','You let things grow. The big one does not. The big one only cuts.'],['o','The big one? ...Keep walking.']] },
  f3: { n:'Restless Bear', art:'sleepy-bear', life:13, slow:1, one:1, skip:3, hand:2, map:[45,78], par:9, next:['f4a','f4b'], lesson:'Make one unit big, forever', cards:['fresh-sap'],
    deck:['gentle-blossom','guardian-badger','moss-slug','grove-sprout','guardian-badger','gentle-blossom'],
    before:[['f','Cannot sleep. Every night: crack. Crack. CRACK.'],['o','Those are roots breaking. Someone is cutting the isles loose.'],['o','Fresh Sap gives a unit +2/+2 forever. Give it to a unit that will stay alive.']],
    after:[["f", "I saw claws. Behemoth claws. It cuts the old roots, the ones that go all the way down. Three cracks, every night."], ["", "Three. You look at Orla. Orla looks at the ground."], ["", "The Grove Behemoth is the oldest guardian of this forest. Ahead, the path splits. On one side, seedlings are being trampled. On the other, the last pool of old sap still glows."], ["o", "It planted those seedlings itself. But that sap would make you strong, and it will be gone by nightfall."], ["o", "We only have time for one."], ["choice"]] },
  f4a: { n:'Panicked Ram', art:'headlong-ram', life:14, slow:1, one:1, skip:3, hand:2, map:[50,59], par:9, next:['f5'], lesson:'Be patient: a larva becomes a butterfly', cards:['leaf-larva'], side:'The seedlings',
    deck:['guardian-badger','moss-slug','gentle-blossom','guardian-badger','bramble-boar','moss-slug'],
    before:[['f','The ground moves! So I run! Out of my way!'],['o','Leaf Larva needs two turns and a little patience. Then it is a butterfly with Stealth, and almost nothing can block it.']],
    after:[["knock"], ["f", "It knocked! Three times! And then the ground moved!"], ["", "The seedlings straighten up, one by one. The smallest climbs into your pocket."], ["o", "The Behemoth knows every one of them by name. It will notice."]] },
  f4b: { n:'Sap Thief', art:'thirsty-bat', life:14, slow:1, one:1, skip:3, hand:2, map:[21,71], par:9, next:['f5'], lesson:'Be patient: a larva becomes a butterfly', cards:['leaf-larva'], side:'The old sap',
    deck:['gentle-blossom','moss-slug','guardian-badger','gentle-blossom','grove-sprout','moss-slug'],
    before:[['f','Sweet, sweet light. All gone below. But still some here.'],['o','That one does not belong in Root. It came from under us.'],['o','Leaf Larva needs two turns and a little patience. Then it is a butterfly with Stealth, and almost nothing can block it.']],
    after:[["f", "Not for me! I only carry it down. They are so cold down there."], ["o", "They?"], ["", "But the bat is gone. You drink the last of the old sap. Behind you, the seedlings fold their leaves."], ["o", "It climbed up along the roots. Remember that. And the Behemoth will smell that sap on you."]] },
  f5: { n:'The Old Shepherd', art:'grove-shepherd', life:18, slow:1, one:1, skip:4, hand:2, map:[28,53], par:9, next:['f6'], lesson:'Orla’s power: raise one of your units', cards:['bramble-boar'],
    deck:['gentle-blossom','grove-shepherd','moss-slug','guardian-badger','grove-shepherd','gentle-blossom'],
    before:[['f','My flock is afraid of its own shadow. Show them what brave looks like.'],['o','With 4 Sparks, use my power: a unit of yours gets +1/+1 and Penetration, forever.'],['o','Bramble Boar hits twice when it attacks. Imagine that with my power.']],
    after:[["f", "I found a cut root. It was black inside. Empty, as if something had been drinking from it."], ["o", "Like the fire in Ember. ...There is a spring here that still remembers the light. Take its gift."], ["gift"], ["", "You sit by the spring. Orla puts her feet in the water, and a few leaves dare to move."], ["ask", [["How do you know the Behemoth?", ["It found me under a fern, in the year of the long rain. I was no bigger than that snail. It names everything it raises. It named me.", "So, no. I am not looking forward to this."]], ["What happened to the four of you?", ["Nothing happened. That is the sad part. At the very bottom of Abyss, we heard knocking. Ysolde listened for a long time, and then she said it was only the wind.", "We were tired. We wanted it to be the wind. She stayed there, to keep an eye on it. She never came back up."]], ["Why do the roots go so deep?", ["To drink from the clouds. That is what I tell people.", "Most of them stop where the light stops. One of them does not."]]]]] },
  f6: { n:'Bramble Twins', art:'bramble-boar', life:16, slow:1, one:1, skip:3, hand:3, map:[49,38], par:9, next:['f7'], lesson:'Make your unit fight theirs', cards:['turf-war'],
    deck:['guardian-badger','bramble-boar','moss-slug','bramble-boar','gentle-blossom','guardian-badger'],
    before:[['f','Two of us! One bridge! You do the counting!'],['o','Turf War makes a unit of yours fight one of theirs. Both get hurt, so send the bigger one.']],
    after:[['f','Ow. Fine. The big one is up at the old tree. It cries while it cuts. Did you know that?']] },
  f7: { n:'Sleeping Giant', art:'moss-giant', life:22, slow:1, one:1, skip:0, hand:3, map:[73,43], par:10, next:['f8'], lesson:'More Energy, bigger units', cards:['rain-tender','moss-giant'],
    deck:['old-stump','guardian-badger','moss-giant','old-stump','grove-shepherd','moss-giant','guardian-badger'],
    before:[['f','Five... more... centuries...'],['o','You know this forest now. From here on, you decide, and I will only help when something is new.'],['o','It is slow, but it is huge. So be huge first. Rain Tender gives you 1 more Energy every turn, and Moss Giant arrives early.']],
    after:[["f", "My roots itched. Something was climbing them. The Behemoth cut. The itch stopped."], ["o", "...It was not breaking the forest. It was cutting something off."]] },
  f8: { n:'Proud Peacock', art:'showy-peacock', life:18, slow:1, one:1, skip:4, hand:3, map:[85,18], par:9, next:['f9'], knock:1, lesson:'Lure: decide who has to block', cards:['showy-peacock','full-bloom'],
    rule:'Three knocks: every third turn, the light goes out. Your cards have no text on your next turn.', units:['old-stump','old-stump'], deck:['guardian-badger','showy-peacock','gentle-blossom','grove-shepherd','showy-peacock','guardian-badger'],
    before:[['f','Look at me. No. ONLY at me.'],['knock'],['f','...And do not listen to that.'],['o','That is Lure. When Showy Peacock attacks, it must be blocked. While they stare at it, the rest of your units walk past.'],['o','Full Bloom makes all your units bigger at once. After this, I have nothing left to teach you.']],
    after:[["f", "I kept them all looking at me so that nobody would look down. Please. Do not look down."], ["", "Orla looks down."], ["o", "When I was small, I heard knocking under the ground. I was not afraid. I thought somebody down there was lonely."], ["o", "So I planted a seed, and I told it: go down, and find them. It is the one root that never stopped growing. It is mine."]] },
  f9: { n:'The Grove Behemoth', art:'grove-behemoth', life:30, slow:1, one:1, skip:0, hand:3, map:[21,18], par:10, next:[], boss:true, lesson:'Everything you learned', cards:[],
    rule:'Three knocks: every third turn, the light goes out and its units get +1/+1 forever.', ruleAngry:'Three knocks: every third turn, the light goes out and its units get +2/+1 forever.', knock:1, grow:1,
    deck:['gentle-blossom','bramble-boar','guardian-badger','showy-peacock','grove-shepherd','bramble-boar','moss-giant','grove-behemoth','gentle-blossom'], order:true,
    before:[["", "Under the oldest tree, the Grove Behemoth tears at the last great root. Far below, that root is turning black."], ["nest", "f", "My smallest one. In your pocket. You carried it all this way. Then you will understand. But you will not stop me."], ["forge", "f", "You drank the old sap. You are no better than the thing that climbs."], ["f", "Step away from it, little fern. This is the last one."], ["o", "If it cuts that root, the tree falls, and the light of Root never comes back. Hold it off until we can plant the spark."], ["o", "Every third turn, it hears the knocking, and its whole side grows. Grow faster, or answer the knock before it does."]],
    after:[["nest", "f", "Strong, and still gentle. Then do it. Quickly."], ["forge", "f", "...Enough. If you must take, then give something back."], ["f", "I never hated these roots. I planted all of them but one. I was cutting the rope it climbs."], ["o", "It was never a rope. It was an invitation. And it was mine."], ["f", "I know, little fern. Why do you think I left it for last?"], ["", "You plant the spark of Ember between the roots. Fire and leaf do not fight. The sigil of Root opens like an eye, and the whole forest breathes in."], ["", "The black root does not break. It lets go, slowly, like a hand. And from very far below, something speaks for the first time."], ["knock"], ["v", "...warm rock... can be shared?"], ["o", "Whose words are those?"], ["", "You know. You were there. It has been listening to you since the first Trial."], ["gave", "", "And you knocked back. You gave it something, and you did not ask for anything."], ["gave", "v", "...{card}...? ...thank you."], ["", "Then, in the isles of Tide, every waterfall stops. Slowly, they begin to fall upward."]] }
};

// choice 'nest' is always the kind path (an ally against the boss); 'forge' the strong one (two gifts, angrier boss).
const RIFTS = {
  ember: { n:'Ember', no:1, sub:'The Sleeping Fire', guide:'Odile', face:'odile', deck:'First Flame', el:'ember-element', cover:'ember-element', fights:FIGHTS, gifts:GIFTS, chests:CHESTS, ally:'ember-whelp', reward:'rift-dragon', copies:3, power:'burn', nextRift:'root',
    sides:['The nest', 'The forge'], boss:'the dragon',
    paths:[['ember-whelp', 'Save the nest', 'A hatchling fights beside you against the dragon. The eruption stays weak.'], ['ember-element', 'Take the forge fire', 'You will choose two gifts instead of one. The dragon will be furious.']],
    end:'The first sigil burns again, and Low Lantern has stopped sinking. Your new title shows under your name, and the Rift Dragon joins your deck.' },
  root: { n:'Root', no:2, sub:'The Silent Forest', guide:'Orla', face:'orla', deck:'Deep Roots', el:'root-element', cover:'full-bloom', fights:ROOT_FIGHTS, ally:'gentle-blossom', reward:'grove-behemoth', copies:1, power:'raise', nextRift:null,
    gifts:{ growth:{ n:'Old Growth', x:'The first unit you play each fight gets +2/+2 forever.', art:'moss-giant' }, dew:{ n:'Morning Dew', x:'Each turn: Heal 1.', art:'dew-snail' }, well:{ n:'Deep Well', x:'Start each fight with 1 Energy.', art:'root-element' } },
    chests:[[9, 'Root card back', 'A mossy card back with a glowing Root sigil.'], [18, 'Seedling portrait', 'The smallest one from the grove, as your portrait.'], [27, 'Silent Forest table', 'Play every match under the oldest tree of Root.']],
    sides:['The seedlings', 'The old sap'], boss:'the Behemoth',
    paths:[['gentle-blossom', 'Save the seedlings', 'A seedling in bloom fights beside you against the Behemoth. The overgrowth stays weak.'], ['root-element', 'Drink the old sap', 'You will choose two gifts instead of one. The Behemoth will be furious.']],
    end:'The second sigil shines again. Something below has learned to speak. Your new title shows under your name, and the Grove Behemoth joins your deck.' }
};

// The player's notebook. One page opens with each fight won ('' is there from the start).
RIFTS.ember.journal = [
 [
  "",
  "Before I left",
  "Mother marked the well rope this morning. We are a hand lower than yesterday. The knocking woke me again. Everybody says it is the settling. If it is only stone, why does it always stop at three?"
 ],
 [
  "f1",
  "The warm rock",
  "Ember is cold. A small dragon fought me for a rock, lost, and then moved over so I could sit. I have had worse welcomes at home."
 ],
 [
  "f2",
  "The toll",
  "A fox charges people to cross, and is paid in embers that are already dying. I gave it one anyway."
 ],
 [
  "f3",
  "Under the bridge",
  "Three knocks. Here, so far from home. I asked Odile. She said that old stone settles. Those are the exact words they use on Low Lantern."
 ],
 [
  "f4a",
  "The nest",
  "I could have had the forge. I have a hatchling asleep in my hood instead. I would do it again."
 ],
 [
  "f4b",
  "The forge",
  "The fire is warm, and it works. I keep telling myself that. I can still hear them."
 ],
 [
  "f5",
  "Four of them",
  "Odile, Orla, Pella and Ysolde. There is a song about the summer they relit the sky. I know every verse. No verse says why they stopped."
 ],
 [
  "f6",
  "Around something",
  "The hunter says the dragon does not fight back. Nobody curls up around stolen gold like that. You do it around something small."
 ],
 [
  "f7",
  "The wrong way",
  "The ape was not keeping us out. It was keeping something in. Or down."
 ],
 [
  "f8",
  "The coal",
  "Odile stole from Ember when she was young, and the whole song leaves it out. She looked smaller when she told me. Lighter, too."
 ],
 [
  "f9",
  "One night of quiet",
  "The dragon was hiding the last ember from whatever knocks. Odile gave the coal back, and the sky lit up. Nothing knocked last night. I slept badly. I think I missed it."
 ]
];
RIFTS.root.journal = [
 [
  "f1",
  "A forest with no sound",
  "The slugs have run away from their own home. Orla speaks to them as if they were neighbours. I suppose they are."
 ],
 [
  "f2",
  "The thorns",
  "Nothing goes down, nothing comes up. The thorns did not grow that way on their own. Somebody asked them to."
 ],
 [
  "f3",
  "Three cracks",
  "The bear counts them too. Three. I looked at Orla, and she had the same face as Odile on the bridge."
 ],
 [
  "f4a",
  "My pocket",
  "There is a seedling in my pocket. It holds on to my thumb when the ground shakes."
 ],
 [
  "f4b",
  "They are cold",
  "The bat was not stealing for itself. It said “they”. I drank the sap before I had thought about that word."
 ],
 [
  "f5",
  "Only the wind",
  "So they heard it, all four of them, at the bottom of Abyss. Ysolde said it was the wind. Then she stayed there for twenty years. Nobody does that for the wind."
 ],
 [
  "f6",
  "It cries",
  "The Behemoth cries while it cuts. I do not think I want to win this one."
 ],
 [
  "f7",
  "The itch",
  "Something climbs. The roots are how. The Behemoth is cutting its own forest loose, one root at a time, to keep the rest alive."
 ],
 [
  "f8",
  "The seed",
  "Orla heard the knocking when she was a child, and she did what none of us did. She answered."
 ],
 [
  "f9",
  "It has my words",
  "“Warm rock can be shared.” I was the only one there. It has been listening to me since the first day. It does not sound hungry. It sounds like someone learning to ask."
 ]
];
