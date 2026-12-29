# Garage of the flight, ?shot=1&shots=2, 29 Dec: does each card do what it says? (`qa/garage-truth.cjs`, robot, same dice, top level against none)
Before this work: Hull Plating level 1 made the hull SMALLER (6 instead of 7 in stage 3), both Neon Interest cards paid nothing (the short game has no pit stop), the rear gun hit nothing (nobody comes from behind), the fourth pair of the fan and mines four and five never came, the echo drone did not follow closer, the shell at 10 was not fatter. All others already did what they say in numbers, most of them unseen.
Last column = share of the picture that differs with and without the card at one moment. Below about .3 % there is nothing in the street: the game now says it in words once, in the first flight after a card is bought or raised (row marked "word").

## Perks
| card | text | measured | without | with | as the text says | seen in the picture % |
|---|---|---|---|---|---|---|
| Power Core (dmg 12) | +96% shot damage (a hit above 2x counts half) | damage of a shot | 1.5 | 3.41 | yes | 2.77 |
| Rapid Coil (rof 12) | +30% double shots | shots in 20 s | 912 | 1164 | yes | 7.98 |
| Shield Plating (shd 5) | Start with 5 shields | shields at the start | 0 | 5 | yes | 10.37 |
| Hull Plating (hul 5) | +5 max hull | hull at the start | 7 | 12 | yes | 0.27 (word) |
| Dash Capacitor (dsh 5) | 4 dash charges, a charge back every 2.9 s | dash charges / seconds for one | 3 / 4.1 | 4 / 3 | yes | 0.05 (word) |
| Magnet Coil (mag 10) | +200% pickup range | a pick-up comes from (units) | 140 | 420 | yes | 1.17 |
| Combo Keeper (ckp 10) | Tier lasts +20 beats | beats a tier lasts | 9 | 29 | yes | 0.02 (word) |
| Power Amp (pwd 10) | SLOW, MAGNET and TEMPO power-ups last +100% | seconds SLOW lasts | 21.3 | 42.7 | yes | 26.79 |
| Critical Core (crt 12) | 30% shots hit up to 3x (above 2x counts half) | heavy hits, % of my shots | 0 | 30.5 | yes | 2.49 |
| Wingman Drone (drn 3) | 3 drones fire with you | drone shots in 20 s | 0 | 180 | yes | 1.81 |
| Revive Token (rev 5) | Return from 5 deaths per run | deaths I come back from | 0 | 5 | yes | 40.91 |
| Neon Mining (nmn 12) | +60% Neon from kills | Neon for 20 drones | 0.5 | 0.8 | yes | 0.86 |
| Time Dilator (tdl 6) | On-beat dash slows time 2.2 s | seconds the street is slow after a dash on the beat | 0 | 2.2 | yes | 33.62 |
| Piercing Rounds (prc 5) | Shots pierce 5 enemies | foes one shot goes through, of 6 in a row | 1 | 5 | yes | 2.81 |
| Neon Interest (nint 8) | A won stage pays 16% on the Neon you hold | Neon added to 40 when a stage is won | 0 | 7 | yes | 0 (word) |
| Side Mounts (sdc 4) | 4 pairs of wing cannons from the start | wing shots in 20 s | 0 | 976 | yes | 1.18 |
| Wing Cannons kit (kit_sc 3) | Start with side cannons (level 3) | wing shots in 20 s | 0 | 732 | yes | 0.8 |
| Rear Guard kit (kit_rg 3) | A tail gun fires at foes beside your line (level 3) | seconds to break a turret beside my line | 30 | 3.07 | yes | 1.61 |
| Piercer kit (kit_pc 4) | Start with piercing shots (level 4) | foes one shot goes through, of 6 in a row | 1 | 4 | yes | 2.18 |
| Arc Chain kit (kit_cl 3) | Start with chain lightning (level 3) | foes hit when one falls on the beat | 1 | 5 | yes | 0.91 |
| Chrono Dash kit (kit_bt 3) | Start with beat-dash bullet time (level 3) | seconds the street is slow after a dash on the beat | 0 | 1.3 | yes | 33.28 |
| Ricochet kit (kit_rc 3) | Start with bouncing shots (level 3) | bounces in 20 s | 0 | 154 | yes | 1.12 |
| Aegis kit (kit_as 3) | Start with auto-shields (level 3) | shields that come when the hull is at 1 | 0 | 1 | yes | 10.1 |
| Orbit Guns kit (kit_bd 3) | Start with orbiting guns (level 3) | shots of the orbiting guns in 20 s | 0 | 93 | yes | 2.3 |
| Seeker Shots kit (kit_hm 4) | Start with homing shots (level 4) | seconds to break a turret beside my line | 30 | 3.17 | yes | 1.75 |
| Score Magnet kit (kit_sm 3) | Start with a score magnet (level 3) | a gem comes from (units) / pays | 140 / 55 | 500 / 156 | yes | 0.03 (word) |
| Neon Interest kit (kit_ni 3) | The Neon you hold earns interest (level 3) | Neon added to 40 when a stage is won | 0 | 5 | yes | 0.01 (word) |
| Second Wind kit (kit_wn 1) | Start with Second Wind | deaths I come back from | 0 | 1 | yes | 41.04 |
| Overdrive Core kit (kit_og 1) | Start with Overdrive | shots in the 4 s after the gauge is full | 192 | 330 | yes | 1.95 |
| Shield Regen (rgn 6) | A shield every 24 s | seconds until a shield is there (60 = none) | 60 | 23.9 | yes | 52.38 |
| EMP Cell kit (kit_ec 1) | Start with an extra EMP | EMP charges at the start | 2 | 3 | yes | 0.1 (word) |
| Heat Sink (hsk 5) | Shots build 50% less heat | heat after 5 s of fire | 35.2 | 9.2 | yes | 0.42 |
| Glass Core (glc 3) | +42% shot damage | damage of a shot | 1.5 | 2.13 | yes | 1.24 |
| Greedy Pilot (grd 4) | +40% Neon from kills | Neon for 20 drones | 0.5 | 0.7 | yes | 0.71 |
| Lead Plating (ldp 3) | Start with +3 shields | shields at the start | 0 | 3 | yes | 10.49 |
| Beat Addict (bea 3) | On-beat window +30 ms | ms round the beat that count | 0 | 30 | yes | 0.91 |
| Fortune kit (kit_lk 3) | Start with lucky drops (level 3) | gems / hull repairs from 150 fallen foes | 187 / 5 | 234 / 18 | yes | 0.34 |

