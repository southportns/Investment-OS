# AI Project Investment OS

# MVP 第一版架构设计

**版本：v1.0**  
**阶段：MVP**  
**定位：面向实体项目投资的 AI 投资支持与分析工作平台**

---

## 1. 文档目的

本文档用于定义 AI Project Investment OS 第一版 MVP 的系统架构，为后续的：

- 数据库 Schema 设计
- API 设计
- Agent / AI Workflow 设计
- 前端页面开发
- 文档解析系统开发
- 财务计算引擎开发
- SaaS 多租户能力建设

提供统一的技术基础。

本文档只定义 **MVP 架构**，不追求一次性实现完整的 Investment OS。

---

# 2. MVP 产品边界

## 2.1 MVP 核心目标

MVP 的核心目标是：

> 让投资人员把一个实体项目的项目资料交给系统后，系统能够辅助完成资料理解、信息结构化、尽调整理、风险识别、财务数据提取及投资支持材料制作。

核心价值链：

```text
项目创建
   ↓
资料上传
   ↓
文档解析
   ↓
项目事实提取
   ↓
AI 尽调辅助
   ↓
风险识别
   ↓
财务数据提取与计算
   ↓
投资支持材料
   ↓
人工审核与修改
   ↓
导出 / 分享
```

## 2.2 MVP 不做什么

第一版明确不实现：

- 自动判断项目“是否应该投资”
- 自动代替投资委员会做决策
- 自动执行交易
- 自动谈判
- 自动形成具有决策效力的投资结论
- 自动寻找外部投资机会
- 投资收益预测与企业级决策模型
- 基于大量历史案例的智能投资预测
- 跨企业数据共享或跨租户训练

核心原则：

> **AI 做辅助，人做判断。**

---

# 3. 总体架构

MVP 采用“**Web 应用 + 模块化后端 + AI Workflow + PostgreSQL + 向量检索 + 对象存储 + 独立财务计算引擎**”的架构。

```text
                         Browser
                            │
                            ▼
                    Next.js Web App
                            │
                            ▼
                    Application API / BFF
                            │
       ┌────────────────────┼────────────────────┐
       │                    │                    │
       ▼                    ▼                    ▼
 Project Service      AI Workflow           Financial
                       Orchestrator           Engine
       │                    │                    │
       │          ┌─────────┼─────────┐          │
       │          │         │         │          │
       │          ▼         ▼         ▼          │
       │       Fact Agent  DD Agent  Risk Agent  │
       │          │         │         │          │
       └──────────┴─────────┴─────────┴──────────┘
                            │
              ┌─────────────┼─────────────┐
              ▼             ▼             ▼
        PostgreSQL       pgvector      Object Storage
              │             │             │
              ▼             ▼             ▼
         业务事实        文档检索        原始文件
         分析结果        Embeddings      PDF/Excel/PPT
```

---

# 4. 架构设计原则

## 4.1 MVP 优先采用模块化单体

MVP 不采用微服务架构，而采用：

> **Modular Monolith（模块化单体）**

后端保持一个主要应用，但内部按照业务领域划分模块：

```text
Backend
│
├── Auth
├── Tenant
├── Project
├── Document
├── Due Diligence
├── Risk
├── Financial
├── Material
└── AI
```

优势：

- 开发速度快
- 数据事务简单
- Agent 编排容易
- 调试成本低
- 后续可以按模块拆分为微服务

---

## 4.2 LLM 不直接作为事实源

系统中的事实必须来自：

- 原始文件
- 结构化数据库
- 用户确认的数据
- 财务计算引擎

AI 的输出必须具备来源引用能力。

例如：

```text
项目总投资：120亿元

来源：
《XX项目可行性研究报告》
第36页
```

---

## 4.3 Agent 不直接修改核心业务状态

Agent 负责：

- 理解
- 提取
- 分析
- 生成建议
- 生成草稿

业务状态变化必须通过：

```text
Agent
  ↓
Application Service
  ↓
Database
```

避免 Agent 直接执行数据库写入导致不可控状态。

---

## 4.4 财务计算与 LLM 解耦

LLM 负责：

- 财务数据提取
- 参数解释
- 异常识别
- 场景描述
- 结果解释

Financial Engine 负责：

- Cash Flow
- IRR
- NPV
- Equity IRR
- Payback Period
- Peak Capital
- DSCR 等

禁止使用 LLM 直接承担关键财务计算。

---

## 4.5 原始数据与分析数据分层

