# Game look and feel: playbook, wiki, skills and code
Made to be dropped into any other project. Collected in December 2026 while building about 40 browser games.

| Folder | What it is | Use it for |
|---|---|---|
| `PLAYBOOK.md` | the short way: how to plan, build, check and hand over | read this first, 10 minutes |
| `wiki/` | the full knowledge, one page a topic. Start: `wiki/START.md` | look things up; opens in Obsidian |
| `skills/` | the same knowledge as skills for Claude Code | the AI reads them by itself |
| `code/` | working examples in plain JavaScript and shader code | take over, do not write again |
| `pictures/` | before and after from our own games | show what is meant |

## In a new project
**Claude Code:** copy the folders inside `skills/` to `.claude/skills/` of the new project (or to `~/.claude/skills/` for all projects). Then ask as usual, for example: "Make this racing game look like a wet night street, use the film-look skill, first one still picture."
Add these lines to the project's `CLAUDE.md`:
```
- Before any look, light, material or movement work: load the skill film-look.
- One technique per step, named, with the exact place. Never "make it realistic".
- First one still picture, then the grey movement film, then weight, then the full look.
- Look at the result on a real phone before building more on top.
```
**Another AI or a chat:** give it `PLAYBOOK.md` and the one page of `wiki/` that fits the job. Not everything at once.
**Obsidian:** "Open folder as vault", choose `wiki/`.

## What you should know
- **The YouTube shorts:** only titles, descriptions and preview pictures could be read, not the films themselves. What we saw there and what is our own reading is marked in `wiki/3d-look/12-words.md`. The links are in `wiki/sources/README.md`. Their pictures are not in this package, they belong to their makers.
- **Your own films:** `code/scripts/watch-video.py film.mp4` turns any film into words with times and picture sheets an AI can read. Needs ffmpeg and `pip install faster-whisper pillow`.
- **Prompt guides of others** are told in our own words, with links to the originals.
- **The taxi chase example** (cab-9-chase) is under the MIT licence. If you use `motion.js`, `materials.glsl` or code built on them, keep the licence file and name it in your credits.
- **Speeds** in the wiki were nearly all measured on a computer without a graphics card. Compare them with each other, do not trust them as real numbers.
- Pages say "the owner", "our games" and name games such as Overdrive or Nightrun: these are the cases the rules come from. Words without a link that name a file point to the first project and are not in here.
- "Idea, not tried" means exactly that.
