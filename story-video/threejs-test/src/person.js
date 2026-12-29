// One reusable person. Change the colours for a new one, or build better parts on the same joints.
// The person looks along +z. Units are metres, feet at y = 0.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const cloth = (color) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.85, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color(color).lerp(new THREE.Color("#ffffff"), 0.5) });
const skinMat = (color) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.55, sheen: 0.4, sheenColor: new THREE.Color("#ff9a7a") });

export function makePerson({ skin = "#e9b08c", hair = "#3a2230", shirt = "#e2683c", trim = "#ffd9a0", pants = "#2f4468", shoes = "#f3ede2" } = {}) {
  const M = { skin: skinMat(skin), hair: new THREE.MeshPhysicalMaterial({ color: hair, roughness: 0.45, sheen: 0.5, sheenColor: new THREE.Color("#b98aa8") }), shirt: cloth(shirt), trim: cloth(trim), pants: cloth(pants), shoes: cloth(shoes), dark: new THREE.MeshPhysicalMaterial({ color: "#1c1220", roughness: 0.15, clearcoat: 1 }), white: new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.25, clearcoat: 1 }), shine: new THREE.MeshBasicMaterial({ color: "#ffffff" }) };
  const joint = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const add = (parent, geo, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const ring = (parent, mat, r, tube, y, sz = 1) => { const m = add(parent, new THREE.TorusGeometry(r, tube, 12, 40), mat, 0, y, 0, 1, sz, 1); m.rotation.x = Math.PI / 2; return m; };

  const root = new THREE.Group(), body = joint(root, 0, 0.9, 0), J = { root, body, legs: [], arms: [] };
  add(body, new THREE.SphereGeometry(0.19, 32, 24), M.pants, 0, 0, 0, 1, 0.75, 0.8);

  // legs: thigh, knee, foot
  for (const s of [1, -1]) {
    const hip = joint(body, 0.095 * s, -0.02, 0), knee = joint(hip, 0, -0.4, 0), foot = joint(knee, 0, -0.4, 0);
    add(hip, new THREE.CapsuleGeometry(0.088, 0.3, 8, 24), M.pants, 0, -0.2, 0);
    add(knee, new THREE.CapsuleGeometry(0.078, 0.28, 8, 24), M.pants, 0, -0.18, 0);
    ring(knee, M.pants, 0.07, 0.022, -0.33);
    add(foot, new RoundedBoxGeometry(0.13, 0.1, 0.25, 5, 0.045), M.shoes, 0, -0.03, 0.045);
    add(foot, new RoundedBoxGeometry(0.14, 0.03, 0.265, 3, 0.012), M.trim, 0, -0.075, 0.045);
    J.legs.push({ hip, knee, foot });
  }

  // upper body: one turned shape with soft folds, so that it is not a plain box
  const spine = (J.spine = joint(body, 0, 0.06, 0));
  const geo = new THREE.LatheGeometry([[0, -0.1], [0.2, -0.1], [0.222, -0.04], [0.21, 0.1], [0.2, 0.25], [0.205, 0.38], [0.17, 0.47], [0.08, 0.52], [0, 0.53]].map(([x, y]) => new THREE.Vector2(x, y)), 72), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + 0.018 * Math.sin(a * 7 + y * 22) * THREE.MathUtils.smoothstep(0.3 - y, 0, 0.35); p.setXYZ(i, x * k, y, z * k * 0.78); }
  geo.computeVertexNormals(); add(spine, geo, M.shirt);
  ring(spine, M.trim, 0.212, 0.018, -0.085, 0.78); ring(spine, M.trim, 0.088, 0.022, 0.5, 0.9);
  add(spine, new RoundedBoxGeometry(0.2, 0.1, 0.03, 4, 0.014), M.shirt, 0, 0.06, 0.168);
  add(spine, new RoundedBoxGeometry(0.2, 0.014, 0.034, 3, 0.006), M.trim, 0, 0.11, 0.168);
  add(spine, new THREE.CylinderGeometry(0.06, 0.07, 0.12, 24), M.skin, 0, 0.55, 0);

  // arms: shoulder, elbow, hand
  for (const s of [1, -1]) {
    const shoulder = joint(spine, 0.2 * s, 0.41, 0), elbow = joint(shoulder, 0.0, -0.27, 0), hand = joint(elbow, 0, -0.27, 0);
    add(shoulder, new THREE.CapsuleGeometry(0.068, 0.2, 8, 24), M.shirt, 0, -0.11, 0);
    add(elbow, new THREE.CapsuleGeometry(0.056, 0.16, 8, 24), M.shirt, 0, -0.08, 0); ring(elbow, M.trim, 0.05, 0.016, -0.18);
    add(elbow, new THREE.CylinderGeometry(0.034, 0.038, 0.14, 20), M.skin, 0, -0.22, 0);
    add(hand, new THREE.SphereGeometry(0.055, 24, 18), M.skin, 0, -0.02, 0, 0.95, 1.05, 0.6);
    for (let i = 0; i < 4; i++) add(hand, new THREE.CapsuleGeometry(0.014, 0.05, 6, 12), M.skin, (i - 1.5) * 0.025, -0.09 + Math.abs(i - 1.5) * 0.006, 0);
    const thumb = add(hand, new THREE.CapsuleGeometry(0.015, 0.035, 6, 12), M.skin, -0.055 * s, -0.035, 0.01); thumb.rotation.z = -0.8 * s;
    J.arms.push({ shoulder, elbow, hand, s });
  }

  // head: the face parts sit ON the skull, so that they turn with it
  const head = (J.head = joint(spine, 0, 0.6, 0)); add(head, new THREE.SphereGeometry(0.2, 48, 36), M.skin, 0, 0.18, 0, 1, 1.05, 0.95);
  J.eyes = [1, -1].map((s) => { const e = joint(head, 0.075 * s, 0.19, 0.168); e.rotation.y = 0.36 * s;
    add(e, new THREE.SphereGeometry(0.042, 24, 18), M.white, 0, 0, 0, 1, 1.2, 0.45); add(e, new THREE.SphereGeometry(0.027, 24, 18), M.dark, -0.004 * s, -0.002, 0.012, 1, 1.25, 0.5); add(e, new THREE.SphereGeometry(0.008, 12, 10), M.shine, 0.009, 0.015, 0.027); return e; });
  J.brows = [1, -1].map((s) => { const b = add(head, new THREE.CapsuleGeometry(0.009, 0.05, 6, 12), M.hair, 0.078 * s, 0.275, 0.17); b.rotation.set(0, 0.36 * s, Math.PI / 2 - 0.12 * s); return b; });
  J.mouth = add(head, new THREE.TorusGeometry(0.04, 0.0075, 10, 24, Math.PI), M.dark, 0, 0.105, 0.183, 1, 0.7, 1); J.mouth.rotation.set(0.25, 0, Math.PI);
  add(head, new THREE.SphereGeometry(0.018, 16, 12), M.skin, 0, 0.145, 0.193);
  for (const s of [1, -1]) add(head, new THREE.SphereGeometry(0.04, 20, 16), M.skin, 0.198 * s, 0.17, 0, 0.5, 1, 0.8);
  const cap = add(head, new THREE.SphereGeometry(0.212, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.52), M.hair, 0, 0.19, -0.018, 1.02, 1.08, 1); cap.rotation.x = -0.8; cap.material.side = THREE.DoubleSide;
  J.tufts = [-0.1, -0.05, 0.005, 0.06, 0.11].map((x, i) => { const g = joint(head, x, 0.36 - Math.abs(x) * 0.35, 0.115); g.rotation.set(1.05, 0, x * 3 + 0.25); add(g, new THREE.SphereGeometry(0.05, 20, 16), M.hair, 0, 0.03, 0, 0.75, 1.25, 0.5); g.userData.rest = g.rotation.x; return g; });
  return J;
}

/** Call after posing: puts the lowest shoe exactly on the floor, so nobody floats or sinks. */
const v = new THREE.Vector3();
export function plant(J, floor = 0) {
  J.root.updateMatrixWorld(true); let low = Infinity;
  for (const { foot } of J.legs) for (const z of [-0.085, 0.175]) low = Math.min(low, v.set(0, -0.09, z).applyMatrix4(foot.matrixWorld).y);
  J.body.position.y += floor - low; J.root.updateMatrixWorld(true);
}
