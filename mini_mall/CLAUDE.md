# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Mini Mall — 微型电商项目。前台：商品浏览/搜索/购物车/下单/会员折扣；后台：商品/订单/分类管理。

## Tech Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript 5**
- **TailwindCSS 4** — CSS-first 配置（`@import "tailwindcss"` + `@theme`），无 `tailwind.config.js`
- **Prisma 7** — SQLite 数据库，配置在 `prisma.config.ts`，Client 输出到 `src/generated/prisma/`
- **NextAuth v5** (beta) — Credentials Provider + JWT session
- **bcryptjs** — 密码哈希

## Commands

```bash
npm run dev          # 开发服务器 (localhost:3000)
npm run build        # 生产构建
npm run lint         # ESLint
npx prisma db push   # 同步 schema 到 SQLite（无迁移文件）
npx prisma generate  # 重新生成 Prisma Client
npx prisma studio    # 数据库管理界面
npx tsc --noEmit     # TypeScript 类型检查
```

## Architecture

### Data Flow: Server Components + Server Actions

不创建 REST API 层。数据读取在 Server Component 中直接调用 `prisma`，数据写入通过 Server Actions（`"use server"` 函数）。唯一的 API 路由是 NextAuth 的 `[...nextauth]`。

- **Prisma 单例**: `src/lib/prisma.ts` — 从 `@/generated/prisma/client` 导入，存储在 `globalThis` 防止热重载重复创建
- **Server Actions**: 放在 `src/lib/actions/` 目录

### 路由结构

```
/                         前台：商品列表（分页+搜索+分类筛选）
/products/[id]            商品详情
/cart                     购物车（需登录）
/orders                   订单列表（需登录）
/orders/[id]              订单详情+模拟支付
/auth/login|register      登录/注册
/admin/*                  后台管理（需 ADMIN 角色）
/api/auth/[...nextauth]   认证 API（唯一 API 路由）
```

### 权限控制

- `src/middleware.ts` — NextAuth middleware 保护 `/cart`、`/orders`、`/admin/*` 路由
- `src/lib/auth-utils.ts` — `requireAuth()` / `requireAdmin()` 在 Server Component 顶部调用
- NextAuth 配置在 `src/auth.ts`

### 会员体系（心悦等级）

User 模型有 `totalSpent`（累计消费）和 `membershipLevel`（0-3）字段：

| 等级 | 累计消费 | 折扣 |
|------|---------|------|
| 0 普通 | < ¥8,000 | 无 |
| 1 心悦1 | ≥ ¥8,000 | 9.8折 |
| 2 心悦2 | ≥ ¥80,000 | 9.5折 |
| 3 心悦3 | ≥ ¥800,000 | 9.0折 |

支付成功后累加 `totalSpent` 并重算等级（只升不降）。下单时根据当前等级计算折后价。相关逻辑在 `src/lib/membership.ts`。

### Prisma 7 注意事项

- 配置分为两个文件：`prisma/schema.prisma`（模型定义，`datasource` 不含 url）+ `prisma.config.ts`（数据源 URL、迁移路径）
- PrismaClient 构造函数在 Prisma 7 中要求参数，当前使用 `new PrismaClient({} as any)` 绕过类型约束
- 导入路径：`import { PrismaClient } from "@/generated/prisma/client"`

### Next.js 16 注意事项

运行前先查阅 `node_modules/next/dist/docs/` 中的相关文档，API 和约定可能有破坏性变更。

<!-- superpowers-zh:begin (do not edit between these markers) -->
# Superpowers-ZH 中文增强版

本项目已安装 superpowers-zh 技能框架（20 个 skills）。

## 核心规则

1. **收到任务时，先检查是否有匹配的 skill** — 哪怕只有 1% 的可能性也要检查
2. **设计先于编码** — 收到功能需求时，先用 brainstorming skill 做需求分析
3. **测试先于实现** — 写代码前先写测试（TDD）
4. **验证先于完成** — 声称完成前必须运行验证命令