```text
L1 原始数据
│
├── 原始文件
├── 原始文本
└── 原始表格

L2 结构化事实
│
├── 项目事实
├── 实体
├── 财务输入
└── 风险证据

L3 分析结果
│
├── 尽调结果
├── 风险分析
├── 财务指标
└── AI 分析结果

L4 输出
│
├── 投资支持材料
├── 项目摘要
└── 导出文件
```

这一设计用于保证后续模型升级时能够重新分析原始资料，而不用重新上传项目。

---

# 5. 技术栈

## 5.1 Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui

## 5.2 Backend

MVP 使用 Next.js API / Server-side Application Layer 作为主要业务后端。

核心模块：

- Auth
- Tenant
- Project
- Document
- Due Diligence
- Risk
- Financial
- Material
- AI

## 5.3 Worker

对于大文件解析、Embedding、AI 批量任务等异步任务，引入独立 Worker。

第一版可以采用 Python Worker。

推荐：

- Python
- FastAPI
- Celery / 或其他任务队列方案

## 5.4 Database

- PostgreSQL
- pgvector

## 5.5 Object Storage

采用 S3 Compatible Object Storage。

可选：

- Supabase Storage
- AWS S3
- Cloudflare R2
- MinIO（私有化部署时）

## 5.6 Queue

MVP 可以使用：

- Redis
- BullMQ

如果 AI / 文档任务进一步向 Python 侧集中，也可以采用 Celery。

## 5.7 Financial Engine

独立 Python 服务。

建议：

- FastAPI
- pandas
- numpy
- numpy-financial

后续可以扩展专业财务模型能力。

---

# 6. 前端架构

## 6.1 页面结构

```text
/
├── Dashboard
│
├── Projects
│   ├── Project List
│   └── Project Workspace
│
├── Project Workspace
│   ├── Overview
│   ├── Documents
│   ├── Due Diligence
│   ├── Risks
│   ├── Financial
│   └── Materials
│
└── Settings
```

---

## 6.2 核心页面：Project Workspace

所有核心 AI 能力均围绕 Project Workspace 展开。

示例：

```text
XX城市更新项目

项目状态：分析中
资料：86份
待确认事项：23
风险项：17
财务模型：3个
材料版本：2个

--------------------------------
概览 | 资料 | 尽调 | 风险 | 财务 | 材料
--------------------------------
```

---

## 6.3 概览页

显示：

- 项目名称
- 项目类型
- 项目地区
- 项目总投资
- 项目状态
- 资料数量
- 尽调完成度
- 风险项数量
- 待确认事项数量
- 财务分析状态
- 投资材料状态

重点不是展示复杂 BI，而是作为项目工作台入口。

---

## 6.4 资料页

支持：

- 批量上传
- 文件分类
- 文件预览
- 文件搜索
- 解析状态
- AI 提取状态
- 来源引用

文档状态示例：

```text
未处理
处理中
已解析
解析失败
```

---

## 6.5 尽调页

显示 AI 提取的尽调事项：

```text
事项
问题
回答
状态
优先级
证据来源
确认人
```

用户可以：

- 确认
- 修改
- 补充
- 上传补充资料
- 标记忽略

---

## 6.6 风险页

显示：

- 风险类型
- 风险标题
- 风险说明
- 严重程度
- 证据
- 来源文件
- 建议进一步确认的问题
- 当前状态

MVP 不输出自动投资决策分数。

---

## 6.7 财务页

包含：

- 财务输入
- 数据来源
- 模型版本
- 关键财务指标
- 现金流
- 情景版本

核心指标包括：

- IRR
- NPV
- Equity IRR
- Payback Period
- Peak Capital
- DSCR

---

## 6.8 材料页

生成并管理：

- 项目摘要
- 尽调摘要
- 风险摘要
- 财务摘要
- 投资支持材料

支持：

- AI 生成
- 人工编辑
- 重新生成
- 版本管理
- 来源追踪
- 导出

---

# 7. 后端模块架构

```text
Application Layer
│
├── Tenant Module
├── User Module
├── Project Module
├── Document Module
├── Due Diligence Module
├── Risk Module
├── Financial Module
├── Material Module
└── AI Module
```

---

## 7.1 Tenant Module

负责：

- 企业 Workspace
- 多租户隔离
- 企业基本信息
- 成员管理
- 权限

---

## 7.2 Project Module

负责：

- 项目创建
- 项目状态
- 项目成员
- 项目基本信息
- 项目生命周期

项目是整个系统的核心聚合根。

---

## 7.3 Document Module

负责：

- 文件上传
- 文件管理
- 文档分类
- 解析状态
- 文档版本
- 文档来源
- Chunk 管理

