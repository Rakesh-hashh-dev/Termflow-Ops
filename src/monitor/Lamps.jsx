import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { MeshBasicMaterial, SphereGeometry } from 'three';
import { STATIONS } from '../data/campus.js';
import { glow, pool } from '../scene/glow.js';
import { M } from '../scene/materials.js';
import { Box, Cyl } from '../scene/Parts.jsx';
import { LAMPS } from './jobs.js';

const BULB = new SphereGeometry(0.34, 16, 12);
const POOL = pool(1.5);
const LIT = Object.fromEntries(Object.entries(LAMPS).map(([lamp, colour]) => [lamp, { bulb: new MeshBasicMaterial({ color: colour }), pool: glow(colour, lamp === 'off' ? 0 : 0.55) }]));

// Where the first lamp of a building stands and which way the next ones go, clear of the roads
// and of the neighbours' labels.
const POSTS = { desk: [[-1.2, 2], [-1, 0]], admin: [[1.7, 0.5], [0, -1]], post: [[2.6, -1.2], [0, -1]], health: [[1.5, 0.9], [0, 1]], records: [[-2.7, 2.1], [0, 1]], tower: [[1.4, 1.3], [1, 0]] };

// One lamp per job, in front of the building where the job works.
export default function Lamps({ jobs }) {
  const invalidate = useThree(state => state.invalidate);
  useEffect(() => { invalidate(); }, [jobs, invalidate]);
  const placed = {};
  return jobs.map(({ id, at, lamp }) => {
    const n = (placed[at] = (placed[at] ?? -1) + 1);
    const [[x, z], [dx, dz]] = POSTS[at];
    return (
      <group key={id} position={[STATIONS[at].at[0] + x + dx * n * 0.95, 0, STATIONS[at].at[1] + z + dz * n * 0.95]}>
        <Box m={M.stone} s={[0.4, 0.12, 0.4]} />
        <Cyl m={M.ink} r={[0.07, 0.07]} h={1.2} p={[0, 0.1, 0]} n={8} />
        <mesh geometry={BULB} material={LIT[lamp].bulb} position={[0, 1.55, 0]} />
        <mesh geometry={POOL} material={LIT[lamp].pool} position={[0, 0.09, 0]} />
      </group>
    );
  });
}
