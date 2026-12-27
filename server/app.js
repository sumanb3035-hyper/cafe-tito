import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import routes from './routes/index.js';
import { errorHandler } from './middleware/error.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '20kb' }), cookieParser());
app.use('/api', routes);
app.use((req, res) => res.status(404).json({ message: 'Not found' }));
app.use(errorHandler);
export default app;
