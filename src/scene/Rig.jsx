import { useEffect, useLayoutEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { Vector3 } from 'three';
import { STATIONS } from '../data/campus.js';
import { freeArea, layoutOf } from '../lib/layout.js';
import { GROUND } from './Ground.jsx';
import { useStory } from './story.js';

const DIRECTION = new Vector3(1, 0.82, 1).normalize();
// The screen's right and up axes on the ground map, for a camera looking along DIRECTION.
const RIGHT = new Vector3(0, 1, 0).cross(DIRECTION).normalize();
const UP = DIRECTION.clone().cross(RIGHT);

const v = new Vector3();
const box = { x0: 0, x1: 0, y0: 0, y1: 0 };
function include(x, y, z) {
  v.set(x, y, z);
  const a = v.dot(RIGHT),
    b = v.dot(UP);
  box.x0 = Math.min(box.x0, a);
  box.x1 = Math.max(box.x1, a);
  box.y0 = Math.min(box.y0, b);
  box.y1 = Math.max(box.y1, b);
}

// World units per pixel and the screen centre, so that the target fits the area the panels leave free.
function aim(goal, width, height, focus, reach, free) {
  box.x0 = box.y0 = Infinity;
  box.x1 = box.y1 = -Infinity;
  if (focus) {
    const [x, z] = focus.at;
    include(x - reach, 0, z - reach);
    include(x + reach, 5, z + reach);
    include(x + reach, 0, z - reach);
    include(x - reach, 0, z + reach);
    include(x, focus.h + 1.5, z);
  } else {
    for (const x of [-GROUND[0] / 2, GROUND[0] / 2])
      for (const z of [-GROUND[1] / 2, GROUND[1] / 2]) include(x, -1.3, z);
    for (const id in STATIONS) include(STATIONS[id].at[0], STATIONS[id].h + 0.8, STATIONS[id].at[1]);
  }
  const s = Math.max((box.x1 - box.x0) / (free.right - free.left), (box.y1 - box.y0) / (free.bottom - free.top));
  goal.s = s;
  goal.x = (box.x0 + box.x1) / 2 - ((free.left + free.right) / 2 - width / 2) * s;
  goal.y = (box.y0 + box.y1) / 2 + ((free.top + free.bottom) / 2 - height / 2) * s;
}

function moveLabels(labels, camera, width, height, free) {
  const occupied = [];
  const rank = (el) =>
    el.matches(':focus-visible') ? 0 : el.classList.contains('on') ? 1 : el.classList.contains('trouble') ? 2 : 3;
  const nodes = [...labels].map(([id, el]) => ({
    id,
    el,
    w: el.offsetWidth,
    h: el.offsetHeight,
    priority: rank(el),
  }));
  for (const { id, el, w, h, priority } of nodes.sort((a, b) => a.priority - b.priority)) {
    if (el.dataset.muted && priority !== 0) {
      el.style.visibility = 'visible';
      continue;
    }
    const spot = STATIONS[id];
    v.set(spot.at[0], spot.h + 0.55, spot.at[1]).project(camera);
    const x = ((v.x + 1) * width) / 2,
      y = ((1 - v.y) * height) / 2;
    const left = Math.max(free.left + 4, Math.min(free.right - w - 4, x - w / 2));
    const origin = Math.max(free.top + 3, Math.min(free.bottom - h - 5, y - h));
    const top = [0, -1, 1, -2, 2, -3, 3, -4, 4]
      .map((n) => origin + n * (h + 7))
      .find(
        (t) =>
          t >= free.top &&
          t + h <= free.bottom &&
          !occupied.some(
            (r) => left < r.right + 5 && left + w + 5 > r.left && t < r.bottom + 5 && t + h + 5 > r.top,
          ),
      );
    const hide =
      priority > 0 &&
      (top == null || (priority === 3 && (x < free.left || x > free.right || y > free.bottom || y < free.top)));
    if (hide) el.dataset.packed = 'yes';
    else {
      delete el.dataset.packed;
      occupied.push({ left, right: left + w, top: top ?? origin, bottom: (top ?? origin) + h });
      el.style.transform = 'translate(' + Math.round(left) + 'px,' + Math.round(top ?? origin) + 'px)';
    }
    el.style.visibility = 'visible';
  }
}

// `open` says that a card is open while the camera stays where it is.
export default function Rig({
  labels,
  picked,
  focused,
  open = Boolean(picked),
  angle = 0,
  wide = false,
  present = false,
  intro = false,
  comparing = false,
  preview = false,
  mode,
  technical,
  fold,
}) {
  const camera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);
  const view = useRef({ s: 0, x: 0, y: 0, width: 0, height: 0 });
  const goal = useRef({ s: 0, x: 0, y: 0 });

  useLayoutEffect(() => {
    const azimuth = Math.PI / 4 + (angle * Math.PI) / 180;
    DIRECTION.set(Math.sin(azimuth), 0.58, Math.cos(azimuth)).normalize();
    RIGHT.set(0, 1, 0).cross(DIRECTION).normalize();
    UP.copy(DIRECTION).cross(RIGHT);
    camera.position.copy(DIRECTION).multiplyScalar(60);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
  }, [camera, angle]);

  useEffect(() => {
    invalidate();
  }, [picked, focused, open, invalidate, angle, wide, present, intro, comparing, preview, mode, technical, fold]);

  useStory((story, dt, { size }) => {
    const { width, height } = size;
    const now = view.current,
      to = goal.current;
    const side = layoutOf(width, height) === 'side';
    // A close step moves in on laptops too, with a wider frame so that the neighbours stay in view.
    const free = present
      ? { left: 12, right: width - 12, top: 12, bottom: height - Math.min(height * 0.44, 205) }
      : (story.area?.(width, height) ?? freeArea(width, height, open, story.bar));
    if (!present && side && !story.area) {
      if ((comparing || preview) && width >= 1000) free.right -= comparing ? 366 : 262;
      if (!story.bar) free.bottom -= 46;
    }
    // The bottom sheet has two heights, so its top edge is read from the page. It reads 0 while hidden.
    // A building's card covers the lower half by itself, and the default leaves room for it.
    const sheet = !present && !story.area && layoutOf(width, height) === 'sheet';
    if (sheet && !picked) free.bottom = document.querySelector('.panel')?.offsetTop || free.bottom;
    if (preview && !side && free.right - free.left > 300)
      free.right -= Math.min(195, (free.right - free.left) * 0.48);
    if (!side && !story.area && !present) free.top += 8;
    if (sheet && comparing) {
      const box = document.querySelector('.compare');
      const edge = box ? box.offsetTop + box.offsetHeight + 8 : 0;
      // Only a folded panel leaves enough campus below the comparison.
      if (free.bottom - edge > 140) free.top = Math.max(free.top, edge);
    }
    const follow = !wide && !intro && (picked || focused || (side ? story.step.close : !story.step.whole));
    const focus = follow ? STATIONS[focused ?? picked ?? story.step.where] : null;
    let reach = side ? 7 : width > 600 ? 8 : 5;
    if (focus && !preview && !picked && !focused && story.step.route) {
      const points = story.step.route.split('>').map((id) => STATIONS[id].at);
      const mid = [0, 1].map(
        (i) => (Math.max(...points.map((p) => p[i])) + Math.min(...points.map((p) => p[i]))) / 2,
      );
      reach = Math.max(reach, 3 + Math.max(...points.flatMap((p) => p.map((v, i) => Math.abs(v - mid[i])))));
      aim(to, width, height, { at: mid, h: focus.h }, reach, free);
    } else aim(to, width, height, focus, reach, free);
    if (intro) {
      now.elapsed = (now.elapsed ?? 0) + dt;
      to.s *= 1 + 0.35 * Math.pow(Math.max(0, 1 - now.elapsed / 3.8), 3);
      invalidate();
    }
    const jump = story.still || now.width !== width || now.height !== height;
    const far =
      Math.abs(to.s - now.s) / to.s > 0.001 ||
      Math.abs(to.x - now.x) > to.s / 2 ||
      Math.abs(to.y - now.y) > to.s / 2;
    const share = jump || !far ? 1 : Math.min(1, dt * 3);
    now.s += (to.s - now.s) * share;
    now.x += (to.x - now.x) * share;
    now.y += (to.y - now.y) * share;
    now.width = width;
    now.height = height;
    camera.left = now.x - (width / 2) * now.s;
    camera.right = now.x + (width / 2) * now.s;
    camera.top = now.y + (height / 2) * now.s;
    camera.bottom = now.y - (height / 2) * now.s;
    camera.updateProjectionMatrix();
    moveLabels(labels, camera, width, height, free);
    if (share < 1) invalidate();
  });
  return null;
}
