import mongoose from 'mongoose';
export const STATUSES = ['Pending','Accepted','Preparing','Ready','Served','Completed','Cancelled'];
const item = new mongoose.Schema({
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
  name: String, price: Number, image: String,
  quantity: { type: Number, required: true, min: 1 },
}, { _id: false });
const schema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true },
  requestId: { type: String, required: true, unique: true },
  tableNumber: { type: Number, required: true, index: true },
  items: [item],
  subtotal: Number,
  totalAmount: Number,
  specialInstructions: { type: String, default: '', maxlength: 300 },
  status: { type: String, enum: STATUSES, default: 'Pending', index: true },
}, { timestamps: true });
schema.index({ createdAt: -1 });
export default mongoose.model('Order', schema);
