import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Coffee } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api, { errorText, rupees, tableLabel } from '../api';

const STATUSES = ['Pending','Accepted','Preparing','Ready','Served','Completed','Cancelled'];
const COLORS = ['bg-amber-200','bg-sky-200','bg-orange-200','bg-lime-200','bg-teal-200','bg-green-300','bg-red-200'];
const CATEGORIES = ['Coffee & Beverages','Pizza','Burgers & Sandwiches','Pasta','Starters','Main Course','Desserts','Shakes & Mocktails'];
const fail = e => toast.error(errorText(e));

// Loads a URL, optionally refreshing on a timer
function useData(url, every) {
  const [data, setData] = useState(null);
  const latest = useRef(url);
  latest.current = url;
  const load = useCallback(() => api.get(url).then(r => { if (latest.current === url) setData(r.data); }).catch(fail), [url]);
  useEffect(() => { load(); if (!every) return; const t = setInterval(load, every); return () => clearInterval(t); }, [load, every]);
  return [data, load];
}

function Login() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const submit = async e => {
    e.preventDefault(); setBusy(true);
    try { await api.post('/admin/login', Object.fromEntries(new FormData(e.target))); navigate('/admin/dashboard', { replace: true }); }
    catch (err) { fail(err); setBusy(false); }
  };
  return <div className="grid min-h-screen place-items-center bg-roast p-4">
    <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-3xl bg-cream p-8">
      <h1 className="flex items-center gap-2 text-3xl"><Coffee />Tito Cafe admin</h1>
      <input className="field" name="email" type="email" placeholder="Email" aria-label="Email" required />
      <input className="field" name="password" type="password" placeholder="Password" aria-label="Password" required />
      <button className="btn w-full" disabled={busy}>Log in</button>
    </form>
  </div>;
}

function OrderCard({ order, reload }) {
  const change = e => api.patch(`/admin/orders/${order.orderId}/status`, { status: e.target.value })
    .then(() => { toast.success(`Order marked ${e.target.value}`); reload(); }).catch(fail);
  return <article className={`space-y-2 rounded-2xl bg-white p-4 ${order.status === 'Pending' ? 'ring-4 ring-amber-400' : ''}`}>
    <div className="flex justify-between"><h3 className="text-2xl">{tableLabel(order.tableNumber)}</h3>
      <span className={`h-fit rounded-full px-3 py-1 ${COLORS[STATUSES.indexOf(order.status)]}`}>{order.status}</span></div>
    <p className="text-sm">{order.orderId}<br />{new Date(order.createdAt).toLocaleString('en-IN')}</p>
    {order.items.map(i => <p key={i.itemId} className="flex justify-between gap-2"><span>{i.quantity} × {i.name} ({rupees(i.price)})</span><span>{rupees(i.price * i.quantity)}</span></p>)}
    {order.specialInstructions && <p className="rounded-lg bg-beige p-2">{order.specialInstructions}</p>}
    <p className="flex justify-between border-t border-beige pt-2 font-semibold"><span>Total</span>{rupees(order.totalAmount)}</p>
    <select className="field" aria-label="Order status" value={order.status} onChange={change}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select>
  </article>;
}
const Grid = ({ orders, reload }) => !orders ? <p>Loading orders…</p> : !orders.length ? <p>No orders to show.</p>
  : <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">{orders.map(o => <OrderCard key={o.orderId} order={o} reload={reload} />)}</div>;

function Live() {
  const [orders, reload] = useData('/admin/orders', 5000);
  const seen = useRef(null);
  useEffect(() => {
    if (!orders) return;
    if (seen.current) orders.filter(o => !seen.current.has(o.orderId)).forEach(o => toast(`New order from ${tableLabel(o.tableNumber)}`));
    seen.current = new Set(orders.map(o => o.orderId));
  }, [orders]);
  return <><h1 className="text-3xl">Live orders</h1><Grid orders={orders?.filter(o => !['Completed','Cancelled'].includes(o.status))} reload={reload} /></>;
}

function History() {
  const [filter, setFilter] = useState({ orderId: '', table: '', status: '', date: '' });
  const [orders, reload] = useData(`/admin/orders?${new URLSearchParams(filter)}`);
  const bind = key => ({ className: 'field', 'aria-label': key, value: filter[key], onChange: e => setFilter({ ...filter, [key]: e.target.value }) });
  return <><h1 className="text-3xl">All orders</h1>
    <div className="grid gap-2 sm:grid-cols-4">
      <input {...bind('orderId')} placeholder="Order ID" />
      <input {...bind('table')} type="number" min="1" placeholder="Table number" />
      <select {...bind('status')}><option value="">All statuses</option>{STATUSES.map(s => <option key={s}>{s}</option>)}</select>
      <input {...bind('date')} type="date" />
    </div>
    <Grid orders={orders} reload={reload} /></>;
}

const Stats = ({ list }) => <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">{list.map(([label, value]) =>
  <div key={label} className="rounded-2xl bg-white p-4"><p>{label}</p><p className="font-display text-3xl">{value}</p></div>)}</div>;

function Dashboard() {
  const [s] = useData('/admin/stats', 10000);
  if (!s) return <p>Loading…</p>;
  return <><h1 className="text-3xl">Dashboard</h1><Stats list={[['Total orders', s.totalOrders], ['Pending orders', s.pending], ['Preparing orders', s.preparing],
    ['Completed orders', s.completed], ["Today's sales", rupees(s.todaySales)], ['Total revenue', rupees(s.totalRevenue)]]} /></>;
}

