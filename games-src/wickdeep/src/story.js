// Wickdeep story (original writing; the plan is STORY.md): who speaks, what they say in the rooms, the choices and what comes back, camp scenes, endings.
// Scenario lines live in scen.js as 'Speaker: words'; this file turns them into the beats the story layer (ui10.js) shows.
// Flags live in camp.flags. WD_STORY = what ui10 draws; WDS = campaign logic (no DOM).
(function (g) {
  'use strict';
  var D = g.WDD, S = {};
  // ---------- cast (art = painted portrait key in WD_DK) ----------
  S.CAST = {
    wren: { n: 'Sister Wren', art: 'lantern', role: 'Makes the candles of Wickdeep. Short, practical, jokes when frightened.' },
    hobb: { n: 'Old Hobb', art: 'stubby', role: 'Salt smuggler. Wants out of the Abbey\'s debt before he dies.' },
    corvane: { n: 'Abbot Corvane', art: 'tentacles', role: 'Has rung the bell for a hundred years. Would like to stop.' },
    ansel: { n: 'Brother Ansel', art: 'wizard', role: 'A drowned monk who remembers his own name.' },
    matron: { n: 'Mother Tallow', art: 'pharaoh', role: 'Pours children out of wax, and loves every one.' },
    unlit: { n: 'The Unlit', art: 'dread', role: 'The dark under the hill. It has never told a lie.' },
    acolyte: { n: 'Ash Acolyte', art: 'wizard', role: 'Sings for the Abbot.' },
    saltknife: { n: 'Saltknife', art: 'heist', role: 'Hobb\'s old crew.' },
    tale: { n: 'Wickdeep', art: '', role: '' }
  };
  var SPEAK = { Wren: 'wren', Hobb: 'hobb', Corvane: 'corvane', Ansel: 'ansel', Matron: 'matron', Unlit: 'unlit', Acolyte: 'acolyte', Saltknife: 'saltknife',
    Warden: 'warden', Ringer: 'ringer', Ratter: 'ratter', Lamp: 'lamp', Digger: 'digger', Veil: 'veil' };
  var HEROES = { warden: 1, ringer: 1, ratter: 1, lamp: 1, digger: 1, veil: 1 };
  S.VILLAIN = 'corvane';
  // ---------- acts: the town you rest in, and what you learn at the end (turn) ----------
  S.ACTS = [
    { a: 1, title: 'The Candles Fail', art: 'pharaoh', town: 'Wickdeep', say: 'Wren: No flame will stay lit in town. Find out what is putting them out.',
      turn: ['Mother Tallow was not putting the candles out. She was the one keeping them lit.', 'There is light in Wickdeep for eleven days. The Abbot sent her. Ask him for more, or ask him why.'] },
    { a: 2, title: 'The Abbot\'s Bell', art: 'primordial', town: 'Saltmere Locks', say: 'Wren: She worked for the Abbot. I would like a word with the Abbot.',
      turn: ['The bell is silent, and for one night the whole town sleeps well.', 'Then something under the hill begins to count. The bell never woke the drowned. It held them down.'] },
    { a: 3, title: 'The Drowned Abbot', art: 'tentacles', town: 'Lantern Hill', say: 'Wren: It counts at night. Whatever he was holding shut, he can explain it to my face.',
      turn: ['Two names stand under the old bargain. Corvane\'s, and Wren\'s own grandfather\'s.', 'A hundred years of light for one drowned abbey. The hundred years were up last Tuesday.'] },
    { a: 4, title: 'The Last Candle', town: 'The Last Candle', say: 'Wren: It is coming up to be paid. Let us not be out when it knocks.', turn: null }
  ];
  // ---------- choices: each sets a flag; STORY.md lists where each one comes back ----------
  var BARGAIN = { q: 'The bargain has two signatures. One is the Abbot\'s. The other is Wren\'s grandfather\'s.',
    opts: [{ t: 'Read it out in town', flag: 'read', rep: -3, say: 'Nobody shouts. A few people go home and look at their candles.', back: 'The town knows. Things cost more, but there will be lamps on the shore.' },
           { t: 'Burn it', flag: 'burnt', rep: 3, say: 'It burns very well. Wren watches and does not ask what it was.', back: 'The shops stay friendly. Nobody will be ready when the tide comes.' }] };
  S.CHOICE = {
    1: { q: 'The old wight has stopped fighting. It is looking for its broom.',
      opts: [{ t: 'Give it the broom', flag: 'broom', say: 'It nods, and starts on the far corner.', back: 'It will be sweeping by the vats when you get there.' },
             { t: 'Lay it to rest', flag: 'rest', say: 'It folds its hands. In its apron there is a small brass key.', back: 'The key fits a chest behind the vats.' }] },
    3: { q: 'Hobb is tied up on the stair. What now?',
      opts: [{ t: 'Let Hobb go', flag: 'hobb', say: 'Hobb: I will not forget this. I would like to, but I will not.', back: 'He owes you. He has a boat, a crew that hates him, and kennels.' },
             { t: 'Hand him to the Abbey', flag: 'abbey', gold: 10, say: 'The Abbey pays in wet coins. Hobb looks at you the whole way down.', back: 'Gold now. His crew will remember.' }] },
    4: { q: 'Mother Tallow\'s last candle is still burning. It is warm, and it is about the size of a hand.',
      opts: [{ t: 'Keep it burning', flag: 'tallow', say: 'Lamp: It leans towards Wren. Candles do not do that.', back: 'It never goes out. It will light the catacombs and the last stair for you.' },
             { t: 'Blow it out', flag: 'snuffed', say: 'Somebody sighs. It was none of you.', back: 'One of her idols goes cold. You will only have to face the other.' }] },
    6: { q: 'In the drowned hymn book: the choir list for next winter. The last name on it is Wren\'s.',
      opts: [{ t: 'Show it to her', flag: 'told', say: 'Wren: They spelled it right, at least.', back: 'She knows. She will be steadier for it.' },
             { t: 'Close the book', flag: 'hid', say: 'Wren: What did it say? ... All right. You are a bad liar.', back: 'She will find out from someone less kind.' }] },
    11: { q: 'The great bell hangs by one chain.',
      opts: [{ t: 'Ring it backwards', flag: 'free', say: 'A low note, the wrong way round. Under the water, men begin to say their own names.', back: 'The drowned monks wake up free. One of them knows a door.' },
             { t: 'Smash it', flag: 'smash', say: 'It takes nine blows. The pieces go down into the ink and do not stop ringing.', back: 'The bell is gone for good. The monks are not.' }] },
    13: BARGAIN, 15: BARGAIN,
    16: { q: 'Corvane sits down on the step. "I am so tired," he says. "You decide."',
      opts: [{ t: 'Finish it', flag: 'ended', say: 'Corvane: Thank you. I am sorry. In that order.', back: 'He is free. So is what he was holding.' },
             { t: 'Leave him in his chair', flag: 'chair', say: 'Corvane: One more night at the door, then. I know how.', back: 'He will hold the door at the end, for as long as he lasts.' }] },
    20: { q: 'The Unlit speaks up the stair, quite politely. "The same as last time. A hundred years. Sign here."',
      opts: [{ t: 'Refuse', flag: 'refuse', say: 'Unlit: Then I will come up and we will talk.', back: 'No bargain. Candles that burn down, like anywhere else.' },
             { t: 'Sign it', flag: 'sign', say: 'Unlit: Good. Bring the one who stays.', back: 'Light for a hundred years. One of you does not come home.' },
             { t: 'Send the drowned home', flag: 'home', need: ['free', 'tallow'], say: 'Ansel: We can row. We only ever needed somebody to light the way.', back: 'Needs the freed monks and Mother Tallow\'s candle.' }] }
  };
  S.FINAL = 21;
  S.FLAG_TEXT = { hobb: 'Hobb goes free', abbey: 'Hobb is handed over', free: 'the bell is rung backwards', smash: 'the bell is smashed' };
  // a line the briefing adds when it remembers one of your choices
  S.REMEMBER = {
    2: { broom: 'Wren: It swept the shop in the night. I gave it a biscuit. I do not think it eats.', rest: 'Wren: I buried the old sweeper by the wall. It had been polite.' },
    4: { broom: 'Wren: Your friend with the broom went ahead. It seemed to know the way.', rest: 'Lamp: The brass key has a candle stamped on it. There will be a chest.' },
    6: { tallow: 'Lamp: Her candle pulls towards the sea. I had to tie it down.', snuffed: 'Lamp: I keep thinking I hear her humming.' },
    10: { hobb: 'Hobb: They sing in there. It is lovely, until you know the words.', abbey: 'Wren: Hobb\'s crew say he never said a word against us. That is worse.' },
    11: { told: 'Wren: My name is on their list. I would like it off.', hid: 'Wren: You have all gone very quiet around me.' },
    16: { hobb: 'Hobb: I rowed him out once. I was nine. I will row you in.', abbey: 'Corvane: You sold me a smuggler. I thought: those people will understand.' },
    18: { read: 'Wren: Half the town is on the shore with lamps. The other half is holding the ladders.', burnt: 'Wren: Nobody came. We never told them there was anything to come for.' },
    21: { free: 'Ansel: We are all here. All three hundred. We thought we would sing something else.', smash: 'Wren: No bell, then. Just us.' }
  };

  // ---------- things to read in the rooms ----------
  S.NOTES = {
    n01: { t: 'Scratched into the wax', x: 'Swept Monday. Swept Tuesday. Something under the floor said thank you. Swept Wednesday.' },
    n02: { t: 'Mother Tallow\'s ledger', x: 'Delivered to Wickdeep: ten crates. They never ask why the candles last. I would tell them, if they asked.' },
    n03: { t: 'A smuggler\'s list', x: 'Salt, 40 crates, to the Abbey. Rope. Nails. One bell clapper, wrapped, do not let it swing. Bread for the lads. NOT the good bread.' },
    n04: { t: 'Wax on the mould', x: 'For the day the other one stops. Hang it where she can find it. Tell her nothing until then. She has her mother\'s temper.' },
    n05: { t: 'Hymn 212', x: 'Tomas, Willem, Ansel, Pieter, Jan the younger, Jan the elder. (Slowly. Bass voices only.)' },
    n06: { t: 'A weaver\'s tally', x: 'Monday: twelve ells. Tuesday: slept. Wednesday: slept. The cloth is getting longer. Whose hands are these?' },
    n07: { t: 'Pinned to the engine', x: 'Do NOT oil the third wheel. Do NOT stop for Sundays. If it misses a stroke, wake me. If I do not wake, ring it by hand, and do not listen.' },
    n08: { t: 'Abbot Corvane\'s journal, volume two', x: 'I asked what would happen when the hundred years were up. It said: then you may ask me again. It was not a threat. It was looking forward to it.' },
    n09: { t: 'A letter, never sent', x: 'Dear Mother, they have elected me to carry the candle. I put my hand up with the others. It is a great honour and I have been sick twice. Ansel.' },
    n10: { t: 'The bargain', x: 'One abbey, entire. In exchange: light, for one hundred years. Signed for the town: Joost, bell-founder. Signed for the abbey: Corvane. Signed for the other side: a thumbprint, burnt through the page.' },
    n11: { t: 'On a cage door', x: 'Biscuit. Bites. (Below, in another hand:) So would you.' },
    n12: { t: 'A price list, whispered', x: 'A laugh: three silver. A lullaby: five. Your own name, said by someone who loves you: ask at the back.' },
    n13: { t: 'Cut into the last step', x: 'I was here. I was awake. C.' }
  };

  // ---------- what heroes say when it happens (one line, the hero it happens to or the one who did it) ----------
  S.VOICE = {
    first: { warden: ['One down. Keep the line.', 'That one is out. Who is next?'], ringer: ['Oh! That worked.', 'It went quiet. I like it when they go quiet.'], ratter: ['That is one. I am counting, you know.', 'Tail, please. Somebody get the tail.'],
      lamp: ['I am sorry. I am not very sorry.', 'Entered under losses. Theirs.'], digger: ['I will do you a nice deep one.', 'Six feet, no charge.'], veil: ['One.', 'It did not see me. Good.'] },
    danger: { warden: ['I am still standing. Do not all look at me.', 'If I fall, step over me. Do not stop.'], ringer: ['Both ears are ringing now.', 'I would like to sit down for a year.'], ratter: ['I am not paid enough for this. I am not paid at all!', 'That is my own blood. I want it back.'],
      lamp: ['Somebody take the lantern. Just for a minute.', 'My hands are shaking. The light is not.'], digger: ['I know what a hole looks like from the top, thanks.', 'Not yet. I have not dug mine.'], veil: ['Do not help me.', 'It knows my name.'] },
    find: { warden: ['Take it. The dead will not mind.', 'Heavy. Good heavy or bad heavy?'], ringer: ['It hums if you hold it to the good ear.', 'Finders, um. Finders.'], ratter: ['Mine. Fine, ours.', 'That is dinner until March.'],
      lamp: ['I will write it down. Properly.', 'Everything here belonged to somebody.'], digger: ['You would be amazed what people take with them.', 'Shiny. I never get shiny.'], veil: ['Keep it.', 'Useful.'] },
    down: { warden: ['Get up, that is an order. Please.'], ringer: ['No, no, no. Which way did they fall?'], ratter: ['Oi! You still owe me money!'], lamp: ['I have them. Keep the light on us.'], digger: ['Not that one. That one is not mine yet.'], veil: ['Run.'] }
  };

  // ---------- camp scenes: shown once, after the adventure with that id is won. who: the heroes it needs ('any' = whoever is there) ----------
  // An entry is a list of versions; the first whose heroes are in the party and whose flag holds is played. Always skippable.
  S.CAMPS = {
    1: [{ who: ['warden', 'ringer'], l: ['Ringer: You had the watch on Tuesday. What did it look like, when they all went out?', 'Warden: Dark.', 'Ringer: Yes, but before that?', 'Warden: ... I would have to have been looking.'] },
        { who: ['ratter', 'lamp'], l: ['Lamp: How many tails did you count down there?', 'Ratter: Eleven. All pointing the same way. Out.', 'Lamp: Rats know something, then.', 'Ratter: Rats know everything. They just charge for it.'] },
        { l: ['Wren: Soup. It is mostly hot water, but it is very hot.', 'Wren: Funny thing. I have made candles for twenty years and I never once ran out of old ones.', 'Wren: Eat. Forget I said that.'] }],
    2: [{ who: ['ratter'], l: ['Ratter: Things I have learned today. One: spiders can swim.', 'Wren: And two?', 'Ratter: There is no two. I am still on one.'] },
        { l: ['Wren: That boat at the drain has no name on it. Every boat has a name.', 'Wren: My father used to say you leave the name off when you do not mean to come back for it.'] }],
    3: [{ who: ['warden'], if: 'hobb', l: ['Hobb: You could have sold me. I would have sold me.', 'Warden: What do you owe the Abbey?', 'Hobb: Nothing you can count, son. I was a boy with a boat, that is all. A boy with a boat on the wrong night.'] },
        { who: ['warden'], if: 'abbey', l: ['Warden: The coins are wet.', 'Wren: Wipe them, then.', 'Warden: I did. Twice.'] },
        { if: 'hobb', l: ['Hobb: Soup is thin.', 'Wren: Prison soup is thinner.', 'Hobb: Aye. Lovely soup, this.'] },
        { l: ['Wren: Did he say anything? Hobb?', 'Wren: No, do not tell me. I have to buy fish from his sister.'] }],
    4: [{ who: ['lamp'], l: ['Lamp: The ledger has my grandmother\'s signature. And her mother\'s. "Received with thanks."', 'Wren: Eleven days. I counted twice.', 'Lamp: They never asked what it was made of.', 'Wren: Would you have?'] },
        { who: ['warden', 'ringer'], l: ['Warden: I was asleep. On Tuesday. I had the watch and I was asleep.', 'Ringer: I know. You snore. I could hear it with the bad ear.', 'Warden: You never said.', 'Ringer: You looked like you were getting round to it.'] },
        { l: ['Wren: She said she kept us warm. She was not lying, was she?', 'Wren: Eleven days. Then we find out what an ordinary winter is like.'] }],
    5: [{ who: ['ringer'], l: ['Wren: He made two. The same weight, the same note. Why would you make two?', 'Ringer: In case the first one stops.', 'Wren: Bells do not stop.', 'Ringer: No. People stop ringing them.'] },
        { l: ['Wren: Two moulds, one bell. My father was not a man who did things twice.', 'Wren: He hung a coat over the second one. I always thought it was a stove.'] }],
    6: [{ who: ['ringer'], if: 'told', l: ['Wren: Alto. They have me down as an alto.', 'Ringer: Are you?', 'Wren: I have never sung a note in my life. That is what frightens me. They were so sure.'] },
        { if: 'hid', l: ['Wren: Nobody has looked at me since the chapel.', 'Wren: I can wait. I sell candles. I am very good at waiting for something to burn down.'] },
        { l: ['Wren: He wrote back so quickly. As if the letter was already finished.'] }],
    7: [{ who: ['warden'], l: ['Hobb: He gave me a penny. I kept it. Do you want to see it?', 'Warden: It is wet.', 'Hobb: It has been in my pocket sixty years, lad. It has never once been dry.'] },
        { l: ['Hobb: I dream of oars. Not the abbey, not the bell. Just oars.', 'Wren: Did they shout?', 'Hobb: They sang. That is the thing. They all went singing.'] }],
    8: [{ who: ['lamp'], l: ['Lamp: I have written it in the book. Hobb, one. Paid, ten gold.', 'Warden: Cross it out.', 'Lamp: That is not how a book works.'] },
        { l: ['Wren: His sister gave me the fish for nothing today.', 'Wren: She did not say why. I did not eat it.'] }],
    9: [{ who: ['ratter'], l: ['Ratter: One of the weavers gave me a scarf. No charge.', 'Wren: That is what people do.', 'Ratter: I know. I have been checking it for pins.'] },
        { l: ['Wren: They wove a coat while they were asleep. Eleven of them, one coat.', 'Wren: It would fit somebody about twelve feet tall.'] }],
    10: [{ who: ['warden', 'lamp'], l: ['Lamp: He could have dropped the whole loft on us. He dropped one plank at a time.', 'Warden: You think he wants to lose?', 'Lamp: I think he wants somebody to insist.'] },
         { l: ['Wren: He said please. Did you notice? Every time. He said please and then he tried to kill us.'] }],
    11: [{ who: ['ringer'], l: ['Ringer: It has started again. Not the bell. Under it.', 'Wren: What does it sound like?', 'Ringer: Somebody counting. They are on forty-one.', 'Wren: Counting up or down?', 'Ringer: I was hoping you would not ask that.'] },
         { l: ['Wren: First quiet night since I was born. I hated it.', 'Wren: I sat up and rang the shop bell. Just to have something.'] }],
    12: [{ who: ['ratter'], l: ['Ansel: What year is it, please?', 'Ratter: Do you want the number, or do you want to sit down first?', 'Ansel: I will sit.'] },
         { l: ['Ansel: I had a cat. I have just remembered. A grey one.', 'Wren: There are a lot of grey cats in Wickdeep.', 'Ansel: Are there? Oh. Oh, that is good.'] }],
    13: [{ who: ['warden'], l: ['Ansel: There was a vote. I should say so before you read it somewhere. I put my hand up.', 'Warden: For the bargain.', 'Ansel: It was very cold. There were children. I would like to say I did not understand it.'] },
         { if: 'hid', l: ['Wren: The choir list was in there too. With my name on it.', 'Wren: You knew. In the chapel. You all went quiet and I thought, somebody has died.', 'Wren: Next time, tell me. I would have made better soup.'] },
         { l: ['Wren: My grandfather used to say our family were always good at a deal.', 'Wren: He laughed when he said it. Nobody else did.'] }],
    14: [{ who: ['digger'], l: ['Digger: You cannot bury ink. I tried. It just makes a very dark hole.', 'Wren: Why would you try?', 'Digger: It seemed only fair.'] },
         { l: ['Wren: You are all blue to the elbows. Do not touch the wall.', 'Wren: Do not touch me either.'] }],
    15: [{ if: 'hid', l: ['Wren: The page has his name on it, and mine is in the hymn book. Yes. I found it.', 'Wren: You are allowed to tell me things. I am not made of wax.'] },
         { l: ['Wren: He signed for all of us, and then he came home and had his supper.', 'Wren: I have his chair in the shop. I think I will sell it.'] }],
    16: [{ if: 'chair', who: ['lamp'], l: ['Lamp: I left him a blanket.', 'Wren: He has not been warm for a hundred years. He will not know what it is.', 'Lamp: He asked me to do the corners.'] },
         { if: 'ended', l: ['Wren: The counting has stopped.', 'Wren: I liked it better when it was counting.'] },
         { l: ['Wren: So he was the bolt on the door, and we were so pleased to get it open.'] }],
    17: [{ l: ['Hobb: Biscuit has eaten your boot.', 'Wren: Which one?', 'Hobb: She is not a dog who stops at one.'] }],
    18: [{ if: 'read', l: ['Wren: The baker came. With a lamp and a rolling pin. He said, is this the right queue?', 'Wren: I have never liked that man before today.'] },
         { who: ['warden'], l: ['Warden: I counted eleven steps under water. It stopped at the twelfth.', 'Wren: What is special about the twelfth?', 'Warden: I was standing on it.'] },
         { l: ['Wren: It could have come up. It stopped and looked at us.', 'Wren: I think it is being polite. I hate that.'] }],
    19: [{ who: ['warden'], l: ['Warden: I hit myself in the face today. The wax one.', 'Wren: How did it feel?', 'Warden: Overdue.'] },
         { if: 'broom', l: ['Wren: It is out there now, doing the step. I told it to come in.', 'Wren: It pointed at the step.'] },
         { l: ['Wren: She gave mine kind eyes. I do not have kind eyes. Do I?', 'Wren: Nobody answer that.'] }],
    20: [{ who: ['ringer'], l: ['Ringer: My bell has stopped. The little one. Your father\'s rang, and mine just stopped, as if somebody had answered it.', 'Wren: Do you miss it?', 'Ringer: I can hear you breathing. With the bad ear. I did not know that was what people sounded like.'] },
         { l: ['Wren: The same terms, it says. As if we were buying a cow.', 'Wren: The worst of it is that I did the sum. It is a fair price. That is why he signed.'] }],
    22: [{ l: ['Ansel: They have all got their voices back. Now they will not stop.', 'Wren: What are they talking about?', 'Ansel: Breakfast, mostly. A hundred years of missed breakfasts.'] }],
    23: [{ who: ['lamp'], l: ['Lamp: Every lantern was wrapped in a cloth. You do not wrap what you mean to sell.', 'Wren: You wrap what you mean to keep.', 'Lamp: Or what you do not want seen.'] },
         { l: ['Wren: The thief says something looks up at the lights at night. From under the boats.', 'Wren: I told him he was drunk. He asked me to come and see. I did not go.'] }],
    24: [{ who: ['ratter'], l: ['Ratter: Best evening of my life. I hit a man with a barrel.', 'Wren: Several men.', 'Ratter: I am trying to be modest.'] },
         { l: ['Wren: Forty crates of salt, and it is not for fish. Salt keeps things from going off.', 'Wren: Or from getting up.'] }],
    25: [{ who: ['lamp'], l: ['Lamp: "Paid: one." Every year, on the same day.', 'Wren: One coin? One barrel?', 'Lamp: There is a name next to each. I know some of the names. They are on the benches in the park.'] },
         { l: ['Wren: The clerk before you, what happened to him?', 'Wren: Went for a walk by the abbey. Yes. They do seem to.'] }],
    29: [{ l: ['Wren: The stones have next winter\'s date on them.', 'Wren: Forty. He had ordered forty. He must have been hoping to pay in advance.'] }],
    33: [{ l: ['Wren: They stand in the window all day. People wave. They have started waving back.', 'Wren: I have moved the stove. Just a bit further off.'] }],
    34: [{ who: ['warden'], l: ['Wren: You stayed awake.', 'Warden: Yes.', 'Wren: All night.', 'Warden: Yes. It is mostly just standing there. I had no idea.'] }]
  };

  S.flags = function (c) { return (c && c.flags) || {}; };
  S.picked = function (c, scId) { var ch = S.CHOICE[scId], f = S.flags(c); return !!(ch && ch.opts.some(function (o) { return f[o.flag]; })); };
  S.choice = function (c, scId) { var ch = S.CHOICE[scId]; return ch && c.done[scId] && !S.picked(c, scId) ? ch : null; };
  // why an option cannot be taken ('' = it can)
  S.optWhy = function (c, o) { var f = S.flags(c); if (!(o.need || []).every(function (n) { return f[n]; })) return o.back; return ''; };
  // open every unlockIf whose flag is set on a scenario already won; returns the ids newly opened
  S.openPaths = function (c) {
    var f = S.flags(c), out = [];
    D.SCEN_LIST.forEach(function (sc) {
      if (!c.done[sc.id] || !sc.unlockIf) return;
      Object.keys(sc.unlockIf).forEach(function (fl) { if (f[fl]) sc.unlockIf[fl].forEach(function (u) { if (c.unlocked.indexOf(u) < 0) { c.unlocked.push(u); out.push(u); } }); });
    });
    return out;
  };
  S.setFlag = function (c, flag) { c.flags = c.flags || {}; c.flags[flag] = 1; return S.openPaths(c); };
  S.choose = function (c, scId, i) {
    var o = S.CHOICE[scId].opts[i];
    if (o.gold) c.party.forEach(function (h) { h.gold += o.gold; });
    return { say: o.say, unlocked: S.setFlag(c, o.flag) };
  };
  // map state of a scenario: 'done', 'open', 'locked' (a path your choice closed) or 'hidden' (not reached yet: the map still shows what it is)
  S.state = function (c, sc) {
    if (c.done[sc.id]) return 'done';
    if (c.all || c.unlocked.indexOf(sc.id) >= 0) return 'open';
    if (sc.needs && !S.flags(c)[sc.needs]) {
      var chooser = Object.keys(S.CHOICE).filter(function (k) { return S.CHOICE[k].opts.some(function (o) { return o.flag === sc.needs; }); })[0];
      if (chooser && S.picked(c, +chooser)) return 'locked';
    }
    return 'hidden';
  };
  S.lockText = function (sc) { return sc.needs ? 'only if ' + (S.FLAG_TEXT[sc.needs] || sc.needs) : 'locked'; };
  // what opens it, in words: 'Opens after The Candle Cellar'
  S.opensBy = function (sc) {
    var from = D.SCEN_LIST.filter(function (s) { return (s.unlock || []).indexOf(sc.id) >= 0 || Object.keys(s.unlockIf || {}).some(function (f) { return s.unlockIf[f].indexOf(sc.id) >= 0; }); }).map(function (s) { return s.n; });
    return (from.length ? 'Opens after ' + from.join(' or ') : 'Open from the start') + (sc.needs ? ', if ' + (S.FLAG_TEXT[sc.needs] || sc.needs) : '');
  };
  S.intro = function (c, sc) {
    var out = [].concat(sc.intro), R = S.REMEMBER[sc.id], f = S.flags(c);
    if (R) Object.keys(R).forEach(function (k) { if (f[k]) out.push(R[k]); });
    return out;
  };
  S.act = function (a) { return S.ACTS[a - 1]; };

  // ---------- beats for the story layer ----------
  function parse(line) { var m = /^([A-Z][a-z]+): (.*)$/.exec(line); return m && SPEAK[m[1]] ? { s: SPEAK[m[1]], t: m[2] } : { s: 'tale', t: line }; }
  // lines -> beats, one beat per run of the same speaker (max 3 lines each)
  function beats(lines) {
    var out = [];
    [].concat(lines).forEach(function (l) { var p = parse(l), last = out[out.length - 1]; if (last && last.s === p.s && last.l.length < 3) last.l.push(p.t); else out.push({ s: p.s, l: [p.t] }); });
    return out;
  }
  S.beats = beats;
  // the line to say from a list: the first whose speaker is here (story people always are); null when nobody is
  S.pick = function (list, party) {
    return [].concat(list || []).map(parse).filter(function (p) { return !HEROES[p.s] || party.indexOf(p.s) >= 0; })[0] || null;
  };
  // a room's line: S.pick, or when every line is spoken by a hero who is not in the party, the first line spoken by party[0]; null for an empty list
  S.room = function (list, party) {
    var p = S.pick(list, party);
    if (p) return p;
    var first = [].concat(list || []).map(parse)[0];
    return first ? { s: party[0], t: first.t } : null;
  };
  // a hero's own line for something that just happened (kind: first, danger, find, down); n varies it
  S.voice = function (kind, cls, n) { var L = (S.VOICE[kind] || {})[cls]; return L ? { s: cls, t: L[Math.abs(n || 0) % L.length] } : null; };
  // the camp scene waiting after a won scenario, or null
  S.camp = function (c, id) {
    var f = S.flags(c), party = c.party.map(function (h) { return h.cls; }), seen = c.camps || {};
    if (seen[id]) return null;
    var v = (S.CAMPS[id] || []).filter(function (x) { return (x.who || []).every(function (w) { return party.indexOf(w) >= 0; }) && (!x.if || f[x.if]); })[0];
    return v ? v.l.map(parse) : null;
  };
  S.campSeen = function (c, id) { (c.camps = c.camps || {})[id] = 1; };
  var camp = function () { return typeof CAMP !== 'undefined' ? CAMP : null; };
  // ---------- endings ----------
  S.ENDINGS = {
    refuse: { t: 'Plain Candles', l: [['The Unlit goes out the way a candle does. A thread of smoke, and then nothing.', 'In the morning the candles are shorter. All of them. People hold them up and stare.'],
      ['Wren sells more candles that winter than in the ten before it.', '"They burn down," she tells everyone, and complains about it, and does not stop smiling.']] },
    sign: { t: 'The Next Abbot', l: [['One of you stays at the bottom of the stair. There is a chair. It is still warm.', 'Up in the town, every window lights at the same minute.'],
      ['They put up a statue. They get the name wrong.', 'Some nights a bell rings under the hill, slowly, by someone who is still learning.']] },
    home: { t: 'The Long Row Home', l: [['Three hundred monks take the dark by its corners, like a sheet, and carry it down to the boats.', 'One lamp in each. Hobb\'s old boat goes first.'],
      ['For one night Wickdeep has no light at all. People stand in the street and hold hands with whoever is there.', 'Then someone says, "Is that the morning?" And for the first time in a hundred years, they look.']] }
  };
  S.ending = function (c) { var f = S.flags(c); return S.ENDINGS[f.home ? 'home' : f.sign ? 'sign' : 'refuse']; };
  var W = {
    cast: S.CAST,
    intro: [
      { art: 'title', bg: '--wd-title', l: ['In Wickdeep the candles never burn down. Strangers ask about it. They are told not to.', 'Last Tuesday, at the same minute, every one of them went out.'] },
      { art: 'tentacles', bg: '--table-vault-stone', l: ['Under the hill lies an abbey the sea took in one night, a hundred years ago.', 'Its bell still rings. Somebody must be ringing it.'] },
      { art: 'amazon', bg: '--table-tavern', l: ['Sister Wren makes the candles. She knocks on four doors that night.', '"There is something in my cellar," she says. "Bring a lamp. Bring two."'] }
    ],
    acts: {},
    ending: null,
    defaults: { brief: { s: 'wren', l: ['Keep your lanterns close.'] }, door: 'A door opens.', outro: { s: 'tale', l: ['Another room won back.'] } }
  };
  Object.defineProperty(W, 'ending', { get: function () { var e = S.ending(camp()); return e.l.map(function (l, i) { return { art: i ? 'amazon' : 'end-win', bg: i ? '--table-tavern' : '--wd-end-win', l: l }; }); } });
  S.ACTS.forEach(function (A) { W.acts[A.a] = { place: A.town, l: A.town + ': ' + parse(A.say).t }; });
  W.get = function (id) {
    var sc = D.SCEN[id]; if (!sc) return null;
    var L = sc.lines || {}, c = camp(), ch = S.CHOICE[id];
    if (ch && c && S.picked(c, id)) ch = null;   // the bargain is read once, whichever way you came
    return {
      brief: beats(S.intro(c, sc)),
      start: L.start || null, doors: L.door || [],
      boss: L.boss ? { s: parse(L.boss).s, l: parse(L.boss).t } : null, half: L.half ? parse(L.half) : null,
      outro: beats(sc.outro),
      q: ch ? ch.q : '',
      choice: ch ? ch.opts.map(function (o) { return { t: o.t, back: o.back, why: c ? S.optWhy(c, o) : '', fx: { flag: o.flag, gold: o.gold || 0, rep: o.rep || 0 }, after: o.say }; }) : null
    };
  };
  g.WD_STORY = W;
  g.WDS = S;
})(typeof window !== 'undefined' ? window : globalThis);
