import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { prisma } from './db';
import { analyzeText, batchParse } from './simulator';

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

// GET /api/leads/stats: fetch statistics about leads
app.get('/api/leads/stats', async (req, res, next) => {
  try {
    const leads = await prisma.lead.findMany();

    const platformCounts: Record<string, number> = {};
    const statusCounts: Record<string, number> = {};
    const styleCounts: Record<string, number> = {};
    let totalIntentScore = 0;

    leads.forEach((lead) => {
      // Platform counts
      platformCounts[lead.platform] = (platformCounts[lead.platform] || 0) + 1;

      // Status counts
      statusCounts[lead.status] = (statusCounts[lead.status] || 0) + 1;

      // Intent score
      totalIntentScore += lead.intentScore;

      // Style counts (tags)
      try {
        const tags = JSON.parse(lead.tags);
        if (Array.isArray(tags)) {
          tags.forEach((tag: string) => {
            styleCounts[tag] = (styleCounts[tag] || 0) + 1;
          });
        }
      } catch (e) {
        console.error(`Failed to parse tags for lead ${lead.id}:`, lead.tags);
      }
    });

    const totalLeads = leads.length;
    const averageIntentScore = totalLeads > 0 ? totalIntentScore / totalLeads : 0;

    res.json({
      totalLeads,
      averageIntentScore: parseFloat(averageIntentScore.toFixed(2)),
      platformCounts,
      statusCounts,
      styleCounts,
    });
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

// POST /api/leads/parse: parse text into potential leads
app.post('/api/leads/parse', (req, res) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ error: 'Text is required' });
  }
  const results = batchParse(text);
  res.json(results);
});

// POST /api/leads/bulk: save multiple leads
app.post('/api/leads/bulk', async (req, res, next) => {
  const { leads, sourceUrl } = req.body;
  if (!Array.isArray(leads)) {
    return res.status(400).json({ error: 'Leads array is required' });
  }

  try {
    const data = leads.map((l: any) => ({
      platform: l.platform || 'BULK_IMPORT',
      externalId: l.externalId,
      nickname: l.nickname,
      intentScore: l.intentScore || 0,
      tags: typeof l.tags === 'string' ? l.tags : JSON.stringify(l.tags || []),
      status: l.status || 'NEW',
      sourceUrl: sourceUrl || l.sourceUrl,
      rawContent: l.rawContent,
    }));

    const result = await prisma.lead.createMany({
      data,
    });
    res.status(201).json({ count: result.count });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/leads/:id: update a lead
app.patch('/api/leads/:id', async (req, res, next) => {
  const { id } = req.params;
  const { status, intentScore, newNote } = req.body;

  try {
    const lead = await prisma.lead.findUnique({
      where: { id },
    });

    if (!lead) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    const updateData: any = {};
    if (status !== undefined) updateData.status = status;
    if (intentScore !== undefined) updateData.intentScore = intentScore;

    if (newNote) {
      let notes = [];
      try {
        notes = JSON.parse(lead.notes || '[]');
        if (!Array.isArray(notes)) notes = [];
      } catch (e) {
        notes = [];
      }
      notes.push({
        text: newNote,
        createdAt: new Date().toISOString(),
      });
      updateData.notes = JSON.stringify(notes);
    }

    const updatedLead = await prisma.lead.update({
      where: { id },
      data: updateData,
    });

    res.json(updatedLead);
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
