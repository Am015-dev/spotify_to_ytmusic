// The add-on boxes: every box has its own switch in the flight picker (on by default); the 21 flights of D.scenarios are the base box and never change.
// Strips and flights in the format of data.js. Extra fields of a flight: start (feet; a later start on the altitude track), add (spaces that get one more plane at set-up). Names, text and art are original.
(function (g) {
var FA = g.FA = g.FA || {}, D = FA.DATA || (typeof require === 'function' ? require('./data.js') : null);
FA.BOXES = [];
function box(id, name, line, o) {
  Object.assign(D.airports, o.airports); for (var m in o.mods) { o.mods[m].box = id; D.mods[m] = o.mods[m]; } Object.assign(D.alt, o.alt);
  for (var k in o.tracks) D.tracks[k] = { size: o.tracks[k].length, sp: o.tracks[k] };
  o.flights.forEach(function (f) { f.box = id; f.alt = f.alt || (f.col === 'green' || f.col === 'yellow' ? 'gy' : 'rb'); });
  FA.BOXES.push({ id: id, name: name, line: line, scenarios: o.flights });
}
// ---------- x1: 7 airports, 14 flights ----------
box('x1', 'Postcard Airports', '7 airports, 14 flights: head wind, engines out', {
  airports: {
    "gul": {"code":"GUL","name":"Gullhaven","city":"Gullhaven","tod":"dusk","wx":"snow","ter":"city","blurb":"A harbour city under a cold front: iron bridges, frost on every rail, a short frozen runway."},
    "amb": {"code":"AMB","name":"Amberley Field","city":"Amberley Field","tod":"day","wx":"haze","ter":"plain","blurb":"A quiet field that takes every diverted flight in the country today."},
    "mon": {"code":"MON","name":"Montclair","city":"Montclair","tod":"night","wx":"clear","ter":"city","blurb":"The lights of a great capital, strong wind and a sky full of traffic."},
    "nun": {"code":"NUN","name":"Nunatak Strip","city":"Nunatak Strip","tod":"day","wx":"snow","ter":"ice","blurb":"A strip on the sea ice. Wind from the pole, and nothing else for a thousand miles."},
    "azu": {"code":"AZU","name":"Azure Rock","city":"Azure Rock","tod":"dawn","wx":"clear","ter":"water","blurb":"One green island in a whole ocean, with one long runway."},
    "bel": {"code":"BEL","name":"Bellarosa","city":"Bellarosa","tod":"day","wx":"clear","ter":"plain","blurb":"Red towers behind the vineyards. The corridor is narrow and the sky is clear."},
    "dan": {"code":"DAN","name":"Danewater","city":"Danewater","tod":"dusk","wx":"clear","ter":"water","blurb":"A wide river, a white parliament and a tail wind that has not read the timetable."}
  },
  mods: {
    "head": {"name":"Head Wind","text":"The wind blows at the nose. The dial starts at -3 and lowers your engine total. Each round the axis tilt turns it."},
    "glide": {"name":"Engines Out","text":"The engine spaces are closed. Roll 4 dice, place 3. After every round the plane glides 1 space. The icy brakes must be done."}
  },
  tracks: {
    "gul-y": [[0,1,null],[0,0,[0,1,2]],[0,1,null],[1,0,[-2,-1,0]],[2,1,null],[1,0,null],[1,0,null]],
    "gul-b": [[0,0,[0,1,2]],[0,0,null],[0,1,[1,2]],[0,0,null],[1,1,[-2,-1]],[1,0,null],[0,0,null]],
    "amb-y": [[0,3,null],[1,0,null],[1,0,null],[2,0,[-1,0,1]],[1,0,null],[2,2,[-1,0,1]],[1,0,null],[1,0,null]],
    "amb-b": [[1,3,null],[0,0,[0]],[0,1,null],[1,1,[-2,-1]],[2,0,null],[1,0,[1,2]],[3,0,null],[2,0,null]],
    "mon-y": [[0,3,null],[1,0,null],[0,0,null],[0,1,null],[2,1,null],[2,1,null],[1,0,null],[2,0,null]],
    "mon-r": [[1,2,null],[0,0,null],[0,0,null],[0,1,[-2,-1]],[1,0,null],[1,1,[1,2]],[2,0,null],[1,0,null]],
    "nun-r": [[0,3,null],[0,0,[-2,-1]],[0,0,null],[1,0,null],[1,0,[0,1]],[1,0,null],[0,0,null],[0,0,null]],
    "nun-b": [[0,2,null],[1,0,null],[0,0,[-1,0]],[0,0,null],[0,0,[1,2]],[0,0,null],[0,0,[-1,0]],[0,0,null]],
    "azu-y": [[0,3,[-2,-1]],[0,0,[0,1,2]],[0,0,[-2,-1]],[0,0,[1,2]],[1,0,[-2,-1]],[1,0,[1,2]],[1,0,null]],
    "azu-b": [[0,3,[-2,-1]],[0,0,[1,2]],[0,0,[-2,-1]],[1,0,[1,2]],[1,0,[-2,-1]],[1,0,[1,2]],[1,0,null]],
    "bel-g": [[1,3,null],[1,0,[-1,0]],[1,1,null],[1,0,[0,1]],[2,0,null],[2,0,null]],
    "bel-r": [[1,3,null],[1,0,[0]],[2,0,null],[1,0,[0]],[1,0,null],[2,0,null]],
    "dan-y": [[0,3,null],[1,0,null],[1,0,[0,1]],[2,1,null],[1,0,[-2,-1]],[2,0,null]],
    "dan-r": [[1,4,null],[1,0,null],[1,1,[0,1]],[1,1,[1,2]],[1,0,[-2,-1]],[1,0,null]]
  },
  flights: [
    {"id":"x1gy","ap":"gul","col":"yellow","trk":"gul-y","mods":["ice"],"ab":2,"title":"Iron Bridges","text":"A cold front holds the harbour. The bridges glitter with frost, and so does the runway."},
    {"id":"x1gb","ap":"gul","col":"black","trk":"gul-b","mods":["kero","ice"],"ab":1,"title":"Pillars of Frost","text":"The harbour is one sheet of ice and the tank is half empty. Two bends, then a runway like glass."},
    {"id":"x1ay","ap":"amb","col":"yellow","trk":"amb-y","mods":["leak"],"ab":2,"title":"Everybody Lands Here","text":"The big airport next door is closed and every flight comes to this field. One more thing: your tank leaks."},
    {"id":"x1ab","ap":"amb","col":"black","trk":"amb-b","mods":["real","leak"],"ab":1,"title":"No Room, No Time","text":"Planes in every space, a leaking tank and a clock that does not wait. What else could happen?"},
    {"id":"x1my","ap":"mon","col":"yellow","trk":"mon-y","mods":["wind","intern"],"ab":0,"title":"First Day in the Capital","text":"Strong wind, dense traffic and a trainee on the first working day. Show how it is done."},
    {"id":"x1mr","ap":"mon","col":"red","trk":"mon-r","mods":["kero","wind","intern"],"ab":0,"title":"Rush Hour in the Capital","text":"The same wind, a smaller tank and two sharp bends. The trainee takes notes."},
    {"id":"x1nr","ap":"nun","col":"red","trk":"nun-r","mods":["head","ice"],"ab":1,"title":"Wind from the Pole","text":"The wind blows straight at the nose and holds the plane back. The runway is ice on the sea."},
    {"id":"x1nb","ap":"nun","col":"black","trk":"nun-b","mods":["head","ice","kero","intern"],"ab":0,"title":"White on White","text":"Head wind, ice, little fuel and a trainee who has never seen snow. The bends are marked with oil drums."},
    {"id":"x1zy","ap":"azu","col":"yellow","trk":"azu-y","mods":["glide","ice"],"ab":2,"title":"Silence at Dawn","text":"Both engines have stopped. You glide to the only island in reach, one bend after the other."},
    {"id":"x1zb","ap":"azu","col":"black","trk":"azu-b","mods":["glide","ice"],"ab":1,"title":"The Long Glide","text":"No engines, no second try. Every bend must fit, and the emergency brakes must hold."},
    {"id":"x1bg","ap":"bel","col":"green","trk":"bel-g","mods":["leak"],"ab":0,"title":"Over the Vineyards","text":"The hills are behind you and the red towers ahead. Stay in the corridor and watch the leak."},
    {"id":"x1br","ap":"bel","col":"red","trk":"bel-r","mods":["kero"],"ab":1,"title":"Straight as a Tower","text":"The corridor allows no tilt at all. Keep the wings level and an eye on the fuel."},
    {"id":"x1dy","ap":"dan","col":"yellow","trk":"dan-y","mods":["wind"],"ab":0,"title":"Up the River","text":"The wind pushes hard from behind. Follow the bends of the river and slow the plane down."},
    {"id":"x1dr","ap":"dan","col":"red","trk":"dan-r","mods":["wind"],"ab":2,"title":"Late Clearance","text":"The tower clears you only at 5000 feet. One round less, no reroll token and the wind in your back.","start":5000}
  ]
});
// ---------- x2: 4 flights on strips of the base box, all with the red and black altitude side ----------
box('x2', 'Return Visits', '4 harder flights to airports you know', {
  airports: {}, mods: {}, tracks: {},
  flights: [
    {"id":"x2p","ap":"pad","col":"red","trk":"pad-g","mods":["ice","intern"],"ab":1,"title":"First Light, Hard Frost","text":"The friendly river of your first flight is frozen to the ground. The trainee asks if that is normal."},
    {"id":"x2f","ap":"fox","col":"red","trk":"fox-g","mods":[],"ab":1,"title":"Already at 5000","text":"The city calls you in late and low. One plane is in your space before you have rolled a die.","start":5000,"add":[1]},
    {"id":"x2c","ap":"cas","col":"red","trk":"cas-g","mods":["kero","wind"],"ab":1,"title":"Spires in the Wind","text":"The old town again, but the wind has turned and two more planes wait at the start of the approach.","add":[1,2]},
    {"id":"x2g","ap":"gcx","col":"black","trk":"gcx-g","mods":["kero"],"ab":1,"title":"Stuck in the Queue","text":"The busiest hub on the map on its worst day. You are in the queue already, and the fuel is running."}
  ]
});
// ---------- x3: 10 airports, 20 flights; alarms, weather by altitude, total trust, stuck gear ----------
// Altitude rows: a 4th entry "t" = turbulence, "v" = bad visibility, "tv" = both. Track spaces: a 4th entry "a" = alarm bell, "t" = total trust.
// Strips and altitude tracks as printed, read from pictures (content/x3.json). The keys cov-g, cov-r, jad-g, jad-r, dom-y, dom-b have no flight any more: they only let an old save open.
box('x3', 'Rough Air', '10 airports, 20 flights: alarms, weather, stuck gear', {
  airports: {
    "fen": {"code":"FEN","name":"Cape Fennel","city":"Cape Fennel","tod":"day","wx":"haze","ter":"water","blurb":"Two oceans meet under a flat mountain. The wind here changes its mind every minute."},
    "cov": {"code":"COV","name":"Sandhaven Cove","city":"Sandhaven Cove","tod":"dusk","wx":"clear","ter":"water","blurb":"White sails, a long bay and a runway that starts in the water."},
    "jad": {"code":"JAD","name":"Jadewall","city":"Jadewall","tod":"day","wx":"haze","ter":"city","blurb":"A huge city under a lid of cloud, mountains behind it. You will hear it before you see it."},
    "dom": {"code":"DOM","name":"Goldendome","city":"Goldendome","tod":"dawn","wx":"clear","ter":"city","blurb":"Golden domes over a wide river. The view is loud today, and so is your cockpit."},
    "wil": {"code":"WIL","name":"Willowmark","city":"Willowmark","tod":"day","wx":"snow","ter":"plain","blurb":"Flat fields, a patient tower and a long runway: the right place for a bad day."},
    "cor": {"code":"COR","name":"Coral Fence","city":"Coral Fence","tod":"day","wx":"rain","ter":"water","blurb":"The runway begins where the beach ends. People wave. Do not wave back."},
    "sie": {"code":"SIE","name":"Sierra Alta","city":"Sierra Alta","tod":"dusk","wx":"clear","ter":"mountain","blurb":"A dry plateau behind the mountains and a queue of planes that never gets shorter."}
  },
  alt: {
    "A": [[6000,0,1],[5000,1,0],[4000,0,0,"v"],[3000,1,0,"v"],[2000,0,1,"v"],[1000,1,0,"v"],[0,0,0]],
    "B": [[6000,0,1],[5000,1,0,"t"],[4000,0,0,"t"],[3000,1,0,"t"],[2000,0,1,"t"],[1000,1,0],[0,0,0]],
    "C": [[6000,0,1],[5000,1,0,"t"],[4000,0,0,"t"],[3000,1,0,"v"],[2000,0,0,"v"],[1000,1,0,"v"],[0,0,0]],
    "D": [[6000,0,1],[5000,1,0,"t"],[4000,0,0,"t"],[3000,1,0,"tv"],[2000,0,0,"tv"],[1000,1,0],[0,0,0,"v"]]
  },
  mods: {
    "alarm": {"name":"Alarms","text":"Each bell on your space at round start opens one alarm: that system stops working. A die of the number and colour shown on the alarm resets it at once."},
    "belly": {"name":"Stuck Gear","text":"The landing gear stays up and its spaces are closed. You need no wheels to land. The blue marker never moves."},
    "turb": {"name":"Turbulence","text":"In a round with waves: after each die you place, roll all your other dice again."},
    "vis": {"name":"Bad Visibility","text":"In a round with the crossed eye: roll 2 dice, 2 wait. After each of your next two dice, one waiting die joins your hand."},
    "trust": {"name":"Total Trust","text":"If your space shows the crossed speaker at the end of a round, there is no talk before the next one. Just roll."}
  },
  tracks: {
    "fen-g": [[0,2,null],[1,0,null],[1,0,[-2,-1,0]],[1,0,null],[0,0,[-2,-1,0]],[1,0,null],[1,0,null]],
    "fen-b": [[0,3,[2],"a"],[0,0,null,"aa"],[1,0,[-2,-1],"a"],[1,0,null,"a"],[1,0,[-2],"a"],[1,0,null,"a"],[1,0,null]],
    "cov-g": [[0,2,null],[0,1,null],[1,0,null],[1,0,null,"a"],[1,0,[1,2],"a"],[1,0,null,"a"],[1,0,null]],
    "cov2-g": [[0,3,null,"a"],[0,0,null,"a"],[0,0,[1,2],"a"],[1,0,null],[1,0,null,"a"],[0,0,[1,2],"a"],[1,0,null,"a"],[1,0,null]],
    "cov-r": [[0,3,null],[1,0,null,"a"],[1,1,null],[1,0,[-2,-1],"a"],[1,0,null,"a"],[2,0,null],[1,0,null]],
    "cov2-r": [[0,4,null,"aa"],[0,0,[1,2],"a"],[0,0,null,"a"],[1,0,[1,2]],[1,0,null,"a"],[1,0,[1,2],"a"],[1,0,null,"a"],[1,0,null]],
    "jad-g": [[0,2,null],[1,0,null],[1,0,null],[1,1,null],[1,0,null],[1,0,null],[2,0,null]],
    "jad2-g": [[0,3,null],[1,0,[-2,-1,0]],[1,0,null],[2,0,[0,1,2]],[2,0,null],[2,0,null]],
    "jad-r": [[0,3,null],[1,0,null],[1,1,null],[0,0,[-1,0,1]],[2,0,null],[1,1,null],[1,0,null]],
    "jad2-r": [[1,3,null],[1,0,[-2,-1]],[1,1,[0,1]],[1,1,[1,2]],[2,0,null],[2,0,null]],
    "dom-y": [[0,3,null],[1,0,null],[1,1,[0,1]],[1,1,null],[1,1,[-2,-1],"t"],[1,0,null,"t"],[1,0,null,"t"]],
    "dom2-y": [[0,3,null],[1,0,null],[0,1,null],[2,1,[0,1]],[1,0,null],[1,1,[-1,0],"t"],[1,0,null,"t"],[1,0,null,"t"]],
    "dom-b": [[0,3,null],[1,0,null,"a"],[1,1,[1,2],"t"],[1,0,null,"a"],[1,1,[-2,-1],"t"],[1,0,null,"at"],[1,0,null,"t"]],
    "dom2-b": [[0,2,null,"aa"],[1,1,[-2,-1]],[1,0,null,"a"],[1,1,[-2,-1],"at"],[1,0,[-1],"at"],[1,1,null,"t"],[1,0,null,"at"],[1,0,null,"t"]],
    "wil-y": [[0,2,[1,2]],[0,0,[-2,-1,0],"a"],[0,1,[0,1,2],"a"],[1,0,null,"a"],[2,0,null]],
    "azu3-y": [[0,3,[-2,-1]],[0,0,[0,1,2]],[0,0,[-2,-1]],[0,0,[1,2]],[1,0,[-2,-1,0]],[1,0,[1,2]],[1,0,null]],
    "azu3-b": [[0,4,[-2,-1]],[0,0,[1,2]],[0,0,[-2,-1]],[1,0,[1,2]],[1,0,[-2,-1]],[1,0,[1,2]],[1,0,null]],
    "wil-r": [[0,3,[1,2]],[1,0,[-2,-1],"a"],[1,0,[1],"a"],[1,0,null,"a"],[1,0,null]],
    "cor-y": [[0,3,[-2,-1]],[1,0,null],[1,1,[-2,-1]],[2,1,null],[2,0,null]],
    "cor-r": [[0,3,[-2,-1]],[0,0,null],[1,0,[-2]],[1,0,null],[2,0,null]],
    "ambx-r": [[1,2,null],[0,0,[1]],[0,1,null],[1,2,[-2,-1]],[2,0,null],[1,1,[1,2]],[3,0,null],[2,0,null]],
    "sie-y": [[0,4,null],[1,0,[0,1]],[0,1,[-1,0]],[1,0,null],[1,1,[-2,-1]],[1,0,null],[2,0,null]],
    "sie-b": [[0,3,[1,2]],[0,0,null],[0,1,[-1]],[1,0,null],[1,0,[-2,-1]],[1,1,null],[1,0,null]],
    "nunx-r": [[0,3,null],[0,0,[-2,-1]],[0,0,null],[1,0,null],[0,0,[0,1]],[0,0,null],[1,0,null],[1,0,null]],
    "nunx-b": [[0,2,null],[0,0,null],[0,0,[-1,0]],[0,0,null],[0,0,[1,2]],[0,0,null],[1,0,[-1,0]],[1,0,null]]
  },
  flights: [
    {"id":"x3fg","ap":"fen","col":"green","trk":"fen-g","alt":"B","mods":["kero"],"ab":1,"title":"Shaking over the Cape","text":"The mountain throws the wind at you. Your dice will not stay as they fell."},
    {"id":"x3cg","ap":"cov","col":"green","trk":"cov2-g","mods":["alarm"],"ab":1,"title":"One Red Light","text":"A wide turn over the bay and then a bell. Something in the panel wants your attention."},
    {"id":"x3jg","ap":"jad","col":"green","trk":"jad2-g","alt":"A","mods":[],"ab":1,"title":"A Lid of Cloud","text":"The city is somewhere below. Until you see it, you fly with half of your dice."},
    {"id":"x3dy","ap":"dom","col":"yellow","trk":"dom2-y","mods":[],"ab":2,"title":"Birds","text":"A flock hit the nose and a loose panel screams. Near the city you cannot hear each other at all."},
    {"id":"x3zy","ap":"azu","col":"yellow","trk":"azu3-y","mods":["glide","ice"],"ab":2,"title":"The Island Again","text":"No engines, one island and every bend in the wrong place. You have done this before."},
    {"id":"x3wy","ap":"wil","col":"yellow","trk":"wil-y","mods":["belly","alarm","kero"],"ab":1,"title":"On Its Belly","text":"The landing gear does not come down. Fly it onto the snow without wheels."},
    {"id":"x3oy","ap":"cor","col":"yellow","trk":"cor-y","alt":"B","mods":["intern"],"ab":0,"title":"Over the Beach","text":"You promised the trainee an interesting landing. The air keeps your promise.","start":5000},
    {"id":"x3ay","ap":"amb","col":"yellow","trk":"amb-y","alt":"A","mods":["leak"],"ab":2,"title":"Fog and a Leak","text":"The field is full again, the tank leaks again, and now there is fog."},
    {"id":"x3sy","ap":"sie","col":"yellow","trk":"sie-y","mods":["intern"],"ab":1,"title":"Behind the Mountains","text":"The tower held you back and clears you late. The queue is long and the trainee is keen.","start":5000},
    {"id":"x3or","ap":"cor","col":"red","trk":"cor-r","alt":"D","mods":["kero","intern"],"ab":0,"title":"Storm at the Beach","text":"Rain, one hard bend, no view before the runway and little fuel. The beach is empty this time.","start":5000},
    {"id":"x3cr","ap":"cov","col":"red","trk":"cov2-r","alt":"C","mods":["alarm"],"ab":2,"title":"Bells in the Storm","text":"A night of storms behind you, one more in front. The panel has started to ring."},
    {"id":"x3wr","ap":"wil","col":"red","trk":"wil-r","mods":["belly","alarm","kero","wind"],"ab":1,"title":"No Wheels, Much Wind","text":"The gear is stuck, a gale pushes from behind and a bell rings. The fire crew is waiting."},
    {"id":"x3ar","ap":"amb","col":"red","trk":"ambx-r","alt":"C","mods":["leak","real"],"ab":1,"title":"Now or Never","text":"A leak, a storm and a full sky. You do not have long."},
    {"id":"x3nr","ap":"nun","col":"red","trk":"nunx-r","mods":["head","ice"],"ab":1,"title":"Who Waddles There","text":"Head wind and ice, and something small and black on the approach. Are those penguins?","penguin":true},
    {"id":"x3jr","ap":"jad","col":"red","trk":"jad2-r","alt":"C","mods":["wind"],"ab":1,"title":"Front over the City","text":"A storm front with a strong wind crosses the capital. Your dice will feel it."},
    {"id":"x3fb","ap":"fen","col":"black","trk":"fen-b","alt":"D","mods":["alarm","wind","intern"],"ab":0,"title":"The Cape Shows Its Teeth","text":"Wind, storm, fog before the runway and one bell after the other. The trainee has gone quiet."},
    {"id":"x3sb","ap":"sie","col":"black","trk":"sie-b","mods":["kero","real"],"ab":1,"title":"Ninety Minutes Late","text":"You circled for too long. The tank is low, the queue is long and the clock runs.","start":5000},
    {"id":"x3zb","ap":"azu","col":"black","trk":"azu3-b","mods":["glide","ice"],"ab":1,"title":"One Island, One Try","text":"The long glide with a fuller sky. Miss one bend and there is only sea."},
    {"id":"x3db","ap":"dom","col":"black","trk":"dom2-b","mods":["alarm"],"ab":2,"title":"Not a Word","text":"The noise takes your voices and the bells take your panel. Trust each other."},
    {"id":"x3nb","ap":"nun","col":"black","trk":"nunx-b","mods":["kero","head","ice","intern"],"ab":0,"title":"Penguins in a Blizzard","text":"Everything the ice has to offer, and the locals are on the approach.","penguin":true}
  ]
});
if (typeof module === 'object' && module.exports) module.exports = FA.BOXES;
})(typeof globalThis !== 'undefined' ? globalThis : this);
