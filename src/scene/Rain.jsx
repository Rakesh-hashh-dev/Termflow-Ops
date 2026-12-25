import { useRef, useState } from 'react';
import { BufferAttribute, BufferGeometry, LineBasicMaterial } from 'three';
import { GROUND } from './Ground.jsx';
import { useStory } from './story.js';

const DROPS = 760, TOP = 13, FALL = 15, LONG = 0.75, LEAN = 0.12;
const LINE = new LineBasicMaterial({ color: '#F3F8FB', transparent: true, opacity: 0.6, depthWrite: false });

// The same shower every time: a fixed scatter instead of chance.
const scatter = (i, step) => (i * step) % 1;
const SPOTS = Array.from({ length: DROPS }, (_, i) => [(scatter(i, 0.7549) - 0.5) * GROUND[0], scatter(i, 0.3247) * TOP, (scatter(i, 0.5698) - 0.5) * GROUND[1]]);

export default function Rain({heavy,economy}) {
  const [geometry] = useState(() => new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(DROPS * 6), 3)));
  const shown = useRef(null);
  useStory(({ ambient }) => {
    const count=economy?200:heavy?DROPS:420;
    geometry.setDrawRange(0,count*2);
    if (shown.current === ambient && shown.heavy===heavy) return;
    shown.heavy=heavy;
    shown.current = ambient;
    const { array } = geometry.attributes.position;
    SPOTS.forEach(([x, start, z], i) => {
      if(i>=count)return;
      const y = TOP - ((start + ambient * FALL) % TOP);
      array.set([x, y, z, x + LEAN*(heavy?3:1), y + LONG, z], i * 6);
    });
    geometry.attributes.position.needsUpdate = true;
  });
  return <lineSegments geometry={geometry} material={LINE} frustumCulled={false} />;
}
