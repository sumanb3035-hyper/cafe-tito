import mongoose from 'mongoose';
export const CATEGORIES = ['Coffee & Beverages','Pizza','Burgers & Sandwiches','Pasta','Starters','Main Course','Desserts','Shakes & Mocktails'];
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, unique: true },
  description: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 1 },
  image: { type: String, default: '' },
  category: { type: String, required: true, enum: CATEGORIES, index: true },
  available: { type: Boolean, default: true },
}, { timestamps: true });
export default mongoose.model('MenuItem', schema);
