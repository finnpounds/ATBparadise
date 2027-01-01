// No Hurry: choosing something by looking at it. The things go by in a row over the place you are in, one at a time in the light, big and turning, and left and right go through them; △ shows the same thing where it would end up, on the bike.
// The card along the bottom and its buttons are activities.js's (openMenu, `flip`). Finn, 2026-12-31: "You should be able to actually like scroll between the frames and see them and stuff."
import * as THREE from 'three';
import { disposeBike } from '../bikeMesh.js';

const { min, max, abs, sin, PI } = Math;
const css = `#startcard.flip { left: 50% !important; top: auto !important; bottom: 22px !important; transform: translateX(-50%) !important; width: min(680px, 94vw) !important; max-width: none !important; box-sizing: border-box !important; padding: 12px 16px 10px !important; }
#startcard.flip h3 { display: flex; justify-content: space-between; align-items: baseline; margin: 0 0 6px; font-size: 15px; opacity: .85; } #startcard.flip h3 em { font-style: normal; font-weight: 600; opacity: .75; }
#startcard.flip .one { display: flex; align-items: center; gap: 12px; } #startcard.flip .one > div { flex: 1; min-width: 0; min-height: 84px; text-align: center; display: flex; flex-direction: column; justify-content: center; }
#startcard.flip .one b { display: block; font-size: 25px; line-height: 1.12; } #startcard.flip .one i { display: block; font-style: normal; font-size: 14px; color: #a3481c; margin-top: 3px; } #startcard.flip .one small { display: block; font-size: 16px; line-height: 1.3; font-weight: 500; opacity: .92; margin-top: 4px; }
#startcard.flip .one > button { flex: none; width: 46px; height: 58px; border: 0; border-radius: 12px; background: rgba(60,40,20,.12); color: #3a2a1c; font-size: 19px; cursor: pointer; } #startcard.flip .one > button:hover { background: rgba(60,40,20,.24); }
#startcard.flip .legend { position: static; height: auto; padding: 8px 0 0; background: none; border: 0; flex-wrap: wrap; } #startcard.flip .legend button:not(.go) { color: #3a2a1c; } #startcard.flip .legend button:not(.go):hover { background: rgba(60,40,20,.1); }`;

// d: menu (activities.menu), menuUp() is it open, sound.
export function createShelf(d) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.05, 40), row = new THREE.Group(), size = new THREE.Vector2();
  const sun = new THREE.DirectionalLight(0xfff4e0, 1.9), edge = new THREE.DirectionalLight(0xbfd6ff, 1.5); sun.position.set(-2, 4, 4); edge.position.set(3, 2, -3); scene.add(new THREE.HemisphereLight(0xffffff, 0xa89c84, 1.55), sun, edge, row);
  // What is behind goes dark, so that what is in front is all there is to look at.
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({ color: 0x12161c, transparent: true, opacity: 0, depthWrite: false })); veil.position.z = -14; veil.renderOrder = -2; scene.add(veil);
  let on = null, k = 0, pos = 0, sel = 0, spin = 0, turn = 0, swapped = false, still = 0;
  const gone = o => { if (!o) return; o.removeFromParent(); disposeBike(o); };
  const wipe = () => { if (on) for (const m of on.made) for (const o of Object.values(m)) gone(o); on = null; };
  // The thing in a holder of its own, its middle at the holder's middle: a bike or a frame at its true size, a part as big as the light.
  function show(i, how) {
    const o = on.rows[i], m = on.made[i]; if (m[how]) return m[how]; const see = how === 'plain' ? o.see : o.built; if (!see) return null;
    const g = new THREE.Group(), it = see(); g.add(it); const b = it.userData.size ? null : new THREE.Box3().setFromObject(it), s = it.userData.size ?? b.getSize(new THREE.Vector3()), c = b ? b.getCenter(new THREE.Vector3()) : new THREE.Vector3(), big = max(s.x, s.y, s.z, 0.01), wide = how === 'built' || o.bike ? min(1.4, 1.85 / big) : 1.12 / big;
    it.position.sub(c); g.scale.setScalar(wide); const h = new THREE.Group(); h.add(g); row.add(h); return m[how] = h;
  }
  // rows: { label, note, facts, go, see() what is shown, built() the same on the bike (or none), bike: it is a whole one }. o: { other, plain (what △ says), take, back, sel }.
  function open(title, rows, o = {}) {
    wipe(); on = { rows, made: rows.map(() => ({})), up: false }; sel = pos = o.sel ?? 0; swapped = !!o.swapped; spin = o.from ?? 0.5; turn = 0;
    d.menu(title, rows.map(r => ({ ...r, other: r.built ? undefined : null })), { sel, back: o.back, talk: {}, flip: { take: o.take, other: o.other ?? 'See it on the bike', plain: o.plain ?? 'Just the part', swapped: () => swapped,
      turn(i, by) { sel = i; on.by = by; spin = o.from ?? 0.5; d.sound.ting?.(640 + 50 * i, 0.05); }, swap() { swapped = !swapped; still = 0; d.sound.pickup?.(); }, spin(x, dt) { turn = x; if (abs(x) > 0.15) { spin += x * dt * 3; still = 1.2; } } } });
  }
  // Over the picture of the world, once it is drawn. dt since the last.
  function over(renderer, dt) {
    const want = !!on && d.menuUp(); k += ((want ? 1 : 0) - k) * min(1, dt * 7); if (on && want) on.up = true; if (!want && k < 0.02) { if (on?.up) wipe(); k = 0; return; } if (!on) return;
    const n = on.rows.length; let off = sel - pos; off -= Math.round(off / n) * n; if (n === 2 && on.by && abs(off) > 0.4 && Math.sign(off) !== on.by) off += on.by * n; pos += off * min(1, dt * 9); if (abs(off) < 0.002) pos = sel;
    if ((still -= dt) <= 0) spin += dt * 0.55;
    on.rows.forEach((o, i) => {
      let u = i - pos; u -= Math.round(u / n) * n; const near = abs(u) < 1.45, mid = i === sel, how = mid && swapped && o.built ? 'built' : 'plain', it = near ? show(i, how) : null;
      for (const [name, h] of Object.entries(on.made[i])) h.visible = near && name === how;
      if (!it) return; const a = min(1, abs(u)); it.position.set(u * 1.75, 0.03 * sin(performance.now() / 900), -a * 2.6); it.rotation.y = mid ? spin : 0.9; it.scale.setScalar(k * (1 - 0.18 * a));
    });
    veil.material.opacity = 0.7 * k; renderer.getSize(size); cam.aspect = size.x / size.y; cam.updateProjectionMatrix(); const far = 4.1 * max(1, 1.35 / cam.aspect); cam.position.set(0, 0.28, far); cam.lookAt(0, -0.36 * far / 4.1, 0); scene.updateMatrixWorld();
    const auto = renderer.autoClear, sh = renderer.shadowMap.autoUpdate; renderer.autoClear = false; renderer.shadowMap.autoUpdate = false; renderer.clearDepth(); renderer.render(scene, cam); renderer.autoClear = auto; renderer.shadowMap.autoUpdate = sh;
  }
  const el = document.createElement('style'); el.textContent = css; document.head.append(el);
  return { open, over, on: () => !!on };
}
