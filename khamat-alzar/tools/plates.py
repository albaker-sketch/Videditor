"""يفصل النبتة إلى ساق وأوراق مفرودة، ويقص الأرزة والحقل، ويجهّز السماء.
plates.py <plates_dir> <film_dir>"""
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as ni
P, F = sys.argv[1], sys.argv[2]
OUT = F + "/public/real/"
import os; os.makedirs(OUT, exist_ok=True)
load = lambda n: np.asarray(Image.open(f"{P}/{n}.png").convert("RGB")).astype(np.float32)
clip = np.clip

def matte(im, lo, hi, fill=True):
    m = im.min(2)
    a = clip((hi - m) / (hi - lo), 0, 1)
    if fill:
        solid = ni.binary_fill_holes(a > .5)
        lab, n = ni.label(solid & (a < .5))
        if n:
            sz = ni.sum(np.ones_like(lab), lab, range(1, n + 1))
            keep = np.isin(lab, [i + 1 for i, s in enumerate(sz) if s < fill])
            a = np.maximum(a, ni.gaussian_filter(keep.astype(np.float32), .8) * keep)
    fg = (im - (1 - a[..., None]) * 253) / np.maximum(a[..., None], .06)
    return clip(fg, 0, 255), a

def bleed(rgb, a, n=6):
    """يمد ألوان الداخل للحواف حتى لا تظهر حافة بيضاء"""
    w = (a > .92).astype(np.float32); acc = rgb * w[..., None]
    b = np.stack([ni.gaussian_filter(acc[..., i], n) for i in range(3)], 2) / np.maximum(ni.gaussian_filter(w, n), 1e-4)[..., None]
    k = clip((a - .55) / .4, 0, 1)[..., None]
    ok = (ni.gaussian_filter(w, n) > 1e-3)[..., None]
    return np.where(ok, rgb * k + b * (1 - k), rgb)

