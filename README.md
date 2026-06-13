# ArchitectureAI-Floor

🏗️ 智能建筑地砖规划系统 - 使用 AI 生成最美观、最节省、最省时的地砖铺装方案

## 📋 项目概述

ArchitectureAI-Floor 是一个集成了现代 AI/ML 技术的建筑地砖规划平台，能够：

- 📸 **自动识别建筑蓝图** - 使用深度学习识别房间、墙壁、尺寸
- 🎨 **智能生成布局方案** - 基于 Graph2Plan 算法生成多个优化布局
- 🔲 **优化地砖铺装** - 应用进化算法最小化材料浪费
- 📊 **成本与时间估算** - 自动计算材料成本和施工时间
- 🌐 **3D 可视化预览** - Three.js 实时 3D 渲染
- 💾 **智能报告生成** - 导出切割图纸和材料清单

## 🏗️ 技术架构

**后端**: Node.js + Express.js + MySQL  
**前端**: Vue 3 + Vite + Element Plus + Three.js  
**AI 服务**: Python + FastAPI + TensorFlow + PyTorch  
**容器化**: Docker + Docker Compose  

## 📦 项目结构

```
ArchitectureAI-Floor/
├── backend/                    # Node.js 后端
├── frontend/                   # Vue 3 前端
├── ml-services/                # Python FastAPI 微服务
├── databases/                  # 数据库配置
├── docs/                       # 文档
├── docker-compose.yml          # Docker 编排
└── README.md
```

## 🚀 快速开始

### 前置要求
- Node.js >= 16.0
- Python >= 3.9
- Docker & Docker Compose
- MySQL >= 8.0

### 使用 Docker 启动

```bash
# 克隆仓库
git clone https://github.com/Elevenopen/ArchitectureAI-Floor.git
cd ArchitectureAI-Floor

# 启动所有服务
docker-compose up -d
```

访问应用：
- 前端：http://localhost:5173
- 后端 API：http://localhost:3000/api
- Python 微服务文档：http://localhost:8000/docs

### 本地开发

```bash
# 1. 启动数据库
docker-compose up -d db redis

# 2. 后端 (新终端)
cd backend
npm install
npm run dev

# 3. 前端 (新终端)
cd frontend
npm install
npm run dev

# 4. ML 服务 (新终端)
cd ml-services
pip install -r requirements.txt
python main.py
```

## 📚 API 文档

### 核心接口

```
# 蓝图管理
POST   /api/v1/blueprints/upload        # 上传蓝图
GET    /api/v1/blueprints/:id           # 获取蓝图信息

# 布局生成
POST   /api/v1/layouts/generate         # 生成布局方案
GET    /api/v1/layouts/:id              # 获取布局详情

# 地砖优化
POST   /api/v1/tiles/optimize           # 优化地砖方案
GET    /api/v1/tiles/:id                # 获取地砖方案

# 报告
POST   /api/v1/reports/generate         # 生成报告
GET    /api/v1/reports/:id              # 下载报告
```

## 🤖 AI 模块

### 蓝图分析器 (Blueprint Analyzer)
- 基于 TF2DeepFloorplan
- 自动识别房间、墙壁、门窗
- 提取精确尺寸信息

### 布局生成器 (Layout Generator)
- 基于 Graph2Plan
- 支持用户约束条件
- 生成多个备选方案

### 地砖优化器 (Tile Optimizer)
- 基于遗传算法
- 最小化材料浪费
- 计算成本和施工时间

## 🧪 测试

```bash
# 后端单元测试
cd backend && npm test

# 前端单元测试
cd frontend && npm test
```

## 📖 文档

详见 `docs/` 目录

## 🛠️ 开发指南

### 代码风格
- 后端：ESLint + Prettier
- 前端：ESLint + Prettier
- Python：Black + Flake8

### 提交规范
遵循 Conventional Commits

```
feat: 添加新功能
fix: 修复 bug
docs: 更新文档
style: 格式化代码
refactor: 重构代码
test: 添加测试
chore: 依赖更新
```

## 📄 许可证

MIT License

## 👥 作者

Elevenopen

## 🤝 贡献

欢迎贡献！请提交 Pull Request。

---

⭐ 如果这个项目对你有帮助，请给个 star！
