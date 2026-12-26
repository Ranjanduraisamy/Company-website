import { useState } from 'react';
import photos from '../data/photos.json';
import { fileUrl } from '../data/photo-url';

// Order of preference: local file, Pexels CDN, then a 3D render if neither can be loaded.
export default function Photo({ name, alt, eager, width = 1600 }) {
  const p = photos.find((x) => x.key === name);
  const local = __LOCAL_PHOTOS__.includes(p.file);
  const sources = [local ? `/images/${p.file}` : null, fileUrl(p, width), `/images/renders/${p.fallback}.webp`].filter(Boolean);
  const [i, setI] = useState(0);
  const fallback = i === sources.length - 1;
  return <img className={`photo ${fallback ? 'is-render' : ''}`} src={sources[i]} alt={alt ?? (fallback ? '3D illustration' : p.alt)}
    loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => !fallback && setI(i + 1)} />;
}
