import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import Order from '../models/Order.js';
import { HttpError } from '../middleware/error.js';
const cookie = () => ({ httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' });

export async function login(req, res) {
  const { email, password } = req.body ?? {};
  const admin = await Admin.findOne({ email: String(email).toLowerCase() });
  if (!admin || !(await bcrypt.compare(String(password), admin.password))) throw new HttpError(401, 'Wrong email or password');
  const token = jwt.sign({ id: admin.id, role: admin.role }, process.env.JWT_SECRET, { expiresIn: '8h' });
  res.cookie('token', token, { ...cookie(), maxAge: 8 * 36e5 }).json({ name: admin.name, email: admin.email });
}
export const logout = (req, res) => res.clearCookie('token', cookie()).status(204).end();

export async function stats(req, res) {
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const day = new Date(`${today}T00:00:00+05:30`);
  const weekday = new Date(`${today}T00:00:00Z`).getUTCDay();
  const week = new Date(+day - ((weekday + 6) % 7) * 864e5); // Monday
  const month = new Date(`${today.slice(0, 8)}01T00:00:00+05:30`);
  const done = { $match: { status: 'Completed' } };
  const sum = since => [done, ...(since ? [{ $match: { createdAt: { $gte: since } } }] : []),
    { $group: { _id: null, v: { $sum: '$totalAmount' } } }];

  const [r] = await Order.aggregate([{ $facet: {
    byStatus: [{ $group: { _id: '$status', n: { $sum: 1 } } }],
    total: sum(), today: sum(day), week: sum(week), month: sum(month),
    daily: [done, { $match: { createdAt: { $gte: new Date(+day - 29 * 864e5) } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Asia/Kolkata' } }, revenue: { $sum: '$totalAmount' } } },
      { $sort: { _id: 1 } }],
    popular: [done, { $unwind: '$items' }, { $group: { _id: '$items.name', quantity: { $sum: '$items.quantity' } } },
      { $sort: { quantity: -1 } }, { $limit: 5 }],
  } }]);
  const counts = Object.fromEntries(r.byStatus.map(s => [s._id, s.n]));
  res.json({
    totalOrders: r.byStatus.reduce((a, s) => a + s.n, 0),
    pending: counts.Pending || 0, preparing: counts.Preparing || 0, completed: counts.Completed || 0,
    totalRevenue: r.total[0]?.v || 0, todaySales: r.today[0]?.v || 0,
    weekRevenue: r.week[0]?.v || 0, monthRevenue: r.month[0]?.v || 0,
    daily: r.daily.map(d => ({ date: d._id, revenue: d.revenue })),
    popular: r.popular.map(p => ({ name: p._id, quantity: p.quantity })),
  });
}
