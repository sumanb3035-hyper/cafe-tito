import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Trash2 } from 'lucide-react';
import api, { errorText, rupees, tableLabel } from '../api';
import { useStore } from '../context/Store';
import { Photo, Stepper } from '../components/ui';

const Page = ({ title, children }) => <section className="mx-auto max-w-2xl space-y-4 p-4 py-8"><h1 className="text-4xl">{title}</h1>{children}</section>;
const Empty = () => <Page title="Your cart is empty"><Link to="/menu" className="btn">Browse the menu</Link></Page>;
const Lines = ({ items }) => items.map(i => <p key={i._id || i.itemId} className="flex justify-between gap-4"><span>{i.name} ({i.quantity} × {rupees(i.price)})</span><b>{rupees(i.price * i.quantity)}</b></p>);
const Total = ({ value }) => <p className="flex justify-between border-t border-beige pt-3 text-xl"><span>Total</span><b>{rupees(value)}</b></p>;

export function Cart() {
  const { cart, table, total, setQty, clear, setAskTable } = useStore();
  if (!cart.length) return <Empty />;
  return <Page title="Your cart">
    <p>{table ? tableLabel(table) : <button className="underline" onClick={() => setAskTable(true)}>Enter your table number</button>}</p>
    {cart.map(i => <div key={i._id} className="flex gap-3 rounded-2xl bg-white p-3">
      <Photo item={i} className="h-20 w-20 rounded-xl" />
      <div className="grow space-y-2"><h3>{i.name}</h3><p className="text-sm">{rupees(i.price)} each</p><Stepper item={i} quantity={i.quantity} /></div>
      <div className="flex flex-col items-end justify-between"><b>{rupees(i.price * i.quantity)}</b>
        <button aria-label={`Remove ${i.name}`} onClick={() => setQty(i, 0)}><Trash2 size={18} /></button></div>
    </div>)}
    <p className="flex justify-between"><span>Subtotal</span><span>{rupees(total)}</span></p>
    <Total value={total} />
    <div className="flex justify-between gap-3"><button className="underline" onClick={clear}>Clear cart</button><Link to="/checkout" className="btn">Proceed to Checkout</Link></div>
  </Page>;
}

export function Checkout() {
  const { cart, table, total, clear, syncCart, setAskTable } = useStore();
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const navigate = useNavigate();
  const sync = () => api.get('/menu').then(r => syncCart(r.data)).catch(() => {});
  useEffect(() => { sync(); }, []);
  if (!cart.length) return <Empty />;

  const place = async () => {
    if (!table) return setAskTable(true);
    if (lock.current) return;
    lock.current = true; setBusy(true);
    let requestId;
    try { requestId = JSON.parse(sessionStorage.getItem('requestId')); } catch { /* make a new one */ }
    requestId ||= Date.now().toString(36) + Math.random().toString(36).slice(2); // works over plain http on phones
    sessionStorage.setItem('requestId', JSON.stringify(requestId));
    try {
      const { data } = await api.post('/orders', { tableNumber: table, specialInstructions: note, requestId,
        items: cart.map(i => ({ itemId: i._id, quantity: i.quantity })) });
      navigate(`/order/${data.orderId}`, { replace: true });
      clear();
    } catch (e) {
      toast.error(errorText(e));
      if (e.response?.status === 409) sync();
    } finally { lock.current = false; setBusy(false); }
  };
  return <Page title="Checkout">
    <p>{table ? tableLabel(table) : 'No table selected'}</p>
    <Lines items={cart} />
    <p className="flex justify-between"><span>Subtotal</span><span>{rupees(total)}</span></p>
    <Total value={total} />
    <label className="block">Special instructions (optional)
      <textarea className="field mt-1" maxLength={300} placeholder="Less spicy, extra cheese, no onions" value={note} onChange={e => setNote(e.target.value)} /></label>
    <button className="btn w-full" disabled={busy} onClick={place}>{busy ? 'Placing order…' : 'Place Order'}</button>
  </Page>;
}

export function Confirmation() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    const get = () => api.get(`/orders/${id}`).then(r => { setOrder(r.data); setError(''); }).catch(e => setError(errorText(e)));
    get();
    const timer = setInterval(get, 10000);
    return () => clearInterval(timer);
  }, [id]);
  if (!order) return <Page title={error || 'Loading your order…'} />;
  return <Page title="Your order has been placed successfully!">
    <p>Order ID: <b>{order.orderId}</b></p><p>{tableLabel(order.tableNumber)}</p>
    <p>Status: <b className="rounded-full bg-beige px-3 py-1">{order.status}</b></p>
    <Lines items={order.items} /><Total value={order.totalAmount} />
    <Link to="/menu" className="btn">Order more</Link>
  </Page>;
}
