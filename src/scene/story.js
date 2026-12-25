import { createContext, useContext } from 'react';
import { useFrame } from '@react-three/fiber';

// What the story looks like in the current frame. Filled once per frame by Campus.
export const Story = createContext(null);

// `priority` below 0 runs before the buildings' own updates, which use 0. Never above 0:
// the library then stops drawing by itself.
export function useStory(update, priority = 0) {
  const story = useContext(Story);
  // After an idle spell the first delta of a demand frameloop can be huge.
  useFrame((state, delta) => update(story, Math.min(delta, 0.05), state), priority);
}
