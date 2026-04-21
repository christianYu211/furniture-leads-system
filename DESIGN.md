# Design: 架构设计文档

## 1. 总体架构
系统采用前后端分离架构，包含以下核心模块：
- **Frontend (Dashboard)**：基于 React/TypeScript 的管理后台。
- **Backend (API)**：提供核心业务逻辑与数据持久化。
- **Integration Layer**：处理抖音、小红书官方 Webhook 回调。
- **AI Service**：负责意向评分与标签自动提取。
- **Notification Service**：实时推送至导购端（App/企微）。

## 2. 技术栈建议
- **前端**：React + TypeScript + Vanilla CSS (极致响应速度)。
- **后端**：Node.js (Express) 或 Python (FastAPI)。
- **数据库**：PostgreSQL (结构化线索数据) + Redis (缓存/实时推送)。
- **AI**：集成 LLM (如 GPT-4 或 Qwen) 进行语义分析。

## 3. 核心工作流
1. **线索捕获**：平台 Webhook 接收私信/表单数据。
2. **预处理**：数据脱敏与格式标准化。
3. **AI 识别**：识别装修风格、预算、产品意向，计算意向分。
4. **分发**：根据预设规则（轮询或地理位置）分发至导购。
5. **转化**：导购通过企微/私信与客户建立连接，发放礼券。

## 4. 安全与合规
- **数据加密**：敏感信息（如手机号）加密存储。
- **审计日志**：记录所有线索操作行为，满足合规审计要求。
