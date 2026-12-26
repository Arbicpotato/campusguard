// Small line sketches of student paperwork, floating in the page margins
const ART = {
  cap: 'M4 24 32 12l28 12-28 12ZM16 30v14c8 8 24 8 32 0V30M56 26v18',
  shield: 'M32 6 54 14v18c0 13-9 22-22 27C19 54 10 45 10 32V14ZM22 32l8 8 14-16',
  mail: 'M8 16h48v34H8ZM8 18l24 19 24-19',
  calendar: 'M10 14h44v42H10ZM10 26h44M21 8v12M43 8v12M22 40l7 7 13-14',
  rupee: 'M18 12h30M18 24h30M24 12c22 0 22 24 0 24h-6l24 20',
  search: 'M28 10a18 18 0 1 0 0 36a18 18 0 1 0 0-36M41 41l15 15',
  paper: 'M16 6h24l12 12v40H16ZM40 6v12h12M24 30h20M24 39h20M24 48h12',
  spark: 'M32 8c2 16 8 22 24 24-16 2-22 8-24 24-2-16-8-22-24-24 16-2 22-8 24-24Z'
};

// items: [name, left %, top %, size px, tilt deg]
export default function Doodles({ items, className = '' }) {
  return (
    <div className={`doodles ${className}`} aria-hidden="true">
      {items.map(([name, left, top, size, tilt], i) => (
        <svg key={i} viewBox="0 0 64 64" style={{ left: `${left}%`, top: `${top}%`, width: size, height: size, '--tilt': `${tilt}deg`, '--i': i }}><path d={ART[name]} /></svg>
      ))}
    </div>
  );
}
