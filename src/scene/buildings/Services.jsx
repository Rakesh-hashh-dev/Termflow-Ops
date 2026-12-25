import {useRef} from 'react';
import { useStory } from '../story.js';
import { M } from '../materials.js';
import { Box, Cyl, Windows } from '../Parts.jsx';

// A small white clinic with a green cross on the wall and the roof.
export function Health() {
  const beacon=useRef(null);
  useStory(s=>{
    const alert=s.step.where==='health'&&Object.keys(s.lasting.trouble).length;
    beacon.current.scale.y=alert&&!s.still?1.4+.35*Math.sin(s.ambient*5):1;
  });
  return (
    <>
      <Cyl ref={beacon} m={M.amber} r={[.09,.11]} h={.27} p={[.72,1.47,.74]} n={8}/>
      <Box m={M.stone} s={[2.4, 0.18, 2.6]} />
      <Box m={M.paper} s={[1.9, 1.15, 2.1]} p={[0, 0.18, 0]} />
      <Box m={M.stone} s={[2.1, 0.14, 2.3]} p={[0, 1.33, 0]} />
      <Box m={M.cross} s={[1.3, 0.1, 0.42]} p={[0, 1.47, 0]} />
      <Box m={M.cross} s={[0.42, 0.1, 1.3]} p={[0, 1.471, 0]} />
      <Box m={M.cross} s={[0.06, 0.72, 0.24]} p={[0.97, 0.4, 0]} />
      <Box m={M.cross} s={[0.06, 0.24, 0.72]} p={[0.971, 0.64, 0]} />
      <Box m={M.ink} s={[0.46, 0.8, 0.06]} p={[-0.4, 0.18, 1.07]} />
      <Windows y={0.55} z={1.07} xs={[0.4]} />
    </>
  );
}

// Two storeys with a flag on the roof.
export function Admin() {
  return (
    <>
      <Box m={M.stone} s={[2.1, 0.14, 2.1]} />
      <Box m={M.office} s={[1.75, 1.45, 1.65]} p={[0, 0.14, 0]} />
      <Box m={M.wall} s={[1.85, 0.08, 1.75]} p={[0, 0.83, 0]} />
      <Box m={M.ink} s={[1.95, 0.14, 1.85]} p={[0, 1.59, 0]} />
      <Windows y={1.02} z={0.84} xs={[-0.5, 0, 0.5]} w={0.32} h={0.42} />
      <Windows y={0.32} z={0.84} xs={[-0.5, 0.5]} w={0.32} h={0.4} />
      <Box m={M.ink} s={[0.36, 0.62, 0.06]} p={[0, 0.14, 0.84]} />
      {[-0.4, 0.4].flatMap(z => [0.32, 1.02].map(y => <Box key={`${y},${z}`} m={M.glass} s={[0.06, 0.42, 0.36]} p={[0.88, y, z]} />))}
      <Cyl m={M.ink} r={[0.035, 0.035]} h={0.5} n={8} p={[-0.4, 1.73, -0.3]} />
      <Box m={M.violet} s={[0.56, 0.28, 0.04]} p={[-0.1, 1.94, -0.3]} />
    </>
  );
}
