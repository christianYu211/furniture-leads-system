import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// GET /api/leads: fetch all leads
app.get('/api/leads', async (req, res) => {
  try {
    const leads = await prisma.lead.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(leads);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch leads' });
  }
});

// POST /api/leads: create a new lead
app.post('/api/leads', async (req, res) => {
  const { platform, externalId, nickname, intentScore, tags, status } = req.body;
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
    res.status(500).json({ error: 'Failed to create lead' });
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
