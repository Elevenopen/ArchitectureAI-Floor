# API 文档

## 基础 URL

```
http://localhost:3000/api/v1
```

## 蓝图管理

### 上传蓝图

**请求**

```http
POST /blueprints/upload
Content-Type: multipart/form-data

Parameters:
- project_id (required): 项目 ID
- file (required): 蓝图文件
```

**响应**

```json
{
  "code": "SUCCESS",
  "data": {
    "id": 1,
    "project_id": 1,
    "file_name": "blueprint.jpg",
    "analysis_status": "pending"
  }
}
```

### 获取蓝图信息

**请求**

```http
GET /blueprints/:id
```

**响应**

```json
{
  "code": "SUCCESS",
  "data": {
    "id": 1,
    "project_id": 1,
    "file_name": "blueprint.jpg",
    "analysis_status": "completed",
    "analysis_data": { ... }
  }
}
```

## 布局管理

### 生成布局

**请求**

```http
POST /layouts/generate
Content-Type: application/json

{
  "blueprint_id": 1,
  "constraints": { ... }
}
```

### 获取布局

**请求**

```http
GET /layouts/:id
```

## 地砖优化

### 优化地砖方案

**请求**

```http
POST /tiles/optimize
Content-Type: application/json

{
  "layout_id": 1,
  "tile_spec_id": 1,
  "optimization_goals": {
    "beauty": 0.3,
    "economy": 0.4,
    "time": 0.3
  }
}
```

## 报告

### 生成报告

**请求**

```http
POST /reports/generate
Content-Type: application/json

{
  "tile_layout_id": 1,
  "format": "pdf"
}
```

### 下载报告

**请求**

```http
GET /reports/:id/download
```
