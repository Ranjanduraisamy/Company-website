import Photo from './Photo';
import { industries } from '../data/content';

export default function IndustryTiles() {
  return (
    <ul className="industries">
      {industries.map(([title, text, photo]) => (
        <li key={title}><Photo name={photo} width={900} /><div><h3>{title}</h3><p>{text}</p></div></li>
      ))}
    </ul>
  );
}
