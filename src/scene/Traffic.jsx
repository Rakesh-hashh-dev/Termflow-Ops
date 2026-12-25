import { useRef } from 'react';
import { DoubleSide, MeshBasicMaterial, Quaternion, RingGeometry, Vector3 } from 'three';
import { MAX_LETTERS, STATIONS } from '../data/campus.js';
import { letterAt, pathOf, pointAlong } from '../lib/timeline.js';
import { M } from './materials.js';
import { Envelope, Page } from './Paper.jsx';
import { useStory } from './story.js';

const paths = new Map();
function path(route) {
  if (!paths.has(route)) paths.set(route, pathOf(route));
  return paths.get(route);
}

// Tipping the letters towards the camera (about its right-hand axis) makes them readable.
const TILT = new Quaternion().setFromAxisAngle(new Vector3(1, 0, -1).normalize(), 0.38);

function place({ root, heading, envelope, timetable, sheet }, story, n) {
  const { route, count, carries } = story.step;
  const share = route && n < count ? letterAt(story.travel, n, count) : null;
  root.visible = share !== null;
  if (share === null) return;

  const road = path(route);
  const [x, z] = pointAlong(road, share);
  const ahead = share < 0.99;
  const [x2, z2] = pointAlong(road, share + (ahead ? 0.01 : -0.01));
  const sign = ahead ? 1 : -1;
  let angle = Math.atan2((z - z2) * sign, (x2 - x) * sign);
  // Half a turn looks the same except that the flap must stay on the far side.
  if (Math.sin(angle) + Math.cos(angle) < 0) angle += Math.PI;

  // Long queues go two abreast and a bit smaller, so single letters can still be told apart.
  const crowded = count > 6;
  const side = crowded ? (n % 2 ? 0.24 : -0.24) : 0;
  const hop = story.still ? 0 : Math.abs(Math.sin(share * 22 + n)) * 0.18;
  root.position.set(x + Math.sin(angle) * side, 0.45 + hop + n * 0.006, z + Math.cos(angle) * side);
  root.scale.setScalar(crowded ? 0.82 : 1.15);
  heading.rotation.y = angle;
  envelope.rotation.x = story.still ? 0 : .18*Math.sin(share*Math.PI*2);
  const fold=story.still?1:Math.min(1,.32+Math.min(share,1-share)*5);
  heading.scale.z=fold;
  envelope.visible = carries === 'notice';
  timetable.visible = carries === 'timetable';
  sheet.visible = carries === 'sheet';
}

export function Letters() {
  const letters = useRef(Array.from({ length: MAX_LETTERS }, () => ({})));
  useStory(story => letters.current.forEach((letter, n) => place(letter, story, n)));
  return letters.current.map((_, n) => {
    const set = part => el => { letters.current[n][part] = el; };
    return (
      <group key={n} ref={set('root')} visible={false}>
        <group quaternion={TILT}>
          <group ref={set('heading')}>
            <group ref={set('envelope')}><Envelope /></group>
            <group ref={set('timetable')}><Page colour={M.stripeBlue} /></group>
            <group ref={set('sheet')}><Page colour={M.sheetGreen} /></group>
          </group>
        </group>
      </group>
    );
  });
}

const RING = new RingGeometry(0.93, 1, 64);
const RING_MATERIAL = new MeshBasicMaterial({ color: '#5F4DC4', transparent: true, side: DoubleSide, depthWrite: false });

// Spreads from the clock tower when it starts a job.
export function Ring() {
  const ring = useRef(null);
  useStory(story => {
    const share = story.progress / 0.4;
    ring.current.visible = Boolean(story.step.ring) && share < 1;
    ring.current.scale.setScalar(1 + share * 11);
    RING_MATERIAL.opacity = 0.8 * Math.max(0, 1 - share);
  });
  const [x, z] = STATIONS.tower.at;
  return <mesh ref={ring} geometry={RING} material={RING_MATERIAL} position={[x, 0.12, z]} rotation-x={-Math.PI / 2} visible={false} />;
}
