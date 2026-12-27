import MenuItem from '../models/MenuItem.js';
import { HttpError } from '../middleware/error.js';
const FIELDS = ['name','description','price','image','category','available'];
const pick = (body = {}) => Object.fromEntries(FIELDS.filter(f => body[f] !== undefined).map(f => [f, body[f]]));
const found = doc => { if (!doc) throw new HttpError(404, 'Menu item not found'); return doc; };
// Includes unavailable items so the menu can show them as disabled
export const list = async (req, res) => res.json(await MenuItem.find().sort({ category: 1, name: 1 }));
export const getOne = async (req, res) => res.json(found(await MenuItem.findById(req.params.id)));
export const create = async (req, res) => res.status(201).json(await MenuItem.create(pick(req.body)));
export const update = async (req, res) =>
  res.json(found(await MenuItem.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true })));
export const remove = async (req, res) => {
  found(await MenuItem.findByIdAndDelete(req.params.id));
  res.status(204).end();
};
