// What never moves, in few meshes: the pieces of one finish become one mesh, with their colours on
// its points. Two hundred little pieces are then a dozen things to draw.

import * as THREE from "three";

const finishes = new Map();
/** the finish of a material, its colour left out; null for one that has to stay as it is */
function finish(m) {
  if (m.map || m.transparent || m.isShaderMaterial || m.vertexColors) return null;
  const key = [m.type, m.roughness, m.clearcoat, m.clearcoatRoughness, m.flatShading, m.toneMapped, m.side].join();
  if (!finishes.has(key)) {
    const all = m.clone();
    all.color.set("#ffffff");
    all.vertexColors = true;
    finishes.set(key, all);
  }
  return finishes.get(key);
}

const v = new THREE.Vector3();
const m4 = new THREE.Matrix4();
const m3 = new THREE.Matrix3();

function melt(pieces, home) {
  let points = 0;
  let corners = 0;
  for (const { geometry: g } of pieces) {
    points += g.attributes.position.count;
    corners += (g.index ?? g.attributes.position).count;
  }
  const pos = new Float32Array(points * 3);
  const nor = new Float32Array(points * 3);
  const col = new Float32Array(points * 3);
  const idx = new Uint32Array(corners);
  let at = 0;
  let end = 0;
  for (const { geometry: g, matrixWorld, material } of pieces) {
    const { position, normal } = g.attributes;
    m4.multiplyMatrices(home, matrixWorld);
    m3.getNormalMatrix(m4);
    const { r, g: green, b } = material.color;
    for (let i = 0, k = at * 3; i < position.count; i++, k += 3) {
      v.fromBufferAttribute(position, i).applyMatrix4(m4).toArray(pos, k);
      v.fromBufferAttribute(normal, i).applyNormalMatrix(m3).toArray(nor, k);
      col[k] = r;
      col[k + 1] = green;
      col[k + 2] = b;
    }
    const n = (g.index ?? position).count;
    for (let i = 0; i < n; i++) idx[end + i] = at + (g.index ? g.index.getX(i) : i);
    at += position.count;
    end += n;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  return g;
}

/** the pieces under `parent` become one mesh for each finish. They can still move together, with
    `parent`, and no longer on their own. Returns `parent` */
export function bake(parent) {
  parent.updateMatrixWorld(true);
  const home = parent.matrixWorld.clone().invert();
  const kinds = new Map();
  parent.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh) return;
    const mat = finish(o.material);
    if (!mat) return;
    const key = `${mat.uuid}:${o.castShadow}:${o.receiveShadow}`;
    if (!kinds.has(key)) kinds.set(key, { mat, pieces: [] });
    kinds.get(key).pieces.push(o);
  });
  for (const { mat, pieces } of kinds.values()) {
    const one = new THREE.Mesh(melt(pieces, home), mat);
    one.castShadow = pieces[0].castShadow;
    one.receiveShadow = pieces[0].receiveShadow;
    for (const o of pieces) o.removeFromParent();
    parent.add(one);
  }
  // the groups they were in are empty now; what is left stays where it is too
  const prune = (o) => {
    for (const child of [...o.children]) prune(child);
    if (o !== parent && o.isGroup && !o.children.length) o.removeFromParent();
    else if (o !== parent) o.matrixAutoUpdate = false;
  };
  parent.updateMatrixWorld(true);
  prune(parent);
  return parent;
}
