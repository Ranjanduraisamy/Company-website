import { PageHead, Section, useTitle } from '../components/ui';
import { ContactForm, QuoteForm } from '../components/forms';
import { company } from '../data/company';

export default function Contact() {
  useTitle('Contact us');
  return (<>
    <PageHead title="Contact us" intro={`Find us in ${company.location}.`} />
    <Section title="Details">
      <table><tbody>{[['Address', company.address], ['Phone', company.phone], ['Email', company.email], ['Hours', company.hours]].map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody></table>
    </Section>
    <div id="quote"><Section tone="white" title="Request a quote"><QuoteForm /></Section></div>
    <Section title="Send a message"><ContactForm /></Section>
  </>);
}
