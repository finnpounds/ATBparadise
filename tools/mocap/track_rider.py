# From a clip of somebody riding to their body in 3D, a frame at a time. It runs on a rented GPU (Google Colab), from track_rider.ipynb.
# What finds the body is Meta's SAM 3D Body (SAM License: free to use, also in something public); what finds the rider in the picture is
# torchvision's Faster R-CNN (BSD), and the lie of the road comes from Depth Anything V2 Metric Outdoor Small (Apache 2.0). No SMPL, whose
# license is not for this, and no MoGe, whose weights are for non-commercial use. retarget.mjs turns what this writes into the game's poses.
import contextlib, io, json, math, os, subprocess, sys
import cv2, numpy as np

# The points kept of the 70 the model gives (sam_3d_body/metadata/mhr70.py).
KEEP = {'nose': 0, 'earL': 3, 'earR': 4, 'shoulderL': 5, 'shoulderR': 6, 'elbowL': 7, 'elbowR': 8, 'hipL': 9, 'hipR': 10, 'kneeL': 11, 'kneeR': 12,
        'ankleL': 13, 'ankleR': 14, 'toeL': 15, 'heelL': 17, 'toeR': 18, 'heelR': 20, 'handR': 41, 'handL': 62, 'neck': 69}
BONES = [('neck', 'shoulderL'), ('neck', 'shoulderR'), ('shoulderL', 'elbowL'), ('elbowL', 'handL'), ('shoulderR', 'elbowR'), ('elbowR', 'handR'),
         ('neck', 'hipL'), ('neck', 'hipR'), ('hipL', 'hipR'), ('hipL', 'kneeL'), ('kneeL', 'ankleL'), ('hipR', 'kneeR'), ('kneeR', 'ankleR'),
         ('heelL', 'toeL'), ('heelR', 'toeR'), ('neck', 'nose')]


def cut(video, folder, start, end, most=60):
    """The stretch wanted, as stills. Returns their paths and how many there are to a second."""
    os.makedirs(folder, exist_ok=True)
    for f in os.listdir(folder): os.remove(os.path.join(folder, f))
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=avg_frame_rate', '-of', 'csv=p=0', video], capture_output=True, text=True, check=True)
    a, b = (r.stdout.strip().split(',')[0] + '/1').split('/')[:2]
    fps = min(float(a) / float(b), most)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(start), '-t', str(end - start), '-i', video, '-vf', f'fps={fps}', '-q:v', '2', f'{folder}/%05d.jpg'], check=True)
    paths = sorted(os.path.join(folder, f) for f in os.listdir(folder))
    if not paths: raise SystemExit(f'No frames between {start} and {end} seconds: is the clip that long?')
    return paths, fps


