# Design Spec: 审美升级与行业数据注入 (Phase 2 - Step 1)

**Goal:** Transform the MVP from a generic table into a high-fidelity furniture industry dashboard with realistic sample data and a modern aesthetic.

**Architecture:**
- **Backend**: Enhance the database seeder to provide rich metadata (styles, budgets, conversation context).
- **Frontend**: Replace the legacy table with a "Lead Profile Card" layout using a Morandi-inspired color palette.

**Visual Specs:**
- **Primary Background**: `#FDFBF7` (Soft Cream)
- **Secondary Background**: `#FFFFFF` (White)
- **Text Color**: `#3E342B` (Deep Espresso)
- **Accent Color**: `#B2A292` (Dusty Oak)
- **Status Colors**:
  - NEW: `#E8F5E9` (Green tint)
  - CONTACTED: `#E3F2FD` (Blue tint)
  - INTERESTED: `#FFF3E0` (Orange tint)

**Data Samples:**
1. **User: "Annie"** (Xiaohongshu)
   - Style: Creamy Style (奶油风)
   - Intent: Full House Customization
   - Status: Interested (Sent Layout Plan)
   - Score: 92
2. **User: "Leo"** (Douyin)
   - Style: Mid-Century Modern (中古风)
   - Intent: Sideboard Cabinet
   - Status: New (Asked for Address)
   - Score: 78

**Tasks:**
1. Create `server/prisma/seed.ts` to inject 10 realistic leads.
2. Update `client/src/App.tsx` with card-based UI and refined CSS.
3. Implement `intentScore` visualization (progress bar or score badge).
