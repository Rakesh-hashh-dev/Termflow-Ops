import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, Vector2 } from 'three';
import { M } from './materials.js';

// Geometries are shared between all parts of the same shape.
const UNIT = new BoxGeometry(1, 1, 1);
const cache = new Map();
function shared(key, make) {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
}

// In every part, p[1] is the underside.
export function Box({ m, s: [w, h, d], p: [x, y, z] = [0, 0, 0], shadow = true, ...props }) {
  return <mesh geometry={UNIT} material={m} scale={[w, h, d]} position={[x, y + h / 2, z]} castShadow={shadow} receiveShadow {...props} />;
}

export function Cyl({ m, r: [top, bottom], h, p: [x, y, z], n = 16, ...props }) {
  const geometry = shared(`c${top},${bottom},${h},${n}`, () => new CylinderGeometry(top, bottom, h, n));
  return <mesh geometry={geometry} material={m} position={[x, y + h / 2, z]} castShadow receiveShadow {...props} />;
}

// A flat outline pushed out by `depth`, centred on p.
export function Prism({ m, points, depth, p, ...props }) {
  const geometry = shared(`p${points},${depth}`, () => {
    const shape = new Shape(points.map(a => new Vector2(...a)));
    return new ExtrudeGeometry(shape, { depth, bevelEnabled: false }).translate(0, 0, -depth / 2);
  });
  return <mesh geometry={geometry} material={m} position={p} castShadow receiveShadow {...props} />;
}

export function Windows({ y, z, xs, w = 0.42, h = 0.55 }) {
  return xs.map(x => <Box key={x} m={M.glass} s={[w, h, 0.06]} p={[x, y, z]} />);
}

