"""post.py: linear pictures -> what the page shows (haze and lens glow added in light, then the film curve)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np
def load(p):
    i = bpy.data.images.load(p, check_existing=False); w, h = i.size; a = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(a); bpy.data.images.remove(i); return a.reshape(h, w, 4)[::-1].copy()
def curve(a, out):   # AgX, as in the scene
    sc = bpy.context.scene; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGB'
    h, w = a.shape[:2]; i = bpy.data.images.new('o', w, h, float_buffer=True); i.pixels.foreach_set(np.ascontiguousarray(a[::-1], np.float32).ravel()); i.save_render(out, scene=sc); lift(out); bpy.data.images.remove(i)
def blur(a, s):
    from PIL import Image, ImageFilter
    k = max(1, int(s / 3)); h, w = a.shape[:2]; b = np.stack([np.asarray(Image.fromarray(a[..., c]).resize((w // k, h // k), Image.BOX).filter(ImageFilter.GaussianBlur(s / k)).resize((w, h), Image.BICUBIC)) if False else np.asarray(_g(Image.fromarray(a[..., c]).resize((w // k, h // k), Image.BOX), s / k).resize((w, h), Image.BICUBIC)) for c in range(3)], 2); return b
def _g(im, s):   # float gaussian
    from PIL import Image
    a = np.asarray(im); r = int(s * 3) + 1; k = np.exp(-.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum()
    for ax in (0, 1): p = [(0, 0), (0, 0)]; p[ax] = (r, r); a = np.apply_along_axis(lambda v: np.convolve(v, k, 'valid'), ax, np.pad(a, p, 'edge'))
    return Image.fromarray(a.astype(np.float32))
def glowmap(lin, hz):
    from PIL import Image
    h, w = lin.shape[:2]; H = np.stack([np.asarray(Image.fromarray(hz[..., c]).resize((w, h), Image.BICUBIC)) for c in range(3)], 2); hot = np.clip(lin[..., :3], 0, 30) * (lin[..., :3].max(2, keepdims=True) > 1.6); return .38 * np.maximum(H, 0) + .030 * blur(hot, w / 130 if w > h else w / 60) + .020 * blur(hot, w / 32 if w > h else w / 16)
def vig(w, h): y, x = np.mgrid[0:h, 0:w]; return (1 - .30 * (((x / w - .5) ** 2 + (y / h - .5) ** 2) / .5) ** 1.1)[..., None]

def lift(p):   # the same small push for phones on set, front, figures and film, so that they stay one picture
    from PIL import Image
    im = Image.open(p); t = [int(255 * (i / 255) ** .86 + .5) for i in range(256)]; im = im.point(t * 3 + (list(range(256)) if im.mode == 'RGBA' else [])); return im.save(p)
