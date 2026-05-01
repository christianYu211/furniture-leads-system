# Furniture Leads System - Visual Upgrade Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the MVP into a professional-looking dashboard by seeding industry-specific data and overhauling the UI with a card-based layout and a Morandi color palette.

**Architecture:**
- **Backend**: Use Prisma's seeding mechanism to populate the SQLite database.
- **Frontend**: Replace table-based rendering with a responsive grid of "Lead Profile Cards". Use CSS variables for consistent theming.

**Tech Stack:** Prisma, Express, React, Vanilla CSS.

---

### Task 1: Seed Industry-Specific Data

**Files:**
- Create: `server/prisma/seed.ts`
- Modify: `server/package.json`

- [ ] **Step 1: Create the seeding script**
Create `server/prisma/seed.ts` with 10 leads including styles like "Creamy", "MCM", and intents like "Full House Custom".

```typescript
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  await prisma.lead.deleteMany(); // Clear existing data
  const leads = [
    {
      nickname: '林女士',
      platform: 'Xiaohongshu',
      intentScore: 92,
      tags: JSON.stringify(['奶油风', '全屋定制', '刚收房']),
      status: 'INTERESTED',
    },
    {
      nickname: '王先生',
      platform: 'Douyin',
      intentScore: 65,
      tags: JSON.stringify(['中古风', '餐边柜']),
      status: 'NEW',
    },
    // ... add 8 more
  ];

  for (const lead of leads) {
    await prisma.lead.create({ data: lead });
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

- [ ] **Step 2: Update package.json to support seeding**
Add the following to `server/package.json`:
```json
"prisma": {
  "seed": "ts-node-dev prisma/seed.ts"
}
```

- [ ] **Step 3: Run the seed**
Run: `npx prisma db seed`
Expected: "The seed command has been executed."

---

### Task 2: Frontend Theme & Grid Layout

**Files:**
- Modify: `client/src/App.tsx`
- Create: `client/src/index.css` (or update existing)

- [ ] **Step 1: Define CSS variables in App.tsx (or global CSS)**
Add variables for Morandi colors: `--bg-cream: #FDFBF7; --card-white: #FFFFFF; --text-espresso: #3E342B; --accent-oak: #B2A292;`.

- [ ] **Step 2: Replace table with Card Grid**
```tsx
<div className="lead-grid">
  {leads.map(lead => (
    <div key={lead.id} className="lead-card">
      {/* Content for Task 3 */}
    </div>
  ))}
</div>
```

---

### Task 3: Lead Profile Card Implementation

**Files:**
- Modify: `client/src/App.tsx`

- [ ] **Step 1: Implement Card Content**
Include: Nickname, Platform Icon (placeholder), Tag Pills, Intent Score Badge, and Status Label.

- [ ] **Step 2: Add CSS for Cards**
Add styling for hover effects, shadows, and status-based background colors (e.g., green for NEW, blue for INTERESTED).

- [ ] **Step 3: Verification**
Verify that the cards display all seeded data correctly and the layout is responsive.
