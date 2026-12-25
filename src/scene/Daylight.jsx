import { useEffect, useRef } from 'react';
import { Color, Fog } from 'three';
import { daylight } from '../lib/daylight.js';
import { M } from './materials.js';
import { useStory } from './story.js';

const DAY = new Color('#FFFFFF'), MOONLIT = new Color('#8FA2E6');
// From the front corner of the campus to well behind it. The camera is 60 away from the middle.
const MIST = new Fog('#FFFFFF', 46, 92);

function sunShadow(light) {
  if (!light) return;
  Object.assign(light.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 1, far: 50 });
  light.shadow.camera.updateProjectionMatrix();
}

// The sun, the sky and the lit windows follow the campus clock. The page behind the scene
// shares the sky colour, so it is set there too. `at` holds the light at one time of day.
export default function Daylight({ at, level="Balanced" }) {
  const sun = useRef(null), sky = useRef(null);
  const shown = useRef(null);

  useEffect(() => sunShadow(sun.current), []);
  useEffect(() => () => {
    const page = document.documentElement;
    page.style.removeProperty('--sky');
    delete page.dataset.title;
    shown.current = null;
  }, []);

  useStory((story, _, { scene }) => {
    const { look } = story, minutes = at ?? story.minutes;
    const moment = `${minutes} ${look}`;
    if (moment === shown.current) return;
    shown.current = moment;
    const light = daylight(minutes, look);
    M.road.roughness = ['rain','monsoon'].includes(look) ? .24 : .86;
    M.grass.color.set(look==='monsoon'?'#57916c':'#8db27e');
    story.night = light.night;
    scene.fog = look === 'mist' ? MIST : null;
    MIST.color.set(light.sky);
    const page = document.documentElement;
    page.style.setProperty('--sky', light.sky);
    page.dataset.title = light.text;
    sun.current.position.set(...light.from);
    sun.current.color.set(light.sun);
    sun.current.intensity = light.direct;
    sky.current.color.lerpColors(DAY, MOONLIT, light.night);
    sky.current.intensity = 1.7 - 0.8 * light.night;
    // Windows and the clock face light up after dark.
    M.glass.emissiveIntensity = light.lamps;
    M.dial.emissiveIntensity = light.lamps * 0.6;
  });

  return (
    <>
      <hemisphereLight ref={sky} args={['#FFFFFF', '#A8B79A', 1.7]} />
      <directionalLight ref={sun} color="#FFF1D6" intensity={2.6} position={[-9, 20, 13]} castShadow
        shadow-radius={3} shadow-mapSize={level==="Economy"?[512,512]:level==="Ultra"?[2048,2048]:[1024,1024]} shadow-bias={-0.0006} shadow-normalBias={0.03} />
    </>
  );
}