def save(name, rgb, a, scale=1, q=90):
    im = Image.fromarray(np.dstack([rgb, a * 255]).clip(0, 255).astype(np.uint8), "RGBA")
    if scale != 1: im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    im.save(OUT + name + ".webp", quality=q, method=5, exact=True); print(name, im.size, os.path.getsize(OUT + name + ".webp") // 1024, "KB")

def plant():
    im = load("plant"); rgb, a = matte(im, 165, 246, 4000)
    lab, n = ni.label(a > .3); big = np.argmax(ni.sum(a, lab, range(1, n + 1))) + 1
    a = a * ni.binary_dilation(lab == big, iterations=3); rgb = bleed(rgb, a)
    H, W = a.shape; ys = np.where(a.max(1) > .5)[0]; y0, y1 = ys[0], ys[-1]
    # محور الساق: أسفل النبتة ثم تتبّع لأعلى
    solid = a > .5; x = np.where(solid[y1 - 60])[0].mean(); cx = np.zeros(H); hw = np.zeros(H)
    for y in range(y1, y0 - 1, -1):
        row = solid[y]; xi = int(round(x))
        L = xi; R = xi
        while L > 0 and row[L - 1] and xi - L < 21: L -= 1
        while R < W - 1 and row[R + 1] and R - xi < 21: R += 1
        if R - L > 4 and R - L < 34: x = .97 * x + .03 * (L + R) / 2
        cx[y] = x; hw[y] = min(21, (R - L) / 2 + 1)
    top = y0 + int(.245 * (y1 - y0))          # فوقها البرعم كله ضمن شريط الساق
    X = np.arange(W)[None] - cx[:, None]; Y = np.arange(H)[:, None]
    shoot = ndi = None
    band = np.abs(X) < 17
    leafm = (a > .12) & ~band
    lab, n = ni.label(leafm); sz = ni.sum(np.ones_like(lab), lab, range(1, n + 1)); order = [i + 1 for i in np.argsort(-sz) if sz[i] > 9000]
    print("parts", [(int(sz[i - 1]), [int(v) for v in ni.center_of_mass(lab == i)]) for i in order], "stem", y0, y1, cx[y1], cx[top])
    return rgb, a, cx, lab, order, y0, y1, band

def leaves():
    rgb, a, cx, lab, order, y0, y1, band = plant()
    H, W = a.shape; from skimage.graph import MCP_Geometric
    strips = []; meta = []; SW = 96; SL = 640
    pre = np.dstack([rgb * a[..., None], a * 255])
    leafmask = np.zeros_like(a, bool)
    for i in order:
        m = lab == i; yy, xx = np.where(m)
        d = np.abs(xx - cx[yy])
        if d.max() < 120: continue                       # البرعم
        leafmask |= m
        side = 1 if (xx - cx[yy]).mean() > 0 else -1
        near = (d > 24) & (d < 34); ay = yy[near].max()
        cost = np.where(m, 1., 1e6); D, _ = MCP_Geometric(cost).find_costs([(int(ay), int(xx[near][yy[near].argmax()]))])
        dv = np.where(d < 22, 0, D[yy, xx]); Lm = dv.max(); nb = 26
        pts = [[xx[(dv >= Lm * k / nb) & (dv < Lm * (k + 1) / nb)].mean(), yy[(dv >= Lm * k / nb) & (dv < Lm * (k + 1) / nb)].mean()] for k in range(nb)]
        far = dv.argmax(); pts.append([xx[far], yy[far]])
        p = np.array(pts, float)
        base = np.array([cx[int(ay)] + side * 6, ay + 4.]); p = np.vstack([base, p[1:]])
        for _ in range(3): p[1:-1] = .25 * p[:-2] + .5 * p[1:-1] + .25 * p[2:]
        s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; u = np.linspace(0, s[-1], SL)
        from scipy.interpolate import CubicSpline
        cs = CubicSpline(s, p); q = cs(u); tg = cs(u, 1); tg /= np.linalg.norm(tg, axis=1)[:, None]
        nrm = np.c_[-tg[:, 1], tg[:, 0]]                 # يمين الاتجاه
        v = np.arange(SW) - SW / 2 + .5
        gx = q[:, 0:1] + nrm[:, 0:1] * v; gy = q[:, 1:2] + nrm[:, 1:2] * v
        mm = ni.binary_dilation(m, iterations=2) | (band & (np.abs(np.arange(H) - ay)[:, None] < 60))
        src = pre * mm[..., None]
        st = np.stack([ni.map_coordinates(src[..., c], [gy, gx], order=1) for c in range(4)], 2)
        taper = np.clip(7 + np.arange(SL) * .42, 0, 60)[:, None]; st *= np.clip(taper - np.abs(v)[None], 0, 1)[..., None]
        strips.append(st)
        k = np.linspace(0, SL - 1, 25).astype(int)
        ang = np.unwrap(np.arctan2(tg[k, 0], -tg[k, 1]))  # 0 = لأعلى، الموجب يمين
        meta.append(dict(side=side, y=float(y1 - ay), dx=float(base[0] - cx[int(ay)]), len=float(s[-1]), ang=[round(float(z), 4) for z in ang]))
    # الساق + البرعم
    SH = 1400; ty = np.linspace(y1, y0, SH); wS = 150
    c_ = np.interp(ty, np.arange(H), cx); v = np.arange(wS) - wS / 2 + .5
    src = pre * (~ni.binary_dilation(leafmask, iterations=2))[..., None]
    st = np.stack([ni.map_coordinates(src[..., c], [np.repeat(ty[:, None], wS, 1), c_[:, None] + v], order=1) for c in range(4)], 2)
    order2 = np.argsort([m["y"] for m in meta]); strips = [strips[i] for i in order2]; meta = [meta[i] for i in order2]
    aw = SW * len(strips) + wS + 8; ah = SH
    at = np.zeros((ah, aw, 4), np.float32); at[:SH, :wS] = st
    for i, s_ in enumerate(strips): at[:SL, wS + 8 + i * SW:wS + 8 + (i + 1) * SW] = s_
    al = at[..., 3:] / 255; save("plant", bleed(at[..., :3] / np.maximum(al, .02), al[..., 0], 4), al[..., 0], 1, 93)
    json.dump(dict(H=float(y1 - y0), stemW=wS, stripW=SW, stripL=SL, aw=aw, ah=ah, x0=wS + 8, leaves=meta), open(F + "/src/plant.json", "w"))
    print([(m["side"], round(m["y"]), round(m["len"])) for m in meta])

def cedar():
    im = load("cedar"); rgb, a = matte(im, 150, 244, 0)
    yb = np.where(a.max(1) > .5)[0][-1]; yt = int(yb * .76)      # الجذع العاري كله صلب
    a[yt:] = np.maximum(a[yt:], ni.binary_erosion(ni.binary_fill_holes(a[yt:] > .5), iterations=2))
    rgb = bleed(rgb, a, 4)
    ys = np.where(a.max(1) > .5)[0]; y0, y1 = ys[0], ys[-1]; xs = np.where(a.max(0) > .5)[0]
    row = np.where(a[int(y1 - .17 * (y1 - y0))] > .5)[0]; cx = row.mean()
    w = int(max(cx - xs[0], xs[-1] - cx)) + 12
    pad = np.zeros((y1 - y0 + 24, 2 * w, 4), np.float32); x0 = int(cx) - w
    for x in range(2 * w):
        if 0 <= x + x0 < a.shape[1]: pad[12:12 + y1 - y0, x, :3] = rgb[y0:y1, x + x0]; pad[12:12 + y1 - y0, x, 3] = a[y0:y1, x + x0]
    save("cedar", pad[..., :3], pad[..., 3], 1, 90)
    prof = [(f, float((a[int(y1 - f * (y1 - y0))] > .5).sum())) for f in (.02, .05, .08, .1, .13, .16, .2, .24, .28)]
    print("cedar", pad.shape, "trunk", prof)

def field():
    im = load("field"); H, W, _ = im.shape
    lum = im.mean(2); g = ni.gaussian_filter(im[..., 1] - (im[..., 0] + im[..., 2]) / 2, 3)
    hz = int(np.median([np.argmax(g[:, x] > 14) for x in range(0, W, 20)]))
    a = clip((249 - im.min(2)) / 60, 0, 1); a[hz:] = 1; a[:hz - 90] = 0
    crop = slice(hz - 90, H)
    rgb, a = im[crop], a[crop]
    fg = clip((rgb - (1 - a[..., None]) * 252) / np.maximum(a[..., None], .1), 0, 255)
    save("field", fg, a, 1, 86)
    r, gg, b = [ni.gaussian_filter(fg[..., i], .7) for i in range(3)]
    m = clip((gg - np.maximum(r, b) * 1.06 - 10) / 26, 0, 1) * clip((gg - 55) / 45, 0, 1)
    save("blades", fg, m, 1, 84)
    print("field horizon row", 90, "of", fg.shape)

def sky():
    for n in ("night", "dawn", "storm"):
        im = Image.open(f"{P}/{n}.png").convert("RGB"); im.save(OUT + n + ".webp", quality=90, method=5); print(n, im.size, os.path.getsize(OUT + n + ".webp") // 1024, "KB")

for n in sys.argv[3:] or ["leaves", "cedar", "field", "sky"]: globals()[n]()
