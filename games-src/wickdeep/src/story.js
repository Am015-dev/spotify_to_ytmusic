// Wickdeep story (original writing). One entry per scenario id; the UI (ui10.js) shows a default for any id without one.
// Beats are max 3 short lines. Speakers: hero classes (warden, ringer, ratter, lamp; swapped for a party member if absent),
// tallis (the Keeper of the Deep Flame), and the foes matron, engine, abbot, unlit.
// choice fx: { gold: n } each hero gains n gold; { xp: n } each hero gains n XP; { path: id } marks that scenario as the story's next step.
window.WD_STORY = (function () {
  var S = {
    cast: {
      tallis: { n: 'Keeper Tallis', art: 'wizard', role: 'Last keeper of the Deep Flame' },
      matron: { n: 'The Wax Matron', art: 'pharaoh', role: 'She moulds the dead from tallow' },
      engine: { n: 'The Knell Engine', art: 'primordial', role: 'A machine of bells that wakes the dead' },
      abbot: { n: 'The Drowned Abbot', art: 'tentacles', role: 'He sold the abbey to the tide' },
      unlit: { n: 'The Unlit', art: 'dread', role: 'The dark under the abbey' }
    },
    intro: [
      { art: 'title', bg: '--wd-title', l: ['Under the town of Wickdeep burns the Deep Flame.', 'For three hundred years it kept the dark below.'] },
      { art: 'tentacles', bg: '--table-vault-stone', l: ['Then the abbey bells rang with no one to ring them.', 'The tide came up the cellar stairs. The candles began to die.'] },
      { art: 'dread', bg: '--wd-end-lose', l: ['Something old woke in the cold. They call it the Unlit.', 'Every flame it eats makes it stronger.'] },
      { art: 'wizard', bg: '--table-tavern', l: ['Keeper Tallis lit four lanterns from the last of the Flame', 'and gave them to four strangers who were brave or broke enough.'] },
      { art: 'warrior', bg: '--wd-end-win', l: ['A knight, a bellringer, a ratcatcher and a lamplighter.', 'Carry the light down. Bring the Flame back.'] }
    ],
    acts: {
      1: { place: 'The Cellars', l: 'Wax, rats and smugglers under the old abbey.' },
      2: { place: 'The Drowned Abbey', l: 'Flooded halls where the dead still sing.' },
      3: { place: 'The Saltmarsh', l: 'The tide army gathers on the marsh.' },
      4: { place: 'The Unlit', l: 'The last candles. The deepest dark.' }
    },
    sc: {
      1: { brief: { s: 'tallis', l: ['The cellar candles went out last night.', 'Something is chewing the wicks. Clear it out, all of it.'] }, door: 'Cold air rolls out. The cellar goes on further than it should.',
        outro: { s: 'warden', l: ['Rats and wights, feeding on candle wax.', 'There is a drain. The smell comes from below.'] }, choice: [{ t: 'Take the cellar coin', fx: { gold: 5 }, after: 'Coin buys lamp oil.' }, { t: 'Study the wights', fx: { xp: 4 }, after: 'You learn how the dead move.' }] },
      2: { brief: { s: 'ratter', l: ['Sewer rats do not hunt in packs. These do.', 'Somewhere down here a mother is breeding them.'] }, door: 'Squeaking, then silence. The pack has heard you.',
        outro: { s: 'ratter', l: ['Two tunnels. One smells of salt, one of hot metal.'] }, choice: [{ t: 'Follow the salt', fx: { path: 3 }, after: 'The smugglers\' stair it is.' }, { t: 'Follow the heat', fx: { path: 4 }, after: 'Toward the old foundry.' }] },
      3: { brief: { s: 'ringer', l: ['Smugglers sell our salt to the tide folk.', 'Two chests on the stair. Take both and they starve.'] }, door: 'A lantern swings. The smugglers are awake.',
        outro: { s: 'ringer', l: ['A key stamped with a bell. The foundry.'] }, choice: [{ t: 'Sell the salt in town', fx: { gold: 6 }, after: 'The salt pays well.' }, { t: 'Give it to the poor', fx: { xp: 5 }, after: 'The town remembers kindness.' }] },
      4: { brief: { s: 'ringer', l: ['I was born in this foundry. My bells were cast here.', 'Now bats sleep in them. Get to the slag chute.'] }, door: 'The furnace room. Still warm, after all these years.',
        outro: { s: 'ringer', l: ['The bell moulds were used last week. Someone is casting.'] }, choice: [{ t: 'Salvage bronze', fx: { gold: 6 }, after: 'Heavy, but worth it.' }, { t: 'Read the casting marks', fx: { xp: 5 }, after: 'The marks point to the Matron.' }] },
      5: { brief: { s: 'tallis', l: ['The Wax Matron was a candle-maker once.', 'Now she moulds soldiers from the dead. Put out her fire.'] }, boss: { s: 'matron', l: 'More wax for my children. Come closer, little lights.' }, door: 'The smell of hot tallow. She is near.',
        outro: { s: 'lamp', l: ['She melted into a puddle and a whisper:', '"The Unlit will drink your flame too."'] }, choice: [{ t: 'Search the chapel road', fx: { path: 6 }, after: 'Down to the drowned chapel.' }, { t: 'Track the smugglers', fx: { path: 7 }, after: 'To the canal locks.' }] },
      6: { brief: { s: 'lamp', l: ['The monks drowned singing. They have not stopped.', 'Light every corner of that chapel.'] }, door: 'Water to the knee. The hymn gets louder.',
        outro: { s: 'lamp', l: ['A stair behind the altar, wrapped in thread.'] }, choice: [{ t: 'Rest by the altar', fx: { xp: 5 }, after: 'The old prayers steady you.' }, { t: 'Take the silver candlesticks', fx: { gold: 6 }, after: 'The dead will not miss them.' }] },
      7: { brief: { s: 'ratter', l: ['The smugglers run the canal locks for the tide.', 'Their loot is ours now. Chests first, questions later.'] }, door: 'The lock gates groan. Hounds start barking.',
        outro: { s: 'ratter', l: ['A wet map: the flooded nave, and a way through.'] }, choice: [{ t: 'Cross the nave', fx: { path: 9 }, after: 'Before the tide rises.' }, { t: 'Burn the choir out', fx: { path: 10 }, after: 'The ash choir must fall.' }] },
      8: { brief: { s: 'warden', l: ['Webs as thick as sails, and something weaving them.', 'Cut through. Burn what you cannot cut.'] }, door: 'The threads tremble. Something big felt that.',
        outro: { s: 'warden', l: ['Under the webs: gears, and the hum of bells.'] }, choice: [{ t: 'Sell the spider silk', fx: { gold: 6 }, after: 'Weavers pay in gold.' }, { t: 'Map the engine pipes', fx: { xp: 5 }, after: 'You know where it breathes.' }] },
      9: { brief: { s: 'tallis', l: ['The tide rises through the nave each night.', 'Get everyone across before it takes you.'] }, door: 'The water is rising. Faster now.',
        outro: { s: 'ringer', l: ['Soaked and alive. The tide is learning our names.'] }, choice: [{ t: 'Dry out and rest', fx: { xp: 5 }, after: 'You march on rested.' }, { t: 'Loot the drowned pews', fx: { gold: 5 }, after: 'Coins in the silt.' }] },
      10: { brief: { s: 'lamp', l: ['Acolytes burn hymns to the dark into the walls.', 'Their altars feed the Unlit. Smash them.'] }, door: 'Ash falls like snow. The singing starts.',
        outro: { s: 'lamp', l: ['The altars cracked. The engine room door hangs open.'] }, choice: [{ t: 'Gather holy ash', fx: { xp: 5 }, after: 'The ash still remembers light.' }, { t: 'Pry out the altar gold', fx: { gold: 6 }, after: 'Gold is gold.' }] },
      11: { brief: { s: 'warden', l: ['Gears grind under the abbey. Ogres stoke the furnaces.', 'Break the crew and the machine will starve.'] }, door: 'Heat hits like a wall. Hammers stop.',
        outro: { s: 'warden', l: ['Beyond the furnace: a cathedral of bells, ringing by itself.'] }, choice: [{ t: 'Steal furnace coal', fx: { gold: 5 }, after: 'Coal sells in winter.' }, { t: 'Study the gears', fx: { xp: 5 }, after: 'You find its weak joint.' }] },
      12: { brief: { s: 'ringer', l: ['Every time it rings, the dead stand up.', 'I know bells. I know how they break.'] }, boss: { s: 'engine', l: 'DONG. DONG. Rise, rise, all of you, rise.' }, door: 'The floor shakes with every stroke.',
        outro: { s: 'ringer', l: ['The last bell cracked and fell silent.', 'Out on the marsh, something answered.'] }, choice: [{ t: 'Hold the marsh gate', fx: { path: 13 }, after: 'The tide army comes.' }, { t: 'Seek the ink wells', fx: { path: 14 }, after: 'The scribes knew secrets.' }] },
      13: { brief: { s: 'tallis', l: ['The tide army marches on the town gate.', 'Hold it until the bells ring dawn.'] }, door: 'Drums of driftwood. They are coming.',
        outro: { s: 'warden', l: ['Dawn. The tide pulls back, for now.'] }, choice: [{ t: 'Collect the town\'s thanks', fx: { gold: 7 }, after: 'They pay their guards.' }, { t: 'Train the town guard', fx: { xp: 6 }, after: 'Teaching sharpens you too.' }] },
      14: { brief: { s: 'lamp', l: ['The scribes drowned in their own ink.', 'The ink still moves. Do not let it touch you.'] }, door: 'Black puddles ripple without wind.',
        outro: { s: 'lamp', l: ['Among the wells: an old lantern road.'] }, choice: [{ t: 'Copy the scribes\' notes', fx: { xp: 6 }, after: 'The notes name the Abbot.' }, { t: 'Sell the inkwells', fx: { gold: 6 }, after: 'Silver lids.' }] },
      15: { brief: { s: 'ratter', l: ['Chained monks pace the cloister.', 'Their chains ring like little bells. Hate that sound.'] }, door: 'Chains drag on stone. Closer.',
        outro: { s: 'ratter', l: ['The library key hung on the last chain.'] }, choice: [{ t: 'Read in the library', fx: { path: 17 }, after: 'The Abbot\'s books.' }, { t: 'Raid the kennels', fx: { path: 18 }, after: 'The hounds first.' }] },
      16: { brief: { s: 'lamp', l: ['A road of dead lamps. Bats hunt anything bright.', 'We are very bright. Run.'] }, door: 'Wings in the dark overhead.',
        outro: { s: 'lamp', l: ['The library steps, finally.'] }, choice: [{ t: 'Relight the road lamps', fx: { xp: 6 }, after: 'The road remembers you.' }, { t: 'Take the lamp brass', fx: { gold: 6 }, after: 'It shines for a buyer.' }] },
      17: { brief: { s: 'tallis', l: ['The Abbot hid his journal in the library.', 'Find it. We need to know what he promised the tide.'] }, door: 'Swollen books drip from every shelf.',
        outro: { s: 'tallis', l: ['He promised the abbey for eternal life.', 'He waits in the drowned crypt.'] }, choice: [{ t: 'Burn the journal', fx: { xp: 6 }, after: 'His words die with it.' }, { t: 'Sell it to a collector', fx: { gold: 7 }, after: 'A rich, strange buyer.' }] },
      18: { brief: { s: 'ratter', l: ['Smugglers bred hounds down here.', 'They smell you already. Be quick.'] }, door: 'Growling, everywhere at once.',
        outro: { s: 'ratter', l: ['The kennels open onto the crypt.'] }, choice: [{ t: 'Free the young hounds', fx: { xp: 6 }, after: 'One follows you a while.' }, { t: 'Take the kennel purse', fx: { gold: 6 }, after: 'Smuggler wages.' }] },
      19: { brief: { s: 'tallis', l: ['The Drowned Abbot sold the abbey to the tide.', 'End his sermon. Do not listen to it.'] }, boss: { s: 'abbot', l: 'Kneel, children. The water is warm and the dark is kind.' }, door: 'A voice, preaching under the water.',
        outro: { s: 'warden', l: ['The Abbot sank, still preaching.', 'The tide falters. Its heart is close.'] }, choice: [{ t: 'Climb the tide steps', fx: { path: 20 }, after: 'Hold the steps.' }, { t: 'Enter the catacombs', fx: { path: 21 }, after: 'Smash the idols.' }] },
      20: { brief: { s: 'warden', l: ['The tide climbs the abbey steps.', 'Not one more step. Hold.'] }, door: 'Water slaps the stone. It climbs.',
        outro: { s: 'warden', l: ['The water drains away at last.'] }, choice: [{ t: 'Rest on dry stone', fx: { xp: 6 }, after: 'Sleep, then onward.' }, { t: 'Search the tide line', fx: { gold: 7 }, after: 'The sea gives back coins.' }] },
      21: { brief: { s: 'lamp', l: ['Wax idols keep the dead walking.', 'The Matron made them. Finish her work: smash them.'] }, door: 'Wax faces watch from the walls.',
        outro: { s: 'lamp', l: ['The catacombs fall still. Even the dead sigh.'] }, choice: [{ t: 'Melt the idols into candles', fx: { xp: 6 }, after: 'New light from old evil.' }, { t: 'Keep the gold leaf', fx: { gold: 7 }, after: 'It peels off easily.' }] },
      22: { brief: { s: 'ringer', l: ['A market where nobody makes a sound.', 'The Hush buy voices. Keep yours.'] }, door: 'Silence so thick it rings.',
        outro: { s: 'ringer', l: ['Two ways up: the last belfry, or the tide\'s heart.'] }, choice: [{ t: 'Ring the last bell', fx: { path: 23 }, after: 'Wake the abbey.' }, { t: 'Stop the tide\'s heart', fx: { path: 24 }, after: 'Cut the dark off from the sea.' }] },
      23: { brief: { s: 'ringer', l: ['One bell is left that the dark cannot ring.', 'Climb, and let me ring it.'] }, door: 'Wind howls through the belfry.',
        outro: { s: 'ringer', l: ['The bell rang across the whole town.', 'The Unlit heard it. It is coming up.'] }, choice: [{ t: 'Bless the lanterns', fx: { xp: 8 }, after: 'The flames burn brighter.' }, { t: 'Arm with town gifts', fx: { gold: 8 }, after: 'Wickdeep gives what it has.' }] },
      24: { brief: { s: 'tallis', l: ['The tide has a heart. It beats under the crypt.', 'Stop it, and the Unlit stands alone.'] }, door: 'A heartbeat through the floor.',
        outro: { s: 'tallis', l: ['The heart stopped. Only the Unlit remains.'] }, choice: [{ t: 'Bless the lanterns', fx: { xp: 8 }, after: 'The flames burn brighter.' }, { t: 'Arm with town gifts', fx: { gold: 8 }, after: 'Wickdeep gives what it has.' }] },
      25: { brief: { s: 'tallis', l: ['This is where the Deep Flame burned.', 'The Unlit sits in its ashes. Every candle you carry is a weapon.'] }, boss: { s: 'unlit', l: 'Four little flames. I have eaten thousands.' }, door: 'Your lanterns gutter. The cold is alive.',
        outro: { s: 'tallis', l: ['The Flame rekindles from your four lanterns.', 'Light returns to the Wickdeep.'] } }
    },
    ending: [
      { art: 'end-win', l: ['The Deep Flame burns again under Wickdeep.', 'The tide sleeps. The bells ring only when someone rings them.'] },
      { art: 'wizard', bg: '--table-tavern', l: ['Keeper Tallis trims the great wick and smiles.', '"Lanterns are for carrying. Keep yours lit."'] },
      { art: 'warrior', bg: '--wd-end-win', l: ['Four strangers came down with borrowed light.', 'They walk out as the keepers of the deep.'] }
    ],
    defaults: { brief: { s: 'tallis', l: ['The dark is thick here. Keep your lanterns close.'] }, door: 'A door opens. The dark goes on.', outro: { s: 'tallis', l: ['Another room won back from the dark.'] } }
  };
  S.get = function (id) { return S.sc[id] || null; };
  return S;
})();
