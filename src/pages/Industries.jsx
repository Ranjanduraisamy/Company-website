import { PageHead, Section, Steps, Draft, QuoteBand, useTitle } from '../components/ui';
import IndustryTiles from '../components/IndustryTiles';

export default function Industries() {
  useTitle('Industries');
  return (<>
    <PageHead title="Industries" intro="Where containers and vehicle bodies are commonly put to work." photo="trailers" />
    <Section><IndustryTiles /><Draft>which of these sectors GRT currently serves.</Draft></Section>
    <QuoteBand />
  </>);
}
