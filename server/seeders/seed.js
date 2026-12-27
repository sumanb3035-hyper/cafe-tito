import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import MenuItem, { CATEGORIES } from '../models/MenuItem.js';
import Admin from '../models/Admin.js';
// name|price|description, grouped in CATEGORIES order
const data = [
 ['Cappuccino|140|Espresso with steamed milk and thick foam','Espresso|100|A short, bold shot of coffee','Cold Coffee|160|Chilled, creamy blended coffee','Hot Chocolate|170|Rich cocoa with steamed milk'],
 ['Margherita Pizza|249|Tomato, mozzarella and basil','Farmhouse Pizza|329|Onion, capsicum, tomato and mushroom','Chicken Pizza|379|Spiced chicken and mozzarella'],
 ['Classic Veg Burger|129|Crisp veg patty, lettuce and sauce','Chicken Burger|179|Juicy chicken patty with mayo','Grilled Sandwich|139|Toasted vegetables and cheese'],
 ['White Sauce Pasta|229|Creamy cheese sauce with vegetables','Red Sauce Pasta|209|Tangy tomato and herb sauce','Chicken Alfredo Pasta|289|Chicken in a creamy Alfredo sauce'],
 ['French Fries|99|Golden, salted and crisp','Chicken Nuggets|179|Crunchy bites with dip','Paneer Tikka|249|Chargrilled spiced paneer','Garlic Bread|129|Buttery, toasted garlic loaf'],
 ['Veg Fried Rice|189|Wok-tossed rice and vegetables','Chicken Biryani|279|Fragrant rice layered with chicken','Butter Chicken|329|Chicken in a buttery tomato gravy','Paneer Butter Masala|269|Paneer in a creamy tomato gravy'],
 ['Chocolate Brownie|149|Warm, fudgy brownie','Cheesecake|199|Smooth and creamy slice','Chocolate Lava Cake|169|Cake with a molten centre','Ice Cream|99|Two scoops of the day'],
 ['Chocolate Shake|179|Thick chocolate shake','Oreo Shake|189|Blended cookies and cream','Virgin Mojito|149|Lime, mint and soda','Blue Lagoon|159|Blue citrus cooler'],
];
await connectDB();
const ops = data.flatMap((group, i) => group.map(row => {
  const [name, price, description] = row.split('|');
  const image = `/images/${name.toLowerCase().replaceAll(' ', '-')}.jpg`;
  return { updateOne: { filter: { name }, upsert: true,
    update: { $setOnInsert: { name, price: Number(price), description, image, category: CATEGORIES[i], available: true } } } };
}));
await MenuItem.bulkWrite(ops); // re-running keeps your edits
const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) console.log('Admin skipped: set ADMIN_EMAIL and ADMIN_PASSWORD');
else if (!(await Admin.findOne({ email: ADMIN_EMAIL.toLowerCase() })))
  await Admin.create({ name: ADMIN_NAME, email: ADMIN_EMAIL, password: await bcrypt.hash(ADMIN_PASSWORD, 12) });
console.log(`Seeded ${ops.length} menu items`);
await mongoose.disconnect();
