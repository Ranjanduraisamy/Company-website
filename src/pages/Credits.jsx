import photos from '../data/photos.json';
import { pageUrl } from '../data/photo-url';
import { PageHead, Section, useTitle } from '../components/ui';

export default function Credits() {
  useTitle('Photo credits');
  return (<>
    <PageHead title="Photo credits" intro="Representative stock photography from Pexels. These pictures do not show GRT products or premises." />
    <Section>
      <table><tbody>{photos.map((p) => <tr key={p.key}><th scope="row">{p.by}</th><td><a href={pageUrl(p)} target="_blank" rel="noreferrer">{p.alt}</a></td></tr>)}</tbody></table>
    </Section>
  </>);
}
