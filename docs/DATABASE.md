# 数据库设计

## 表结构

### Users (用户)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT | 主键 |
| username | VARCHAR | 用户名 |
| email | VARCHAR | 邮箱 |
| password_hash | VARCHAR | 密码哈希 |
| role | ENUM | 角色 |
| created_at | TIMESTAMP | 创建时间 |

### Blueprints (蓝图)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT | 主键 |
| project_id | INT | 项目ID |
| file_name | VARCHAR | 文件名 |
| analysis_status | ENUM | 分析状态 |
| analysis_data | JSON | 分析结果 |

### Layouts (布局)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT | 主键 |
| blueprint_id | INT | 蓝图ID |
| layout_data | JSON | 布局数据 |
| score | DECIMAL | 评分 |

### TileLayouts (地砖方案)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT | 主键 |
| layout_id | INT | 布局ID |
| tile_spec_id | INT | 地砖规格ID |
| total_cost | DECIMAL | 总成本 |
| waste_percentage | DECIMAL | 浪费百分比 |

## 索引优化

- `idx_user_id` - 用户查询优化
- `idx_project_id` - 项目查询优化
- `idx_analysis_status` - 分析状态查询优化
- `idx_layout_id` - 布局查询优化

## 查询示例

### 获取用户的所有项目

```sql
SELECT * FROM projects WHERE user_id = ?;
```

### 获取项目的所有蓝图

```sql
SELECT * FROM blueprints WHERE project_id = ?;
```

### 获取已完成的地砖优化方案

```sql
SELECT * FROM tile_layouts WHERE optimization_status = 'completed';
```
