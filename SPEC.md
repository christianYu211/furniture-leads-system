# Spec: 技术规格文档

## 1. 数据模型 (Data Models)

### Lead (线索)
- `id`: UUID
- `platform`: Enum (Douyin, Xiaohongshu)
- `external_id`: String (平台侧 ID)
- `nickname`: String
- `intent_score`: Integer (0-100)
- `tags`: Array<String> (如: 奶油风, 中古风, 寻找餐边柜)
- `status`: Enum (New, Contacted, In-Progress, Converted, Lost)
- `created_at`: Timestamp

### Interaction (交互记录)
- `lead_id`: UUID
- `content`: Text (脱敏后的内容)
- `direction`: Enum (Inbound, Outbound)
- `timestamp`: Timestamp

## 2. API 接口规范

### Webhook 接入
- `POST /webhooks/douyin`: 接收抖音私信/线索。
- `POST /webhooks/xiaohongshu`: 接收小红书专业号数据。

### 线索管理
- `GET /api/leads`: 分页获取线索列表，支持平台、得分、状态筛选。
- `GET /api/leads/:id`: 获取详情。
- `PATCH /api/leads/:id`: 更新状态或标签。

## 3. 意向评分逻辑 (Score Calculation)
- **关键词匹配**：询问价格 (+10), 发送户型图 (+30), 询问地址 (+20)。
- **互动深度**：24小时内多次咨询 (+15), 点击 3D 展厅 (+20)。
- **衰减机制**：超过 48 小时未互动，分值每日递减 10%。
