# Design Spec: 智能解析助手 (Smart Sourcing Assistant)

**Goal:** Allow users to paste large blocks of unstructured text (comments from live streams or posts) and automatically extract multiple high-intent leads with source links.

**Architecture:**
- **Database**: Add `sourceUrl` and `rawContent` fields to the `Lead` model.
- **Backend**: Implement a "Bulk Parse" logic that segments text into individual lead entries.
- **Frontend**: A dedicated "Smart Sourcing" workspace for pasting, previewing, and batch-saving leads.

**Parsing Logic:**
- **Regex-based Segmentation**: Detect patterns like `Name: Comment` or `Name\nComment`.
- **Heuristic Filtering**: Skip lines that don't contain intent keywords (using existing simulator logic).
- **Defaulting**: If no pattern is found, treat each line as a potential lead.

**UI Elements:**
- **Sourcing Panel**: A large text area for input.
- **Preview List**: A temporary list showing what the AI extracted before it's saved to the DB.
- **Action**: "Jump to Source" button on lead cards using the `sourceUrl`.
