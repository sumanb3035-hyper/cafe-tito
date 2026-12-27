import { useState } from 'react';
import { Card, useMenu } from '../components/ui';

export default function Menu() {
  const { items, loading, error } = useMenu();
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const shown = items.filter(i => (category === 'All' || i.category === category) && i.name.toLowerCase().includes(search.trim().toLowerCase()));
  return <section className="mx-auto max-w-6xl space-y-5 p-4 py-8">
    <h1 className="text-4xl">Menu</h1>
    <input className="field" type="search" placeholder="Search food" aria-label="Search food" value={search} onChange={e => setSearch(e.target.value)} />
    <div className="flex gap-2 overflow-x-auto pb-2">{['All', ...new Set(items.map(i => i.category))].map(c =>
      <button key={c} onClick={() => setCategory(c)} className={`whitespace-nowrap rounded-full px-4 py-2 ${c === category ? 'bg-roast text-cream' : 'bg-beige'}`}>{c}</button>)}</div>
    {loading ? <p>Loading the menu…</p> : error ? <p>The menu could not load. Check that the server is running, then refresh.</p>
      : !shown.length && <p>No food matches. Try another name or category.</p>}
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{shown.map(i => <Card key={i._id} item={i} />)}</div>
  </section>;
}
