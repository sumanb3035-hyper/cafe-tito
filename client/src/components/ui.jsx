import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Coffee, Minus, Plus } from 'lucide-react';
import api, { rupees } from '../api';
import { useStore } from '../context/Store';

export function Photo({ item, className }) {
  const [bad, setBad] = useState(false);
  return bad || !item.image
    ? <div className={`${className} grid place-items-center bg-beige`} role="img" aria-label={item.name}><Coffee /></div>
    : <img className={`${className} object-cover`} src={item.image} alt={item.name} onError={() => setBad(true)} />;
}
export function Stepper({ item, quantity }) {
  const { setQty } = useStore();
  return <div className="flex items-center gap-3">
    <button className="btn !p-2" aria-label={`Remove one ${item.name}`} onClick={() => setQty(item, quantity - 1)}><Minus size={16} /></button>
    <b>{quantity}</b>
    <button className="btn !p-2" aria-label={`Add one ${item.name}`} onClick={() => setQty(item, quantity + 1)}><Plus size={16} /></button>
  </div>;
}
export function Card({ item }) {
  const { cart, setQty } = useStore();
  const line = cart.find(i => i._id === item._id);
  return <article className={`flex flex-col overflow-hidden rounded-2xl bg-white ${item.available ? '' : 'opacity-60'}`}>
    <Photo item={item} className="h-40 w-full" />
    <div className="flex grow flex-col gap-2 p-4">
      <h3 className="text-lg">{item.name}</h3>
      <p className="grow text-sm">{item.description}</p>
      <div className="flex flex-wrap items-center justify-between gap-2"><b>{rupees(item.price)}</b>
        {!item.available ? <span>Unavailable</span> : line ? <Stepper item={item} quantity={line.quantity} />
          : <button className="btn" onClick={() => setQty(item, 1)}>Add to cart</button>}
      </div>
    </div>
  </article>;
}
export function useMenu() {
  const [state, set] = useState({ items: [], loading: true, error: false });
  useEffect(() => { api.get('/menu').then(r => set({ items: r.data, loading: false }))
    .catch(() => set({ items: [], loading: false, error: true })); }, []);
  return state;
}
export function TableModal() {
  const { table, setTable, askTable, setAskTable } = useStore();
  const [value, setValue] = useState('');
  const [max, setMax] = useState(20);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  useEffect(() => { api.get('/config').then(r => setMax(r.data.maxTable)).catch(() => {}); }, []);
  if (!askTable) return null;
  const submit = e => {
    e.preventDefault();
    if (!/^\d+$/.test(value) || +value < 1 || +value > max) return setError(`Enter a table number from 1 to ${max}.`);
    setTable(+value); setAskTable(false); setValue(''); setError('');
    if (!table) navigate('/menu');
  };
  return <div className="fixed inset-0 z-50 grid place-items-center bg-roast/70 p-4" role="dialog" aria-modal="true">
    <form onSubmit={submit} noValidate className="w-full max-w-sm space-y-4 rounded-3xl bg-cream p-8 text-center">
      <h2 className="text-3xl">Welcome to Tito Cafe!</h2>
      <p>Please enter your table number to continue.</p>
      <input autoFocus className="field text-center text-2xl" inputMode="numeric" aria-label="Table number" value={value} onChange={e => setValue(e.target.value.trim())} />
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <button className="btn w-full">Continue to menu</button>
      {table && <button type="button" className="underline" onClick={() => setAskTable(false)}>Keep table {table}</button>}
    </form>
  </div>;
}
