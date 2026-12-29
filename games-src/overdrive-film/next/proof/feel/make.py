"""make.py <scratch>: TABLE.md and laws.json out of the raw lines of robots.cjs and drive-feel.cjs"""
import json,subprocess,sys,pathlib
S=pathlib.Path(sys.argv[1]);H=pathlib.Path(__file__).parent
tab=lambda f,t:subprocess.run([sys.executable,str(H/'table.py'),str(f),t],capture_output=True,text=True,check=True).stdout
rd=lambda f:[json.loads(l) for l in open(f) if l.strip()]
A=rd(S/'after.jsonl');P=lambda w,R=A:''.join(r['places'] for r in R if r['who']==w)
pc=lambda s,c:round(100*sum(x in c for x in s)/len(s),1)
def noa(f):
    R=rd(S/f);return ', '.join(f"{w}: {' '.join(r['places'] for r in R if r['who']==w)}" for w in ['nothing','two'])
feel0,feel1=(S/'f0').read_text(),(S/'f1').read_text();cut=lambda t:'\n'.join(l for l in t.split('\n') if not l.strip().endswith(' s') or '|' in l)
(H/'TABLE.md').write_text(f"""# FEEL, measured (phone buttons, fixed steps, no pictures drawn; tools robots.cjs, city-robots.cjs, drive-feel.cjs, feel-touch.cjs)
Robots do not stand for people: poor .5 s, middling .25 s, good .15 s reaction, buttons pressed or not pressed, nothing between.

## Why nothing won: one cause at a time, in the old build (nord, grand, pana, synt; 3 races each)
| switched | places | reading |
|---|---|---|
| nothing changed | see below, 1st to 7th | the fault |
| only the steering help off | {noa('noassist.jsonl')} | **the cause**: the help held the lane, took the bend AND lifted and braked before it (9.8 s of braking a race) |
| only the waiting of the rivals off | {noa('norubber.jsonl')} | adds to it, is not the cause |
Two more gave the win away: the tank filled by itself (20 to 30 points of it in ten seconds) and a wall touched flat cost almost nothing.

{tab(S/'base.jsonl','BEFORE, 4 races each at 60 and at 17 pictures a second')}
{tab(S/'after.jsonl','AFTER, 10 races each at 60 and 10 at 17 pictures a second')}
A race not finished 40 s after the first is over (rule of the game), so "s behind" of the first four robots is cut at that.

## City race, final code, 2 races each, 5 cars
nothing 5 5, two boosts 5 5, gas only 5 5, random 5 5 (0, 1, 26 to 79 and 36 to 48 % of the way when it ends); the same in 3 races each one version earlier. Rivals waited up to 70 % and took the player's own average as their speed: removed. Middling robot 5 5, not finished: it hangs on house corners 17 times a race, so whether a middling person comes 2nd to 4th is NOT known; the good one won 3 of 3 one version earlier.

{cut(feel0)}
{cut(feel1)}
""",encoding='utf8')
L={"slug":"overdrive-race","measured":"robots.cjs, 12 tracks, 20 races a robot and track, phone buttons","random":{w:{"races":len(P(w)),"won_pct":pc(P(w),'1'),"last_pct":pc(P(w),'8')} for w in ['nothing','two','gas','random']},"drivers":{w:{"races":len(P(w)),"mean_place":round(sum(map(int,P(w)))/len(P(w)),2),"won_pct":pc(P(w),'1'),"in_goal_pct":pc(P(w),g),"goal":g[0]+' to '+g[-1]} for w,g in [('poor','5678'),('middling','2345'),('good','1')]},"city":{"nothing":"55555","two":"55555","gas":"55555","random":"55555","of":5},
"eye":{"camera_m":"7.3 to 9","jumps":"not counted; the camera is one spring behind the car, cuts only after a crash scene","measured":"strips only"},"next":{"first_race":"BRAKE lights up and a line says HOLD BRAKE + arrow before a hard bend until 8 slides are driven; LET GO = BOOST; TAP BOOST; an empty tank says why","right":"not asked of a newcomer"},"missing":{"finger_checks":"feel-touch.cjs 10 of 10","errors":0}}
json.dump(L,open(H/'laws.json','w'),indent=1)
print(json.dumps(L['random']),json.dumps(L['drivers']))
