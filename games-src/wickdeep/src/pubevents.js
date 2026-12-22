// The road's 22 town events, ids r01 to r22: the published effects and amounts, two choices each. Story, names and wording are ours. No DOM. Loads after town.js; played by src/pubcamp.js.
// fx: share = gold for the whole party together (split as evenly as possible, the first heroes get the odd coins; below 0 they pay it together), each = gold per hero, xp per hero,
// item (to one hero), next = every hero starts the next adventure with it, one = { gold | next } for one hero the players name, others = { share } for the rest,
// open = adventure id, again = another event is drawn at once, off = shop discount until the next adventure starts, swing = every hero turns one luck card for Attack 3.
// ask: a question with its answers; right = index of the right answer, then `yes`, else `no`. who: this hero must be in the party.
(function (g) {
  'use strict';
  var D = g.WDD; if (!D) return;
  function e(n, t, text, a, b) { return { id: 'r' + (n < 10 ? '0' : '') + n, n: t, text: text, a: a, b: b }; }
  function o(t, say, fx, more) { return Object.assign({ t: t, say: say, fx: fx }, more || {}); }
  D.PUB_EVENTS = [
    e(1, 'Pim Owes the Inn', 'Pim is behind on his bill again. The innkeeper asks if you would knock on his door, loudly.',
      o('He pays today', 'He pays most of it. You take a charm off the shelf for the rest.', { item: 'i26' }), o('Give him until tomorrow', 'He comes back with rings on every finger and pays you double. You do not ask.', { share: 20 })),
    e(2, 'The Steam Laundry', 'No laundry will touch your clothes any more. A new one with pipes and hammers takes you in, but looks past you at the good customers.',
      o('Hand everything over now', 'It comes back clean, mended and warm. It has not been any of those for a year.', { next: { bless: 1 } }), o('Come back when it is quiet', 'She is grateful. She throws in a mail shirt nobody ever fetched.', { next: { bless: 1 }, item: 'i03' })),
    e(3, 'Books on the Steps', 'A furious little scholar storms out of the tailor\'s, misses the step, and his books go everywhere.',
      o('Pick them up with him', 'He is so surprised that he pays you.', { share: 5 }), o('Keep the most interesting one', 'It is about beetles. All of it.', {})),
    e(4, 'Small Fingers', 'A rat-child is filling her cheeks with red berries behind the fruit seller\'s back.',
      o('Tell the seller', 'He throws her a bruised pear, and you a few coins. The berries, he says, are for dyeing.', { share: 5 }), o('Look the other way', 'She gets three steps. The berries were for dyeing. She will live, he says. Probably.', {})),
    e(5, 'The Thing in the River', 'Something with claws climbs out of the river. A woman in violet walks up to it, clapping a slow rhythm.',
      o('Strike while it listens', 'It falls. She looks at you as if you had shot a cow. You did learn where to hit one.', { xp: 5 }), o('Hold the crowd back', 'She claps it all the way back into the water. You will remember that rhythm.', { xp: 10 })),
    e(6, 'A Familiar Face', 'A wanted poster: fifteen gold, and it looks almost exactly like one of you.',
      o('Call the watch, for a joke', 'You laugh too early. Somebody gets a bloody nose for it.', { one: { next: { cond: 'wnd' } }, next: { crs: 1 } }, { pick: 'Who is on the poster?' }), o('Call the watch, and mean it', 'They pay out. Your friend pays the fine to get out again. Three of you think it is very funny.', { one: { gold: -5 }, others: { share: 15 } }, { pick: 'Who is on the poster?' })),
    e(7, 'Glass Beads', 'An old man holds out his closed fist. Beads. One to five. Behind you somebody is whispering.',
      o('Guess how many', '', {}, { ask: { q: 'How many beads?', a: ['1', '2', '3', '4', '5'], right: 2 }, yes: { say: 'Three. "So you hear them too," he says, and pays.', fx: { share: 10 } }, no: { say: 'Three. He laughs until he coughs, and takes your coins.', fx: { share: -5 } } }), o('Follow the whisper', 'Two strangers bent over a small globe. They are sorry. Your ears ring for a day.', { next: { cond: 'mud' } })),
    e(8, 'The Man with Wings', 'On the bridge a small man in large brass wings goes up, and up, and then very much down.',
      o('Jump in after him', 'You drag him out. He asks if you saw how high he got.', { xp: 10 }), o('Keep the crowd back, it may explode', 'He washes up by himself, already drawing the next pair.', {})),
    e(9, 'Four Suspects', 'The baker is dead. Exactly one of these four tells the truth. The tailor: "The smith did it." The brother: "The tailor tells the truth." The smith: "It was the tailor or the carter." The carter: "The tailor lies."',
      o('Name the killer', '', {}, { ask: { q: 'Who did it?', a: ['The tailor', 'The brother', 'The smith', 'The carter'], right: 1 }, yes: { say: 'The brother, for the bakery. The watch pays you and pretends it knew.', fx: { share: 15 } }, no: { say: 'Wrong. The brother walks free for a week, and tells everybody about you.', fx: { next: { crs: 1 } } } }), o('Leave it to the watch', 'They arrest the carter. It was not the carter. People remember who said nothing.', { next: { crs: 1 } })),
    e(10, 'The Witch in the Drain', 'A dock hand swears that a witch in the drain turned his foreman into a fish. He puts up three days\' pay.',
      o('Go and fight her', 'She fights like six cats. He pays. It is not much.', { share: 4, next: { cond: 'poi' } }), o('She is only old. Go where she points', 'She points at a kettle. It is the best soup of your life.', { next: { bless: 1 } })),
    e(11, 'Ring the Bell', 'A big hammer, a tall post and a bell at the top. The man beside it is very sure of himself.',
      o('Everybody swings once', '', { swing: 1 }), o('That is for children', 'The children agree, loudly, for two streets.', { next: { crs: 1 } })),
    e(12, 'The Lady with the Pearls', 'A masked woman falls out of a window onto you, along with somebody\'s pearls. The watch comes round the corner.',
      o('Point at her', 'She points at you first, and cries better. You pay the fine.', { share: -5 }), o('Say nothing', '"That way!" she tells them. On her way past she drops something in your pocket.', { share: 10 })),
    e(13, 'Good Words Cost Money', 'Pim has been praising you all over town. He would like to be paid for it.',
      o('Pay him', 'He really did do it. The shops are nicer to you today.', { share: -5, off: 5 }), o('Do your own praising', 'He writes something in a very small book.', {})),
    e(14, 'The Collection Plate', 'A priest with a very large voice is collecting for the old oak behind the chapel.',
      o('Give something', 'He nods as if the tree had told him about you.', { each: -5, next: { bless: 1 } }), o('Slip away at the back', 'He sees you. So, it seems, does the tree.', { next: { crs: 1 } })),
    e(15, 'One Drink for Pim', 'Pim has no credit left. He lights up when you come in.',
      o('Buy him one', 'One becomes several. He tells good stories, and one of them is even useful.', { share: -5, xp: 5 }), o('Read him the full list of what he owes you', 'It is a long list. By the end he looks so sad that you buy him one anyway.', { share: -5 })),
    e(16, 'A Cart to Unload', 'A lady in red with two very large friends needs a cart unloaded tonight. No questions.',
      o('Take the job', 'The cart has been stolen before you get there. You talk her into paying all the same.', { share: 10 }), o('Say no', 'She is not used to the word. She leaves to find somebody stupider.', {})),
    e(17, 'The Captain\'s Crates', 'A captain has lost five crates in a warehouse, and does not trust the men who lost them.',
      o('Ask for money first', 'She tells you what she thinks of that. The job is still yours.', { open: 320 }), o('Take the job', 'She breathes out, and puts some coins on the table.', { share: 5, open: 320 })),
    e(18, 'A Handkerchief Full of Money', 'A merchant with a cloth over his nose wants some storehouses emptied. Of what, he will not say.',
      o('Ask for money first', 'He throws it at you to make you stop leaning on him.', { share: 5, open: 321 }), o('Take the job', '"Splendid," he says through the cloth, and runs.', { open: 321 })),
    e(19, 'A Letter with No Words', 'A messenger stands in the door, letting the wind in and looking for somebody.',
      o('See what he has', 'A drawing of a lamp, put out. The Lantern Warden reads it twice.', { open: 322 }, { who: 'warden' }), o('Shut the door', 'He leaves, more confused than before.', { again: 1 })),
    e(20, 'The Contest', 'A poster on the bridge: one fighter, three rounds, in the market square.',
      o('Put a name on the list', 'The Bellringer has already done it.', { open: 323 }, { who: 'ringer' }), o('Finish your lunch', 'It was good. You regret it within the hour.', { again: 1 })),
    e(21, 'A Cold Feeling', 'In the middle of a card game a very cold feeling goes through the room.',
      o('Find out where it comes from', 'The Lamplighter is in the street already, holding up a hand to the wind.', { open: 324 }, { who: 'lamp' }), o('Play on', 'Your luck turns. It was probably that.', { again: 1 })),
    e(22, 'The Old Boss', 'A dusty man pushes through the market toward you, waving a rolled up plan.',
      o('Wave back', 'He used to pay the Ratcatcher to knock things down. He would like to again.', { open: 325 }, { who: 'ratter' }), o('Look at the carpets', 'There is one with a whole battle on it. You could buy a street for the price.', { again: 1 }))
  ];
  D.PUB_EVENT_BY = {}; D.PUB_EVENTS.forEach(function (x) { D.PUB_EVENT_BY[x.id] = x; });
})(typeof window !== 'undefined' ? window : globalThis);
