// The test: somebody walks in, stops and waves. Set, light, acting, one effect, two cameras.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { makePerson, plant } from "./person.js";

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
/** 0 before a, 1 after b, soft in between */
const S = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
/** Random numbers that are the same in every frame and every render. Never use Math.random(). */
const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

const STOP = 2.6, WAVE = 3.5, CUT = 3.3, END = 8.4;

export class World {
  constructor(canvas, w, h) {
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }));
    r.setSize(w, h, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    const s = (this.scene = new THREE.Scene()); s.background = new THREE.Color("#241b3d"); s.fog = new THREE.Fog("#241b3d", 9, 22);
    // soft light from everywhere, weak: it gives cloth and eyes something to reflect
    const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.28;
    this.cam = new THREE.PerspectiveCamera(32, w / h, 0.1, 60);
    this.lights(s); this.room(s);
    this.hero = makePerson(); s.add(this.hero.root);
    this.puffs(s);
    const target = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 }), c = (this.composer = new EffectComposer(r, target));
    c.setPixelRatio(1); c.setSize(w, h); c.addPass(new RenderPass(s, this.cam)); c.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), 0.35, 0.6, 1.0)); c.addPass(new OutputPass());
  }

  lights(s) {
    // key: the one light that makes the shadows, warm, about 40 degrees beside the camera
    const key = new THREE.DirectionalLight("#ffdcb8", 2.9); key.position.set(3.4, 4.6, 4.2); key.target.position.set(0, 0.8, 0); key.castShadow = true;
    key.shadow.mapSize.set(4096, 4096); key.shadow.radius = 5; key.shadow.bias = -0.0002; key.shadow.normalBias = 0.02;
    Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 16 });
    // fill: cool and weak, so that shadows are violet and never black
    const fill = new THREE.HemisphereLight("#9a8cff", "#54304a", 0.75);
    // rim: from behind, cuts the person out of the background
    const rim = new THREE.DirectionalLight("#8fb4ff", 2.4); rim.position.set(-3, 3.4, -2.2); rim.target.position.set(0, 1, 0);
    s.add(key, key.target, fill, rim, rim.target);
  }

  room(s) {
    const rnd = seeded(7), box = (w, h, d, color, x, y, z, round = 0.02, o = {}) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(round, w / 2.1, h / 2.1, d / 2.1)), new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o })); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; s.add(m); return m; };
    // floor boards: every board a little different, that is what makes a set look real
    for (let i = 0; i < 26; i++) box(0.38, 0.1, 11, new THREE.Color("#8a5638").offsetHSL((rnd() - 0.5) * 0.02, 0, (rnd() - 0.5) * 0.07), (i - 12.5) * 0.392, -0.05, 0, 0.012, { roughness: 0.45 + rnd() * 0.15 });
    box(12, 6, 0.2, "#5d5390", 0, 3, -2.6); for (let i = 0; i < 17; i++) box(0.6, 1.05, 0.06, "#6f63a6", (i - 8) * 0.68, 0.62, -2.47, 0.025); box(12, 0.09, 0.14, "#8578bd", 0, 1.2, -2.45); box(12, 0.14, 0.12, "#8578bd", 0, 0.07, -2.45);
    // window with a moon behind it
    box(1.5, 1.9, 0.1, "#e9d6b4", 0.95, 2.45, -2.47); box(1.3, 1.7, 0.06, "#1d2c63", 0.95, 2.45, -2.42, 0.01, { roughness: 0.2, emissive: "#22387e", emissiveIntensity: 0.6 }); box(0.06, 1.7, 0.08, "#e9d6b4", 0.95, 2.45, -2.39); box(1.3, 0.06, 0.08, "#e9d6b4", 0.95, 2.45, -2.39);
    const moon = new THREE.Mesh(new THREE.CircleGeometry(0.17, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff2cf").multiplyScalar(1.6) })); moon.position.set(1.27, 2.85, -2.385); s.add(moon);
    // lamp and plant
    box(0.34, 0.05, 0.34, "#3a2c4c", -1.25, 0.025, -1.75); box(0.04, 1.5, 0.04, "#3a2c4c", -1.25, 0.78, -1.75);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.27, 0.34, 40, 1, true), new THREE.MeshStandardMaterial({ color: "#ffcf87", emissive: "#ff9a3c", emissiveIntensity: 1.3, side: THREE.DoubleSide })); shade.position.set(-1.25, 1.62, -1.75); s.add(shade);
    const glow = new THREE.PointLight("#ffa55a", 5, 5, 2); glow.position.set(-1.25, 1.6, -1.7); s.add(glow);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.32, 32), new THREE.MeshStandardMaterial({ color: "#d9774f", roughness: 0.6 })); pot.position.set(1.35, 0.16, -1.7); pot.castShadow = pot.receiveShadow = true; s.add(pot);
    this.leaves = []; for (let i = 0; i < 13; i++) { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#3f8a5c").offsetHSL((rnd() - 0.5) * 0.05, 0, (rnd() - 0.5) * 0.12), roughness: 0.5, sheen: 0.5 })); m.scale.set(0.55, 2.6, 0.16); m.position.y = 0.25; m.castShadow = true; g.add(m); g.position.set(1.35, 0.3, -1.7); g.rotation.set(0, i * 2.4, 0.2 + rnd() * 0.65, "YXZ"); g.userData = { z: g.rotation.z, p: rnd() * 6 }; s.add(g); this.leaves.push(g); }
  }

  puffs(s) {
    const rnd = seeded(31), c = document.createElement("canvas"), g = (c.width = c.height = 128, c.getContext("2d")), soft = g.createRadialGradient(64, 64, 0, 64, 64, 64); this.dust = [];
    soft.addColorStop(0, "rgba(255,255,255,.9)"); soft.addColorStop(0.45, "rgba(255,255,255,.35)"); soft.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = soft; g.fillRect(0, 0, 128, 128); const map = new THREE.CanvasTexture(c);
    for (let i = 0; i < 14; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: "#e6c6a6", transparent: true, depthWrite: false })); m.userData = { a: rnd() * 6.283, d: 0.18 + rnd() * 0.3, r: 0.12 + rnd() * 0.14, up: 0.04 + rnd() * 0.1 }; s.add(m); this.dust.push(m); }
  }

  /** The acting. Everything is calculated from t, so any frame can be drawn on its own. */
  act(t) {
    const J = this.hero, go = clamp(t / STOP), way = go < 0.7 ? go * 1.1765 : 1 - Math.pow((1 - go) / 0.3, 2) * 0.17645;
    const from = new THREE.Vector2(-1.75, -1.0), to = new THREE.Vector2(0, 0.35), len = from.distanceTo(to), k = 1 - S(t, STOP - 0.55, STOP);
    J.root.position.set(lerp(from.x, to.x, way), 0, lerp(from.y, to.y, way));
    // steps belong to the distance, not to the time: that stops feet from sliding
    const ph = ((way * len) / 1.35) * Math.PI * 2, heading = Math.atan2(to.x - from.x, to.y - from.y), yaw = heading * (1 - S(t, STOP - 0.35, STOP + 0.25)), look = heading * (1 - S(t, STOP - 0.75, STOP - 0.2)); J.root.rotation.y = yaw;
    J.body.position.set(0, 0.9, 0);
    J.legs.forEach(({ hip, knee, foot }, i) => { const a = ph + i * Math.PI; hip.rotation.x = -Math.sin(a) * 0.45 * k; knee.rotation.x = Math.max(0, Math.cos(a)) * 0.85 * k + 0.04; foot.rotation.x = -(hip.rotation.x + knee.rotation.x) * 0.85; });
    const land = t > STOP ? Math.exp(-(t - STOP) * 5) * Math.sin((t - STOP) * 14) : 0, breath = Math.sin(t * 2.1) * 0.012;
    J.spine.rotation.set(0.07 * k + land * 0.07 + breath, Math.sin(ph) * 0.1 * k, 0);
    // the wave: a small move the other way first, then up, a few swings, and down again
    const back = S(t, WAVE - 0.28, WAVE - 0.05) * (1 - S(t, WAVE - 0.05, WAVE + 0.2)), up = S(t, WAVE - 0.05, WAVE + 0.4) * (1 - S(t, END - 0.6, END)), swing = Math.sin((t - WAVE) * 9.5) * 0.32 * S(t, WAVE + 0.25, WAVE + 0.6) * up;
    J.arms.forEach(({ shoulder, elbow, hand, s }, i) => {
      const w = i === 0 ? up : 0, sw = (i === 0 ? 1 : -1) * Math.sin(ph) * 0.5 * k; // arms go against the legs
      shoulder.rotation.set(sw * (1 - w) + (i === 0 ? back * 0.25 : 0), 0, s * (0.13 + 1.62 * w)); elbow.rotation.set(-(0.18 + 0.4 * k) * (1 - w), 0, i === 0 ? 1.15 * w + swing : 0); hand.rotation.set(0, s * lerp(1.3, Math.PI, w), i === 0 ? -swing * 0.6 : 0);
    });
    J.spine.rotation.z = -0.07 * up + swing * 0.05;
    // eyes and head go first, the body follows; a blink hides the turn
    J.head.rotation.set(-0.05 - 0.04 * up + land * 0.05, look - yaw, 0.09 * up + swing * 0.08);
    const blink = Math.max(...[0.9, STOP - 0.5, 4.6, 6.3].map((b) => Math.exp(-(((t - b) / 0.05) ** 2)))); J.eyes.forEach((e) => (e.scale.y = Math.max(0.08, 1 - blink) * (1 + 0.08 * up)));
    J.brows.forEach((b) => (b.position.y = 0.275 + 0.02 * up)); J.mouth.scale.set(1 + 0.35 * up, 0.7 + 0.5 * up, 1);
    J.tufts.forEach((g, i) => (g.rotation.x = g.userData.rest + Math.sin(t * 2.4 + i) * 0.03 + land * 0.16)); // loose parts move later and longer
    plant(J);
  }

  draw(t) {
    this.act(t);
    this.leaves.forEach((g) => (g.rotation.z = g.userData.z + Math.sin(t * 1.3 + g.userData.p) * 0.025));
    // an effect has a cause (the stop) and depends only on its own age
    const age = t - (STOP - 0.12); this.dust.forEach((m) => { const { a, d, r, up } = m.userData, k = clamp(age / 0.75), e = 1 - (1 - k) ** 3; m.visible = age > 0 && k < 1; m.position.set(Math.cos(a) * d * (0.4 + e), 0.05 + up * e, 0.4 + Math.sin(a) * d * (0.4 + e)); m.scale.setScalar(r * (0.5 + e)); m.material.opacity = 0.5 * (1 - k); });
    // two shots with a real cut, and a very slow push in each
    if (t < CUT) { this.cam.fov = 34; this.cam.position.set(0.5, 1.35, lerp(6.3, 6.0, t / CUT)); this.cam.lookAt(0, 1.08, -0.4); }
    else { this.cam.fov = 32; this.cam.position.set(0.5, 1.5, lerp(4.35, 4.1, clamp((t - CUT) / 4.7))); this.cam.lookAt(0.14, 1.36, 0.3); }
    this.cam.updateProjectionMatrix(); this.composer.render();
  }
}
