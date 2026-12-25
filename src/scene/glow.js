import { AdditiveBlending, BufferAttribute, CircleGeometry, MeshBasicMaterial } from 'three';

// A pool of light on the ground: bright in the middle and nothing at the rim.
export function pool(radius) {
  const disc = new CircleGeometry(radius, 20).rotateX(-Math.PI / 2);
  const { count } = disc.attributes.position;
  return disc.setAttribute('color', new BufferAttribute(new Float32Array(count * 3).fill(1, 0, 3), 3));
}
export const glow = (color, opacity = 1) => new MeshBasicMaterial({ color, opacity, transparent: true, depthWrite: false, blending: AdditiveBlending, vertexColors: true });
