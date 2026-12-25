import { useLayoutEffect, useMemo, useRef } from 'react';
import { Color, ConeGeometry, CylinderGeometry, MeshBasicMaterial, Object3D, SphereGeometry } from 'three';
import { STATIONS } from '../data/campus.js';
import { glow, pool } from './glow.js';
import { LEGS } from './Ground.jsx';
import { mat } from './materials.js';
import { useStory } from './story.js';

const CLAY = mat('#A65A3A');
const FLAME = new MeshBasicMaterial({ color: '#FFD36B' });
const GLOW = glow('#FF9A2E');
const BEAD = new MeshBasicMaterial();
const SHAPES = {
  bowl: new CylinderGeometry(0.13, 0.07, 0.09, 8).translate(0, 0.045, 0),
  flame: new ConeGeometry(0.06, 0.2, 6).translate(0, 0.19, 0),
  glow: pool(0.62).translate(0, 0.075, 0),
  bead: new SphereGeometry(0.075, 6, 5),
};

// Small lamps along both sides of the roads, except where a road or a building is in the way.
const BLOCKED = 0.62;
const LAMPS = [];
for (const [a, b] of LEGS) {
  const along = a[0] === b[0] ? 1 : 0;
  const [from, to] = [a[along], b[along]].sort((x, y) => x - y);
  for (let at = from; at <= to; at += 0.95) for (const side of [-0.72, 0.72]) {
    const spot = along ? [a[0] + side, at] : [at, a[1] + side];
    const onRoad = LEGS.some(([c, d]) => spot.every((v, i) => v > Math.min(c[i], d[i]) - BLOCKED && v < Math.max(c[i], d[i]) + BLOCKED));
    const inside = Object.entries(STATIONS).some(([id, s]) => Math.abs(spot[0] - s.at[0]) < (id === 'hostel' ? 3.1 : 2.4) && Math.abs(spot[1] - s.at[1]) < 2.1);
    const near = LAMPS.some(l => Math.hypot(l[0] - spot[0], l[1] - spot[1]) < 0.6);
    if (!onRoad && !inside && !near) LAMPS.push(spot);
  }
}

// Marigold strings along the two roof edges that face the visitor: half width, height, front and back.
const EDGES = {
  office: [2.12, 2, 1.74, -1.7], print: [1.95, 1.72, 1.56, -1.5], desk: [1.75, 1.8, 1.65, -1.6], records: [1.98, 2.1, 1.7, -1.65],
  post: [1.84, 2.18, 1.1, -1.65], hostel: [2.74, 3.98, 1.64, -1.6], tower: [0.8, 4, 0.8, -0.78], health: [1.08, 1.4, 1.2, -1.15],
  admin: [1, 1.62, 0.96, -0.92], registrar: [1.3, 1.56, 0.96, -0.92], gate: [1.24, 1.8, 0.34, -0.3], bidflow: [1.24, 1.32, 1.2, -1.1],
};
const FLOWERS = ['#F28C1B', '#FFC83D', '#F28C1B', '#E4572E'].map(hex => new Color(hex));

function stringOf([half, y, front, back]) {
  const beads = [];
  for (const [from, to] of [[[-half, front], [half, front]], [[half, front], [half, back]]]) {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const swags = Math.max(1, Math.round(length / 1.05));
    const count = Math.round(length / 0.15);
    for (let i = 0; i <= count; i++) {
      const share = i / count, hang = (share * swags) % 1;
      beads.push([from[0] + (to[0] - from[0]) * share, y - hang * (1 - hang) * 1.1, from[1] + (to[1] - from[1]) * share]);
    }
  }
  return beads;
}

const dummy = new Object3D();
function Many({ shape, material, spots, colours, ref, ...props }) {
  const own = useRef(null);
  useLayoutEffect(() => {
    spots.forEach(([x, y, z], i) => {
      dummy.position.set(x, y, z);
      dummy.updateMatrix();
      own.current.setMatrixAt(i, dummy.matrix);
      if (colours) own.current.setColorAt(i, colours[i % colours.length]);
    });
    own.current.instanceMatrix.needsUpdate = true;
    if (colours) own.current.instanceColor.needsUpdate = true;
  }, [spots, colours]);
  return <instancedMesh ref={el => { own.current = el; ref?.(el); }} args={[shape, material, spots.length]} frustumCulled={false} {...props} />;
}

export default function Diwali() {
  const strings = useRef({});
  const lamps = useMemo(() => LAMPS.map(([x, z]) => [x, 0, z]), []);
  const hung = useMemo(() => Object.entries(EDGES).map(([id, edge]) => [id, stringOf(edge)]), []);
  useStory(({ step, night, ambient, still }) => {
    GLOW.opacity = (.43 + (still ? 0 : .05*Math.sin(ambient*3))) * night;
    // A building that is switched off has no lights either.
    for (const id in strings.current) if (strings.current[id]) strings.current[id].visible = !step.off?.includes(id);
  });
  return (
    <>
      <Many shape={SHAPES.bowl} material={CLAY} spots={lamps} />
      <Many shape={SHAPES.flame} material={FLAME} spots={lamps} />
      <Many shape={SHAPES.glow} material={GLOW} spots={lamps} />
      {hung.map(([id, beads]) => (
        <group key={id} position={[STATIONS[id].at[0], 0, STATIONS[id].at[1]]}>
          <Many ref={el => { strings.current[id] = el; }} shape={SHAPES.bead} material={BEAD} spots={beads} colours={FLOWERS} />
        </group>
      ))}
    </>
  );
}
