// Product and engineering images, rendered from the 3D models by tools/render.
// To use a real photograph, pass `src` (for example "/images/yard.jpg" in public/images).
const images = {
  storage: ['storage', 'White storage container showing the door end and long side'],
  office: ['office', 'Portable site office container with windows and a door'],
  truck: ['truck', 'Truck with a mounted cargo body'],
  van: ['van', 'Light commercial vehicle with a mounted cargo body'],
  custom: ['custom', 'Custom enclosure with louvres, access doors and lifting points'],
  workshop: ['fabrication', 'Container frame with a wall panel being assembled'],
  fabrication: ['fabrication', 'Container frame with a wall panel being assembled'],
  structure: ['structure', 'Bare structural steel frame of a container'],
  materials: ['materials', 'Stacked steel sections and corrugated sheets'],
  casting: ['casting', 'Close view of a corner casting, hinges and locking bars'],
  hero: ['hero', 'White 20-foot GRT cargo container, door end and long side'],
};

export default function Art({ name = 'storage', src, alt, eager }) {
  const [file, label] = images[name] || images.storage;
  return <img className="art" src={src || `/images/renders/${file}.webp`} alt={alt ?? label} width="1200" height="800"
    loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" />;
}
