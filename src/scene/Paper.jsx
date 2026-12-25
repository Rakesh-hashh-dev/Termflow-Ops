import { M } from './materials.js';
import { Box, Prism } from './Parts.jsx';

const FLAP = [[-0.47, 0], [0.47, 0], [0, -0.42]];

// Both lie flat, about one unit long, centred on their underside.
export function Envelope() {
  return (
    <>
      <Box m={M.noticeFlap} s={[1.08, 0.06, 0.8]} />
      <Box m={M.paper} s={[0.96, 0.08, 0.68]} p={[0, 0.05, 0]} />
      <Prism m={M.noticeFlap} points={FLAP} depth={0.04} p={[0, 0.145, -0.34]} rotation-x={-Math.PI / 2} />
    </>
  );
}

export function Page({ colour }) {
  return (
    <>
      <Box m={colour} s={[1.04, 0.05, 0.84]} />
      <Box m={M.paper} s={[0.94, 0.08, 0.74]} p={[0, 0.04, 0]} />
      {[-0.22, 0, 0.22].map(z => <Box key={z} m={colour} s={[0.76, 0.03, 0.11]} p={[0, 0.115, z]} />)}
    </>
  );
}
