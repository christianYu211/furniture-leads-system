# Design Spec: 线索跟进管理 (Lead Lifecycle Management)

**Goal:** Enable sales staff to manage the lifecycle of a lead by updating statuses and recording interaction notes, turning the system into a functional CRM tool.

**Architecture:**
- **Database**: Add a `notes` field to the `Lead` model (stored as a JSON string array of objects: `{ text: string, timestamp: Date }`).
- **Backend**: Implement `PATCH /api/leads/:id` to allow partial updates.
- **Frontend**: Add editing controls (Status dropdown, Note input) to the existing Lead Detail Sidebar.

**Follow-up Workflow:**
1. Salesperson opens the lead detail sidebar.
2. They select a new status (e.g., "CONTACTED").
3. They type a note about the conversation.
4. Clicking "Save" persists the changes and updates the main dashboard UI.

**UI Elements:**
- **Status Selector**: A dropdown with Morandi-themed options.
- **Timeline View**: Display past notes in a vertical timeline format within the sidebar.
- **Auto-Update**: The dashboard lead card should reflect the new status immediately after saving.
