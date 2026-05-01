# Furniture Leads System - Smart Sourcing Assistant Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a "Smart Sourcing" feature that allows bulk-pasting raw text (from live streams or comments) and extracting multiple leads with their original source links for easy follow-up.

**Architecture:**
- **Database**: Add `sourceUrl` and `rawContent` to the `Lead` model.
- **Backend**: Create a parsing engine that splits text by platform-common patterns or lines and filters by intent.
- **Frontend**: A specialized UI panel for pasting text, previewing results, and managing the "Jump to Source" action.

---

### Task 1: Database Migration & Schema Update

**Files:**
- Modify: `server/prisma/schema.prisma`

- [ ] **Step 1: Update Prisma Schema**
Add `sourceUrl String?` and `rawContent String?` to the `Lead` model.

- [ ] **Step 2: Sync Database**
Run: `npx prisma db push` from `server/` directory.

- [ ] **Step 3: Verification**
Verify `npx prisma studio` (or just running the server) confirms the new fields exist.

---

### Task 2: Bulk Parsing Engine & API

**Files:**
- Modify: `server/src/simulator.ts`
- Modify: `server/src/index.ts`

- [ ] **Step 1: Implement `batchParse` in simulator**
Create a function that takes raw text and returns an array of analyzed leads. Use regex to detect `Nickname: Message` patterns. If no pattern is found, fall back to line-by-line processing.

- [ ] **Step 2: Add Bulk Create API**
Implement `POST /api/leads/bulk` in `server/src/index.ts`. It should accept an array of leads and use `prisma.lead.createMany`.

- [ ] **Step 3: Add Parsing Preview API**
Implement `POST /api/leads/parse` that only returns the analyzed results without saving them (for the frontend preview).

---

### Task 3: Smart Sourcing UI & "Jump to Source"

**Files:**
- Modify: `client/src/App.tsx`
- Modify: `client/src/App.css`

- [ ] **Step 1: Create Sourcing Workspace**
Add a "Smart Sourcing" button that opens a UI with:
- Textarea for raw text.
- Input for Source URL.
- "Analyze" button.

- [ ] **Step 2: Implement Preview & Confirm Flow**
Display a list of "Found Leads" with their extracted tags and scores. Provide a "Save All" button.

- [ ] **Step 3: Implement Jump Action**
Add a "Open in Platform" button on the lead cards that links to `sourceUrl`.

- [ ] **Step 4: Verification**
Test with a block of text:
```
UserA: How much is the sofa?
UserB: I want the MCM cabinet.
UserC: Do you have a showroom in Shanghai?
```
Expected: 3 high-score leads created with the same source URL.
