import { PageHead, Section, Steps, Draft, QuoteBand, useTitle } from '../components/ui';
import { industries } from '../data/content';

export default function Industries() {
  useTitle('Industries');
  return (<>
    <PageHead title="Industries" intro="Where containers and vehicle bodies are commonly put to work." art="truck" />
    <Section><Steps items={industries} /><Draft>which of these sectors GRT currently serves.</Draft></Section>
    <QuoteBand />
  </>);
}
