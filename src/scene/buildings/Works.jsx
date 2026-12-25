import { useRef } from 'react';
import { M } from '../materials.js';
import { Box, Cyl, Prism, Windows } from '../Parts.jsx';
import { useStory } from '../story.js';

const TOOTH = [[-0.63, 0], [0.63, 0], [-0.63, 0.85]];

// Saw-tooth roof, chimney and a paper roll that turns while printing.
export function Print() {
  const roll = useRef(null);
  useStory((story, dt) => {
    if (story.step.where === 'print' && !story.still && story.playing && !story.lasting.trouble.print) roll.current.rotation.x += dt * 7;
  });
  return (
    <>
      <Box m={M.stone} s={[4.2, 0.2, 3.4]} />
      <Box m={M.brick} s={[3.8, 1.5, 3]} p={[0, 0.2, 0]} />
      <Windows y={0.75} z={1.52} xs={[-1.4, -0.5]} />
      {[-1.27, 0, 1.27].map(x => <Prism key={x} m={M.roof} points={TOOTH} depth={3.05} p={[x, 1.7, 0]} />)}
      <Cyl m={M.stone} r={[0.24, 0.32]} h={1.3} p={[-1.3, 1.6, -1]} />
      <Box m={M.ink} s={[1.4, 1.15, 0.06]} p={[1, 0.2, 1.52]} />
      <group ref={roll} position={[1, 0.72, 1.95]}>
        <Cyl m={M.paper} r={[0.42, 0.42]} h={1.1} p={[0, -0.55, 0]} n={24} rotation-z={Math.PI / 2} />
        {[0, 2, 4].map(a => <Box key={a} m={M.violet} s={[1.12, 0.1, 0.1]} p={[0, Math.cos(a) * 0.4 - 0.05, Math.sin(a) * 0.4]} />)}
      </group>
    </>
  );
}

const CARD_COLOURS = [M.violet, M.paper, M.red, M.paper];
const GABLE = [[-2.1, 0], [2.1, 0], [0, 0.65]];

// A notice board under a roof.
export function Desk() {
  const cards = useRef([]);
  useStory(story => {
    const busy = story.step.where === 'desk' && !(story.still && !story.playing) && !story.lasting.trouble.desk;
    cards.current.forEach((card, n) => {
      card.position.z = 0.2 + (busy ? Math.max(0, Math.sin(story.progress * 14 - n)) * 0.1 : 0);
    });
  });
  return (
    <>
      <Box m={M.stone} s={[3.8, 0.2, 3]} />
      {[-1.55, 1.55].flatMap(x => [-1.1, 1.1].map(z => <Box key={`${x},${z}`} m={M.ink} s={[0.16, 1.6, 0.16]} p={[x, 0.2, z]} />))}
      <Prism m={M.teal} points={GABLE} depth={3.2} p={[0, 1.8, 0]} />
      <Box m={M.wall} s={[2.7, 1.2, 0.14]} p={[0, 0.45, 0.1]} />
      {Array.from({ length: 8 }, (_, i) => (
        <Box key={i} ref={el => { cards.current[i] = el; }} m={CARD_COLOURS[i % 4]} s={[0.46, 0.45, 0.05]}
          p={[-0.95 + (i % 4) * 0.63, 0.55 + (i < 4 ? 0.55 : 0), 0.2]} />
      ))}
      <Box m={M.brick} s={[2.2, 0.55, 0.5]} p={[0, 0.2, 1]} />
    </>
  );
}
