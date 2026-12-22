// The add-on boxes: every box has its own switch in the flight picker (off by default); the 21 flights of D.scenarios are the base box and never change.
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
    "amb-b": [[1,2,null],[0,0,[0]],[0,1,null],[1,2,[-2,-1]],[2,0,null],[1,1,[1,2]],[3,0,null],[2,0,null]],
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
if (typeof module === 'object' && module.exports) module.exports = FA.BOXES;
})(typeof globalThis !== 'undefined' ? globalThis : this);
