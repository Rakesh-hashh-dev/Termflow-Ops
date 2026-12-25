import { useLayoutEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { STATIONS } from '../data/campus.js';
import { M } from './materials.js';
import { Box, Prism } from './Parts.jsx';
import { useStory } from './story.js';
import Office from './buildings/Office.jsx';
import { Desk, Print } from './buildings/Works.jsx';
import { Post, Records } from './buildings/Civic.jsx';
import Hostel from './buildings/Hostel.jsx';
import Tower from './buildings/Tower.jsx';
import { Admin, Health } from './buildings/Services.jsx';
import { BidFlow, Gate, Registrar } from './buildings/Students.jsx';

const BUILDINGS = { office: Office, print: Print, desk: Desk, records: Records, post: Post, hostel: Hostel, tower: Tower, health: Health, admin: Admin, registrar: Registrar, gate: Gate, bidflow: BidFlow };

// A building that is switched off turns grey. Materials are shared, so each part swaps its own.
// This runs before the buildings update, so that a reopened one can set its own parts again.
function useClosed(building, id, dim) {
  const painted = useRef(null);
  const last=useRef(null);
  function reopen() {
    painted.current?.forEach((material, part) => { part.material = material; });
    painted.current = null;
  }
  useStory(({ step }) => {
    const off = Boolean(step.off?.includes(id));
    const override=off?M.closed:dim?M.muted:null;
    if(override===last.current)return;
    last.current=override;
    reopen();
    if(!override)return;
    painted.current = new Map();
    building.current.traverse(part => {
      if (!part.isMesh) return;
      painted.current.set(part, part.material);
      part.material = override;
    });
  }, -0.5);
  useLayoutEffect(() => ()=>{last.current=null;reopen();}, []);
}

function Clickable({ id, at, onPick, children, dim }) {
  const canvas = useThree(state => state.gl.domElement);
  const building = useRef(null);
  useClosed(building, id, dim);
  return (
    <group ref={building} position={[at[0], 0, at[1]]}
      // e.delta is how far the pointer moved since it went down: a drag is not a click.
      onClick={e => { e.stopPropagation(); if (e.delta <= 6) onPick(id); }}
      onPointerOver={e => { e.stopPropagation(); canvas.style.cursor = 'pointer'; }}
      onPointerOut={() => { canvas.style.cursor = ''; }}>
      {children}
    </group>
  );
}

const TRIANGLE = [[-0.65, 0], [0.65, 0], [0, 1.1]];

// Where a warning sign stands when the usual spot is on a road or off the ground.
const SIGNS = { tower: [0.75, 1.6], records: [2.7, 1.9], post: [2.8, 1.5], admin: [1.9, 0.3], registrar: [2, 0.7], gate: [1.7, 0.2], bidflow: [1.9, 1.2] };

// A warning sign in front of a building that is in trouble.
function Warning({ id, at }) {
  const sign = useRef(null);
  const [x, z] = SIGNS[id] ?? [1.7, 2.8];
  useStory(story => { sign.current.visible = Boolean(story.lasting.trouble[id]); });
  return (
    <group ref={sign} visible={false} position={[at[0] + x, 0, at[1] + z]} rotation-y={Math.PI / 4}>
      <Box m={M.ink} s={[0.12, 0.7, 0.12]} />
      <Prism m={M.amber} points={TRIANGLE} depth={0.14} p={[0, 0.65, 0]} />
      <Box m={M.ink} s={[0.13, 0.4, 0.04]} p={[0, 1.02, 0.08]} />
      <Box m={M.ink} s={[0.13, 0.13, 0.04]} p={[0, 0.78, 0.08]} />
    </group>
  );
}

export default function Stations({ onPick, highlighted }) {
  return (
    <>
      {Object.entries(STATIONS).map(([id, { at }]) => {
        const Building = BUILDINGS[id];
        return (
          <group key={id}>
            <Clickable dim={highlighted && !highlighted.includes(id)} id={id} at={at} onPick={onPick}><Building /></Clickable>
            <Warning id={id} at={at} />
          </group>
        );
      })}
    </>
  );
}
