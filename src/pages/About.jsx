import { PageHead, Section, Steps, Draft, QuoteBand, useTitle } from '../components/ui';

export default function About() {
  useTitle('About us');
  return (<>
    <PageHead title="About GRT Containers" intro="An industrial and commercial container manufacturer in Karur, Tamil Nadu." photo="workshop" />
    <Section title="Who we are">
      <p className="lead">We design and fabricate portable storage, site offices, truck and vehicle bodies, and custom industrial containers.</p>
      <Draft>[company history], [year established], [leadership], [team size] and [facility details].</Draft>
    </Section>
    <Section tone="white" title="What we aim for">
      <Steps items={[['Fit for use', 'Size, openings and fittings follow the job the unit has to do.'], ['Clear agreement', 'Drawing and specification are approved before fabrication.'], ['Straight communication', 'You know what stage your order has reached.']]} />
    </Section>
    <QuoteBand />
  </>);
}
