import { useRef } from 'react';
import { useStory } from '../story.js';
import { M } from '../materials.js';
import { Box, Prism, Windows } from '../Parts.jsx';

// A low records office with a roster sheet on its front.
export function Registrar() {
  return (
    <>
      <Box m={M.stone} s={[2.6, 0.14, 2]} />
      <Box m={M.wall} s={[2.4, 1.36, 1.7]} p={[0, 0.14, 0]} />
      <Box m={M.brick} s={[2.55, 0.16, 1.85]} p={[0, 1.5, 0]} />
      <Box m={M.ink} s={[0.46, 0.85, 0.06]} p={[-0.78, 0.14, 0.86]} shadow={false} />
      <Box m={M.sheetGreen} s={[1.45, 0.95, 0.06]} p={[0.35, 0.38, 0.86]} shadow={false} />
      {[0.48, 0.72, 0.96].map(y => <Box key={y} m={M.paper} s={[1.25, 0.15, 0.03]} p={[0.35, y, 0.9]} shadow={false} />)}
      {[-0.4, 0.4].map(z => <Box key={z} m={M.glass} s={[0.06, 0.55, 0.42]} p={[1.22, 0.55, z]} shadow={false} />)}
    </>
  );
}

// Two pillars and a beam over the road, with a guard booth beside them.
export function Gate() {
  const arm=useRef(null);
  useStory(s=>{
    const active=s.step.where==='gate'||s.step.route?.includes('gate');
    arm.current.rotation.z=active && !s.lasting.trouble.gate ? 1.4*(s.still?1:Math.min(1,s.progress*4)) : 0;
  });
  return (
    <>
      <group ref={arm} position={[-.73,.72,.33]}>
        <Box m={M.paper} s={[1.42,.1,.07]} p={[.7,0,0]}/>
        {[.15,.53,.91,1.29].map(x=><Box key={x} m={M.red} s={[.18,.11,.08]} p={[x,0,0]}/>)}
      </group>
      {[-0.9, 0.9].map(x => <Box key={x} m={M.brick} s={[0.4, 1.5, 0.5]} p={[x, 0, 0]} />)}
      <Box m={M.wall} s={[2.3, 0.3, 0.46]} p={[0, 1.5, 0]} />
      <Box m={M.roof} s={[2.45, 0.1, 0.6]} p={[0, 1.8, 0]} />
      <Box m={M.violet} s={[0.9, 0.18, 0.04]} p={[0, 1.56, 0.25]} shadow={false} />
      <Box m={M.office} s={[0.75, 0.95, 0.75]} p={[-1.75, 0, 0]} />
      <Box m={M.ink} s={[0.9, 0.1, 0.9]} p={[-1.75, 0.95, 0]} />
      <Windows y={0.42} z={0.38} xs={[-1.75]} w={0.45} h={0.38} />
    </>
  );
}

const ARCH = Array.from({ length: 13 }, (_, i) => [1.28 * Math.cos((i / 12) * Math.PI), 0.55 * Math.sin((i / 12) * Math.PI)]);

// A small hall with a curved roof and a ranked list on the front.
export function BidFlow() {
  const bars=useRef([]);
  useStory(s=>{
    const animated=s.step.where==='bidflow' && !s.still && !s.lasting.trouble.bidflow;
    bars.current.forEach((bar,i)=>{
      const w=1.45-i*.4+(animated ? .16*Math.sin(s.progress*9+i):0);
      bar.scale.x=w;bar.position.x=w/2-.74;
    });
  });
  return (
    <>
      <Box m={M.stone} s={[2.6, 0.14, 2.4]} />
      <Box m={M.wall} s={[2.4, 1.2, 2.2]} p={[0, 0.14, 0]} />
      <Prism m={M.teal} points={ARCH} depth={2.3} p={[0, 1.34, 0]} />
      <Box m={M.ink} s={[0.06, 0.85, 0.5]} p={[1.22, 0.14, 0.3]} shadow={false} />
      <Box m={M.paper} s={[1.8, 0.95, 0.06]} p={[0, 0.26, 1.12]} shadow={false} />
      {[1.45, 1.05, 0.65].map((w, i) => <Box ref={el=>{bars.current[i]=el;}} key={w} m={M.violet} s={[w, 0.17, 0.04]} p={[w / 2 - 0.74, 0.91 - i * 0.26, 1.16]} shadow={false} />)}
    </>
  );
}
