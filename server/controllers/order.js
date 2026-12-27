import crypto from 'node:crypto';
import mongoose from 'mongoose';
import Order, { STATUSES } from '../models/Order.js';
import MenuItem from '../models/MenuItem.js';
import { HttpError } from '../middleware/error.js';

export async function create(req, res) {
  const { tableNumber, items, specialInstructions = '', requestId } = req.body ?? {};
  const max = Number(process.env.MAX_TABLE) || 20;
  if (!Number.isInteger(tableNumber) || tableNumber < 1 || tableNumber > max)
    throw new HttpError(400, `Table number must be between 1 and ${max}`);
  if (typeof requestId !== 'string' || requestId.length < 8 || requestId.length > 64)
    throw new HttpError(400, 'Invalid request ID');
  if (!Array.isArray(items) || !items.length || items.length > 50) throw new HttpError(400, 'Your cart is empty');

  // A retried or double-clicked submit returns the order already saved
  const existing = await Order.findOne({ requestId });
  if (existing) return res.json(existing);

  const qty = new Map();
  for (const { itemId, quantity } of items.map(i => i ?? {})) {
    if (!mongoose.isValidObjectId(itemId) || !Number.isInteger(quantity) || quantity < 1 || quantity > 50)
      throw new HttpError(400, 'Invalid cart item');
    qty.set(String(itemId), (qty.get(String(itemId)) || 0) + quantity);
  }
  const menu = await MenuItem.find({ _id: { $in: [...qty.keys()] }, available: true });
  if (menu.length !== qty.size) throw new HttpError(409, 'Some items are no longer available. Please update your cart.');

  // Prices always come from the database, never from the client
  const lines = menu.map(m => ({ itemId: m._id, name: m.name, price: m.price, image: m.image, quantity: qty.get(m.id) }));
  const total = Math.round(lines.reduce((s, l) => s + l.price * l.quantity, 0) * 100) / 100;
  const date = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }).replaceAll('-', '');
  try {
    const order = await Order.create({
      orderId: `TC-${date}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      requestId, tableNumber, items: lines, subtotal: total, totalAmount: total,
      specialInstructions: String(specialInstructions).trim(),
    });
    res.status(201).json(order);
  } catch (err) {
    const dup = err.code === 11000 && await Order.findOne({ requestId });
    if (!dup) throw err;
    res.json(dup);
  }
}

export async function getOne(req, res) {
  const order = await Order.findOne({ orderId: req.params.id }).select('-requestId');
  if (!order) throw new HttpError(404, 'Order not found');
  res.json(order);
}

export async function list(req, res) {
  const { orderId, table, status, date } = req.query;
  const q = {};
  if (orderId) q.orderId = new RegExp(String(orderId).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  if (table) q.tableNumber = Number(table);
  if (status) q.status = String(status);
  if (date) {
    const start = new Date(`${date}T00:00:00+05:30`);
    if (isNaN(start)) throw new HttpError(400, 'Invalid date');
    q.createdAt = { $gte: start, $lt: new Date(+start + 864e5) };
  }
  res.json(await Order.find(q).sort({ createdAt: -1 }).limit(500));
}

export async function setStatus(req, res) {
  const { status } = req.body ?? {};
  if (!STATUSES.includes(status)) throw new HttpError(400, 'Invalid status');
  const order = await Order.findOneAndUpdate({ orderId: req.params.id }, { status }, { new: true });
  if (!order) throw new HttpError(404, 'Order not found');
  res.json(order);
}
