import { PageHead, Section, Draft, useTitle } from '../components/ui';
import { CareerForm } from '../components/forms';

export default function Careers() {
  useTitle('Careers');
  return (<>
    <PageHead title="Careers" intro="Build things you can walk into, load and drive away." art="materials" />
    <Section title="Apply"><Draft>current openings. Applications are not being received through this page yet.</Draft><CareerForm /></Section>
  </>);
}
