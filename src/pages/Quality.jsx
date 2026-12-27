import { PageHead, Section, Steps, Draft, QuoteBand, useTitle } from '../components/ui';
import { checks } from '../data/content';

export default function Quality() {
  useTitle('Quality');
  return (<>
    <PageHead title="Quality and engineering" intro="Agree the drawing first, then check the unit against it." photo="welding" />
    <Section title="Inspection points"><Steps items={checks} numbered /><Draft>the inspection steps actually followed, and any certifications held. None are claimed on this site.</Draft></Section>
    <QuoteBand />
  </>);
}
