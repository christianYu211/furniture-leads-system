# Design Spec: 全能看板与客户详情 (Phase 3 Complete)

**Goal:** Implement a comprehensive analytics dashboard and a detailed lead investigation view to provide deep insights and operational efficiency.

**Architecture:**
- **Backend Aggregation**: New `/api/stats` endpoint for real-time metrics.
- **Frontend Dashboard View**: A dedicated UI state for high-level charts.
- **Lead Detail Sidebar**: An expandable view for individual lead context and raw conversation evidence.

**Metrics:**
- Platform Distribution (Pie)
- Style Popularity (Horizontal Bar)
- Intent/Conversion Funnel (Progressive Funnel)

**Detail View Content:**
- Original text evidence (`rawContent`).
- AI Analysis log (e.g., "Score +30 for keyword 'Showroom'").
- Social platform source badge and direct link.
