import { useLayoutEffect, useRef } from 'react';
import { BoxGeometry, BufferAttribute, Color, IcosahedronGeometry, Object3D, TorusGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { STATIONS } from '../data/campus.js';
import { pool, glow } from './glow.js';
import { M, mat } from './materials.js';
import { useStory } from './story.js';

const unit = new BoxGeometry(),
  shrub = new IcosahedronGeometry(0.5, 0),
  wheel = new TorusGeometry(0.22, 0.025, 5, 18);
const lawn = new RoundedBoxGeometry(27, 0.42, 21.6, 2, 0.19);
const edge = new RoundedBoxGeometry(26.94, 0.28, 21.54, 2, 0.12);
const rock = new RoundedBoxGeometry(26.7, 0.68, 21.3, 2, 0.22);
const paint = mat('#ffffff');
const halo = glow('#ffc776', 0.5),
  disc = pool(1.3);
const bulbs = mat('#fff1c8', { emissive: '#ffbd69' });
const stone = mat('#c6b193');
const details = [],
  leaves = [],
  flowers = [],
  lamps = [],
  bikes = [];
const iron = '#344559',
  oak = '#ae6544',
  cream = '#fbe9c0';
const block = (...args) => details.push(args);
const garden = [
  [-12.4, 4.9],
  [-6.4, 6],
  [-6, -5.7],
  [1.1, -6.2],
  [10.6, -6.4],
  [12, 4],
  [4.8, 6.4],
  [-7, 9.1],
  [0.3, 9.6],
  [-11, -6.1],
  [-2.6, 3.4],
];
garden.forEach(([x, z], i) => {
  block(x, 0.09, z, 1.88, 0.18, 0.63, '#c7bd99');
  for (let j = 0; j < 5; j++) {
    leaves.push([
      x - 0.68 + j * 0.34,
      0.25,
      z,
      0.57,
      0.36 + 0.17 * ((i + j) % 3),
      0.58,
      ['#3b774f', '#528555', '#779852'][(i + j) % 3],
    ]);
    for (let n = 0; n < 3; n++)
      flowers.push([
        x - 0.74 + j * 0.33 + 0.09 * n,
        0.48 + 0.085 * ((i + j) % 3),
        z + 0.1 * Math.sin(j + n),
        0.14,
        0.13,
        0.14,
        i % 2 ? '#ffbd65' : '#ed8267',
      ]);
  }
});
for (const [x, z] of [
  [-8.2, 2],
  [-0.2, -0.2],
  [6.2, 2.5],
  [4, 8.7],
  [-5.2, 4.2],
  [8.6, -7.2],
  [-8.1, -7.2],
  [10.1, 0.65],
]) {
  block(x, 0.8, z, 0.072, 1.6, 0.072, iron);
  block(x, 0.2, z, 0.16, 0.4, 0.16, iron);
  block(x, 1.78, z, 0.29, 0.075, 0.29, iron);
  lamps.push([x, 1.6, z, 0.2, 0.28, 0.2, '#fff7cc']);
}
for (const [x, z] of [
  [-6.6, 3.3],
  [2.2, 6.5],
  [4.8, -6.8],
  [-1, 8.95],
  [10.6, -1.7],
]) {
  for (const dx of [-0.48, 0.48]) block(x + dx, 0.18, z, 0.1, 0.32, 0.39, iron);
  for (const dz of [-0.13, 0, 0.13]) block(x, 0.36, z + dz, 1.38, 0.08, 0.11, oak);
  block(x, 0.55, z - 0.18, 1.38, 0.19, 0.08, oak);
}
for (const [x, z] of [
  [-6.4, 7.65],
  [9.8, -2.1],
  [8.4, 9.4],
]) {
  for (const dx of [-0.34, 0.34]) bikes.push([x + dx, 0.25, z, 1, 1, 1, iron]);
  block(x, 0.42, z, 0.68, 0.06, 0.07, '#cf6048');
  block(x + 0.33, 0.48, z, 0.045, 0.42, 0.045, iron);
  block(x - 0.18, 0.55, z, 0.18, 0.08, 0.07, iron);
}
for (let n = 0; n < 44; n++)
  for (const side of [-1, 1]) block(-12.9 + n * 0.6, 0.035, side * 10.52, 0.57, 0.095, 0.18, '#dbd3ae');
for (let n = 0; n < 34; n++)
  for (const side of [-1, 1]) block(side * 13.23, 0.035, -10 + n * 0.6, 0.18, 0.095, 0.57, '#dbd3ae');
for (let n = 0; n < 22; n++) block(-8 + n * 0.66, 0.076, -8, 0.32, 0.008, 0.045, cream);
for (let n = 0; n < 24; n++) block(-4.4, 0.08, -2.6 + n * 0.42, 0.045, 0.009, 0.22, cream);
// Facade details, steps, rooftop plant and balcony rails
for (const y of [1.42, 2.59]) {
  block(7, y, -2.31, 5.32, 0.075, 0.41, cream);
  block(7, y + 0.3, -2.13, 5.32, 0.045, 0.045, iron);
  for (let i = 0; i < 17; i++) block(4.41 + i * 0.323, y + 0.16, -2.13, 0.026, 0.31, 0.026, iron);
}
block(-9, 1.34, 7.75, 1.35, 0.13, 0.65, '#28635f');
for (const x of [-9.6, -8.4]) block(x, 0.68, 7.99, 0.075, 1.33, 0.075, cream);
for (let i = 0; i < 3; i++) block(-9, 0.05 + i * 0.04, 8.4 - i * 0.22, 1.56, 0.1 + i * 0.08, 0.23, '#d1c2ad');
for (let i = 0; i < 4; i++) block(-10, 0.25 + i * 0.1, -1.1, 0.76, 0.085, 0.62, '#f7eddc');
for (let i = 0; i < 3; i++) block(6.05 + i * 0.39, 0.43, 6.69, 0.31, 0.82, 0.3, '#a83b29');
block(11, 0.12, 3, 0.82, 0.2, 0.69, cream);
// Plinth and brushed metal sculpture in the north courtyard.
block(-6, 0.12, -6.2, 1.12, 0.24, 1.12, cream);
for (let i = 0; i < 3; i++)
  block(
    -6.32 + i * 0.32,
    0.65 + i * 0.17,
    -6.2,
    0.22,
    0.85 + i * 0.34,
    0.22,
    ['#377580', '#af6653', '#d99b49'][i],
  );
for (const [x, z] of [
  [-7.4, 1],
  [4.1, 2.8],
  [-3.45, 7.5],
]) {
  block(x, 0.55, z, 0.066, 1.1, 0.066, iron);
  block(x, 1.06, z, 0.76, 0.2, 0.075, '#3b6860');
  block(x + 0.08, 0.82, z, 0.61, 0.14, 0.07, cream);
}
for (let i = 0; i < 6; i++) block(4.4 + i * 0.16, 0.07, 7.72, 0.082, 0.025, 0.36, cream);

block(3.1, 0.86, 0.04, 0.85, 0.08, 0.45, '#33556d');
for (const x of [-5.4, -4.82]) for (const z of [10, 10.38]) block(x, 0.34, z, 0.05, 0.68, 0.05, iron);
for (const x of [-5.4, -4.82]) block(x, 0.57, 10.19, 0.04, 0.05, 0.42, oak);
for (let j = 0; j < 6; j++) block(-2.6 + j * 0.64, 2.15, 1.67 + 5, 0.46, 0.11, 0.04, cream);
for (const x of [-2.45, 0.45]) block(x, 0.43, -1.76, 0.29, 0.48, 0.34, oak);
for (const z of [-6.3, -5.1]) block(-3.32, 1.8, z, 0.075, 3.5, 0.075, cream);
block(10.2, 1.37, 9.79, 2, 0.09, 0.26, iron);
const patches = Object.values(STATIONS).map(({ at: [x, z], h }) => [
  x,
  0.072,
  z,
  Math.min(h, 3) * 1.38,
  0.007,
  Math.min(h, 3) * 1.19,
  '#ffffff',
]);

function Batch({ data, shape = unit, material = paint, shadow = true }) {
  const ref = useRef();
  useLayoutEffect(() => {
    const obj = new Object3D();
    data.forEach(([x, y, z, w, h, d, color], i) => {
      obj.position.set(x, y, z);
      obj.scale.set(w, h, d);
      obj.updateMatrix();
      ref.current.setMatrixAt(i, obj.matrix);
      ref.current.setColorAt(i, new Color(color));
    });
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.instanceColor.needsUpdate = true;
    ref.current.computeBoundingSphere();
  }, [data]);
  return <instancedMesh ref={ref} args={[shape, material, data.length]} castShadow={shadow} receiveShadow />;
}
const poolsOfLight = lamps.map(([x, , z]) => [x, 0.13, z, 1, 1, 1, '#fff2ce']);
const shade = mat('#183120', { transparent: true, opacity: 0.48, depthWrite: false, vertexColors: true });
function shadowDisc(r) {
  const disc = pool(r);
  const colors = new Float32Array(disc.attributes.position.count * 4).fill(1);
  for (let i = 7; i < colors.length; i += 4) colors[i] = 0;
  return disc.setAttribute('color', new BufferAttribute(colors, 4));
}
const soft = shadowDisc(0.92);
const baseShadow = shadowDisc(1);
const baseTint = mat('#0a1930', { vertexColors: true, transparent: true, opacity: 0.32, depthWrite: false });
const pools = [
  [-8.7, 1.5],
  [1, 1.75],
  [7.2, 2.5],
  [-4.3, 6],
].map(([x, z]) => [x, 0.087, z, 0.77, 0.018, 0.32, '#bdd8ec']);
const wet = mat('#b7cde6', { roughness: 0.08, metalness: 0.35, transparent: true, opacity: 0.65 });
export default function Garden({ level, look }) {
  useStory((s) => {
    halo.opacity = (s.night ?? 0) * 0.65;
    bulbs.emissiveIntensity = 0.15 + (s.night ?? 0) * 2;
  });
  return (
    <>
      <mesh geometry={rock} material={M.soil} position-y={-0.99} receiveShadow />
      <mesh geometry={edge} material={stone} position-y={-0.54} receiveShadow />
      <mesh geometry={lawn} material={M.grass} position-y={-0.21} receiveShadow />
      <mesh geometry={baseShadow} material={baseTint} scale={[22, 1, 17.5]} position={[0.3, -1.54, 0.5]} />
      <Batch data={patches} shape={soft} material={shade} shadow={false} />
      <Batch data={details} />
      <Batch data={leaves} shape={shrub} />
      <Batch data={lamps} material={bulbs} />
      {level !== 'Economy' && <Batch data={poolsOfLight} material={halo} shape={disc} shadow={false} />}
      {level !== 'Economy' && (
        <>
          <Batch data={flowers} shape={shrub} shadow={false} />
          <Batch data={bikes} shape={wheel} />
        </>
      )}
      {['rain', 'monsoon'].includes(look) && <Batch data={pools} material={wet} shape={shrub} shadow={false} />}
    </>
  );
}