---

## 7.4 Due Diligence Module

负责：

- 尽调问题
- AI 尽调结果
- 待确认事项
- 用户确认
- 尽调进度

---

## 7.5 Risk Module

负责：

- 风险发现
- 风险类型
- 风险证据
- 风险状态
- 风险处理记录

---

## 7.6 Financial Module

负责：

- 财务模型
- 财务输入
- 模型版本
- 计算结果
- 情景分析

---

## 7.7 Material Module

负责：

- 材料模板
- 材料章节
- AI 生成内容
- 来源引用
- 材料版本
- 导出

---

## 7.8 AI Module

负责：

- AI Workflow
- Prompt 管理
- 模型调用
- Retrieval
- AI Run 日志
- AI Artifact
- Token / 成本统计

---

# 8. 文档处理架构

项目资料上传后不应该同步完成所有处理，而采用异步 Pipeline。

```text
Upload
  ↓
Object Storage
  ↓
Create Document Record
  ↓
Job Queue
  ↓
Document Worker
  ↓
File Detection
  ↓
Parser / OCR
  ↓
Text / Table Extraction
  ↓
Chunking
  ↓
Metadata Extraction
  ↓
Embedding
  ↓
Project Knowledge Index
```

---

# 9. RAG / 检索架构

MVP 不使用纯向量 RAG，而使用 Hybrid Retrieval。

```text
User / Agent Query
       ↓
Query Rewrite
       ↓
┌──────┴────────┐
│               │
Vector Search   Keyword Search
│               │
└──────┬────────┘
       ↓
Metadata Filter
       ↓
Rerank
       ↓
Context
       ↓
LLM
```

检索必须支持：

- 项目过滤
- 文档分类过滤
- 页码过滤
- 时间过滤
- 文件来源过滤
- Chunk 权重

---

# 10. AI Workflow 架构

MVP 不采用高度自治的 Multi-Agent。

采用：

> **Workflow + AI Tasks**

整体：

```text
Project AI Workflow
│
├── Document Understanding
├── Fact Extraction
├── Due Diligence Extraction
├── Gap Detection
├── Risk Detection
├── Financial Extraction
└── Material Generation
```

---

## 10.1 Document Understanding

输入：

- 文档内容
- 页面
- 表格
- 元数据

输出：

- 文档类型
- 文档摘要
- 关键章节
- 关键实体

---

## 10.2 Fact Extraction

提取项目关键事实：

- 项目名称
- 项目主体
- 总投资
- 资本金
- 建设周期
- 运营周期
- 收入来源
- 融资结构
- 政府信息
- 土地信息
- 其他项目指标

每条事实需要关联：

- Source Document
- Page
- Confidence
- Confirmation Status

---

## 10.3 Due Diligence Extraction

Agent 根据固定的尽调框架检查：

- 信息是否存在
- 信息是否完整
- 是否存在矛盾
- 是否存在待确认事项

输出：

```text
Question
Answer
Status
Priority
Evidence
```

---

## 10.4 Risk Detection

第一版风险分类：

```text
政策风险
合规风险
政府信用风险
财政支付风险
土地风险
融资风险
建设风险
市场风险
运营风险
退出风险
```

Agent 输出：

```text
Risk Type
Title
Description
Evidence
Source
Suggested Follow-up
```

---

## 10.5 Financial Extraction

从 PDF / Excel / 报告中提取：

- 投资额
- 资本金
- 融资
- 融资成本
- 建设周期
- 收入
- 成本
- 税费
- 现金流

再交给 Financial Engine 进行确定性计算。

---

## 10.6 Material Generation

材料 Agent 读取：

```text
Project Facts
Due Diligence
Risks
Financial Metrics
User Confirmed Data
```

生成：

```text
项目概况
项目建设内容
投资结构
财务分析
风险分析
待确认事项
数据来源
```

材料生成结果必须保留来源引用。

---

# 11. Financial Engine 架构

财务计算引擎独立于 LLM。

```text
Structured Financial Inputs
          ↓
Validation
          ↓
Cash Flow Model
          ↓
Calculation
          ↓
Metrics
          ↓
Scenario Comparison
          ↓
Return JSON
```

示例：

```json
{
  "irr": 0.086,
  "npv": 320000000,
  "equity_irr": 0.094,
  "payback_period": 8.3,
  "peak_capital": 3600000000
}
```

Agent 对结果进行解释，但不修改计算过程。

---

# 12. 数据架构分层

## 12.1 原始层

```text
Object Storage
│
├── PDF
├── DOCX
├── XLSX
├── PPTX
└── Images
```

