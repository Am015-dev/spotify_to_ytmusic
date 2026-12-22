// The rules book (shell/gx-rules.js). Follows rules-notes.md, engine.js and the missions. Pictures are the game's own cards, task cards, marks and portraits.
(function () {
  var rbBox = function (h, w) { return '<span style="--cw:' + (w || 46) + 'px;--ch:' + Math.round((w || 46) * 1.47) + 'px;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center">' + h + '</span>'; };
  var rbCd = function (c) { var e = cardEl(c); e.style.position = 'relative'; e.style.color = '#fff'; return e.outerHTML; };
  var rbCards = function (list, w) { return function () { return rbBox(list.map(rbCd).join(''), w); }; };
  var rbTask = function (c, t) { return rbBox('<div style="color:#fff" class="tcard s-' + c[0] + '"><span class="rk">' + rankOf(c) + '</span><span class="ic">' + ICON[c[0]] + '</span>' + tokHtml(t).replace('class="tok"', 'class="tok" style="color:#06182a"') + '</div>', 52); };
  var rbT = function (c, t) { return function () { return rbTask(c, t); }; };
  var rbArt = function (s) { return 'media/' + s + '.webp'; };
  var rbWho = function (n) { return function () { return portraitUrl(n); }; };
  // the worked example: your task is Amber 7
  var rbEx = function () {
    var one = function (n, c) { return '<span style="display:grid;justify-items:center;gap:4px;font:700 14px/1.2 system-ui,sans-serif;color:#0b2233">' + rbCd(c) + n + '</span>'; };
    return rbBox(one('Ines leads', 'a7') + one('You', 'a9') + one('Bram', 'a2') + one('Kito', 'c5'), 52).replace('flex-wrap:wrap;', 'flex-wrap:wrap;padding:14px 6px;');
  };
  var row = function (pic, b, s) { return ['row', pic, b, s]; };
  var PAGES = [
    { id: 'win', title: 'How you win', blocks: [
      ['line', 'You are one crew. <b>You all win or all lose together.</b>'],
      row(rbArt('icon-trick'), 'Task cards', 'Each must be won by its owner: they win the trick that holds that card.'),
      row(rbArt('logo-emblem'), 'Mission complete', 'When every task is done.'),
      row(rbArt('icon-jammed'), 'Mission lost', 'At once, if the wrong diver wins a task card, or an order is broken.'),
      ['note', 'Some missions add a [[special|rule]].']] },
    { id: 'turn', title: 'A mission in steps', blocks: [
      ['step', '<b>Take</b> the [[tasks|task cards]].'],
      ['step', 'If you wish, send a [[flare|flare]].'],
      ['step', 'Before a trick, each diver may [[signal|signal]].'],
      ['step', 'The leader <b>plays a card</b>. Everyone else [[follow|follows]]'],
      ['step', 'The winner takes the trick and leads the next.'],
      ['note', 'Tap a glowing card to play it. Tap or hold any card to see it large.']] },
    { id: 'cards', title: 'The cards', blocks: [
      ['example', rbCards(['c9', 'k9', 't9', 'a9'], 56), 'Coral, Kelp, Tide and Amber, 1 to 9.'],
      ['example', rbCards(['r1', 'r2', 'r3', 'r4'], 56), 'Sonar 1 to 4.'],
      ['line', 'There are 40 cards. All are dealt.']] },
    { id: 'follow', title: 'Follow the colour', blocks: [
      ['line', 'The leader plays any card. Others must play the same colour if they can.'],
      ['line', 'The highest card of the led colour wins.'],
      ['example', rbCards(['c4', 'c9', 'c2']), 'Coral 9 wins.'],
      ['line', 'No card of that colour? Play any card.'],
      ['note', 'Another colour never wins, however high.']] },
    { id: 'sonar', title: 'Sonar and the captain', blocks: [
      ['line', 'Sonar beats every colour. The highest sonar wins.'],
      ['example', rbCards(['a9', 'r1']), 'Sonar 1 beats Amber 9.'],
      row(function () { return rbBox(rbCd('r4'), 40); }, 'Captain', 'The diver with Sonar 4. The captain picks tasks first and leads the first trick.'),
      ['note', 'A sonar is played only when you lead it or have none of the led colour.']] },
    { id: 'tasks', title: 'Taking tasks', blocks: [
      ['line', 'The mission shows its task cards. Starting with the captain, each diver takes one in turn until none are left.'],
      ['example', rbT('k8'), 'Tap a task card to take it.'],
      ['line', 'Take what your hand can win: high cards and sonars.'],
      ['note', 'There are no sonar tasks.']] },
    { id: 'order', title: 'Order marks', blocks: [
      row(rbT('c3', '1'), '1 to 5', 'Done in exactly that place.'),
      row(rbT('t6', '>>'), '>, >>, >>>, >>>>', 'Arrow tasks are done in arrow order.'),
      row(rbT('a2', 'O'), '\u03a9, the last seal', 'The very last task.'),
      ['line', 'Tasks without a mark can come any time.'],
      ['note', 'Two tasks in one trick count in the order that helps you.']], size: [64, 92] },
    { id: 'signal', title: 'Signals', blocks: [
      ['line', 'Once a mission, before a trick, show one colour card to the crew.'],
      row(function () { return rbBox(rbCd('t9'), 40); }, '\u25b2 highest', 'Your highest of that colour.'),
      row(function () { return rbBox(rbCd('t5'), 40); }, '\u25cf only', 'Your only one.'),
      row(function () { return rbBox(rbCd('t1'), 40); }, '\u25bc lowest', 'Your lowest.'),
      ['line', 'The card stays in your hand. Sonar cards cannot be signalled.'],
      ['note', 'Tap <b>Signal</b>, then the card.']], size: [52, 68] },
    { id: 'flare', title: 'The flare', blocks: [
      row(rbArt('icon-flare'), 'Flare', 'Once, before the first trick and before any signal.'),
      ['line', 'Every diver passes one colour card, all left or all right. Never a sonar.'],
      ['line', 'It costs the <b>No flare</b> star.'],
      ['note', 'With two divers, the drone does not pass.']] },
    { id: 'example', title: 'One trick', blocks: [
      ['example', rbEx, 'Your task is Amber 7.'],
      ['step', 'Ines leads Amber 7. Everyone must play Amber if they can.'],
      ['step', 'You play Amber 9. Bram plays Amber 2.'],
      ['step', 'Kito has no Amber and plays Coral 5, which cannot win.'],
      ['step', 'Amber 9 wins. You won the trick with Amber 7: <b>task done</b>.'],
      ['note', 'A sonar from Kito would have taken it, and the mission would fail.']] },
    { id: 'setup', title: 'Setting up', blocks: [
      ['table', [['Divers', 'Cards each'], ['5', '8'], ['4', '10'], ['3', '14, 13, 13'], ['2', '13, plus the drone']]],
      ['line', 'With three, one card is never played. A task on it fails.'],
      row(rbWho('you'), 'Quick game', 'Choose crew, skill and any of the 50 missions.'),
      row(rbArt('portrait-ines'), 'Story', 'The 50 missions in order, as a logbook.')] },
    { id: 'two', title: 'Two divers', blocks: [
      row(rbWho('drone'), 'The drone', 'Its cards lie in 7 stacks of 2: the top one face up.'),
      ['line', 'The captain plays for it. When a top card is played, the card under it turns face up.'],
      ['line', 'If the drone holds Sonar 4, it leads and you play for it.'],
      ['note', 'The captain also takes tasks for the drone. It never signals.']] },
    { id: 'special', title: 'Captain missions', blocks: [
      row(rbArt('icon-decide'), 'Captain decides', 'The captain asks who wants the tasks, then gives all to one diver.'),
      row(rbArt('icon-share'), 'Captain shares out', 'Tasks are handed out one by one, as evenly as possible.'),
      row(rbArt('icon-notrick'), 'No tricks', 'One picked diver must win no tricks.'),
      row(rbArt('icon-onetrick'), 'One trick', 'One picked diver must win exactly one trick.'),
      ['note', 'Answer the captain honestly: Yes or No.']] },
    { id: 'special2', title: 'Signal and sonar rules', blocks: [
      row(rbArt('icon-deadzone'), 'Dead zone', 'A signal shows the card, but not highest, only or lowest.'),
      row(rbArt('icon-silence'), 'Silent running', 'No signals at all.'),
      row(rbArt('icon-jammed'), 'Jammed', 'No signals until trick 2 or 3.'),
      row(rbArt('icon-sonar-goal'), 'Sonar goals', 'Sonar 1 must win a trick, or every sonar card must.')] },
    { id: 'about', title: 'About this version', blocks: [
      ['line', 'The 50 missions, names and art are our own. They use the same kinds of rules.'],
      ['line', 'With three divers, the game ends when the short hands run out.'],
      ['line', 'Tasks done in the same trick count in the best order for you.'],
      ['line', 'When the captain decides, one diver gets every task of that mission.']] }];
  GXR.init({ key: 'deep-signal', title: 'How to play', pages: PAGES, opens: '#howB,#helpB,.gxh-link',
    colors: { paper: '#eef6f8', ink: '#0b2233', soft: '#39566a', line: '#bcd3dc', head: '#0b2a42', headInk: '#eaf4f7', go: '#0c6e69', goInk: '#ffffff', tile: '#d3e6ec' } });
})();
