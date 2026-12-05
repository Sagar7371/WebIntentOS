import express from 'express';
import cors from 'cors';
import workflowRoutes from './routes/workflowRoutes.js';
const app = express();
app.use(cors({ origin: process.env.CLIENT_URL ? [process.env.CLIENT_URL, 'http://localhost:5173'] : true }));
app.use(express.json({ limit: '1mb' }));
app.get('/api/health', (_req,res) => res.json({ status: 'ok', service: 'WebIntentOS API' }));
app.use('/api/workflows', workflowRoutes);
export default app;
