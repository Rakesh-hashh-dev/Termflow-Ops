import { useMemo, useRef } from 'react';
import { QuadraticBezierCurve3, Vector3 } from 'three';
import { STATIONS } from '../data/campus.js';
import { linksFor, network } from '../lib/insights.js';
import { pathOf } from '../lib/timeline.js';
import { useStory } from './story.js';

function Link({ from, to, color }) {
  const curve = useMemo(() => {
    const point = (id) => {
      const { at, h } = STATIONS[id];
      return new Vector3(at[0], h, at[1]);
    };
    const a = point(from),
      b = point(to),
      mid = a.clone().lerp(b, 0.5);
    mid.y += Math.min(5, a.distanceTo(b) * 0.4);
    return new QuadraticBezierCurve3(a, mid, b);
  }, [from, to]);
  const head = useRef(null);
  useStory((s) => {
    const t = s.still ? 0.68 : 0.12 + 0.76 * ((s.ambient * 0.42) % 1);
    head.current.position.copy(curve.getPoint(t));
    head.current.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), curve.getTangent(t));
  });
  return (
    <>
      <mesh>
        <tubeGeometry args={[curve, 24, 0.028, 5, false]} />
        <meshBasicMaterial color={color} transparent opacity={0.75} />
      </mesh>
      <mesh ref={head}>
        <coneGeometry args={[0.15, 0.45, 8]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </>
  );
}
export default function Routes({ step, picked, technical, run }) {
  const points = step.route ? pathOf(step.route) : [];
  const links = useMemo(
    () => (picked ? network.filter((pair) => pair.includes(picked)) : technical ? linksFor(run.steps) : []),
    [picked, technical, run],
  );
  const ring = useRef(null);
  const color = step.carries === 'sheet' ? '#147554' : step.carries === 'timetable' ? '#167be1' : '#7652e0';
  const [x, z] = STATIONS[picked ?? step.where].at;
  useStory((s) => {
    const t = s.still ? 0.4 : s.progress;
    ring.current.scale.setScalar(1.9 + t * 0.95);
    ring.current.material.opacity = 0.26 + 0.58 * Math.pow(Math.sin(t * Math.PI), 4);
  });
  return (
    <>
      <mesh ref={ring} position={[x, 0.12, z]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.95, 1, 64]} />
        <meshBasicMaterial color={color} transparent depthWrite={false} />
      </mesh>
      {points.slice(1).map(([b, d], i) => {
        const [a, c] = points[i];
        return (
          <mesh key={i} position={[(a + b) / 2, 0.105, (c + d) / 2]} rotation-y={Math.atan2(a - b, c - d)}>
            <boxGeometry args={[0.14, 0.015, Math.hypot(a - b, c - d)]} />
            <meshBasicMaterial color={color} transparent opacity={0.83} />
          </mesh>
        );
      })}
      {links.map(([from, to]) => (
        <Link key={from + to} from={from} to={to} color={picked === to ? '#ffb035' : '#254ee4'} />
      ))}
    </>
  );
}
