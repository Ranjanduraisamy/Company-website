import { PageHead, Section, ProductGrid, QuoteBand, useTitle } from '../components/ui';
import { products } from '../data/content';

export default function Products() {
  useTitle('Products and solutions');
  return (<>
    <PageHead title="Products and solutions" intro="Five product families, each adapted to your size, site and vehicle." photo="containerRow" />
    <Section><ProductGrid items={products} /></Section>
    <QuoteBand />
  </>);
}
