# Furniture Leads System - Lifecycle Management Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the dashboard into a functional CRM by allowing users to update lead status and maintain a history of interaction notes within the sidebar.

**Architecture:**
- **Backend**: Update Lead model with a `notes` field and implement a `PATCH` endpoint for partial updates.
- **Frontend**: Add interactive controls (Dropdown, Textarea) to the Detail Sidebar and render a timeline of notes.

---

### Task 1: Database & PATCH API

**Files:**
- Modify: `server/prisma/schema.prisma`
- Modify: `server/src/index.ts`

- [ ] **Step 1: Update Schema**
Add `notes String @default("[]")` to the `Lead` model.
Run: `npx prisma db push` in `server/`.

- [ ] **Step 2: Implement PATCH /api/leads/:id**
In `server/src/index.ts`, add a route to handle partial updates for `status`, `intentScore`, and `notes`. Ensure that when updating notes, the new note is appended to the existing JSON array.

- [ ] **Step 3: Verification**
Run: `curl -X PATCH -H "Content-Type: application/json" -d '{"status":"CONTACTED"}' http://localhost:3001/api/leads/<id>`
Expected: The lead status is updated in the DB.

---

### Task 2: Sidebar Editing UI & Notes Timeline

**Files:**
- Modify: `client/src/App.tsx`
- Modify: `client/src/App.css`

- [ ] **Step 1: Add Status Selector**
In the Sidebar, replace the static status label with a `<select>` element containing the Morandi-styled status options (NEW, CONTACTED, etc.).

- [ ] **Step 2: Add Notes Section**
Implement a "Add Note" textarea and button. Below it, render the list of existing notes in a vertical timeline format (Display text + Timestamp).

- [ ] **Step 3: Implement Save Logic**
Ensure the sidebar communicates with the backend on every change or via a "Save" button, and the local `leads` state is updated to reflect changes on the dashboard cards immediately.

---

### Task 4: Final Verification

- [ ] **Step 1: End-to-End Test**
Add a lead via Simulation -> Open Sidebar -> Change Status -> Add a Note -> Verify persistence after page refresh.
