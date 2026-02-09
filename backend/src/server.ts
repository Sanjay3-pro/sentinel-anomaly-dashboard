import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { notificationRouter } from './routes/notifications';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/notifications', notificationRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Sentinel Backend running on port ${PORT}`);
});
