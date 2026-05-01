# Design Spec: 核心抓取与 AI 分析模拟 (Phase 2 - Step 2)

**Goal:** Demonstrate the system's ability to "capture" and "analyze" leads from social media platforms through an interactive simulation interface.

**Architecture:**
- **Frontend**: Add a simulation modal/drawer that allows triggering a new lead creation.
- **Backend**: Implement a `POST /api/simulate` endpoint that performs heuristic AI-like analysis on raw text.

**Simulation Logic:**
- **Style Extraction**: Match keywords (e.g., "奶油风", "中古风", "法式") in the raw text.
- **Intent Scoring**: 
  - Presence of "多少钱" or "价格": +15
  - Presence of "地址" or "在哪": +20
  - Presence of "现货": +10
- **Platform Simulation**: Assign a random platform ID and create a new Lead record.

**UI Elements:**
- **Simulation Button**: A prominent "Simulate Capture" button in the header.
- **Analysis View**: A temporary visual feedback showing "Analyzing Keywords..." and "Calculating Score...".
