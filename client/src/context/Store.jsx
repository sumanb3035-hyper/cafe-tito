import { createContext, useContext, useEffect, useState } from 'react';
const Ctx = createContext();
export const useStore = () => useContext(Ctx);
const load = (key, fallback) => { try { return JSON.parse(sessionStorage.getItem(key)) ?? fallback; } catch { return fallback; } };

export function StoreProvider({ children }) {
  const [table, setTable] = useState(() => load('table', null));
  const [cart, setCart] = useState(() => load('cart', []));
  const [askTable, setAskTable] = useState(() => !load('table', null));
  useEffect(() => sessionStorage.setItem('table', JSON.stringify(table)), [table]);
  useEffect(() => sessionStorage.setItem('cart', JSON.stringify(cart)), [cart]);
  // A new cart or table must get a new request ID
  useEffect(() => { const sig = JSON.stringify([table, cart.map(i => [i._id, i.quantity])]);
    if (load('sig', '') !== sig) { sessionStorage.removeItem('requestId'); sessionStorage.setItem('sig', JSON.stringify(sig)); } }, [table, cart]);

  const setQty = (item, quantity) => setCart(c => {
    if (quantity < 1) return c.filter(i => i._id !== item._id);
    const q = Math.min(quantity, 50);
    return c.some(i => i._id === item._id) ? c.map(i => i._id === item._id ? { ...i, quantity: q } : i) : [...c, { ...item, quantity: q }];
  });
  // Refresh prices and drop items that can no longer be ordered
  const syncCart = menu => setCart(c => c.flatMap(i => {
    const m = menu.find(x => x._id === i._id);
    return m?.available ? [{ ...m, quantity: i.quantity }] : [];
  }));
  const value = { table, setTable, askTable, setAskTable, cart, setQty, syncCart, clear: () => setCart([]),
    count: cart.reduce((s, i) => s + i.quantity, 0), total: cart.reduce((s, i) => s + i.price * i.quantity, 0) };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
