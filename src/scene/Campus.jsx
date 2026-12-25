import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { related, stops } from '../lib/insights.js';
import { lasting } from '../lib/timeline.js';
import Routes from './Routes.jsx';
import Daylight from './Daylight.jsx';
import Diwali from './Diwali.jsx';
import Ground from './Ground.jsx';
import Rain from './Rain.jsx';
import Rig from './Rig.jsx';
import Stations from './Stations.jsx';
import { Story } from './story.js';
import { Letters, Ring } from './Traffic.jsx';
import Walkers from './Walkers.jsx';

function read(story, player) {
  const steps = player.steps;
  const spot = player.spot;
  story.playing = player.view().playing;
  story.still = player.still;
  // With reduced motion a paused step is shown finished, with its letters still half way.
  const finished = story.still && !story.playing;
  story.step = steps[spot.index];
  story.progress = finished ? 0.999 : spot.progress;
  story.travel = finished ? 0.5 : spot.progress;
  story.lasting = lasting(steps, { index: spot.index, progress: story.progress });
  story.minutes = player.minutes;
  story.me = player.view().run.me;
  story.bar = Boolean(player.view().flow.slider);
}

// Reads the player once per frame, before anything else updates.
function Driver({ player, story, look }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    invalidate();
    return player.onFrame(() => invalidate());
  }, [player, invalidate]);
  useEffect(() => {
    invalidate();
  }, [look, invalidate]);
  useFrame((_, delta) => {
    read(story, player);
    story.look = look;
    // The seconds that people and rain have been moving. Pausing the story stops them too.
    story.ambient = (story.ambient ?? 0) + (story.playing && !story.still ? Math.min(delta, 0.05) : 0);
  }, -1);
  return null;
}

// The frameloop only draws on demand, so a restored context has to ask for its picture.
function Restore() {
  const canvas = useThree((state) => state.gl.domElement);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    const redraw = () => invalidate();
    canvas.addEventListener('webglcontextrestored', redraw);
    return () => canvas.removeEventListener('webglcontextrestored', redraw);
  }, [canvas, invalidate]);
  return null;
}

// Reports the first frame once it is on screen: the next animation frame after it was rendered.
function Ready({ onReady }) {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    requestAnimationFrame(() => onReady?.());
  });
  return null;
}

function Adaptive({ auto, lower }) {
  const sample = useRef({ count: 0, total: 0 });
  useFrame((_, dt) => {
    if (!auto || dt > 0.25 || document.hidden) return;
    const s = sample.current;
    s.count++;
    s.total += dt;
    if (s.count >= 60) {
      if (s.total > 2.5) lower(true);
      s.count = 0;
      s.total = 0;
    }
  });
  return null;
}

export default function Campus({
  player,
  look,
  labels,
  picked,
  focused,
  onPick,
  onReady,
  quality,
  view,
  ...options
}) {
  const [slow, lower] = useState(false);
  const level =
    quality === 'Auto' ? (slow || navigator.hardwareConcurrency <= 4 ? 'Economy' : 'Balanced') : quality;
  const economy = level === 'Economy';
  const ultra = level === 'Ultra';
  const step = view.run.steps[view.step];
  const linked = picked && related(picked);
  const highlighted = picked
    ? [picked, ...linked.inputs, ...linked.outputs]
    : options.technical
      ? view.run.steps.flatMap(stops)
      : null;
  const [story] = useState(() => ({}));
  return (
    <Canvas
      orthographic
      flat
      frameloop="demand"
      dpr={[1, economy ? 1 : ultra ? 2 : 1.5]}
      shadows="percentage"
      camera={{ manual: true, near: 0.1, far: 200 }}
      style={{ touchAction: 'manipulation' }}
      onPointerMissed={() => onPick(null)}
    >
      <Story value={story}>
        <Driver player={player} story={story} look={look} />
        <Restore />
        {!options.intro && <Ready onReady={onReady} />}
        <Adaptive auto={quality === 'Auto' && !slow} lower={lower} />
        <Daylight key={level} level={level} />
        <Ground level={level} look={look} />
        <Routes step={step} picked={picked} technical={options.technical} run={view.run} />
        <Stations onPick={onPick} highlighted={highlighted} />
        <Letters />
        <Walkers economy={economy} />
        {(look === 'rain' || look === 'monsoon') && <Rain heavy={look === 'monsoon'} economy={economy} />}
        {look === 'diwali' && <Diwali />}
        <Ring />
        <Rig {...options} labels={labels} picked={picked} focused={focused} />
      </Story>
    </Canvas>
  );
}