def overlap(a, b):
    w, h = min(a[2], b[2]) - max(a[0], b[0]), min(a[3], b[3]) - max(a[1], b[1])
    if w <= 0 or h <= 0: return 0.0
    i = w * h
    return i / ((a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - i)


def follow(found, pick=0):
    """One rider's box in every frame. found: for each frame, a list of (box, how sure). The rider is the biggest person in the first frame that has
    anyone (pick 1 is the second biggest, and so on). Where nobody fits, the box is drawn between the frames on each side."""
    boxes, last = [None] * len(found), None
    for i, people in enumerate(found):
        if last is None:
            big = sorted((p for p in people if p[1] > 0.6), key=lambda p: -(p[0][2] - p[0][0]) * (p[0][3] - p[0][1]))
            if len(big) > pick: boxes[i] = last = np.array(big[pick][0], float)
            continue
        fit = max(people, key=lambda p: overlap(p[0], last), default=None)
        if fit is None: continue
        if overlap(fit[0], last) <= 0.25:                     # gone too far since: whoever is nearest and about as big, no more than a body away
            mid, tall = lambda b: np.array([b[0] + b[2], b[1] + b[3]]) / 2, last[3] - last[1]
            fit = min(people, key=lambda p: np.linalg.norm(mid(p[0]) - mid(last)))
            if np.linalg.norm(mid(fit[0]) - mid(last)) > tall or not 0.5 < (fit[0][3] - fit[0][1]) / tall < 2: continue
        boxes[i] = last = np.array(fit[0], float)
    known = [i for i, b in enumerate(boxes) if b is not None]
    if not known: raise SystemExit('No rider was found in this stretch.')
    seen = np.array([b is not None for b in boxes])
    full = np.stack([np.interp(range(len(boxes)), known, [boxes[i][k] for i in known]) for k in range(4)], 1)
    # The box shakes a little from frame to frame, and the body with it: eased over five frames.
    k = np.array([1, 2, 3, 2, 1]) / 9
    return np.stack([np.convolve(np.pad(full[:, c], 2, mode='edge'), k, 'valid') for c in range(4)], 1), seen


def find_people(paths, device='cuda'):
    import torch, torchvision
    W = torchvision.models.detection.FasterRCNN_ResNet50_FPN_V2_Weights.DEFAULT
    net = torchvision.models.detection.fasterrcnn_resnet50_fpn_v2(weights=W).to(device).eval()
    out = []
    with torch.no_grad():
        for p in paths:
            im = torch.from_numpy(cv2.cvtColor(cv2.imread(p), cv2.COLOR_BGR2RGB)).permute(2, 0, 1).float().to(device) / 255
            r = net([im])[0]
            out.append([(b.tolist(), float(s)) for b, l, s in zip(r['boxes'].cpu(), r['labels'].cpu(), r['scores'].cpu()) if int(l) == 1 and s > 0.3])
    return out


def bodies(paths, boxes, focal, estimator, say=print):
    """Each frame's points: in metres from the camera (x right, y down, z away) and where they fall in the picture."""
    import torch
    idx, p3, p2 = list(KEEP.values()), [], []
    for i, p in enumerate(paths):
        im = cv2.cvtColor(cv2.imread(p), cv2.COLOR_BGR2RGB); h, w = im.shape[:2]
        K = torch.tensor([[[focal, 0, w / 2], [0, focal, h / 2], [0, 0, 1]]], dtype=torch.float32)
        with contextlib.redirect_stdout(io.StringIO()):
            o = estimator.process_one_image(im, bboxes=boxes[i:i + 1].astype(np.float32), cam_int=K, inference_type='body')[0]
        p3.append((o['pred_keypoints_3d'] + o['pred_cam_t'])[idx]); p2.append(o['pred_keypoints_2d'][idx])
        if i % 20 == 0: say(f'body {i + 1} of {len(paths)}')
    return np.array(p3, float), np.array(p2, float)


def plane(P, tries=200, tol=0.04, seed=1):
    """The flat ground most of the points P (metres) lie on: its normal, and the share of them on it."""
    rng, best, on = np.random.default_rng(seed), None, None
    far = tol * np.median(np.linalg.norm(P, axis=1)) / 5            # what counts as on it grows with the distance
    for _ in range(tries):
        a, b, c = P[rng.choice(len(P), 3, replace=False)]
        n = np.cross(b - a, c - a); L = np.linalg.norm(n)
        if L < 1e-6: continue
        ok = np.abs((P - a) @ (n / L)) < far
        if on is None or ok.sum() > on.sum(): on = ok
    if on is None: return None, 0.0
    Q = P[on]; _, _, V = np.linalg.svd(Q - Q.mean(0), full_matrices=False)
    n = V[2]
    return (n if n[1] < 0 else -n), float(on.mean())               # up is against y, which points down


def road_points(Z, p2, p3, focal, step=3):
    """Points of the road round the rider's feet, from a picture of distances Z."""
    h, w = Z.shape; feet = [list(KEEP).index(k) for k in ('ankleL', 'ankleR', 'toeL', 'toeR', 'heelL', 'heelR')]
    c, m = p2[feet].mean(0), focal / max(1.0, p3[feet, 2].mean())   # m: how many pixels a metre is, there
    x0, x1, y0, y1 = int(max(0, c[0] - 1.6 * m)), int(min(w, c[0] + 1.6 * m)), int(max(0, c[1] - 0.1 * m)), int(min(h, c[1] + 0.6 * m))
    if x1 - x0 < 12 or y1 - y0 < 12: return None
    ys, xs = np.mgrid[y0:y1:step, x0:x1:step]; z = Z[ys, xs]
    return np.stack([(xs - w / 2) / focal * z, (ys - h / 2) / focal * z, z], -1).reshape(-1, 3)


def roads(paths, p3, p2, focal, every=3, device='cuda', say=print):
    """Which way is up off the road under the rider, every few frames: [frame, x, y, z, how much of the ground agreed]."""
    import torch
    from transformers import AutoImageProcessor, AutoModelForDepthEstimation
    name = 'depth-anything/Depth-Anything-V2-Metric-Outdoor-Small-hf'
    prep, net = AutoImageProcessor.from_pretrained(name), AutoModelForDepthEstimation.from_pretrained(name).to(device).eval()
    out = []
    for i in range(0, len(paths), every):
        im = cv2.cvtColor(cv2.imread(paths[i]), cv2.COLOR_BGR2RGB); h, w = im.shape[:2]
        with torch.no_grad(): d = net(**prep(images=im, return_tensors='pt').to(device)).predicted_depth
        Z = torch.nn.functional.interpolate(d[None].float(), (h, w), mode='bilinear')[0, 0].cpu().numpy()
        P = road_points(Z, p2[i], p3[i], focal)
        if P is None: continue
        n, on = plane(P)
        if n is not None: out.append([i, *map(float, n), on])
    say(f'road found in {len(out)} of {len(range(0, len(paths), every))} frames looked at')
    return out


def save(file, clip, start, fps, slowed, size, focal, seen, p3, p2, road):
    r = lambda a, n: np.round(a, n).tolist()
    json.dump({'kind': 'altbike-motion-1', 'clip': clip, 'start': start, 'fps': fps * slowed, 'size': size, 'focal': focal, 'names': list(KEEP),
               'seen': [int(s) for s in seen], 'p3': r(p3, 4), 'p2': r(p2, 1), 'road': [[x if j == 0 else round(x, 4) for j, x in enumerate(q)] for q in road]}, open(file, 'w'))


def preview(file, paths, fps, boxes, p2, p3, road, focal):
    """The clip with the bones drawn on it, and a short line standing up off the road at the feet: how to see at a glance whether the tracking held."""
    names = list(KEEP); h, w = cv2.imread(paths[0]).shape[:2]; k = min(1, 1280 / w); W, H = int(w * k) // 2 * 2, int(h * k) // 2 * 2
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(fps), '-i', '-', '-c:v', 'libx264', '-crf', '21', '-pix_fmt', 'yuv420p', file], stdin=subprocess.PIPE)
    for i, p in enumerate(paths):
        im = cv2.resize(cv2.imread(p), (W, H)); at = lambda q: (int(q[0] * k), int(q[1] * k))
        for a, b in BONES:
            c = (80, 200, 255) if 'L' in a + b and 'R' not in a + b else (255, 170, 60) if 'R' in a + b and 'L' not in a + b else (240, 240, 240)   # left yellow, right blue
            cv2.line(im, at(p2[i][names.index(a)]), at(p2[i][names.index(b)]), c, 2, cv2.LINE_AA)
        if road:
            n = np.array(min(road, key=lambda q: abs(q[0] - i))[1:4]); foot = (p3[i][names.index('ankleL')] + p3[i][names.index('ankleR')]) / 2; up = foot + 0.8 * n
            on = lambda P: at((P[0] / P[2] * focal + w / 2, P[1] / P[2] * focal + h / 2)); cv2.line(im, on(foot), on(up), (90, 90, 255), 3, cv2.LINE_AA)
        cv2.putText(im, f'{i}', (12, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 255, 255), 2, cv2.LINE_AA)
        ff.stdin.write(im.tobytes())
    ff.stdin.close(); ff.wait()
