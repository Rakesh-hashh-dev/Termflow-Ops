import { useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import Daylight from '../scene/Daylight.jsx';
import Ground from '../scene/Ground.jsx';
import Rig from '../scene/Rig.jsx';
import Stations from '../scene/Stations.jsx';
import { Story } from '../scene/story.js';
import Lamps from './Lamps.jsx';

const NIGHT = 23 * 60;

// The buildings read a story. Here nothing happens in it: only the clock moves.
const quiet = () => ({ step: { whole: true }, progress: 0, travel: 0, lasting: { pile: 0, trouble: {} }, playing: false, still: true, look: 'clear', ambient: 0 });

function Clock({ story, minutes, area }) {
  const invalidate = useThree(state => state.invalidate);
  useEffect(() => { invalidate(); }, [minutes, area, invalidate]);
  useFrame(() => { story.minutes = minutes; story.area = area; }, -1);
  return null;
}

export default function NightCampus({ jobs, minutes, area, labels, picked, onPick }) {
  const [story] = useState(quiet);
  return (
    <Canvas orthographic flat frameloop="demand" dpr={[1, 2]} shadows="percentage"
      camera={{ manual: true, near: 0.1, far: 200 }} onPointerMissed={() => onPick(null)}>
      <Story value={story}>
        <Clock story={story} minutes={minutes} area={area} />
        <Daylight at={NIGHT} />
        <Ground />
        <Stations onPick={onPick} />
        <Lamps jobs={jobs} />
        <Rig labels={labels} picked={null} focused={null} open={Boolean(picked)} />
      </Story>
    </Canvas>
  );
}
