# 设置指南

## 环境要求

- Node.js >= 16.0
- Python >= 3.9
- Docker & Docker Compose >= 20.10
- MySQL >= 8.0
- Git

## 开发环境设置

### 1. 克隆仓库

```bash
git clone https://github.com/Elevenopen/ArchitectureAI-Floor.git
cd ArchitectureAI-Floor
```

### 2. 启动 Docker 容器

```bash
# 启动所有服务
docker-compose up -d

# 查看日志
docker-compose logs -f
```

### 3. 本地开发

#### 后端

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

#### 前端

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

#### ML 服务

```bash
cd ml-services
pip create venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

## 访问应用

- 前端：http://localhost:5173
- 后端 API：http://localhost:3000/api
- ML 服务：http://localhost:8000
- API 文档：http://localhost:8000/docs

## 数据库初始化

MySQL 会自动通过 `databases/migrations/initial_schema.sql` 初始化数据库。

### 手动初始化

```bash
mysql -h localhost -u aiuser -p architecture_ai < databases/migrations/initial_schema.sql
```

## 故障排除

### 数据库连接问题

```bash
# 检查 MySQL 状态
docker-compose ps

# 查看数据库日志
docker-compose logs db
```

### 端口占用

```bash
# 修改 docker-compose.yml 中的端口映射
# 或者终止占用端口的进程
```