## 可用 Skills

Skills 位于 `.claude/skills/` 目录，每个 skill 有独立的 `SKILL.md` 文件。

- **brainstorming**: 在任何创造性工作之前必须使用此技能——创建功能、构建组件、添加功能或修改行为。在实现之前先探索用户意图、需求和设计。
- **chinese-code-review**: 中文 review 沟通参考——话术模板、分级标注（必须修复/建议修改/仅供参考）、国内团队常见反模式应对。仅在用户显式 /chinese-code-review 时调用，不要根据上下文自动触发。
- **chinese-commit-conventions**: 中文 commit 与 changelog 配置参考——Conventional Commits 中文适配、commitlint/husky/commitizen 中文模板、conventional-changelog 中文配置。仅在用户显式 /chinese-commit-conventions 时调用，不要根据上下文自动触发。
- **chinese-documentation**: 中文文档排版参考——中英文空格、全半角标点、术语保留、链接格式、中文文案排版指北约定。仅在用户显式 /chinese-documentation 时调用，不要根据上下文自动触发。
- **chinese-git-workflow**: 国内 Git 平台配置参考——Gitee、Coding.net、极狐 GitLab、CNB 的 SSH/HTTPS/凭据/CI 接入差异与镜像同步配置。仅在用户显式 /chinese-git-workflow 时调用，不要根据上下文自动触发。
- **dispatching-parallel-agents**: 当面对 2 个以上可以独立进行、无共享状态或顺序依赖的任务时使用
- **executing-plans**: 当你有一份书面实现计划需要在单独的会话中执行，并设有审查检查点时使用
- **finishing-a-development-branch**: 当实现完成、所有测试通过、需要决定如何集成工作时使用——通过提供合并、PR 或清理等结构化选项来引导开发工作的收尾
- **mcp-builder**: MCP 服务器构建方法论 — 系统化构建生产级 MCP 工具，让 AI 助手连接外部能力
- **receiving-code-review**: 收到代码审查反馈后、实施建议之前使用，尤其当反馈不明确或技术上有疑问时——需要技术严谨性和验证，而非敷衍附和或盲目执行
- **requesting-code-review**: 完成任务、实现重要功能或合并前使用，用于验证工作成果是否符合要求
- **subagent-driven-development**: 当在当前会话中执行包含独立任务的实现计划时使用
- **systematic-debugging**: 遇到任何 bug、测试失败或异常行为时使用，在提出修复方案之前执行
- **test-driven-development**: 在实现任何功能或修复 bug 时使用，在编写实现代码之前
- **using-git-worktrees**: 当需要开始与当前工作区隔离的功能开发，或在执行实现计划之前使用——通过原生工具或 git worktree 回退机制确保隔离工作区存在
- **using-superpowers**: 在开始任何对话时使用——确立如何查找和使用技能，要求在任何响应（包括澄清性问题）之前调用 Skill 工具
- **verification-before-completion**: 在宣称工作完成、已修复或测试通过之前使用，在提交或创建 PR 之前——必须运行验证命令并确认输出后才能声称成功；始终用证据支撑断言
- **workflow-runner**: 在 Claude Code / OpenClaw / Cursor 中直接运行 agency-orchestrator YAML 工作流——无需 API key，使用当前会话的 LLM 作为执行引擎。当用户提供 .yaml 工作流文件或要求多角色协作完成任务时触发。
- **writing-plans**: 当你有规格说明或需求用于多步骤任务时使用，在动手写代码之前
- **writing-skills**: 当创建新技能、编辑现有技能或在部署前验证技能是否有效时使用

## 如何使用

当任务匹配某个 skill 时，使用 `Skill` 工具加载对应 skill 并严格遵循其流程。绝不要用 Read 工具读取 SKILL.md 文件。

如果你认为哪怕只有 1% 的可能性某个 skill 适用于你正在做的事情，你必须调用该 skill 检查。
<!-- superpowers-zh:end -->
