// The seven faces for buttons and cards, taken from the real figures: node tools/bake.js -> art/face-0..6.webp (needs python3 with Pillow for the small files)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), cp = require('child_process'), D = path.join(__dirname, '..');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); p.on('pageerror', e => console.log(e.message)); await p.setContent('<canvas id="c"></canvas>');
  await p.evaluate(() => { window.PD_ART = []; }); for (const f of ['look/vendor/three.min.js', 'look/food.js', 'src/words.js', 'look/racers.js']) await p.addScriptTag({ content: fs.readFileSync(path.join(D, f), 'utf8') });
  const L = await p.evaluate(() => { const T = THREE, N = 320, r = new T.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(N, N); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.1; PD.food({}); PDW.RACER.forEach(o => Object.assign(PD.WHO[o.fig], o.skin || {}));
    const s = new T.Scene(); s.environment = PD.env(r); s.add(PD.sun(4, 512), new T.HemisphereLight('#dcecff', '#ffcf9a', .7)); const C = new PD.Cast(s), cam = new T.PerspectiveCamera(20, 1, 1, 40); cam.position.set(0, 4.6, 5.2); cam.lookAt(0, .13, 0);
    return PDW.RACER.map(o => { C.begin(); C.pose(o.fig, { x: 0, y: .1, z: 0, ground: -.55, flat: 0, load: 0, ride: 0, s: 1.15, look: [0, .3], mood: 'smile', arms: 'hang' }); C.end(); r.render(s, cam); return document.getElementById('c').toDataURL('image/png'); }); });
  L.forEach((u, i) => { const t = path.join(D, 'art', 'face-' + i + '.png'); fs.writeFileSync(t, Buffer.from(u.split(',')[1], 'base64')); cp.execFileSync('python3', ['-c', 'import sys;from PIL import Image;im=Image.open(sys.argv[1]);b=im.getbbox();s=max(b[2]-b[0],b[3]-b[1])+8;o=Image.new("RGBA",(s,s));o.paste(im.crop(b),((s-(b[2]-b[0]))//2,(s-(b[3]-b[1]))//2));o.resize((176,176),Image.LANCZOS).save(sys.argv[1][:-3]+"webp",quality=84)', t]); fs.unlinkSync(t); });
  await b.close();
})();
