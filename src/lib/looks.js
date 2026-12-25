// Weather and festivals. `sky` and `cover` pull the sky towards the clouds, `sun` dims the light
// and `lamps` is how far the windows light up during the day.
export const LOOKS = [
  { id: 'clear', name: 'Clear' },
  { id: 'rain', name: 'Rain', sky: '#8C98A2', cover: 0.65, sun: 0.4, lamps: 0.5 },
  { id: 'monsoon', name: 'Monsoon', sky: '#64788D', cover: .86, sun: .28, lamps: .75 },
  { id: 'mist', name: 'Winter mist', sky: '#E8ECEC', cover: 0.7, sun: 0.6, lamps: 0.3 },
  { id: 'diwali', name: 'Diwali lights' },
];
export const lookOf = id => LOOKS.find(look => look.id === id) ?? LOOKS[0];
