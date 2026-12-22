// ---------- the 24 stops of the journey in words: [stage id, region 1 to 4, name, what is going on, what is new, after a win]. Goals, rules and rivals: journey.js. The story: journey-story.json ----------
const J_ACTS=['The Long Dunes','The Copper Canyon','The Sunken City','The Palace'];
const J_TITLE='Where Is the Sultan?';
const J_STOPS=[
 [1,1,'The First Tent','Farid wants to come along, and to win.','A short game: six camels each. Walk people over the tiles and claim the land you empty.','Farid packs his water skin.'],
 [6,1,'The Coin Counter','Layla counts the whole desert.','Everybody starts with 20 extra coins. Each coin you keep is a point.','Layla starts again at one.'],
 [14,1,'The Dry Oasis','There was a lake here once.','Every Oasis has a palm already: 3 points for whoever owns it.','Farid shares his figs with you.'],
 [15,1,'White Salt','Everybody knows the Sultan. Nobody has seen him.','Three at the table. Watch both rivals.','Tahir and Sabah travel ahead.'],
 [20,1,'Half Price','Sabah sells silk, spice and gossip.','Three goods each to start. Different kinds together are worth more.','You leave with fewer coins and more socks.'],
 [28,1,'The Gate of Scales','Yusra weighs everybody who passes.','Every place in the bidding costs double.','The gate opens. Behind it the rocks turn red.'],
 [29,2,'The Big Hammer','Tahir shows his workshop.','Crafters: keep them and draw an item. Workshops and your own tent come along.','Tahir gives Bulbul a bell. It is too big.'],
 [34,2,'One of Us Lies','Qays and Kamil know the narrow path.','Two camels fewer for everybody: a quick game for three.','The path was the other one.'],
 [42,2,'Rockfall','The mountain does not like the hammer.','The game stops after round 6.','You are out. The path is not.'],
 [43,2,'The Night Bazaar','Everything is for sale here, also your own hat.','Cutpurses: hire one, and every rival loses something.','You buy your hat back.'],
 [48,2,'Lanterns Out','Somebody blew out the light.','Two Mystics each to start. They help Masons, Shadows and Shrines.','The writing on the wall leads to Nimr.'],
 [56,2,'The Polite Thief','Nimr has something that belongs to the Sultan.','Everybody starts with 20 coins fewer.','The robe was folded. The story was wrong.'],
 [57,3,'The Drowned Streets','A whole city lies under the lake.','Wonder Cities: 5 points for one, 20 for two, 45 for three.','You walk on over the roofs.'],
 [62,3,'Low Water','The lake is sinking, a hand every year.','Own seven tiles. Use every walk to empty one.','Bulbul has something against chairs.'],
 [70,3,'Two Ferrymen','The boat does not leak, says Kamil.','Every Hamlet has a palace already: 5 points for whoever owns it.','You are across. The boat is not.'],
 [71,3,'The Valley of Lamps','Four hundred djinns, all asleep.','Everybody starts with a djinn. Three rare ones are in the deck.','The djinn goes back to sleep.'],
 [76,3,'Please and Thank You','Nimr has made a friend.','Two Sages each to start: enough for a djinn at a Shrine.','Who sits on water?'],
 [84,3,'The Oldest Lamp','It has not spoken for sixty years.','Zubaida collects Sages, and everybody starts with two.','The lamp has spoken. It was short.'],
 [85,4,'The Mirage','Everybody sees what they want.','Four at the table. The land goes fast.','Hadiya walks beside you now, not ahead.'],
 [90,4,'The Queue','Four hundred people want the throne.','Every place in the bidding is free, and the last to bid goes first.','The Sultan is let in as a tent-keeper.'],
 [98,4,'All Is Well','The Grand Advisor takes good news only.','Two Advisors each to start. 10 points for every rival you outnumber.','There is a very full cupboard.'],
 [99,4,'The Great Audience','Everybody wants something from the palace.','Five at the table. Two camels fewer for everybody.','Marwan reads a letter out loud.'],
 [104,4,'The Fountain','Qadira has brought her own cushion.','Twenty extra coins each, against two who can count.','The throne stands in a puddle.'],
 [112,4,'The Empty Throne','Win, or Qadira sits down.','One Advisor each to start, and Qadira likes Advisors best.','The spring is free.']];
if(typeof module!=='undefined')module.exports={J_ACTS,J_TITLE,J_STOPS};
