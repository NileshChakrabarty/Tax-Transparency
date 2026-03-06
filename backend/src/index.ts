import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import sectorsRouter from './routes/sectors';
import statesRouter from './routes/states';
import citiesRouter from './routes/cities';
import projectsRouter from './routes/projects';
import budgetsRouter from './routes/budgets';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/sectors', sectorsRouter);
app.use('/api/states', statesRouter);
app.use('/api/cities', citiesRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/budget-summary', budgetsRouter);

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
