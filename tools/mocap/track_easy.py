# The same as track_rider.py, by the easiest tracker to get hold of: RTMW3D through rtmlib (both Apache 2.0). Nothing to ask for, no account: the
# weights come down by themselves, and it runs on any Colab machine. It is less exact in depth than SAM 3D Body. track_easy.ipynb runs it:
#   track_easy.run(['/content/Heelside.mov', '/content/Toeside.mov'])
import math, os
import cv2, numpy as np
import track_rider as tr

# Where the points track_rider.py keeps are among the 133 this model gives (COCO WholeBody). The neck is made from the shoulders.
FROM = {'nose': 0, 'earL': 3, 'earR': 4, 'shoulderL': 5, 'shoulderR': 6, 'elbowL': 7, 'elbowR': 8, 'handL': 9, 'handR': 10, 'hipL': 11, 'hipR': 12,
        'kneeL': 13, 'kneeR': 14, 'ankleL': 15, 'ankleR': 16, 'toeL': 17, 'heelL': 19, 'toeR': 20, 'heelR': 22}
# Bones of somebody 1.78 m tall, metres: they tell how far off the rider is. retarget.mjs sets the size right afterwards, so a guess is fine.
LONG = [('hipL', 'kneeL', .43), ('hipR', 'kneeR', .43), ('kneeL', 'ankleL', .42), ('kneeR', 'ankleR', .42), ('shoulderL', 'elbowL', .29), ('shoulderR', 'elbowR', .29),
        ('elbowL', 'handL', .26), ('elbowR', 'handR', .26), ('shoulderL', 'hipL', .50), ('shoulderR', 'hipR', .50)]


def models(device):
    from rtmlib import Wholebody3d
    w = Wholebody3d(mode='balanced', backend='onnxruntime', device=device)
    return w.det_model, w.pose_model


def steady(x, sure, fps):
    """Points over time: where the model was unsure they are drawn between the frames on each side, one-frame jumps go, and the rest is eased a little."""
    n, t = len(x), np.arange(len(x)); y = x.copy()
    for j in range(x.shape[1]):
        ok = sure[:, j] > 0.3
        if 2 <= ok.sum() < n:
            for c in range(x.shape[2]): y[:, j, c] = np.interp(t, t[ok], x[ok, j, c])
    p = np.pad(y, ((2, 2), (0, 0), (0, 0)), mode='edge'); y = np.median(np.stack([p[i:i + n] for i in range(5)]), 0)
    r = max(1, round(fps * 0.05)); k = np.exp(-0.5 * (np.arange(-2 * r, 2 * r + 1) / r) ** 2); k /= k.sum(); p = np.pad(y, ((2 * r, 2 * r), (0, 0), (0, 0)), mode='reflect', reflect_type='odd')
    return sum(k[i] * p[i:i + n] for i in range(len(k)))


def lift(p2, z, focal, size):
    """Points in the picture and how deep each is from the hips, to metres from the camera: the rider is as far off as makes the bones the right length."""
    names = list(FROM); a = [names.index(b[0]) for b in LONG]; b = [names.index(b[1]) for b in LONG]; L = np.array([b[2] for b in LONG]); w, h = size
    flat = np.linalg.norm(p2[:, a] - p2[:, b], axis=-1); deep = z[:, a] - z[:, b]
    tries = np.geomspace(1.0, 40.0, 400)[:, None, None]                                   # metres off
    miss = np.abs(np.sqrt((flat * tries / focal) ** 2 + deep ** 2) - L).sum(-1); D = tries[miss.argmin(0), 0, 0]
    r = min(7, len(D) // 2); pad = np.pad(D, r, mode='edge'); D = np.array([np.median(pad[i:i + 2 * r + 1]) for i in range(len(D))])
    k = np.ones(2 * r + 1) / (2 * r + 1); D = np.convolve(np.pad(D, r, mode='edge'), k, 'valid')
    Z = D[:, None] + z
    return np.stack([(p2[..., 0] - w / 2) / focal * Z, (p2[..., 1] - h / 2) / focal * Z, Z], -1)


def body(paths, det, pose, fps, focal, pick=0, say=print):
    found = []
    for i, p in enumerate(paths):
        boxes = det(cv2.imread(p)); found.append([(list(map(float, b[:4])), 1.0) for b in boxes])
        if i % 30 == 0: say(f'looking for the rider: {i + 1} of {len(paths)}')
    boxes, seen = tr.follow(found, pick); say(f'rider seen in {int(seen.sum())} of {len(seen)} frames')
    idx = list(FROM.values()); P, Z, S = [], [], []
    for i, p in enumerate(paths):
        k, s, _, k2 = pose(cv2.imread(p), bboxes=[boxes[i]]); P.append(k2[0][idx, :2]); Z.append(k[0][idx, 2]); S.append(s[0][idx])
        if i % 30 == 0: say(f'body {i + 1} of {len(paths)}')
    P, Z, S = np.array(P, float), np.array(Z, float), np.array(S, float); h, w = cv2.imread(paths[0]).shape[:2]
    q = steady(np.concatenate([P, Z[..., None]], -1), S, fps); p2, z = q[..., :2], q[..., 2]
    names = list(FROM); hips = [names.index('hipL'), names.index('hipR')]; p3 = lift(p2, z - z[:, hips].mean(1, keepdims=True), focal, (w, h))
    neck = [names.index('shoulderL'), names.index('shoulderR')]; order = [names.index(k) for k in tr.KEEP if k != 'neck']; at = list(tr.KEEP).index('neck')
    put = lambda x: np.insert(x[:, order], at, x[:, neck].mean(1), 1)
    return put(p3), put(p2), boxes, seen, S


def run(videos, out='/content/out', start=0, end=None, lens_mm=24, slowed=1, pick=0, device=None, say=print):
    """Every clip to NAME.motion.json (the body in 3D) and NAME.preview.mp4 (the bones drawn on the clip)."""
    if device is None:
        import torch; device = 'cuda' if torch.cuda.is_available() else 'cpu'             # torch first: it brings the CUDA files onnxruntime looks for
    det, pose = models(device); os.makedirs(out, exist_ok=True); made = []
    for v in videos:
        name = os.path.splitext(os.path.basename(v))[0].replace(' ', '-'); say(f'--- {name}')
        c = cv2.VideoCapture(v); long = c.get(cv2.CAP_PROP_FRAME_COUNT) / max(1, c.get(cv2.CAP_PROP_FPS)); c.release()
        if not long: raise SystemExit(f'Could not open {v}')
        paths, fps = tr.cut(v, os.path.join(out, 'frames-' + name), start, min(end or long, long), most=30)
        h, w = cv2.imread(paths[0]).shape[:2]; focal = lens_mm / 43.27 * math.hypot(w, h)
        p3, p2, boxes, seen, S = body(paths, det, pose, fps, focal, pick, say)
        try: road = tr.roads(paths, p3, p2, focal, device=device, say=say)
        except Exception as e: road = []; say(f'No road this time ({type(e).__name__}: {e}); the feet will say which way is up.')
        f = os.path.join(out, name); tr.save(f + '.motion.json', name, start, fps, slowed, [w, h], focal, seen, p3, p2, road)
        tr.preview(f + '.preview.mp4', paths, fps, boxes, p2, p3, road, focal); made += [f + '.motion.json', f + '.preview.mp4']
        say(f'{name}: {len(paths)} frames, the model was sure of {np.mean(S > 0.3) * 100:.0f}% of the points')
    return made
