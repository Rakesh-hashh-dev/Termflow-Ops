const KEYS = [
  ['Sheet or roster', '#1F7A4D'],
  ['Timetable or app data', '#2B7FD6'],
  ['Notice, request or pass', '#5F4DC4'],
  ['Push arrived', '#2FC68A'],
  ['Waiting', '#F2A93B'],
  ['In the app only', '#8B7AE8'],
];

export default function Legend({ className }) {
  return (
    <ul className={`legend ${className}`} aria-label="What the colours mean">
      {KEYS.map(([name, colour]) => (
        <li key={name}><i style={{ background: colour }} />{name}</li>
      ))}
    </ul>
  );
}
