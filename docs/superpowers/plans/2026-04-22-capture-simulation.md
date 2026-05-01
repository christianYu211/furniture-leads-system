# Furniture Leads System - Capture Simulation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement an interactive simulation feature that mimics capturing leads from social media and performs heuristic AI analysis to extract tags and scores.

**Architecture:**
- **Backend**: A new simulation service that parses text for furniture-related keywords and a dedicated API endpoint.
- **Frontend**: A simulation modal with preset templates and visual feedback during the "analysis" phase.

**Tech Stack:** Express, React, Axios.

---

### Task 1: Backend Analysis Engine & Simulation API

**Files:**
- Create: `server/src/simulator.ts`
- Modify: `server/src/index.ts`

- [ ] **Step 1: Create the simulation logic**
Implement `analyzeText(text: string)` in `server/src/simulator.ts`. It should return `intentScore` and `tags` based on keyword matches (e.g., "奶油风" -> tag, "地址" -> +30 score).

- [ ] **Step 2: Add POST /api/leads/simulate**
In `server/src/index.ts`, add a route that accepts a `templateId` or `text`, runs it through the simulator, and saves a new `Lead` to the database.

- [ ] **Step 3: Verification**
Run: `curl -X POST -H "Content-Type: application/json" -d '{"text":"奶油风全屋定制多少钱？"}' http://localhost:3001/api/leads/simulate`
Expected: A new lead created with high score and relevant tags.

---

### Task 2: Frontend Simulation UI

**Files:**
- Modify: `client/src/App.tsx`
- Modify: `client/src/App.css`

- [ ] **Step 1: Create Simulation Modal**
Add a "Simulate Capture" button to the header. Implement a simple modal that shows 4 preset templates as buttons.

- [ ] **Step 2: Implement API Integration**
Add `handleSimulate` function using `axios.post`. Show a loading state with "AI Analyzing..." message.

- [ ] **Step 3: Refresh and Highlight**
After simulation, refresh the leads list. Optionally, highlight the newest lead for a few seconds.

---

### Task 3: Polishing and Final Review

**Files:**
- Modify: `client/src/App.css`

- [ ] **Step 1: Add subtle animations**
Add CSS keyframes for the modal fade-in and the lead card "new entry" highlight.

- [ ] **Step 2: Final Verification**
Run the full system and ensure the simulation flow feels "smart" and visually professional.
