// Huge snow-capped mountain ranges on the horizon, like the Wasatch above Salt Lake City (no fog so they stay crisp).
import * as THREE from 'three';

export function addRidges(scene) {
  const ridge = (zc, depth, span, peak, seed, snow, cols) => {
    const geo = new THREE.PlaneGeometry(span, depth, 260, 40); geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i), u = Math.max(0, 1 - Math.abs(z) / (depth / 2));
      const base = Math.sin(x * 0.004 + seed) * 0.3 + Math.sin(x * 0.011 + seed * 2) * 0.22 + Math.sin(x * 0.029 + seed * 3) * 0.12 + Math.abs(Math.sin(x * 0.067 + seed)) * 0.1;
      const n = Math.sin(x * 0.21 + z * 0.17 + seed) * Math.sin(x * 0.13 - z * 0.29) * 0.05, ht = peak * Math.pow(u, 1.25) * Math.max(0.18, 0.72 + base + n);
      pos.setY(i, ht - 6); const f = ht / peak; c.setHex(f > snow + n * 3 ? cols[0] : f > snow * 0.55 ? cols[1] : cols[2]); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, fog: false })); m.position.z = zc; m.matrixAutoUpdate = false; m.updateMatrix(); scene.add(m);
  };
  ridge(-760, 320, 2600, 330, 4.1, 0.42, [0xe9eff7, 0x8d9bb0, 0x7a8aa0]);
  ridge(-470, 280, 2000, 220, 1.3, 0.5, [0xf6f9fc, 0x6c7c93, 0x4b5868]);
  ridge(430, 240, 2000, 110, 2.7, 0.62, [0xeef3f8, 0x7c8798, 0x5d6878]);
}
