/* Basileia rules book, on the shelf's shared book (shell/gx-rules.js). Content follows ../rules-notes.md; at most 90 words a page.
   BOOK keeps the calls the table already makes (BOOK.open(page)). BOOK.AUDIT maps every RULES-AUDIT.md row to its page and the component
   that brings it to the table (tools/book-test.js). Pictures are the game's own map key, icons, watch tiles and card art, drawn when shown. */
var BOOK = (function () {
  'use strict';
  var ic = function (n, c) { return function () { return ico(n, c || '#2a1408', 56); }; };
  var key = function (id) { return function () { var l = LEGEND.filter(function (x) { return x[0] === 'ico-' + id; })[0]; return '<svg viewBox="0 0 40 40">' + l[3]() + '</svg>'; }; };
  var face = function (f) { return function () { return ico(FACE_ICON[f], FACE_INK[f], 56); }; };
  var nat = function (k) { return function () { return '<i style="display:grid;place-items:center;width:100%;height:100%;background:' + NATIONS[k].col + '">' + ico(NAMES.nations[k].emblem, '#fff', 40) + '</i>'; }; };
  var cardPic = function (deck, type, i) { return function () { var l = Object.keys(CARD).filter(function (c) { return CARD[c].deck[0] === deck && CARD[c].type === type && CARDART[c] && CARDIMG[CARDART[c]]; }); return l.length ? CARDIMG[CARDART[l[i || 0]]] : ico('army', '#2a1408', 56); }; };
  var tiles = function (L) { return function () { return '<div style="display:flex;flex-wrap:wrap;gap:6px;padding:12px;zoom:1.3">' + L.map(tileHtml).join('') + '</div>'; }; };
  var fight = function () {
    var k = function (id) { return '<span style="display:inline-block;width:48px;height:48px;vertical-align:middle">' + key(id)() + '</span>'; };
    var d = function (v, hit) { return '<b style="display:inline-grid;place-items:center;width:34px;height:34px;margin:3px;border-radius:7px;border:2px solid #2a1408;background:' + (hit ? '#ffd76a' : '#fff8e6') + ';font:700 20px/1 sans-serif;color:#2a1408">' + v + '</b>'; };
    return '<div style="padding:10px 12px;line-height:1.3;font-size:16px"><div>' + k('army') + k('elite') + ' <b>You</b>: 3 Skutatoi, 1 Cataphract</div><div>' + d(6, 1) + d(5, 1) + d(3) + d(2) + '</div><div style="margin-top:8px">' + k('army') + ' <b>Night Court</b>: 3 Skutatoi</div><div>' + d(5, 1) + d(4) + d(1) + '</div></div>';
  };
  var P = [
    { id: 'victory', t: 'How the Empire wins', blocks: [
      ['line', 'Two sides: <b>the Empire</b> (blue, five nations) against <b>the Night Court</b> (red, three nations).'],
      ['row', key('kiln'), 'The Furnace', 'The Relic takes the fifth step of the Furnace Road with Corruption under 12. You win at once.'],
      ['row', key('strong'), 'Or 4 points', 'At the end of a turn, hold Night Court cities and strongholds worth 4.'],
      ['row', key('city'), 'Points', 'A city is worth 1, a stronghold 2.']] },
    { id: 'victory-court', t: 'How the Night Court wins', blocks: [
      ['row', ic('eye', '#9a2117'), '12 Corruption', 'The Night Court wins at once. The Relic is lost.'],
      ['row', key('strong'), 'Or 10 points', 'At the end of a turn, hold Empire cities and strongholds worth 10.'],
      ['row', key('progress'), 'How close?', 'The victory markers on the border show how close each goal is.'],
      ['note', 'The full war has no turn limit.']] },
    { id: 'turn', t: 'A turn in six phases', blocks: [
      ['step', '<b>[[cards|Cards]]</b>. Dice come back. Each side draws from both its decks.'],
      ['step', '<b>[[relic|Relic]]</b>. The Empire may show the Embassy, choose a guide, or step onto the Furnace Road.'],
      ['step', '<b>[[watch|Watch]]</b>. The Night Court puts dice into the Watch box.'],
      ['step', '<b>[[dice|Roll]]</b>. Both sides roll all their other action dice.'],
      ['step', '<b>Actions</b>. Use one die in turn, Empire first.'],
      ['step', '<b>[[victory|Victory]]</b>. If nobody has won, a new turn starts.'],
      ['note', 'A side with fewer dice may pass. When one side is out, the other uses the rest.']] },
    { id: 'dice', t: 'Action dice', blocks: [
      ['line', 'Every action is a die. Drag it from your tray onto a glowing place, and let go.'],
      ['row', face('C'), 'Envoy', 'Walk or hide the Relic, move a hero, or move or attack with an army that has a strategos.'],
      ['row', face('A'), 'March', 'Move up to two armies, or attack with one.'],
      ['row', face('M'), 'Levy', 'Stir a nation, or raise troops.'],
      ['row', face('X'), 'Legion', 'March or Levy.'],
      ['row', face('E'), 'Decree', 'Draw a card, or play any card.']] },
    { id: 'dice-more', t: 'Any, Watch and how many', blocks: [
      ['row', face('W'), 'Any (Empire only)', 'Use it as any face, or bring a crowned hero into play.'],
      ['row', face('Y'), 'Watch', 'A Night Court die that shows the eye goes straight into the Watch box.'],
      ['row', key('hero'), 'Empire dice', '4 at the start, up to 6 with crowned heroes.'],
      ['row', key('minion'), 'Night Court dice', '7 at the start, up to 10 with champions.']] },
    { id: 'relic', t: 'The Embassy and the Relic', blocks: [
      ['line', 'The Embassy carries the Imperial Relic in secret to the Great Furnace, where it can be unmade.'],
      ['row', key('company'), 'Walking', 'Each Envoy die used to walk moves the Relic one hidden step.'],
      ['row', key('progress'), 'Showing it', 'In the Relic phase, move the Relic figure up to the steps walked, and stay hidden.'],
      ['row', key('city'), 'Resting', 'In an Empire city or stronghold it heals 1 Corruption each round and wakes that nation.']] },
    { id: 'relic-road', t: 'The guide and the Furnace Road', blocks: [
      ['row', key('hero'), 'The guide', 'Choose the guide among the heroes of the highest level.'],
      ['row', key('road'), 'Furnace Road', 'Step onto it from Mavropyle or Phasma Pass.'],
      ['row', ic('eye', '#9a2117'), 'No Watch roll there', 'Every step draws a Watch tile instead. The Watch dice in the box count.'],
      ['row', key('kiln'), 'Five steps', 'They reach the Furnace.'],
      ['note', 'On the Road, a turn without a step or hiding adds 1 Corruption.']] },
    { id: 'watch', t: 'The Watch', blocks: [
      ['row', face('Y'), 'Watch phase', 'The Night Court puts in none, up to one die per hero with the Embassy. At least one if the Empire took dice back from the box this turn.'],
      ['row', key('company'), 'The roll', 'Each time the Relic walks, up to 5 Watch dice roll. A 6 finds it. A 1 always misses.'],
      ['row', key('hero'), 'Easier', 'Each Empire die already in the box this turn makes it one easier.'],
      ['row', key('rider'), 'Re-rolls', 'A Court stronghold, army or Lamp Wraiths at the Relic each give one.']] },
    { id: 'watch-found', t: 'When the Watch finds you', blocks: [
      ['row', function () { return tileHtml({ v: 2 }); }, 'Draw a tile', 'Its number is the Corruption added. An eye tile adds one per success.'],
      ['row', key('hero'), 'A hero falls', 'Let the guide or a random companion fall. Their level cuts the Corruption.'],
      ['row', key('company'), 'Revealed', 'Some tiles reveal the Embassy. It moves up to its steps and must hide before it walks again.'],
      ['line', 'A revealed Embassy that leaves, crosses or enters a Court stronghold draws one more tile for each.']] },
    { id: 'watch-tiles', t: 'The 16 Watch tiles', blocks: [
      ['example', function () { return tiles(HUNT_STD)(); }, 'Four eyes, three 3s, two 2s and a 2 that reveals.'],
      ['line', 'Two 1s, two 1s that reveal, and two 0s that reveal.'],
      ['line', 'Drawn tiles stay out of the cup. An empty cup is refilled.'],
      ['line', 'When the Relic steps onto the Furnace Road, the eyes and any special tiles go back in.']] },
    { id: 'armies', t: 'Armies', blocks: [
      ['line', 'An army is all your figures in one region. One figure stands for it, with its troop count.'],
      ['row', key('army'), 'Skutatoi', 'Foot soldiers. One hit removes one.'],
      ['row', key('elite'), 'Cataphracts', 'Heavy horse. They take two hits.'],
      ['row', key('leader'), 'Strategoi', 'Commanders. They let you re-roll misses.'],
      ['note', 'At most 10 figures in a region, 5 behind stronghold walls. Over that, you choose who goes back to the reserve.']] },
    { id: 'armies-march', t: 'Marching', blocks: [
      ['row', face('A'), 'Move', 'Drag the die onto an army, then the army to a gold region. Up to two armies, one region each.'],
      ['row', key('army'), 'Or attack', 'One army attacks a red region.'],
      ['row', key('leader'), 'Splitting', 'Any part may go: touch a figure to leave it. A strategos never stays alone.'],
      ['row', key('mountain'), 'Walls', 'A black mountain wall is never crossed.'],
      ['note', 'Nobody marches twice with one die.']] },
    { id: 'armies-levy', t: 'Raising troops', blocks: [
      ['row', face('M'), 'Levy', 'Raise troops in free cities of your nations at war.'],
      ['line', 'You get one Cataphract, or two Skutatoi, or two Strategoi, or one of each.'],
      ['row', key('city'), 'Spread them', 'Each in a different city.'],
      ['note', 'Cards can raise troops too, even inside a siege, but never where the enemy stands or rules.']] },
    { id: 'nations', t: 'Nations and war', blocks: [
      ['row', nat('pt'), 'The track', 'Each nation stands 3, 2 or 1 steps from war, then At war.'],
      ['row', face('M'), 'Stirring', 'A Levy die, an attack on its army or a captured city moves it a step.'],
      ['row', key('city'), 'Sleeping', 'Sleeping Empire nations stop one step short until woken: an attack, an invasion, the Embassy in their city, or a hero.'],
      ['line', 'Not at war: no attacks, no raising with dice, and no entering another nation except to retreat.']] },
    { id: 'nations-champions', t: 'Champions of the Court', blocks: [
      ['row', cardPic('G', 'M'), 'They arrive by Levy', 'Each champion adds a die from the next round.'],
      ['row', key('minion'), 'The Marshal', 'Comes when the Throne and one Empire nation are at war. It wakes every Empire nation.'],
      ['row', key('minion'), 'Hierax', 'Comes when his nation is at war and Pyrgion is his.'],
      ['row', key('rider'), 'The Voice', 'Comes when the Relic is on the Furnace Road, or all Empire nations are at war.']] },
    { id: 'armies-heroes', t: 'Heroes', blocks: [
      ['row', key('hero'), 'Leaving the Embassy', 'Companions can leave the Relic to wake their nations and lead armies.'],
      ['row', key('hero'), 'In groups', 'Heroes move in groups; the best level counts.'],
      ['row', face('W'), 'Crowned heroes', 'The Empire can call Zoe or Kosmas. Each adds a die.'],
      ['note', 'Strategoi and heroes fall with their last figure.']] },
    { id: 'battle', t: 'Battle', blocks: [
      ['step', 'Each side rolls one die per figure, up to 5.'],
      ['step', 'A <b>5 or 6 hits</b>. A 1 always misses. Strategoi and heroes re-roll misses, up to 5.'],
      ['step', 'Each side may play one card for its battle half, if its condition is met. The lower number works first; on a tie, the defender.'],
      ['step', 'Each side chooses its losses, attacker first.'],
      ['step', 'The attacker may stop. If not, the defender may retreat.'],
      ['line', 'See [[battle-example|one round]] and [[battle-after|losses]].']] },
    { id: 'battle-after', t: 'Losses and moving in', blocks: [
      ['row', key('army'), 'One hit', 'Removes a Skutatos, or turns a Cataphract into a Skutatos.'],
      ['row', key('elite'), 'Two hits', 'May remove a Cataphract.'],
      ['row', key('leader'), 'You choose', 'Touch the figure that takes the hit, and its nation.'],
      ['line', 'Empire losses are gone for good. Night Court losses go back to its reserve.'],
      ['line', 'The winner moves in with all or some troops. Entering an enemy city captures it.']] },
    { id: 'battle-example', t: 'One round of battle', blocks: [
      ['example', fight, 'Your army attacks in open land. Gold dice hit.'],
      ['step', 'You roll 4 dice: 6 and 5 are <b>2 hits</b>.'],
      ['step', 'They roll 3 dice: 5 is <b>1 hit</b>.'],
      ['step', 'You turn your Cataphract into a Skutatos: 4 figures stay.'],
      ['step', 'They lose 2 Skutatoi: 1 figure stays.'],
      ['line', 'Now you choose: fight on, or stop.']] },
    { id: 'siege', t: 'Cities and walls', blocks: [
      ['row', key('city'), 'City or fortification', 'In the first round the attacker hits only on a 6.'],
      ['row', key('strong'), 'Behind the walls', 'Before a round, up to 5 defenders may go inside. You choose who. The attacker may move in and lay siege.'],
      ['row', key('garrison'), 'Storming', 'The attacker hits only on 6 and fights one round. Turn a Cataphract into a Skutatos to press on.']] },
    { id: 'siege-sortie', t: 'Sortie and relief', blocks: [
      ['row', key('garrison'), 'Sortie', 'The garrison may attack the besiegers as a field battle. It may leave a guard, and goes back in when it breaks off.'],
      ['row', key('army'), 'Relief', 'An army from outside beats the besiegers. Then the garrison comes out.'],
      ['row', key('strong'), 'No way out', 'The besieged cannot retreat.']] },
    { id: 'cards', t: 'Cards', blocks: [
      ['row', cardPic('D', 'C'), 'Two decks each', 'Hero and War cards. Draw one of each in the Cards phase. Keep at most 6.'],
      ['row', face('E'), 'Playing', 'A Decree die plays any card. Other dice play cards with the same die picture.'],
      ['row', cardPic('D', 'A'), 'Two halves', 'An event for the map, or a battle half. Use one.'],
      ['line', 'A condition must be met. Some cards stay on the table. Discards are face up, and decks never reshuffle.']] },
    { id: 'cards-lamps', t: 'Lamps', blocks: [
      ['row', ic('candle'), 'Change a die', 'Once per turn a Lamp changes one of your dice to another face. The Empire cannot make Any.'],
      ['row', face('Y'), 'It passes on', 'The used Lamp goes to the Night Court, which may make any face, even the Watch, then discards it.'],
      ['note', 'A die turned into the Watch goes into the Watch box.']] },
    { id: 'setup', t: 'Setting up', blocks: [
      ['line', 'The painted board holds 105 regions. Each chapter starts from its own setup card.'],
      ['row', key('army'), 'Armies', 'Blue shield: Empire. Red diamond: Night Court. A pennant: a strategos is there.'],
      ['row', key('company'), 'The Relic', 'A gold ticket. Its figure walks a road on the border.'],
      ['row', key('road'), 'Tracks', 'Furnace Road, Corruption and victory points are printed around the board.'],
      ['note', 'First chapters fold part of the map away and add one piece at a time.']] },
    { id: 'special', t: 'Special cases', blocks: [
      ['heading', 'Rearguard'], ['line', 'Before an attack you may leave troops out. Troops of nations not at war always stay out. They cannot fall and do not move in.'],
      ['heading', 'Guide among equals'], ['line', 'You name the guide.'],
      ['heading', 'Riders'], ['line', 'Riders may go beside an Empire army.'],
      ['heading', 'Short war'], ['line', 'Our own extra: it starts in the middle of the war. From there all rules are the full rules.']] },
    { id: 'about', t: 'About this version', blocks: [
      ['line', 'The rules, numbers and board follow a published war game for two.'],
      ['line', 'All names, pictures and card texts are ours.'],
      ['line', 'How many Watch tiles carry which number is our best reading; the published book does not print it.'],
      ['line', 'In the campaign each chapter card names its own goal and turn limit, always on these same rules.']] }
  ];
  // the chapter being played comes first: goal, how, how to lose (campaign.js writes the lines)
  var chap = function () { return (typeof window !== 'undefined' && window.GWCHAPTER && window.GWCHAPTER()) || null; };
  var rbChapterPages = function () {   // as many short pages as the chapter's text needs
    var parts = [], out = [[]], n = 0, size = function (x) { return x.split(/\s+/).length; };
    (chap() || []).forEach(function (l) { if (size(l) > 60) parts.push.apply(parts, l.split(/(?<=\.) /)); else parts.push(l); });
    parts.forEach(function (x) { if (n && n + size(x) > 75) { out.push([]); n = 0; } out[out.length - 1].push(['line', x]); n += size(x); });
    return parts.length ? out.map(function (b, i) { return { id: 'chapter' + (i || ''), title: i ? 'This chapter, part ' + (i + 1) : 'This chapter', blocks: b }; }) : [];
  };
  P.forEach(function (p) { p.title = p.t; });
  // RULES-AUDIT.md row -> [page, component that brings it to the table] ('core' = on the table from chapter 1)
  var AUDIT = { 1: ['setup', 'core'], 2: ['victory', 'core'], 3: ['nations', 'politics'], 4: ['armies', 'armies'], 5: ['dice', 'core'], 6: ['setup', 'company'], 7: ['turn', 'core'], 8: ['cards', 'cards'],
    9: ['relic', 'company'], 10: ['relic-road', 'heroes'], 11: ['relic-road', 'road'], 12: ['watch', 'company'], 13: ['dice-more', 'company'], 14: ['turn', 'core'], 15: ['cards-lamps', 'lamps'], 16: ['cards-lamps', 'lamps'],
    17: ['dice-more', 'company'], 18: ['armies', 'armies'], 19: ['nations', 'politics'], 20: ['armies-levy', 'muster'], 21: ['armies-levy', 'muster'], 22: ['cards', 'cards'], 23: ['armies-heroes', 'heroes'], 24: ['nations-champions', 'minions'],
    25: ['watch', 'company'], 26: ['watch', 'company'], 27: ['watch-found', 'hunt'], 28: ['watch', 'company'], 29: ['watch-tiles', 'hunt'], 30: ['watch-found', 'heroes'], 31: ['watch-found', 'heroes'], 32: ['relic-road', 'road'],
    33: ['relic-road', 'road'], 34: ['watch-found', 'hunt'], 35: ['watch-tiles', 'hunt'], 36: ['nations', 'politics'], 37: ['nations-champions', 'politics'], 38: ['armies-march', 'armies'], 39: ['armies-march', 'armies'], 40: ['battle', 'armies'],
    41: ['siege', 'armies'], 42: ['siege', 'sieges'], 43: ['siege', 'sieges'], 44: ['siege', 'sieges'], 45: ['siege-sortie', 'sieges'], 46: ['siege-sortie', 'sieges'], 47: ['battle', 'armies'], 48: ['battle-after', 'armies'],
    49: ['battle-after', 'armies'], 50: ['battle-after', 'armies'], 51: ['battle-example', 'armies'], 52: ['battle', 'cards'], 53: ['battle', 'cards'], 54: ['battle', 'cards'], 55: ['battle', 'cards'], 56: ['cards', 'cards'],
    57: ['cards', 'cards'], 58: ['cards', 'cards'], 59: ['victory', 'core'], 60: ['victory-court', 'company'], 61: ['victory', 'road'], 62: ['setup', 'core'], 63: ['turn', 'core'], 64: ['turn', 'core'], 65: ['turn', 'core'],
    66: ['watch', 'hunt'], 67: ['watch', 'hunt'], 68: ['watch', 'hunt'], 69: ['cards-lamps', 'lamps'], 70: ['battle-after', 'armies'], 71: ['armies', 'armies'] };
  var open = function (id) { if (typeof GXR !== 'undefined') GXR.open(typeof id === 'string' ? id : undefined); };
  if (typeof window !== 'undefined' && window.GXR) {
    GXR.init({ key: 'gloamwar', title: 'Rules', pages: function () { return rbChapterPages().concat(P, window.SEATS ? SEATS.pages() : []); }, opens: '.gxh-link', onOpen: function () { try { GXH.hide(); } catch (e) { } },
      colors: { paper: '#f7ecd0', ink: '#2a1408', soft: '#5a3a1a', line: '#cdb07a', head: '#4a1a2a', headInk: '#f6e9c8', go: '#8a2433', goInk: '#fff8e6', tile: '#e6d3a4' } });
    var here = function () { open(chap() ? 'chapter' : 'turn'); };
    if (window.GXH) GXH.rules = here;                                  // Menu > Rules, Help > Full rules
    var bulb = document.getElementById('bulbbtn');                     // a bulb with nothing to suggest opens the book
    if (bulb) bulb.addEventListener('click', function () { if (!document.querySelector('.gxh-bulbb')) here(); });
  }
  return { PAGES: P, AUDIT: AUDIT, open: open, close: function () { if (typeof GXR !== 'undefined') GXR.close(); } };
})();
if (typeof module !== 'undefined') module.exports = BOOK;