## Weapons (levels 3, 6 and 10, each against the milestone before)
| weapon | level | text | measured | before | now | as the text says | picture that changes %, largest of three moments |
|---|---|---|---|---|---|---|---|
| PULSE SPREAD | 3 | Fan opens wider | steepest shot | 0.469 | 0.489 | yes | 6.49 |
| PULSE SPREAD | 6 | A third pair of shots | shots a volley | 8 | 12 | yes | 2.34 |
| PULSE SPREAD | 10 | A fourth pair of shots | shots a volley | 12 | 16 | yes | 2.46 |
| LASER LANCE | 3 | The beam thickens | thickness | 3.5 | 4 | yes | 0.48 |
| LASER LANCE | 6 | Fires 2 shots in 3 | shots in 12 s | 46 | 61 | yes | 6.47 |
| LASER LANCE | 10 | Fires on every shot | shots in 12 s | 61 | 91 | yes | 3.52 |
| HOMING SWARM | 3 | Missiles home harder | turning | 3 | 3.8 | yes | 0.98 |
| HOMING SWARM | 6 | Two missiles per volley | shots in 12 s | 93 | 189 | yes | 1.54 |
| HOMING SWARM | 10 | Faster, harder missiles | damage of a shot | 0.429 | 0.516 | yes | 2.24 |
| BEAT CANNON | 3 | Shell pierces 1 foe | foes it goes through | 0 | 1 | yes | 0.37 |
| BEAT CANNON | 6 | Pierces 2, side shells | foes it goes through | 1 | 2 | yes | 1.39 |
| BEAT CANNON | 10 | Pierces 3, fatter shell | width | 8 | 11 | yes | 1.98 |
| ARC CHAIN | 3 | Lightning reaches further | reach | 532 | 556 | yes | 0.64 |
| ARC CHAIN | 6 | A third target | targets | 2 | 3 | yes | 1.55 |
| ARC CHAIN | 10 | A fourth target | targets | 3 | 4 | yes | 6.02 |
| ORBIT BLADES | 3 | A third blade | blades | 2 | 3 | yes | 9.18 |
| ORBIT BLADES | 6 | Blades spin wider | way round | 69.505 | 76.54 | yes | 7.15 |
| ORBIT BLADES | 10 | A fourth blade | blades | 3 | 4 | yes | 14.29 |
| RICOCHET DISC | 3 | The disc hits harder | damage of a shot | 1.425 | 1.621 | yes | 1.07 |
| RICOCHET DISC | 6 | Twin discs | shots in 12 s | 47 | 94 | yes | 5.1 |
| RICOCHET DISC | 10 | A third bounce | bounces | 2 | 3 | yes | 3.29 |
| MINE LAYER | 3 | A bigger blast | blast | 65 | 71 | yes | 0.66 |
| MINE LAYER | 6 | Five mines out at once | mines out | 3 | 5 | yes | 5.96 |
| MINE LAYER | 10 | Biggest blast, harder hit | blast | 80 | 92 | yes | 3.48 |
| FROST BEAM | 3 | Beam pierces 3 foes | foes it goes through | 1 | 2 | yes | 4.57 |
| FROST BEAM | 6 | Pierces 4, freezes longer | foes it goes through | 2 | 3 | yes | 1.61 |
| FROST BEAM | 10 | Twin side beams | shots in 12 s | 46 | 138 | yes | 6.16 |
| FLAME ARC | 3 | Flames reach further | reach | 244 | 262 | yes | 1.72 |
| FLAME ARC | 6 | A wider cone | half angle | 0.545 | 0.65 | yes | 2.29 |
| FLAME ARC | 10 | Longest reach, burns hotter | reach | 274 | 304 | yes | 3.53 |
| PLASMA WAVE | 3 | The wave grows wider | width | 29 | 35 | yes | 3.44 |
| PLASMA WAVE | 6 | Eats more enemy bullets | shots it eats | 5 | 11 | yes | 4.75 |
| PLASMA WAVE | 10 | Fires every other beat | shots in 12 s | 32 | 48 | yes | 11.41 |
| SHRAPNEL SHELL | 3 | Bursts into 5 fragments | fragments | 4 | 5 | yes | 2.62 |
| SHRAPNEL SHELL | 6 | 7 fragments | fragments | 5 | 7 | yes | 5.05 |
| SHRAPNEL SHELL | 10 | 10 fragments, wide cone | fragments | 7 | 10 | yes | 7.9 |
| ECHO DRONE | 3 | The echo follows closer | units behind my wing | 9.6 | 5.2 | yes | 4.63 |
| ECHO DRONE | 6 | Two echo shots | shots in 12 s | 46 | 92 | yes | 2.23 |
| ECHO DRONE | 10 | Echoes hit harder | damage of a shot | 0.504 | 0.608 | yes | 2.76 |
| GRAVITY WELL | 3 | The pull reaches further | pull | 128 | 158 | yes | 2.3 |
| GRAVITY WELL | 6 | Two wells at once | wells out | 1 | 2 | yes | 7.94 |
| GRAVITY WELL | 10 | Pulls harder, wider burst | pull | 182 | 214 | yes | 11.67 |
| RAIL SNIPER | 3 | A wider rail lane | lane | 10.6 | 11.8 | yes | not comparable: another moment of the flight |
| RAIL SNIPER | 6 | Charges in 2 beats | beams in 12 s | 6 | 9 | yes | not comparable: another moment of the flight |
| RAIL SNIPER | 10 | Fully charged: huge hit | s to break a gunship | 1.64 | 1.3 | yes | not comparable: another moment of the flight |
| STORM CELL | 3 | The field grows | field | 74 | 92 | yes | 0.98 |
| STORM CELL | 6 | Two fields at once | fields out | 1 | 2 | yes | 7.49 |
| STORM CELL | 10 | Longest reach | field | 104 | 120 | yes | 3.11 |

What each weapon does in seconds to a drone, a turret and a gunship: `TABLE-guns.md` (rules of that time; the mines are stronger now from level 6 on).
