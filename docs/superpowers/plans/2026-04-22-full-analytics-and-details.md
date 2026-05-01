# Furniture Leads System - Full Analytics & Details Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a comprehensive analytics dashboard, a detailed lead sidebar with conversation evidence, and automatic platform icon recognition.

**Architecture:**
- **Backend**: Aggregation API for platform/style/status metrics.
- **Frontend**: A dual-view interface (Grid vs. Dashboard) and an interactive sidebar for lead investigation.

---

### Task 1: Backend Statistics API

**Files:**
- Modify: `server/src/index.ts`

- [ ] **Step 1: Implement GET /api/leads/stats**
Create an endpoint that calculates:
- `platformCounts`: Count leads grouped by platform.
- `styleCounts`: Count occurrences of each tag (need to parse JSON tags).
- `statusCounts`: Count leads grouped by status (for the funnel).
- `intentAverage`: Calculate the average intent score.

- [ ] **Step 2: Verification**
Run: `curl http://localhost:3001/api/leads/stats`
Expected: A JSON object with the aggregated counts.

---

### Task 2: Dashboard View & Visualizations

**Files:**
- Modify: `client/src/App.tsx`
- Modify: `client/src/App.css`

- [ ] **Step 1: Add View Toggle**
In the Header, add buttons to switch between `view === 'leads'` and `view === 'dashboard'`.

- [ ] **Step 2: Implement CSS Charts**
Create a Dashboard component that renders:
- High-level metric cards (Total Leads, Conversion Rate).
- A bar chart for "Top Styles".
- A pie/donut chart for "Platform Distribution".
- Use CSS Flex/Grid and widths based on percentages for bars.

---

### Task 3: Lead Detail Sidebar & Platform Icons

**Files:**
- Modify: `client/src/App.tsx`
- Modify: `client/src/App.css`

- [ ] **Step 1: Implement Detail Sidebar**
Add state `selectedLead`. When a card is clicked, show a right-aligned sidebar containing:
- Full Nickname and platform info.
- `rawContent` (The conversation evidence).
- An "AI Insights" section explaining the `intentScore`.

- [ ] **Step 2: Automatic Platform Icons**
Refine the platform icon logic. Use a helper function `getPlatformIcon(url: string)` to detect if the link is from Xiaohongshu, Douyin, or others, and display the correct visual badge.

- [ ] **Step 3: Verification**
Click a "Smart Sourced" lead, check the sidebar for original text, and verify the "Open in Platform" link works. Switch to Dashboard and verify charts reflect the current database state.
