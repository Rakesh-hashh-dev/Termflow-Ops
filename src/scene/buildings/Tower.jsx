import { useRef } from 'react';
import { CircleGeometry, PlaneGeometry } from 'three';
import { M } from '../materials.js';
import { Box, Cyl } from '../Parts.jsx';
import { useStory } from '../story.js';

const DIAL = new CircleGeometry(0.56, 32);
const HOUR = new PlaneGeometry(0.1, 0.32).translate(0, 0.16, 0);
const MINUTE = new PlaneGeometry(0.06, 0.48).translate(0, 0.24, 0);

export default function Tower() {
  const hours = useRef([]);
  const minutes = useRef([]);
  useStory(story => {
    for (const hand of hours.current) hand.rotation.z = -((story.minutes % 720) / 720) * Math.PI * 2;
    for (const hand of minutes.current) hand.rotation.z = -((story.minutes % 60) / 60) * Math.PI * 2;
  });
  return (
    <>
      <Box m={M.stone} s={[2, 0.3, 2]} />
      <Box m={M.brick} s={[1.3, 3.7, 1.3]} p={[0, 0.3, 0]} />
      <Cyl m={M.amber} r={[.035,.09]} n={8} h={.42} p={[0,6.25,0]}/>
      <Box m={M.stone} s={[1.7,.12,1.7]} p={[0,3.94,0]}/>
      <Box m={M.wall} s={[1.55, 1.3, 1.55]} p={[0, 4, 0]} />
      <Cyl m={M.ink} r={[0, 1.25]} h={1.1} n={4} p={[0, 5.3, 0]} rotation-y={Math.PI / 4} />
      {[0, 1].map(side => (
        <group key={side} position={[side ? 0.79 : 0, 4.65, side ? 0 : 0.79]} rotation-y={side ? Math.PI / 2 : 0}>
          {[0,1,2,3].map(i=><Box key={i} m={M.ink} s={[.045,.045,.02]} p={[Math.cos(i*Math.PI/2)*.5,Math.sin(i*Math.PI/2)*.5-.02,.005]} shadow={false}/>)}
          <mesh geometry={DIAL} material={M.dial} />
          <mesh ref={el => { hours.current[side] = el; }} geometry={HOUR} material={M.ink} position-z={0.02} />
          <mesh ref={el => { minutes.current[side] = el; }} geometry={MINUTE} material={M.ink} position-z={0.025} />
        </group>
      ))}
    </>
  );
}
