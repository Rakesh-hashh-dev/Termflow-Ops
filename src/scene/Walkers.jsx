import { useRef } from 'react';
import { ConeGeometry, CylinderGeometry, SphereGeometry } from 'three';
import { crowdAt, walkOf, whereabouts } from '../lib/walk.js';
import { Box } from './Parts.jsx';
import { M, mat } from './materials.js';
import { useStory } from './story.js';

const BODY = new CylinderGeometry(0.09, 0.17, 0.44, 8).translate(0, 0.24, 0);
const HEAD = new SphereGeometry(0.115, 10, 8).translate(0, 0.56, 0);
const UMBRELLA = new ConeGeometry(0.36, 0.2, 8).translate(0, 0.86, 0);

// Clothes keep clear of the colours that mean something: see Legend.jsx.
const SKIN = ['#8D5B3F', '#A8714E', '#6F4530'].map((colour) => mat(colour));
const PEOPLE = [
  ['hostel>records', '#E07A5F', 0],
  ['hostel>gate', '#F6EFE0', 9],
  ['registrar>gate', '#D06A8C', 13],
  ['desk>records', '#F6EFE0', 2],
  ['hostel>registrar', '#3F9AA0', 21],
  ['gate>bidflow', '#E07A5F', 4],
  ['office>print', '#D06A8C', 6],
  ['hostel>bidflow', '#F6EFE0', 30],
  ['print>desk', '#3F9AA0', 11],
  ['health>records', '#E07A5F', 16],
  ['hostel>records', '#D06A8C', 19],
  ['admin>records', '#3F9AA0', 8],
].map(([route, colour, start], i) => ({
  walk: walkOf(route),
  shirt: mat(colour),
  skin: SKIN[i % SKIN.length],
  start,
}));

// People walking along the road edges. They carry nothing: the letters tell the story.
export default function Walkers({ economy }) {
  const people = useRef([]);
  const out = useRef(null);
  useStory((story) => {
    const wanted = Math.min(
      economy ? 5 : 12,
      crowdAt(story.minutes, story.look === 'monsoon' ? 'rain' : story.look),
    );
    // A big jump of the clock sets the scene at once. Otherwise people finish their walk first.
    const jump = !out.current || Math.abs(story.minutes - out.current.minutes) > 30;
    out.current ??= { on: [] };
    out.current.minutes = story.minutes;
    PEOPLE.forEach(({ walk, start }, i) => {
      const spot = whereabouts(walk, start + story.ambient * (0.88 + (i % 4) * 0.09));
      if (jump || story.still || !spot) out.current.on[i] = i < wanted;
      const { root, umbrella } = people.current[i];
      root.visible = Boolean(spot) && out.current.on[i];
      if (!root.visible) return;
      root.position.set(spot.x, 0.06 + Math.abs(Math.sin(story.ambient * 7 + i)) * 0.035, spot.z);
      root.rotation.y = spot.angle;
      root.scale.setScalar(1.35 * spot.size);
      umbrella.visible = story.look === 'rain' || story.look === 'monsoon';
    });
  });
  const peopleMeshes = PEOPLE.map(({ shirt, skin }, i) => {
    const set = (part) => (el) => {
      people.current[i] = { ...people.current[i], [part]: el };
    };
    return (
      <group key={i} ref={set('root')} visible={false}>
        <mesh geometry={BODY} material={shirt} castShadow />
        <mesh geometry={HEAD} material={skin} castShadow />
        <mesh ref={set('umbrella')} geometry={UMBRELLA} material={i % 2 ? M.ink : M.brick} castShadow />
      </group>
    );
  });
  return (
    <>
      {peopleMeshes}
      {!economy && <Courier />}
    </>
  );
}

const lane = walkOf('post>hostel', 0.29);
function Courier() {
  const bike = useRef(null);
  useStory((s) => {
    const spot = whereabouts(lane, s.ambient * 1.8 + 3);
    const active =
      spot && s.minutes >= 450 && s.minutes < 1120 && !s.step.off?.includes('post') && s.look !== 'monsoon';
    bike.current.visible = Boolean(active);
    if (!active) return;
    bike.current.position.set(spot.x, 0.08, spot.z);
    bike.current.rotation.y = spot.angle;
    bike.current.scale.setScalar(spot.size);
  });
  return (
    <group ref={bike}>
      {[-0.34, 0.34].map((z) => (
        <mesh key={z} position={[0, 0.2, z]} rotation-y={Math.PI / 2} material={M.ink}>
          <torusGeometry args={[0.18, 0.025, 5, 18]} />
        </mesh>
      ))}
      <Box m={M.red} s={[0.07, 0.08, 0.72]} p={[0, 0.28, 0]} />
      <Box m={M.ink} s={[0.05, 0.45, 0.05]} p={[0, 0.18, 0.34]} />
      <Box m={M.brick} s={[0.34, 0.25, 0.27]} p={[0, 0.42, -0.34]} />
      <group position={[0, 0.32, 0]} rotation-x={0.19}>
        <mesh geometry={BODY} material={M.teal} />
        <mesh geometry={HEAD} material={SKIN[0]} />
      </group>
    </group>
  );
}
