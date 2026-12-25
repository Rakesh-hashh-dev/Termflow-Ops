import { useRef } from 'react';
import { M } from '../materials.js';
import { Box, Cyl, Prism, Windows } from '../Parts.jsx';
import { useStory } from '../story.js';
import { Envelope } from '../Paper.jsx';

const PEDIMENT = [[-1.95, 0], [1.95, 0], [0, 0.58]];

// Steps, columns and a pediment.
export function Records() {
  return (
    <>
      <Box m={M.stone} s={[4.4, 0.16, 3.8]} />
      <Box m={M.stone} s={[4, 0.16, 3.4]} p={[0, 0.16, 0]} />
      <Box m={M.wall} s={[3.4, 1.7, 2.4]} p={[0, 0.32, -0.3]} />
      {[-1.5, -0.5, 0.5, 1.5].map(x => <Cyl key={x} m={M.stone} r={[0.15, 0.17]} h={1.7} p={[x, 0.32, 1.3]} />)}
      <Box m={M.stone} s={[3.9, 0.22, 3.3]} p={[0, 2.02, 0]} />
      <Prism m={M.ink} points={PEDIMENT} depth={3.3} p={[0, 2.24, 0]} />
      <Box m={M.ink} s={[0.7, 1.2, 0.06]} p={[0, 0.32, 0.92]} />
      {[-0.9, 0].map(z => <Box key={z} m={M.glass} s={[0.06, 0.7, 0.42]} p={[1.72, 0.85, z]} />)}
    </>
  );
}

// Striped awning, pillar box and the letters that wait outside.
export function Post() {
  const pile = useRef([]);
  useStory(story => pile.current.forEach((letter, n) => { letter.visible = n < story.lasting.pile; }));
  return (
    <>
      <Box m={M.stone} s={[4.2, 0.2, 3.4]} />
      <Box m={M.red} s={[3.5, 1.9, 2.4]} p={[-0.1, 0.2, -0.3]} />
      <Box m={M.stone} s={[3.8, 0.22, 2.7]} p={[-0.1, 2.1, -0.3]} />
      <Box m={M.wall} s={[1.7, 0.24, 0.1]} p={[-0.1, 2.32, 0.85]} />
      <Windows y={0.75} z={0.92} xs={[-1.3, 0.4]} w={0.8} h={0.7} />
      <Box m={M.ink} s={[0.6, 1.2, 0.06]} p={[-0.45, 0.2, 0.92]} />
      {Array.from({ length: 7 }, (_, i) => (
        <Box key={i} m={i % 2 ? M.paper : M.red} s={[0.5, 0.06, 0.9]} p={[-1.6 + i * 0.5, 1.62, 1.25]} rotation-x={0.38} />
      ))}
      <Cyl m={M.red} r={[0.24, 0.24]} h={0.85} p={[1.7, 0.2, 1.3]} />
      <Cyl m={M.ink} r={[0.28, 0.28]} h={0.12} p={[1.7, 1.05, 1.3]} />
      {Array.from({ length: 12 }, (_, i) => (
        <group key={i} ref={el => { pile.current[i] = el; }} visible={false} scale={0.58}
          position={[-1.45 + (i % 3) * 0.6, 0.2 + Math.floor(i / 3) * 0.08, 1.42]} rotation-y={((i * 37) % 10 - 5) / 25}>
          <Envelope />
        </group>
      ))}
    </>
  );
}
