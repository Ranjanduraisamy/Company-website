import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import About from './pages/About';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Industries from './pages/Industries';
import Manufacturing from './pages/Manufacturing';
import Quality from './pages/Quality';
import Projects from './pages/Projects';
import Careers from './pages/Careers';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';
import Credits from './pages/Credits';
import Login from './pages/Login';

const routes = { '/': Home, '/about': About, '/products': Products, '/products/:slug': ProductDetail, '/industries': Industries,
  '/manufacturing': Manufacturing, '/quality': Quality, '/projects': Projects, '/careers': Careers, '/contact': Contact, '/credits': Credits, '/login': Login, '*': NotFound };

export default function App() {
  return <Layout><Routes>{Object.entries(routes).map(([path, Page]) => <Route key={path} path={path} element={<Page />} />)}</Routes></Layout>;
}