## 12.2 文档理解层

```text
documents
pages
chunks
embeddings
```

## 12.3 事实层

```text
project_facts
entities
financial_inputs
```

## 12.4 分析层

```text
due_diligence_items
risk_items
financial_metrics
scenarios
```

## 12.5 输出层

```text
materials
material_sections
material_sources
```

## 12.6 AI 审计层

```text
ai_runs
ai_artifacts
```

---

# 13. 多租户 SaaS 架构

MVP 即采用 Multi-Tenant 设计。

```text
Tenant A
│
├── Users
├── Projects
├── Documents
├── Due Diligence
├── Risks
└── Materials

Tenant B
│
├── Users
├── Projects
├── Documents
├── Due Diligence
├── Risks
└── Materials
```

所有业务核心表必须具备：

```text
tenant_id
```

核心数据隔离原则：

> **任何跨 Tenant 数据访问在应用层和数据库层均必须被阻断。**

---

# 14. 权限架构

MVP 第一版角色：

```text
Owner
Admin
Member
Viewer
```

权限关系：

```text
Tenant
  ↓
Tenant Member
  ↓
Project Member
```

后续可以扩展：

- 投资经理
- 财务
- 法务
- 风控
- 项目经理
- 管理层
- 投决委员会

---

# 15. 异步任务架构

以下工作应该异步处理：

- 大文件上传处理
- OCR
- 文档解析
- Excel 解析
- Chunking
- Embedding
- 批量 Fact Extraction
- AI 尽调
- 风险分析
- 材料生成
- 文件导出

任务链示例：

```text
Document Upload
   ↓
Document Parse Job
   ↓
Chunk Job
   ↓
Embedding Job
   ↓
Fact Extraction Job
   ↓
Due Diligence Job
   ↓
Risk Analysis Job
```

---

# 16. API 分层

建议 API 按业务模块划分。

```text
/api
├── auth
├── tenants
├── projects
├── documents
├── due-diligence
├── risks
├── financial
├── materials
└── ai
```

示例：

```text
POST   /api/projects
GET    /api/projects/:id
PATCH  /api/projects/:id

POST   /api/projects/:id/documents
GET    /api/projects/:id/documents

POST   /api/projects/:id/due-diligence/run
GET    /api/projects/:id/due-diligence

POST   /api/projects/:id/risks/analyze
GET    /api/projects/:id/risks

POST   /api/projects/:id/financial/models
POST   /api/projects/:id/financial/models/:id/calculate

POST   /api/projects/:id/materials/generate
GET    /api/projects/:id/materials
```

---

# 17. AI 输出可信度设计

所有 AI 生成的重要对象都需要区分：

```text
AI Generated
User Reviewed
User Confirmed
System Calculated
```

例如：

```text
项目总投资

来源：AI 提取
置信度：0.96
状态：待确认
```

用户确认后：

```text
状态：Confirmed
确认人：XXX
确认时间：2026-XX-XX
```

这将成为企业级 AI 产品的重要信任机制。

---

# 18. 版本管理

MVP 至少对以下对象做版本管理：

- 项目资料
- 财务模型
- AI 分析
- 投资支持材料

例如：

```text
Financial Model
V1
V2
V3

Material
V1
V2
```

不建议覆盖旧版本。

---

# 19. 可观测性与审计

MVP 建议从第一天开始记录：

- AI Run
- Model
- Token
- Latency
- Error
- Prompt Version
- Output Version
- Source References

系统需要能够回答：

> 这个结论是谁生成的？

> 用的是什么模型？

> 基于哪些文档？

> 用户是否确认？

> 最终材料使用了哪一版结果？

---

# 20. MVP 典型使用流程

```text
投资经理登录
      ↓
创建项目
      ↓
填写基础项目信息
      ↓
批量上传项目资料
      ↓
等待系统解析
      ↓
进入 Project Workspace
      ↓
查看项目画像
      ↓
查看 AI 提取事实
      ↓
查看待确认事项
      ↓
查看风险识别结果
      ↓
查看财务数据及模型
      ↓
生成投资支持材料
      ↓
人工审核
      ↓
修改 / 确认
      ↓
导出
```

---

# 21. MVP 核心成功标准

MVP 不以“AI 能回答多少问题”为核心指标。

建议关注以下指标：

## 效率

- 单项目资料整理时间下降
- 单项目尽调准备时间下降
- 投资支持材料制作时间下降

## 准确性

- 事实提取准确率
- 来源引用准确率
- 风险识别召回率
- 财务数据提取准确率

## 使用体验

