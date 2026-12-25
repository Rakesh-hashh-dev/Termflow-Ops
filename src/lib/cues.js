// The sounds of a step and when they play, as a share of the step.
export function cuesOf(step) {
  const cues = [];
  if (step.trouble) cues.push([0, 'trouble']);
  else if (step.ring) cues.push([0, 'bell']);
  else cues.push([0, 'step']);
  if (step.route) cues.push([0.08, 'paper']);
  if (step.fixed) cues.push([0.1, 'fixed']);
  if (step.lights?.delivered) cues.push([0.72, 'push']);
  return cues;
}

// What to play when the story moves from one moment to the next: `before` and `now` are { index, progress }.
export function due(steps, before, now) {
  const from = before?.index === now.index && now.progress >= before.progress ? before.progress : -1;
  return cuesOf(steps[now.index]).filter(([at]) => at > from && at <= now.progress).map(([, name]) => name);
}
