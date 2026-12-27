# Tidewake: 3D is the normal look on phone and laptop (switch: DEFAULT_3D in game/look3d.js)
- Repaired: course arrows are flat, full triangles; start squares have the flat chart's gold frame; the red cross for my other turns is half as large again.
- Lighter: 18,200 triangles (was 37,800), 24 draw calls (was 27). At equal sharpness, drawn by the processor: phone 55 ms a picture (was 76), laptop 122 (was 165). A phone starts at sharpness 1.5 instead of 2.
- Draws at rest: 0. After a touch the sea drifts slowly, at most 20 pictures a second, and stands still after 18.5 s; without a touch it stops about 2 s after the last movement. A touch, the mouse or a rival's move wakes it. The hidden flat chart is no longer repainted.
- Ways in and out: look3d-ways.js tidewake, all 11 pass (journey added). sea3d-test.js ok; sea3d-play.js ok (a game by taps to its end, phone and laptop); guard ok.
- Scenarios, flat: 9 of 14; the 5 fails (menu font, width of Hint and Menu on the laptop) are the same without this change. In 3D 7 of 14: the same kinds, and tw-board / tw-art run out of time in processor drawing, before this change too.
- Not done: never run on a real phone or graphics chip. The laptop is still slow without a chip, but then the flat chart is shown. There was no REPORT-2.md at the start.
- Pictures (left before, right now): finish-phone.jpg, finish-laptop.jpg. Not published: the built page and models/sea3d.js come with the next deploy.