- 一个项目是否能够完整跑通
- 用户是否愿意反复使用
- AI 结果是否需要大量人工重写

## 数据沉淀

- 每个项目能够形成多少结构化事实
- 多少事实得到用户确认
- 多少风险得到用户验证
- 多少材料可以复用

---

# 22. MVP 数据飞轮

MVP 的长期价值并不只在于提升效率。

每处理一个项目，系统都在沉淀结构化数据：

```text
原始项目资料
      ↓
项目事实
      ↓
尽调结果
      ↓
风险记录
      ↓
财务模型
      ↓
投资支持材料
```

随着项目数量增加：

```text
10个项目
   ↓
100个项目
   ↓
1000个项目
   ↓
企业项目数据库
   ↓
历史投资知识库
   ↓
相似项目分析
   ↓
风险模式识别
   ↓
投资支持智能化
```

最终才有条件进一步发展：

> **Investment Intelligence / Decision Support**

而不是在 MVP 阶段过早做自动投资决策。

---

# 23. MVP 开发优先级

## P0：必须实现

```text
项目管理
资料上传
文件解析
文档检索
项目事实提取
尽调辅助
风险识别
投资支持材料生成
人工审核
来源引用
```

## P1：建议实现

```text
Excel 财务数据提取
基础财务模型
情景分析
材料版本
AI Run 记录
项目成员权限
```

## P2：暂不实现

```text
主动项目发现
历史项目相似度
自动投资评分
投资预测
智能投决
投后预测
自动决策
```

---

# 24. MVP 部署形态

推荐使用 Docker。

开发环境：

```text
Docker Compose
│
├── Next.js
├── Python Worker
├── PostgreSQL
├── Redis
└── Object Storage
```

生产 MVP：

```text
Web
 ↓
Next.js
 ↓
Application API
 ↓
PostgreSQL
 ↓
pgvector

Async
 ↓
Redis Queue
 ↓
Python Worker

Files
 ↓
S3 / Supabase Storage

Financial
 ↓
Python Financial Engine
```

---

# 25. 后续演进方向

MVP 验证后再逐步扩展：

## Phase 2：投资知识库

```text
历史项目
↓
项目事实
↓
投资结果
↓
风险结果
↓
企业知识库
```

## Phase 3：投后管理

```text
投决假设
↓
实际执行数据
↓
偏差分析
↓
风险预警
```

## Phase 4：项目机会发现

```text
政策
规划
招商
重大项目
公共资源信息
↓
潜在项目识别
```

## Phase 5：Investment Intelligence

```text
历史项目
+
真实结果
+
行业数据
+
企业规则
↓
相似项目
风险模式
情景推演
投资支持
```

## Phase 6：Decision Support

当积累足够真实、经过验证的数据后，再考虑：

- 投资评分
- 相似项目收益分析
- 风险概率预测
- 决策辅助
- 投资策略辅助

仍然遵循：

> **AI 辅助决策，而非替代最终投资责任主体。**

---

# 26. MVP 架构总结

AI Project Investment OS 第一版并不是一个“AI 聊天机器人”，也不是一个传统的投资管理系统。

它的核心定位是：

> **以项目为中心，将项目文档、结构化事实、尽调、风险、财务分析和投资支持材料连接起来的 AI 工作平台。**

核心架构：

```text
                Project Workspace
                       │
          ┌────────────┼────────────┐
          ↓            ↓            ↓
       Documents     Analysis    Financial
          │            │            │
          ↓            ↓            ↓
       Facts       DD + Risk     Model Engine
          │            │            │
          └────────────┼────────────┘
                       ↓
                Investment Materials
                       ↓
                  Human Review
                       ↓
                    Export
```

第一版真正应该验证的是：

> **投资人员是否愿意把真实项目资料交给系统，并持续使用系统完成投资支持工作。**

只有这个商业闭环成立，后续的企业知识库、投后管理、项目机会发现以及投资决策智能化才具有真正的基础。

---

# 27. 下一步

下一阶段进入：

> **AI Project Investment OS —— MVP 数据库完整 Schema 设计**

重点设计：

- Multi-Tenant 数据模型
- Project 核心模型
- Document / Chunk / Embedding
- Project Facts
- Due Diligence
- Risk
- Financial Model
- Financial Input / Metrics / Scenario
- Materials / Sources
- AI Run / Artifact
- 用户与权限
- 审计日志
- 状态机
- 数据关系与索引
- PostgreSQL DDL

数据库 Schema 将严格遵循本架构设计，不提前引入 MVP 阶段暂不需要的复杂投资决策模型。
