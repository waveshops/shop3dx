// Soft pulsing gold outline (inverted hull) around an object, to show it can be tapped.
import * as THREE from 'three';

export function pulseOutline(obj, { color = 0xe8a800, width = 0.01 } = {}) {
  const mat = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide, transparent: true, opacity: 0, depthWrite: false, fog: false });
  obj.updateMatrixWorld(true);
  const list = []; obj.traverse((m) => { if (m.isMesh && !m.isInstancedMesh && m.geometry && [].concat(m.material).every((x) => x.visible !== false && x.side !== THREE.BackSide)) list.push(m); });
  const sz = new THREE.Vector3(), c = new THREE.Vector3(), ws = new THREE.Vector3();
  for (const m of list) {
    const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); g.boundingBox.getSize(sz); g.boundingBox.getCenter(c); m.getWorldScale(ws);
    const s = (a) => (sz[a] > 1e-5 ? (sz[a] + (2 * width) / Math.abs(ws[a] || 1)) / sz[a] : 1);
    const h = new THREE.Mesh(g, mat); h.scale.set(s('x'), s('y'), s('z')); h.position.set(c.x * (1 - h.scale.x), c.y * (1 - h.scale.y), c.z * (1 - h.scale.z));
    h.raycast = () => {}; m.add(h);
  }
  return { mat, tick(t, on = true) { mat.opacity = on ? 0.15 + 0.7 * (0.5 - 0.5 * Math.cos(t * 2.4)) : 0; } };
}
