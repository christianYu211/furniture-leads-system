import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { prisma } from './db';
import { analyzeText } from './simulator';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

// Simple Request Logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

app.use(cors());
app.use(express.json());

// GET /api/leads: fetch all leads
app.get('/api/leads', async (req, res, next) => {
  try {
    const leads = await prisma.lead.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(leads);
  } catch (error) {
    next(error);
  }
});

// POST /api/leads: create a new lead
app.post('/api/leads', async (req, res, next) => {
  const { platform, externalId, nickname, intentScore, tags, status } = req.body;

  // Basic Validation
  if (!platform || !nickname) {
    return res.status(400).json({ error: 'Platform and nickname are required' });
  }

  try {
    const lead = await prisma.lead.create({
      data: {
        platform,
        externalId,
        nickname,
        intentScore: intentScore || 0,
        tags: tags || '[]',
        status: status || 'NEW',
      },
    });
    res.status(201).json(lead);
  } catch (error) {
    next(error);
  }
});

// POST /api/leads/simulate: simulate a new lead from text
app.post('/api/leads/simulate', async (req, res, next) => {
  const { text, platform } = req.body;

  if (!text) {
    return res.status(400).json({ error: 'Text is required' });
  }

  try {
    const analysis = analyzeText(text);
    const lead = await prisma.lead.create({
      data: {
        platform: platform || 'SIMULATOR',
        nickname: analysis.nickname,
        intentScore: analysis.intentScore,
        tags: JSON.stringify(analysis.tags),
        status: 'NEW',
      },
    });
    res.status(201).json(lead);
  } catch (error) {
    next(error);
  }
});

// Global Error Handling Middleware
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(`[${new Date().toISOString()}] Error:`, err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
  });
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
