# 架构设计

## 系统架构

```
┌─────────────────────────────────────────────────────────────┐
│                        前端 (Vue 3)                         │
│  Three.js | Vite | Element Plus | TypeScript              │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTP/WebSocket
         ┌───────────────┼───────────────┐
         ▼               ▼               ▼
┌──────────────────┐ ┌─────────────┐ ┌──────────────┐
│  Node.js Backend │ │  API 网关   │ │  Socket.io  │
│   (Express.js)   │ │             │ │   (实时)    │
└────────┬─────────┘ └─────────────┘ └──────────────┘
         │
    ┌────┼────┐
    ▼    ▼    ▼
┌──────────────────────────────────────────────┐
│          Python 微服务 (FastAPI)            │
│  • Blueprint Analyzer (TF2DeepFloorplan)    │
│  • Layout Generator (Graph2Plan)            │
│  • Tile Optimizer (MDPI Algorithm)          │
└──────────────────────────────────────────────┘
    │
    ▼
┌──────────────────┐
│  MySQL 数据库    │
│  Redis 缓存      │
└──────────────────┘
```

## 模块设计

### 前端模块 (Vue 3)

- **Upload** - 蓝图上传
- **Editor** - 交互式编辑器
- **Preview** - 2D/3D 预览
- **Report** - 报告生成和下载

### 后端模块 (Node.js)

- **Blueprint Service** - 蓝图管理
- **Layout Service** - 布局管理
- **Tile Service** - 地砖优化
- **Report Service** - 报告生成
- **ML Service** - ML 微服务调用

### ML 模块 (Python)

- **Blueprint Analyzer** - 蓝图识别
- **Layout Generator** - 布局生成
- **Tile Optimizer** - 地砖优化

## 数据流

1. 用户上传蓝图
2. 后端保存并调用 Blueprint Analyzer
3. AI 识别房间和尺寸
4. 用户选择参数
5. 后端调用 Layout Generator
6. AI 生成多个布局方案
7. 用户选择地砖规格和优化目标
8. 后端调用 Tile Optimizer
9. AI 生成最优地砖方案
10. 生成报告并下载

## 性能优化

- Redis 缓存热数据
- 异步处理长时间任务
- CDN 加速静态资源
- 数据库索引优化

## 安全性

- JWT 认证
- HTTPS/TLS
- SQL 注入防护
- CSRF 保护
- 文件上传验证
