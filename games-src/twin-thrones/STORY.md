# Twin Thrones: story

The story of the journey stands in `JOURNEY.md` (question, truth, people, stops) and its words in `journey-story.json` (format: `shell/CAMPAIGN.md` 6).
`campaign.json` has the 20 stops (rule, rival, goal, crowns), the one-line flavour of a quick game (`quick.intro`) and the texts of the coached first game (`prologue`).
Read it all: `twin-thrones.html?story=all`; one moment: `?story=c4:before`, `?story=c10:won:big`. Check the words: `node journey-words-test.js`.
Pictures: `node journey-shots.js <dir>`, `node story-shots.js <dir> c7:before:2`, joined by `python3 journey-sheet.py <dir> <names>`.
