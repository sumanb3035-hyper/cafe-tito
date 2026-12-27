import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';

if (!process.env.JWT_SECRET || !process.env.MONGO_URI) throw new Error('Set JWT_SECRET and MONGO_URI in server/.env');
await connectDB();
const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`API on http://localhost:${port}`));
