import { useRef } from 'react';
import { ConeGeometry } from 'three';
import { phoneState } from '../../lib/timeline.js';
import { M } from '../materials.js';
import { Box } from '../Parts.jsx';
import { useStory } from '../story.js';

// Three floors of six windows in front and two on the side. Each one is a phone.
const WINDOWS = [0, 1, 2].flatMap(floor => {
  const y = 0.5 + floor * 1.16;
  return [
    ...[0, 1, 2, 3, 4, 5].map(i => ({ s: [0.5, 0.7, 0.08], p: [-2.1 + i * 0.84, y, 1.52] })),
    ...[0, 1].map(i => ({ s: [0.08, 0.7, 0.5], p: [2.62, y, 0.65 - i * 1.3] })),
  ];
});

const POINTER = new ConeGeometry(0.26, 0.5, 4).rotateX(Math.PI);

export default function Hostel() {
  const panes = useRef([]);
  const pointer = useRef(null);
  useStory(story => {
    const dark = story.step.off?.includes('hostel') ? 'closed' : 'phoneOff';
    panes.current.forEach((pane, n) => { pane.material = M[phoneState(story.step, story.progress, n) ?? dark]; });
    // Points at the window of the student being followed.
    pointer.current.visible = story.me !== undefined;
    if (story.me === undefined) return;
    const { s, p } = WINDOWS[story.me];
    const bob = story.still || !story.playing ? 0 : Math.sin(story.progress * 24) * 0.05;
    pointer.current.position.set(p[0] + (s[0] < 0.1 ? 0.35 : 0), p[1] + 1.05 + bob, p[2] + (s[2] < 0.1 ? 0.35 : 0));
  });
  return (
    <>
      <Box m={M.stone} s={[5.6, 0.2, 3.6]} />
      <Box m={M.wall} s={[5.2, 3.7, 3]} p={[0, 0.2, 0]} />
      <Box m={M.brick} s={[5.4, 0.2, 3.2]} p={[0, 3.9, 0]} />
      <Box m={M.brick} s={[1.4, 0.3, 1.2]} p={[-1.4, 4.1, -0.4]} />
      {[1.36, 2.52].map(y => <Box key={y} m={M.brick} s={[5.3, 0.1, 3.1]} p={[0, y, 0]} />)}
      <mesh ref={pointer} geometry={POINTER} material={M.noticeFlap} visible={false} />
      {WINDOWS.map((w, i) => <Box key={i} ref={el => { panes.current[i] = el; }} m={M.phoneOff} s={w.s} p={w.p} />)}
    </>
  );
}
