import { Link } from 'react-router-dom';
import { PageHead, Section, useTitle } from '../components/ui';

export default function NotFound() {
  useTitle('Page not found');
  return (<><PageHead title="Page not found" intro="That address does not match any page on this site." /><Section><Link className="btn" to="/">Go to the home page</Link></Section></>);
}
