import Garden from './Garden.jsx';
import { IcosahedronGeometry } from 'three';
import { ROUTES } from '../data/campus.js';
import { M } from './materials.js';
import { Box, Cyl } from './Parts.jsx';

export const GROUND = [27, 21.6];
const ROAD = 1.1;

// Each leg once, even when several routes use it.
const legs = new Map();
for (const points of Object.values(ROUTES)) {
  for (let i = 1; i < points.length; i++) {
    const ends = [points[i - 1], points[i]];
    legs.set(ends.map(String).sort().join('|'), ends);
  }
}
export const LEGS = [...legs.values()];
// Every slab gets its own height, so crossing roads don't flicker.
const ROADS = [...legs].map(([key, [a, b]], i) => ({
  key,
  s: [Math.abs(a[0] - b[0]) + ROAD, 0.05 + i * 0.002, Math.abs(a[1] - b[1]) + ROAD],
  p: [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2],
}));

const TREES = [[-12, 9, 1], [-12.2, 2, 1.2], [-12, -8.5, 1], [-1.6, -6, 0.9], [-5.8, -0.9, 0.8], [-7.2, 9.95, 0.9], [-2.8, 0.2, 0.7], [3.3, -5.8, 1], [6.4, 9.6, 1], [12.2, 6.2, 1.2], [11.4, -5.8, 1.1], [12, -1.6, 0.8], [10.9, -3.7, 0.8], [-9, 9.4, 0.9], [-11.9, -1.2, 0.8], [1.8, 3, 0.7], [10.8, -9.3, 0.9], [-1.2, -9.6, 0.8], [-6, -9.5, 1]];
const CROWN = new IcosahedronGeometry(0.72, 1);

export default function Ground({level,look}) {
  return (
    <>
      <Garden level={level} look={look}/>
      {ROADS.map(road => <Box key={road.key} m={M.road} s={road.s} p={road.p} shadow={false} />)}
      {TREES.map(([x, z, s],i) => (
        <group key={`${x},${z}`}>
          <Cyl m={M.trunk} r={[0.1 * s, 0.13 * s]} h={0.7 * s} p={[x, 0, z]} n={6} />
          <mesh geometry={CROWN} material={(x + z) % 2 > 0 ? M.leaf : M.leaf2} position={[x, 1.2 * s, z]} scale={i%3?[s,1.14*s,s]:[s*.7,1.85*s,s*.7]} castShadow />
        </group>
      ))}
    </>
  );
}
