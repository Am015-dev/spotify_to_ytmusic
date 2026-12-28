1. Cause of the missing 3D view: the screenshot replaced each canvas by a picture without its id (#road3d), and start menus or `<base>` addresses lost more.
2. Now: canvas, img and video are copied in the same frame and drawn directly; the page is drawn under and over them; Safari also sends canvases alone and page alone.
3. Proof (scripts/bugtool-shot-test.js, 402x874 at 3): mean difference of 255 is Redline 5.8, Nightrun 6.7, Pancake Derby 4.0; sent 1000 wide, 350 to 415 KB.
4. NOT verified on WebKit (not installed here; Chromium with an iPhone user agent): shadow blocks and the few-point shift need one note from the owner's phone.
5. The local app now serves today's tool also on built pages that carry an older copy; restart devserve.py. Games rebuilt later carry it themselves.
