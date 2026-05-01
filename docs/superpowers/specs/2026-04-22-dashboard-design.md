# Design Spec: 数据看板与统计 (Phase 3 - Task 1)

**Goal:** Provide business insights by visualizing lead data, helping users understand platform performance and style trends.

**Architecture:**
- **Frontend**: Integrate a lightweight charting library (e.g., Recharts or simple CSS-based bars) to display statistics.
- **Backend**: Enhance the `GET /api/stats` endpoint to return aggregated data (count by platform, count by style, count by status).

**Metrics to Visualize:**
1. **Platform Distribution**: Pie chart showing Douyin vs. Xiaohongshu vs. Simulator.
2. **Style Popularity**: Bar chart counting occurrences of tags like "奶油风", "中古风", etc.
3. **Intent Distribution**: Histogram of `intentScore` across all leads.

**UI Integration:**
- Add a "Dashboard" view that can be toggled via the header.
- Use a clean, Morandi-style chart design to match the existing UI.
