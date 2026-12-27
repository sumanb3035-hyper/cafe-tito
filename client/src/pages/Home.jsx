import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Card, useMenu } from '../components/ui';
const POPULAR = ['Cappuccino','Margherita Pizza','Chicken Burger','White Sauce Pasta','Chicken Biryani','Chocolate Lava Cake'];

export default function Home() {
  const { items, loading, error } = useMenu();
  const { hash } = useLocation();
  useEffect(() => { if (hash) document.querySelector(hash)?.scrollIntoView(); }, [hash]);
  return <>
    <section className="bg-roast bg-cover bg-center px-6 py-28 text-cream" style={{ backgroundImage: 'linear-gradient(90deg,#3b2418ee,#3b241855),url(/images/hero.jpg)' }}>
      <div className="mx-auto max-w-6xl space-y-5">
        <h1 className="max-w-xl text-5xl md:text-7xl">Good Food. Great Moments.</h1>
        <p className="max-w-md text-lg">Freshly prepared, delicious food made to make every moment special.</p>
        <Link to="/menu" className="btn !bg-cream !text-roast">Explore Our Menu</Link>
      </div>
    </section>
    <section className="mx-auto max-w-6xl p-4 py-12">
      <h2 className="mb-6 text-3xl">Popular items</h2>
      {loading && <p>Loading the menu…</p>}
      {error && <p>The menu could not load. Check that the server is running, then refresh.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.filter(i => POPULAR.includes(i.name)).map(i => <Card key={i._id} item={i} />)}</div>
    </section>
    <section id="about" className="scroll-mt-32 bg-beige px-6 py-14 text-center">
      <h2 className="text-3xl">About Tito Cafe</h2>
      <p className="mx-auto mt-3 max-w-xl">A neighbourhood cafe for slow coffee and hearty plates. Take a seat, order from your phone and we will bring it to your table.</p>
    </section>
  </>;
}