const Chart = ({ title, data, x, y }) => <div className="rounded-2xl bg-white p-4"><h2 className="mb-3 text-xl">{title}</h2>
  {!data.length ? <p>No completed orders yet.</p> : <ResponsiveContainer width="100%" height={260}>
    <BarChart data={data}><XAxis dataKey={x} fontSize={11} /><YAxis fontSize={11} /><Tooltip /><Bar dataKey={y} fill="#96592b" /></BarChart>
  </ResponsiveContainer>}</div>;

function Sales() {
  const [s] = useData('/admin/stats');
  if (!s) return <p>Loading…</p>;
  return <><h1 className="text-3xl">Sales and analytics</h1>
    <Stats list={[['Total revenue', rupees(s.totalRevenue)], ["Today's revenue", rupees(s.todaySales)], ['This week', rupees(s.weekRevenue)],
      ['This month', rupees(s.monthRevenue)], ['Completed orders', s.completed]]} />
    <Chart title="Revenue, last 30 days" data={s.daily} x="date" y="revenue" />
    <Chart title="Most popular items" data={s.popular} x="name" y="quantity" /></>;
}

const BLANK = { name: '', description: '', price: '', image: '', category: CATEGORIES[0], available: true };
function MenuAdmin() {
  const [items, reload] = useData('/menu');
  const [form, setForm] = useState(BLANK);
  const bind = key => ({ className: 'field', 'aria-label': key, placeholder: key[0].toUpperCase() + key.slice(1), value: form[key], onChange: e => setForm({ ...form, [key]: e.target.value }) });
  const run = (request, message) => request.then(() => { toast.success(message); reload(); return true; }).catch(e => { fail(e); return false; });
  const save = async e => {
    e.preventDefault();
    const body = { ...form, price: Number(form.price) };
    if (await run(form._id ? api.put(`/admin/menu/${form._id}`, body) : api.post('/admin/menu', body), 'Item saved')) setForm(BLANK);
  };
  return <><h1 className="text-3xl">Menu management</h1>
    <form onSubmit={save} className="grid gap-2 rounded-2xl bg-beige p-4 sm:grid-cols-2">
      <input {...bind('name')} required /><input {...bind('price')} type="number" min="1" required />
      <select {...bind('category')}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select>
      <input {...bind('image')} placeholder="Image URL or /images/name.jpg" />
      <input {...bind('description')} required />
      <label className="flex items-center gap-2"><input type="checkbox" checked={form.available} onChange={e => setForm({ ...form, available: e.target.checked })} />Available</label>
      <button className="btn">{form._id ? 'Save changes' : 'Add item'}</button>
      {form._id && <button type="button" className="underline" onClick={() => setForm(BLANK)}>Cancel editing</button>}
    </form>
    {!items ? <p>Loading menu…</p> : items.map(i => <div key={i._id} className="flex flex-wrap items-center gap-3 rounded-xl bg-white p-3">
      <span className="grow"><b>{i.name}</b><br />{i.category}, {rupees(i.price)}</span>
      <button className="underline" onClick={() => run(api.put(`/admin/menu/${i._id}`, { available: !i.available }), 'Availability updated')}>{i.available ? 'Available' : 'Unavailable'}</button>
      <button className="underline" onClick={() => { setForm({ ...i }); window.scrollTo(0, 0); }}>Edit</button>
      <button className="text-red-700 underline" onClick={() => confirm(`Delete ${i.name}?`) && run(api.delete(`/admin/menu/${i._id}`), 'Item deleted')}>Delete</button>
    </div>)}</>;
}

const PAGES = [['dashboard', 'Dashboard', <Dashboard />], ['live', 'Live orders', <Live />], ['orders', 'All orders', <History />],
  ['menu', 'Menu management', <MenuAdmin />], ['sales', 'Sales and analytics', <Sales />]];

function Shell() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = api.interceptors.response.use(r => r, e => {
      if (e.response?.status === 401) navigate('/admin/login', { replace: true });
      return Promise.reject(e);
    });
    api.get('/admin/me').then(() => setReady(true)).catch(e => { if (e.response?.status !== 401) fail(e); });
    return () => api.interceptors.response.eject(id);
  }, []);
  if (!ready) return <p className="p-8">Checking your login…</p>;
  const logout = () => api.post('/admin/logout').then(() => navigate('/admin/login', { replace: true })).catch(fail);
  return <div className="min-h-screen md:flex">
    <aside className="flex gap-4 overflow-x-auto whitespace-nowrap bg-roast p-4 text-cream md:w-60 md:flex-col">
      <b className="font-display text-2xl">Tito Cafe</b>
      {PAGES.map(([path, label]) => <NavLink key={path} to={`/admin/${path}`} className={({ isActive }) => `rounded-lg px-3 py-2 ${isActive ? 'bg-caramel' : ''}`}>{label}</NavLink>)}
      <button className="px-3 py-2 text-left" onClick={logout}>Logout</button>
    </aside>
    <main className="min-w-0 grow space-y-5 p-4 md:p-8">
      <Routes>{PAGES.map(([path, , page]) => <Route key={path} path={`/admin/${path}`} element={page} />)}
        <Route path="*" element={<Navigate to="/admin/dashboard" replace />} /></Routes>
    </main>
  </div>;
}

export default function Admin() {
  return <Routes><Route path="/admin/login" element={<Login />} /><Route path="*" element={<Shell />} /></Routes>;
}
