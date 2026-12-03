// Starter maps for `metro new <kind>`. Each one renders cleanly as-is,
// so an agent (or a person) can edit names and keep the layout.

export const TEMPLATES = {
  en: {
    roadmap: `# Learning Path
> Edit the lines and stations to fit your topic

## Foundations [blue] | What everything builds on
- Start Here @0,2 [major]
- Basics @2,2
- Core Concepts @4,2
- First Project @6,2 [major]

## Practice [green] | Learn by building
- First Project
- Small Projects @8,4
- Code Review @10,4
- Team Project @12,4
- Specialize @14,2 [major]

## Theory [orange] | Go deeper
- First Project
- Algorithms @8,0
- Systems @10,0
- Design @12,0
- Specialize
`,
    architecture: `# How a Request Flows
> One web app, end to end

zone: Client @ 0,1 0,3
zone: Edge @ 3,1 6,3
zone: Services @ 8,0 11,4
zone: Data @ 13,1 19,3

## Read path [blue] | GET requests
- Browser @0,2 [major]
- CDN @3,2
- API Gateway @6,2 [major]
- Read Service @8,0
- Cache @11,0
- Database @13,2 [major]

## Write path [red] | POST, PUT, DELETE
- Browser
- CDN
- API Gateway
- Write Service @8,4
- Queue @11,4
- Database

## Analytics [purple] | Nightly batch
- Database
- Warehouse @16,2
- Dashboards @19,2
`,
    history: `# Our Story So Far
> Three threads of one company, 2019 → today

## Product [red]
- Idea @0,2 [major] | 2019
- Prototype @3,2 | 2020
- v1.0 Launch @6,2 [major] | 2021
- Mobile App @9,2 | 2022
- Platform @12,2 [major] | 2024

## Team [blue]
- Two Founders @0,0 | 2019
- First Hire @3,0 | 2020
- v1.0 Launch
- 50 People @9,4 | 2023
- Platform

## Customers [green]
- v1.0 Launch
- First 100 @8,0 | 2021
- 10k Users @11,0 | 2023
- Platform
`,
    plan: `# Product Roadmap
> Solid = shipped or in progress · dashed = planned

## Platform [blue] | Core product
- Today @0,2 [major]
- Auth v2 @3,2 | Q1
- Billing @6,2 | Q2
- Public API @9,2 [planned] | Q3
- SDKs @12,2 [planned] | Q4

## Mobile [green] | iOS and Android
- Today
- iOS Beta @2,4 | Q1
- Android Beta @5,4 | Q2
- Mobile 1.0 @8,4 [planned] | Q3
- Offline Mode @11,4 [planned] | Q4

## AI [purple] | Smart features
- Today
- Smart Search @2,0 | Q1
- Copilot @5,0 | Q2
- Agents @7,0 [planned] | Q3
- Public API
- SDKs
`,
    story: `# The Hero's Journey
> Characters are lines; the scenes where they meet are interchanges

## Hero [red] | Our protagonist
- Ordinary World @0,2
- Call to\\nAdventure @3,2
- Meeting the\\nMentor @6,2 [major]
- Crossing the\\nThreshold @9,2
- The Ordeal @12,2 [major]
- The Reward @15,2
- The Return @18,2

## Mentor [blue] | Old, wise, doomed
- Hermit Life @4,0
- Meeting the\\nMentor
- Sacrifice @8,0
- Legend Lives On @11,0

## Villain [purple] | Wants the same thing, for the wrong reasons
- Rise to Power @4,4
- Dark Bargain @7,4
- Ambush @10,4
- The Ordeal
- Downfall @14,4
`,
  },
  zh: {
    roadmap: `# 学习路线图
> 改成你的主题：线路是方向，车站是知识点

## 基础线 [blue] | 一切的地基
- 起点 @0,2 [major]
- 入门概念 @2,2
- 核心原理 @4,2
- 第一个项目 @6,2 [major]

## 实战线 [green] | 在做中学
- 第一个项目
- 小练习 @8,4
- 代码评审 @10,4
- 团队项目 @12,4
- 专精方向 @14,2 [major]

## 理论线 [orange] | 往深处走
- 第一个项目
- 算法 @8,0
- 系统 @10,0
- 架构设计 @12,0
- 专精方向
`,
    architecture: `# 一次请求的旅程
> 一个 Web 应用，从浏览器到数据库

zone: 客户端 @ 0,1 0,3
zone: 边缘 @ 3,1 6,3
zone: 服务 @ 8,0 11,4
zone: 数据 @ 13,1 19,3

## 读链路 [blue] | GET 请求
- 浏览器 @0,2 [major]
- CDN @3,2
- API 网关 @6,2 [major]
- 读服务 @8,0
- 缓存 @11,0
- 数据库 @13,2 [major]

## 写链路 [red] | POST / PUT / DELETE
- 浏览器
- CDN
- API 网关
- 写服务 @8,4
- 消息队列 @11,4
- 数据库

## 分析线 [purple] | 每晚批处理
- 数据库
- 数据仓库 @16,2
- 报表 @19,2
`,
    history: `# 我们的故事
> 一家公司的三条主线，2019 → 今天

## 产品线 [red]
- 一个想法 @0,2 [major] | 2019
- 原型 @3,2 | 2020
- 1.0 发布 @6,2 [major] | 2021
- 移动端 @9,2 | 2022
- 平台化 @12,2 [major] | 2024

## 团队线 [blue]
- 两位创始人 @0,0 | 2019
- 第一位员工 @3,0 | 2020
- 1.0 发布
- 50 人 @9,4 | 2023
- 平台化

## 用户线 [green]
- 1.0 发布
- 前 100 位用户 @8,0 | 2021
- 1 万用户 @11,0 | 2023
- 平台化
`,
    plan: `# 产品路线图
> 实线 = 已上线或进行中 · 虚线 = 计划中

## 平台线 [blue] | 核心产品
- 今天 @0,2 [major]
- 登录 2.0 @3,2 | Q1
- 计费系统 @6,2 | Q2
- 开放 API @9,2 [planned] | Q3
- SDK @12,2 [planned] | Q4

## 移动线 [green] | iOS 与 Android
- 今天
- iOS 内测 @2,4 | Q1
- Android 内测 @5,4 | Q2
- 移动端 1.0 @8,4 [planned] | Q3
- 离线模式 @11,4 [planned] | Q4

## 智能线 [purple] | AI 功能
- 今天
- 智能搜索 @2,0 | Q1
- 智能助手 @5,0 | Q2
- 智能体 @7,0 [planned] | Q3
- 开放 API
- SDK
`,
    story: `# 英雄之旅
> 人物是线路，他们相遇的情节是换乘站

## 主角 [red] | 我们的主人公
- 平凡世界 @0,2
- 冒险召唤 @3,2
- 遇见导师 @6,2 [major]
- 跨越门槛 @9,2
- 严峻考验 @12,2 [major]
- 获得奖赏 @15,2
- 荣归故里 @18,2

## 导师 [blue] | 年长、睿智、注定牺牲
- 隐居生活 @4,0
- 遇见导师
- 自我牺牲 @8,0
- 传奇延续 @11,0

## 反派 [purple] | 想要同样的东西，却走错了路
- 崛起 @4,4
- 黑暗交易 @7,4
- 伏击 @10,4
- 严峻考验
- 覆灭 @14,4
`,
  },
};
