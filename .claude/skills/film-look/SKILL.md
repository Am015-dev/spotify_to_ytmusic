---
name: film-look
description: Use for any film-quality or advanced 3D look in our games (night, rain, neon, rust, glass, real light, weight in movement, sparks, great moments), before writing a brief, a prompt, a shader, a model by code or an animation. A wiki made from a complete reading of the owner's example (a path traced taxi chase, all by code) plus working browser code for movement and materials.
---
# Film look: the knowledge base (owner, 28 Dec: "look in more detail and make a full playbook and wiki of this so we can use this as knowledge")
Example: github.com/ezjones/cab-9-chase (MIT, 2026 Ez Jones): 37.5 s of film, about 2,200 dense lines, no models, no textures, no engine. Every source file was read for this wiki on 28 Dec 2026 (some very long lines only in part).

**Read only what your job needs:**
| Your job | Page |
|---|---|
| Plan the work, talk with the owner, gates | `wiki/1-method.md` and `games-src/PROMPTS-FILM-LOOK.md` (the prompts word for word) |
| Move things: weight, hits, chases, landing | `wiki/2-movement.md` + `code/motion.js` |
| Build things by code: houses, vehicles, figures, clutter | `wiki/3-models.md` |
| Surfaces: rust, wet road, windows, neon, screens | `wiki/4-materials.md` + `code/materials.glsl` |
| Light, fog, mirrors, night mood | `wiki/5-light.md` |
| Rain, sparks, bloom, film colours, camera, shake | `wiki/6-finish-and-camera.md` |
| Bring it into a page: speed, phone, still board | `wiki/7-in-our-games.md` |
| Check yourself before drawing; long renders | `wiki/8-checks.md` |
| Where is what in the example | `wiki/9-index.md` |
| **What our own trials taught us, where we are still behind the example** (read before every job) | `wiki/10-what-we-learned.md` |
| **Our own code to take over**, by need | `wiki/11-our-code.md` |
| **Words that work instead of "realistic"**, the order of steps, the ladder | `wiki/12-words.md` |
| **Step by step prompts that work** (street, jet, a whole game), what each step asks for in detail | `wiki/13-step-prompts.md` |
| **Speed in a big world** and what makes a city feel alive (study of the big open world game of 2026) | `wiki/14-open-world-frames.md` |
| **From flat to real in twelve passes**: order, start values, checks, what to give up first | `wiki/17-twelve-passes.md` |
| **How realistic 3D is made by code only** (plates, wear, light, browser numbers, the work loop) | `wiki/18-code-only.md` |
| **Fixed references and the rule against loops** (read before any look job) | `wiki/19-references.md` |
| **Give and take notes on a draft**; smoke and fire, size, swarms, cuts (space battle of the same maker) | `wiki/16-directing.md` |

**The eight rules that hold for every job**
1. One picture first. Nothing else is built before the owner's yes.
2. Everything is a function of time: same moment, same picture, always.
3. One list for each hit: movement, sparks, light, sound and words read the same row.
4. Dirt, layers and difference, never flat colours; and ONE hero that is warmer and sharper than the rest.
5. It is a game: the camera stands still in play, spaces and numbers can be read at 402x724, nothing is drawn at rest, reduced motion gets stills, less than three flashes a second.
6. The picture is round 1 of 4. After it come the grey film with numbers, then weight, then the full film: a job that stops at a beautiful still is a quarter done.
7. Every press of the player is SEEN within a tenth of a second at phone size; a new effect is never weaker than the old one.
8. The look changes no rule: same dice with and without it, numbers compared, test handed in.
Demo of the code: serve `code/` and open `demo.html` (wet street, neon, rooms, worn paint; `?n=` = pictures added up). `node code/motion.js` tests the movement part. If you use the code in a game, keep its first comment and add the credit line of `code/LICENSE-cab-9-chase` to the game's credits.
The pages live in `knowledge/3d-look/` (this skill's `wiki` points there; the start of all knowledge is `knowledge/START.md`). Found something new? Add it to the page it belongs to, with date and number, instead of a new file.
