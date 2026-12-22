#!/usr/bin/env python3
"""Writes campaign.json, the 14 stops of the journey "Who Took the Well?". Run from anywhere. Stop ids are the save: never change them.
Row: id, region, boss, title, rival (cast id), name, style, skill [easy, medium, hard], estate, seasons, rule, twist, goal, stars, line, new, after."""
import json, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
LORE = [('c1', 'k3 k4 k8 k9 k12 k14'), ('c2', 'k10 k13 k15 k25'), ('c3', 'k5 k11'), ('c4', 'k1'), ('n1', 'k2 k6'), ('c5', 'k7 k24'), ('c6', 'k16 k17 k18 k23'), ('n2', 'k19 k20'), ('c7', 'k21 k22'), ('n3', 'k26')]
def S(text, k, v=None): return {'text': text, 'test': {'k': k} if v is None else {'k': k, 'op': '>=', 'v': v}}
WIN = S('Win', 'won')
R = [
 ['c1', 1, 0, 'Who Took the Well?', 'tobin', 'Tobin Reed', None, [-6, -3, 0], 1, 2, {}, None, 'Win the game.', [WIN, S('Build 8 tiles', 'land', 8), S('Win by 8', 'margin', 8)],
  'He builds whatever lies closest.', 'The game lasts two seasons.', 'A roof of your own. It has a hole.'],
 ['c2', 1, 0, 'The Full Barn', 'wren', 'Wren', None, [-6, -3, 0], 2, 3, {'goods': 6}, None, 'Win, and sell goods 3 times.', [S('Win and sell 3 times', 'winSales', 3), S('Close 3 fields', 'regions', 3), S('Win by 10', 'margin', 10)],
  'The barn is full, and nobody says whose crates they are.', 'Everybody starts with six crates.', 'The barn is empty, and it is yours.'],
 ['c3', 1, 1, 'A Boat in the Attic', 'cass', 'Cass Ferrow', 'barges', [-6, -3, 0], 3, 3, {'gift': {'ship': 2}}, None, 'Win the game.', [WIN, S('Close 3 fields', 'regions', 3), S('Win by 12', 'margin', 12)],
  'She rushes for barges and crates.', 'Every barge built brings 2 points more.', 'The boat is out. The attic window is not a window any more.'],
 ['c4', 2, 0, 'A Door Without a House', 'tobin', 'Tobin Reed', None, [-6, -3, 0], 4, 4, {}, None, 'Win, and build 1 tile with a free action.', [S('Win and build 1 for free', 'winChain', 1), S('Close 4 fields', 'regions', 4), S('Win by 15', 'margin', 15)],
  'He knows your ground a little too well.', 'Four seasons. A Keep or a Moot Hall lets you build again at once.', 'The door has a house again.'],
 ['n1', 2, 0, 'The Man with the Purse', 'ivo', 'Ivo Grath', 'silver', [-6, -3, 0], 5, 4, {'mine': 2}, None, 'Win the game.', [WIN, S('Close 4 fields', 'regions', 4), S('Score 90', 'score', 90)],
  'He likes mines and silver. He also likes your field.', 'Every mine gives 2 silver a season.', 'He leaves with his purse. He looks back twice.'],
 ['c5', 2, 0, 'The Flock Road', 'marla', 'Marla Venn', 'flocks', [-6, -3, 0], 6, 4, {}, {'id': 'no-black', 'text': 'The back lane is closed.'}, 'Win the game.', [WIN, S('Close 4 fields', 'regions', 4), S('Win by 15', 'margin', 15)],
  'She fills her meadows, one kind of animal at a time.', 'The back lane is closed. It is full of sheep.', 'The sheep go home. Three stay.'],
 ['c6', 2, 1, 'Stone First', 'hask', 'Lord Haskel', 'keeps', [-6, -3, 0], 7, 4, {'gift': {'castle': 3}}, None, 'Win the game.', [WIN, S('Build 4 for free', 'chain', 4), S('Build 20 tiles', 'land', 20)],
  'He builds keeps, and every keep is a free action.', 'Every keep built brings 3 points more.', 'The kitchen wall has something to say.'],
 ['n2', 3, 0, 'Not a Word', 'wren', 'Wren', None, [-6, -3, 0], 8, 5, {'lane': 1}, None, 'Win the game.', [WIN, S('Close 5 fields', 'regions', 5), S('Score 115', 'score', 115)],
  'Wren knows something, and it hurts.', 'Five seasons. A tile in the back lane costs 1 silver.', 'Wren said nothing, loudly.'],
 ['c7', 3, 0, 'Nine Sheep and a Kitchen', 'marla', 'Marla Venn', 'flocks', [-6, -3, 0], 9, 5, {'gift': {'pas': 2}}, None, 'Win the game.', [WIN, S('Sell goods 7 times', 'sales', 7), S('Score 115', 'score', 115)],
  'She is in no hurry. That is the trouble.', 'Every pasture built brings 2 points more.', 'So it was carts.'],
 ['n3', 3, 0, 'Two Witnesses', 'cass', 'Cass Ferrow', 'barges', [-6, -3, 0], 2, 4, {}, None, 'Win the game.', [WIN, S('Close 4 fields', 'regions', 4), S('Win by 10', 'margin', 10)],
  'Cass and Tobin were there that night. They remember two different nights.', 'Three at the table, and three tiles on every stall.', 'Carts and singing. That is agreed.'],
 ['c8', 3, 1, 'Keep Against Keep', 'hask', 'Lord Haskel', 'keeps', [-6, -3, 0], 3, 5, {'workers': 5}, None, 'Win the game.', [WIN, S('Build 6 for free', 'chain', 6), S('Close 5 fields', 'regions', 5)],
  'Beat him, and he will tell you who carried his keep.', 'Everybody starts with 5 workers.', 'Now you know what the wall means.'],
 ['c9', 4, 0, 'Something for the Barn', 'odo', 'Old Odo', None, [-6, -3, 0], 8, 5, {}, None, 'Win the game.', [WIN, S('Close 5 fields', 'regions', 5), S('Score 120', 'score', 120)],
  'He taught them all. He is slow and hard to beat.', 'You leave one thing in the barn for the next steward. It makes the rule.', 'It lies in the barn, under a cloth.'],
 ['n4', 4, 0, 'Many Hands', 'ivo', 'Ivo Grath', 'silver', [-6, -3, 0], 5, 3, {}, None, 'Win with Lord Haskel.', [WIN, S('Win by 20 together', 'margin', 20), S('Close 3 fields yourself', 'regions', 3)],
  'Lord Haskel plays with you. Ivo has hired Tobin.', 'Two against two. Partners share silver, workers and crates.', 'Tobin has given the money back. Most of it.'],
 ['c10', 4, 1, 'The Last Field', 'ivo', 'Ivo Grath', 'silver', [-6, -3, 0], 1, 5, {}, None, 'Win the game.', [WIN, S('Close 5 fields', 'regions', 5), S('Win by 15', 'margin', 15)],
  'He stood on this ground once, with one tile missing.', 'Nothing. The first estate, the plain game, the best player.', 'The trees stand in a row, and none is missing.'],
]
SK = json.load(open(os.path.join(D, 'tools', 'journey', 'skills.json')))   # measured, see journey-sim.js grid
known, ch = [], []
for (i, act, boss, title, cast, name, style, sk, no, ph, rule, twist, goal, stars, line, new, after) in R:
    known += dict(LORE).get(i, '').split(); rule = dict(rule); sk = SK.get(i, sk)
    if len(known) < 26: rule['lore'] = list(known)
    setup = {'players': {'n3': 3, 'n4': 4}.get(i, 2), 'phases': ph, 'map': no, 'rule': rule}
    if i == 'n3': setup['with'] = [{'cast': 'tobin', 'name': 'Tobin Reed', 'style': None}]
    if i == 'n4': setup.update({'teams': 1, 'with': [{'cast': 'hask', 'name': 'Lord Haskel', 'style': 'keeps', 'skill': 5}, {'cast': 'tobin', 'name': 'Tobin Reed', 'style': None}]})
    ch.append({'id': i, 'act': act, 'title': title, 'boss': bool(boss), 'stop': {'line': line, 'new': new, 'after': after},
      'opponent': {'name': name, 'cast': cast, 'personality': line, 'aiLevel': ['easy', 'normal', 'normal', 'hard'][act - 1], 'aiStyle': style, 'skill': sk, **({'taunt': 'Not this year.', 'praise': 'Well built.'} if boss else {})},
      'setup': setup, 'twist': twist, 'goal': {'type': 'win', 'value': None, 'text': goal}, 'hints': act == 1, 'stars': stars,
      'easier': {'aiLevel': 'easy', 'setup': {}, 'maxStars': 2, 'text': 'The rival plays gently.', **({'twist': twist} if twist else {'twist': None})}})
cast = {'you': 'You', 'odo': 'Old Odo', 'wren': 'Wren', 'tobin': 'Tobin Reed', 'cass': 'Cass Ferrow', 'marla': 'Marla Venn', 'hask': 'Lord Haskel', 'ivo': 'Ivo Grath'}
out = {'game': 'vale-of-banners', 'title': 'Who Took the Well?', 'version': 2, 'journey': True, 'cast': {k: {'name': v, 'emoji': ''} for k, v in cast.items()},
  'acts': [{'act': 1, 'title': 'The Bare Field'}, {'act': 2, 'title': 'The Long Meadow'}, {'act': 3, 'title': 'The Castle Road'}, {'act': 4, 'title': 'First Frost'}],
  'twists': [{'id': 'no-black', 'where': 'setup', 'how': 'The back lane is closed for everybody.'}], 'chapters': ch}
open(os.path.join(D, 'campaign.json'), 'w', encoding='utf-8').write(json.dumps(out, indent=1, ensure_ascii=False) + '\n'); print(len(ch), 'stops')
