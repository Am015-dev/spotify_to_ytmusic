#!/usr/bin/env python3
"""shelf-add.py <dome|crumb|pancake>: puts one finished table game on the shelf: entry in games/index.html (front, newest first), save keys, offline list (games/sw.js), cover.
Run it only together with its `build-all.py --deploy <slug>`: before that the box would open nothing."""
import os, pathlib, shutil, sys
os.chdir(pathlib.Path(__file__).resolve().parents[2])
G={
'dome':dict(slug='dome-sweet-dome',name='Dome Sweet Dome',c='#2c3f6e',ribbon='Keep your snow globe full',
 blurb='A whole town lives in your snow globe, and the deck everybody fills is out to shake it empty. Build odd little houses, stock crates, hire helpers and keep more people than your rivals when the first dome runs out.',
 stats="[['1–5','players'],['30','minutes'],['12+','ages'],['90','buildings']]",chips="['Preview','Vs computer · 3 levels','Solo','Guided first game','House rules']",
 keys="['dsd-save','dsd-prefs']"),
'crumb':dict(slug='crumb-robbery',name='The Great Crumb Robbery',c='#7a2430',ribbon='Plan a heist, watch it go wrong',
 blurb='Raccoons rob a cake train at night. Everybody lays plans on one pile, some of them hidden in tunnels, and then the whole pile happens at once: ladders, corks, pillows and a cat in uniform. Five rounds, and the most crumbs win.',
 stats="[['2–6','players'],['30','minutes'],['8+','ages'],['6','raccoons']]",chips="['Preview','Vs computer · 3 levels','Guided first game','Programmed moves','Expert play']",
 keys="['crumb-robbery-save','crumb-robbery-prefs']"),
'pancake':dict(slug='pancake-derby',name='Pancake Derby',c='#b5702a',ribbon='Bet on breakfast',
 blurb='Five pancakes hop round the griddle and carry whoever sits on top of them, while two waffles run the wrong way. Bet early for more coins, drop a napkin in the way, and be the richest when the first stack comes home.',
 stats="[['3–8','players'],['20','minutes'],['8+','ages'],['5','racers']]",chips="['Preview','Vs computer · 3 levels','Guided first game','Betting','Partners from 6 seats']",
 keys="['pancake-derby-game-v1','pancake-derby-first','pancake-derby-prefs']")}
i=sys.argv[1];g=G[i];p='games/index.html';t=open(p,encoding='utf8').read();assert "{id:'%s'"%i not in t
def sub(a,b):
    global t; assert t.count(a)==1,(t.count(a),a); t=t.replace(a,b)
sub("const GAMES=[\n","const GAMES=[\n  {id:'%s',cover:'covers/%s.jpg',name:'%s',src:'%s/index.html',ribbon:'%s',isNew:true,\n   blurb:'%s',\n   stats:%s,\n   chips:%s},\n"%(i,g['slug'],g['name'],g['slug'],g['ribbon'],g['blurb'],g['stats'],g['chips']))
sub("const LOOK={","const LOOK={%s:{c:'%s',W:13.0,H:10.8,D:3.0},"%(i,g['c'])); sub("const BAYS=[[","const BAYS=[['%s',"%i); sub("const SAVEKEYS={","const SAVEKEYS={%s:%s,"%(i,g['keys']))
open(p,'w',encoding='utf8').write(t)
p='games/sw.js';t=open(p,encoding='utf8').read();sub("'];\nconst PRECACHE","', '%s'];\nconst PRECACHE"%g['slug'])
open(p,'w',encoding='utf8').write(t)
shutil.copy('games-src/%s/cover.jpg'%g['slug'],'games/covers/%s.jpg'%g['slug'])
