import { useEffect, useMemo, useRef } from 'react';
import { CanvasTexture, SRGBColorSpace } from 'three';
import { M, mat } from '../materials.js';
import { Box, Windows } from '../Parts.jsx';
import { useStory } from '../story.js';

const FILLS = ['#CFE3F7', '#FBE3B5', '#E3DBFA', '#D5EFD9'];
const STATE = { moved: 1, rearranged: 2 };

// state 0: as published, 1: one class moved, 2: a whole day rearranged
function drawSheet(c, state) {
  c.fillStyle = '#FFF'; c.fillRect(0, 0, 512, 416);
  c.fillStyle = '#1F7A4D'; c.fillRect(0, 0, 512, 52);
  c.fillStyle = '#D9EADF'; c.fillRect(0, 52, 78, 364);
  for (let y = 0; y < 7; y++) for (let x = 0; x < 6; x++) {
    let fill = (x * 5 + y * 3) % 7 < 4 ? FILLS[(x + y * 2) % 4] : null;
    if (x === 2 && y === 2) fill = state ? null : '#F2A93B';
    if (x === 2 && y === 5) fill = state ? '#5F4DC4' : null;
    if (state === 2 && (x === 2 || x === 4)) fill = '#5F4DC4';
    if (fill) { c.fillStyle = fill; c.fillRect(81 + x * 72, 55 + y * 52, 67, 47); }
  }
  c.strokeStyle = '#AEBFB4'; c.lineWidth = 3;
  c.beginPath();
  for (let x = 0; x < 7; x++) { c.moveTo(78 + x * 72, 0); c.lineTo(78 + x * 72, 416); }
  for (let y = 0; y < 8; y++) { c.moveTo(0, 52 + y * 52); c.lineTo(512, 52 + y * 52); }
  c.stroke();
}

// The roof is the spreadsheet.
export default function Office() {
  const roof = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 416;
    const context = canvas.getContext('2d');
    drawSheet(context, 0);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    const top = mat('#FFFFFF', { map: texture });
    const edge = M.sheetGreen;
    return { context, texture, top, faces: [edge, edge, top, edge, edge, edge] };
  }, []);
  useEffect(() => () => { roof.texture.dispose(); roof.top.dispose(); }, [roof]);

  const drawn = useRef(0);
  useStory(story => {
    const state = STATE[story.lasting.sheet] ?? 0;
    if (state === drawn.current) return;
    drawn.current = state;
    drawSheet(roof.context, state);
    roof.texture.needsUpdate = true;
  });

  return (
    <>
      <Box m={M.stone} s={[4.2, 0.2, 3.4]} />
      <Box m={M.wall} s={[3.8, 1.7, 3]} p={[0, 0.2, 0]} />
      <Windows y={0.8} z={1.52} xs={[-1.35, -0.65, 0.65, 1.35]} />
      <Box m={M.ink} s={[0.55, 1, 0.06]} p={[0, 0.2, 1.52]} />
      {[-0.8, 0, 0.8].map(z => <Box key={z} m={M.glass} s={[0.06, 0.55, 0.42]} p={[1.92, 0.8, z]} />)}
      <Box m={roof.faces} s={[4.2, 0.22, 3.4]} p={[0, 1.9, 0]} />
    </>
  );
}
