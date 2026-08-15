| 编号      | 任务                      | 简要描述                                                              | 主要产出                |
| ------- | ----------------------- | ----------------------------------------------------------------- | ------------------- |
| **P0**  | 项目初始化与代码库审查             | 读取现有项目、确认技术栈、检查环境、建立架构基线，不做业务开发                                   | 项目基线、架构审查报告         |
| **P00** | 全局开发规则                  | 定义所有 Coding Agent 必须遵守的项目规则、架构、安全、AI、数据库和开发规范                     | Global Rules        |
| **P01** | SaaS 基础层                | 建立 Tenant、User、Workspace、Membership、Role、Auth、权限基础                | 用户/租户体系             |
| **P02** | 项目管理                    | 实现投资项目创建、编辑、列表、详情、状态和项目成员                                         | Project Workspace   |
| **P03** | 项目资料中心                  | 实现文件上传、存储、分类、列表、预览、删除及文件状态                                        | Document Center     |
| **P04** | 文档解析 Pipeline           | 建立 PDF/Word/Excel/PPT/OCR 解析、文本提取、页面/Sheet/Section结构化             | Document Processing |
| **P05** | Project Knowledge / RAG | 建立文档 Chunk、Embedding、混合检索、Citation、Project Facts                  | 项目知识库               |
| **P06** | AI 尽调                   | 根据项目资料自动提取项目画像、关键事实、尽调问题和信息缺口                                     | Due Diligence Agent |
| **P07** | 风险分析                    | 基于资料、事实和尽调结果识别政策、融资、土地、建设等风险，并关联证据                                | Risk Analysis       |
| **P08** | 财务分析                    | 提取财务输入，建立确定性 Financial Engine，计算 IRR、NPV、现金流等指标                   | Financial Model     |
| **P09** | 投资支持材料                  | 将项目事实、尽调、风险和财务分析组织成投资支持材料，并支持引用、编辑和导出                             | Material Generator  |
| **P10** | Project Dashboard       | 汇总项目资料、尽调、风险、财务和任务进度，形成项目工作台首页                                    | Project Dashboard   |
| **P11** | AI Workflow 基础设施        | 统一 Agent、Task、Tool、Prompt、Model Provider、AI Run、Structured Output | AI Runtime          |
| **P12** | Queue / Worker          | 建立异步任务、任务状态、重试、进度及后台 Worker                                       | Job System          |
| **P13** | Audit / Observability   | 建立操作日志、AI 日志、审计记录、Token/成本统计、错误监控                                 | Observability       |
| **P14** | 全链路测试                   | 对核心业务流程进行 Unit、Integration、AI Workflow 和 E2E 测试                   | MVP Test Suite      |
| **P15** | 部署与发布                   | 完成生产环境配置、数据库迁移、Storage、环境变量、CI/CD、监控和部署                           | MVP Production      |
