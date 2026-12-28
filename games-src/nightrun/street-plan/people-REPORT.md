# PEOPLE: who am I, who is an enemy, what is about to hit me, what did my press do (28 Dec)
Look at it: `?street=new` (3D look and classic). `&people=0` = the new street with the old people, to compare.
Pictures: `people-all.jpg` (me beside all enemy types; left before, right after; below as black shapes), `people-six.jpg` (six actions; jump, guard, shot in 3D, dash, knife, bomb in classic), `people-phone.jpg` (402x670).
Files: `parts/street/people-new.js`; hook lines in `purefoot.js`, one line in `build.py`; tests `qa/people-shots.js`, `qa/people-same-rules.js`.

## What one sees now
- **Me = gold** (jacket, line, ring on the floor, shots, shield). **Enemy = red** (line, lights, shots, the floor he is about to hit). Yellow stars over a head = helpless.
- **Shapes:** the knife man lurks low, the gunman holds his pistol up. All nine shapes differ; the heavy and the boss differ only in size.
- **Shadow** on the ground under everybody, also in the air. The jump is drawn lower, so the head stays under the hearts panel.
- **Shots:** mine a long thin gold needle, theirs a big round red ball.
- **Warnings:** red "!", the raised fist, and the strip of floor that will be hit, filling up. Times are the game's own: knife man .75 s, gunman .5, heavy .8, shield man .8, sword man .5, dog .6, fire man .6, boss 1.0 to 1.1.
- **Answers:** dust, after-images, shield and burst, moon and star, thrown bomb, enemy pushed back or lying down for 1.7 s without his red line.

## Seven strangers (the knife was shown twice), one strip each, told nothing (word for word)
Question to all: which figure is the player and how do you know; which action; what was it good for; what is unclear. All seven found me and the enemy.
| Strip | Action named | Use named |
|---|---|---|
| jump | yes | yes |
| dash | yes | yes |
| guard | yes | yes |
| **knife** | **no: "punching", twice** | yes |
| shot | yes | yes |
| bomb | yes | yes |

- **Jump:** "1. The hooded figure in the brown jacket: gold outline and a ring underfoot. 2. Jumps (dodges). 3. Cleared a robot dog charging along the red arrow lane. The dog passed beneath and behind them, and they landed apparently unhurt. The stars might mean a reward. 4. Stars are ambiguous: they could mean "stunned", and they sit between player and dog, so whose are they? The dog seems to slide behind the player, so depth is muddy. No score or text confirms success."
- **Dash:** "1. The brown hooded person on the yellow ring: the ring marks who you control, and the red outline marks the brute as an enemy. 2. Dash dodge. 3. It slipped past the brute's punch to the other side, apparently unhurt, after the "!" warning. 4. The red arrow strip reads as the attack's path or direction, but isn't obvious. In the dash frames figures overlap messily, so passing through versus taking a hit is ambiguous. The last frame cuts the enemy off at the edge."
- **Guard:** "1. The hooded/brown-jacket figure on the left: yellow ring underfoot, and the red-outlined armoured one gets the warning triangle, so it reads as the enemy. 2. Blocks/parries. 3. A shield appears, takes the hit with a burst, and stars circle above the enemy: apparently stunned. 4. Stars fade into a plain standing pose, so any reward is unclear. The player barely moves; the shield looks like a pasted crescent. The figures overlap, and hair/hood changes between frames. No visible damage or score."
- **Knife:** "1. The hooded man in orange: yellow outline and ring underfoot, while the other figure has a red outline. 2. Punching. 3. He beat the knife-wielding enemy, who ends up lying on the ground. 4. In frame 1 the enemy crouches half-hidden behind the player. The white arrows and swooping arcs could be the enemy's knife swing or my punch. It's unclear if I was hit. Frame 4 looks like nothing changed after the big impact, and the fall itself isn't shown."
- **Knife, second stranger, with a big painted blade:** "1. The hooded figure in the orange-brown jacket: yellow ring underfoot, and the others are outlined red like enemies. 2. Punches (melee attack). 3. It beat the grey enemy, who ends up lying flat on the ground. 4. A big knife-like blade floats sideways over the fist and enemy; unclear whose it is, or whether it's a weapon or an icon. The enemy flips between crouching and standing, hidden behind the player at times. Little sense of damage or reward."
- **Shot:** "1. The left figure in the brown-orange hood: yellow outline, ring at the feet, never moves away. 2. Shoots (a pistol). 3. The red enemy gets hit and ends up lying dead in the last picture. 4. Unclear: the sparks burst in mid-air short of the enemy, so hit or block? The enemy turns pale. The bullet looks like a knife, and in the last picture it flies although the hero's gun is lowered. The enemy seems to float or slide."
- **Bomb:** "1. The hooded figure in the yellow jacket: gold outline, ring under the feet, unlike the red-outlined enemies. 2. Throws a grenade (bomb). 3. It exploded among both knife-carrying enemies; both end up lying down, apparently defeated. 4. The bomb looks like a flat black disc with a gold ring, like an icon, and hovers rather than arcs. The blast appears suddenly. The player snaps upright mid-explosion. Fallen bodies keep red outlines, so they may still seem active. No score or reward shows."

**Changed after their answers, not shown to a stranger again:** the hit star sits on the enemy, the fallen are grey, the painted blade is gone. The strangers saw the strips before WORLD's street was joined (only the second knife stranger saw it); the sheets here show both together.

## For WAY: actions without a use today (I changed no rule)
- **Jump and guard:** the enemies that ask for them are switched off. The street has only knife man, gunman, heavy and boss. Proposal: the dog (`morefoes`) for jump, the shield man (`shieldfoe`) for guard, one at a time.
- **Bug to fix first:** with `shieldfoe=1` guard is dead. `streetfoe.js` stores its log in `S.gd`, the name `streetguard.js` uses for the guard itself. One of them needs another name.
- **Knife:** his drawings are two punches and a kick. Proposal: call the button PUNCH, or ask the owner for knife drawings.
- **Knife reach:** it hits up to about 32 units, but figures are drawn 1.9 times larger, so at 60 units they nearly touch and he misses. Proposal: `reach=0` (62 units, already there), then measure the balance.

## Checked
- 40 s of play with the same dice end the same with new and old people. The new people exist only with the switch.
- Pictures looked at: 1100x620 in both looks; 402x670 in classic only.

## Not checked, still weak
- Speed on a real phone or graphics card. In software one classic picture takes 18 instead of 15 ms, first-time colouring of the sheets included.
- The boss duel's own warnings in play; the phone in the 3D look.
- The bomb still looks a little like an icon, and very close figures still overlap.
