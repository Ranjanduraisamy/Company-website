import { PageHead, Section, Steps, Draft, QuoteBand, useTitle } from '../components/ui';
import { process } from '../data/content';

export default function Manufacturing() {
  useTitle('Manufacturing');
  return (<>
    <PageHead title="Manufacturing" intro="Steel fabrication from drawing to finished unit." photo="cutting" />
    <Section title="How an order is built"><Steps items={process} numbered /></Section>
    <Section tone="white" title="Facility">
      <table><tbody>{['Workshop area', 'Production capacity', 'Main equipment', 'Delivery area'].map((r) => <tr key={r}><th scope="row">{r}</th><td>[To be provided by GRT]</td></tr>)}</tbody></table>
      <Draft>that the process above matches the workshop.</Draft>
    </Section>
    <QuoteBand />
  </>);
}
