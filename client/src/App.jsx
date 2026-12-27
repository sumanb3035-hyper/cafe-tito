import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { Coffee, ShoppingBag } from 'lucide-react';
import { TableModal } from './components/ui';
import { useStore } from './context/Store';
import { tableLabel } from './api';
import Home from './pages/Home';
import Menu from './pages/Menu';
import Admin from './pages/Admin';
import { Cart, Checkout, Confirmation } from './pages/Order';

export default function App() {
  const { count, table, setAskTable } = useStore();
  if (useLocation().pathname.startsWith('/admin')) return <Admin />;
  return <>
    <header className="sticky top-0 z-40 border-b border-beige bg-cream">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 p-4">
        <Link to="/" className="mr-auto flex items-center gap-2 font-display text-2xl"><Coffee />Tito Cafe</Link>
        <NavLink to="/">Home</NavLink><NavLink to="/menu">Menu</NavLink>
        <a href="/#about">About us</a><a href="#contact">Contact</a>
        <Link to="/cart" className="btn" aria-label={`Cart, ${count} items`}><ShoppingBag size={18} />{count}</Link>
      </nav>
      {table && <p className="bg-beige py-1 text-center">Ordering for <b>{tableLabel(table)}</b> <button className="ml-2 underline" onClick={() => setAskTable(true)}>Change</button></p>}
    </header>
    <main className="min-h-[70vh]"><Routes>
      <Route path="/" element={<Home />} /><Route path="/menu" element={<Menu />} />
      <Route path="/cart" element={<Cart />} /><Route path="/checkout" element={<Checkout />} />
      <Route path="/order/:id" element={<Confirmation />} /><Route path="*" element={<Home />} />
    </Routes></main>
    <footer id="contact" className="mt-16 bg-roast p-8 text-center text-cream">
      <h2 className="text-2xl">Tito Cafe</h2>
      <p>Your street address, your city</p><p>+91 00000 00000</p><p>Open daily, 9 am to 11 pm</p>
      <p className="mt-3 space-x-4 underline"><a href="https://instagram.com">Instagram</a><a href="https://facebook.com">Facebook</a></p>
    </footer>
    <TableModal />
  </>;
}
