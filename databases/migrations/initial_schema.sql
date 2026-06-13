-- ArchitectureAI-Floor 数据库初始化脚本

-- 用户表
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(255) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255),
  avatar_url VARCHAR(500),
  role ENUM('user', 'admin', 'professional') DEFAULT 'user',
  status ENUM('active', 'inactive', 'banned') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 项目表
CREATE TABLE IF NOT EXISTS projects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  location VARCHAR(255),
  status ENUM('planning', 'in_progress', 'completed', 'archived') DEFAULT 'planning',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 蓝图表
CREATE TABLE IF NOT EXISTS blueprints (
  id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  user_id INT NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(500) NOT NULL,
  file_size INT,
  file_type VARCHAR(50),
  width DECIMAL(10, 2),
  height DECIMAL(10, 2),
  unit VARCHAR(20) DEFAULT 'meter',
  analysis_status ENUM('pending', 'processing', 'completed', 'failed') DEFAULT 'pending',
  analysis_data JSON,
  analysis_error TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_project_id (project_id),
  INDEX idx_analysis_status (analysis_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 布局表
CREATE TABLE IF NOT EXISTS layouts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  blueprint_id INT NOT NULL,
  project_id INT NOT NULL,
  name VARCHAR(255),
  description TEXT,
  layout_data JSON,
  generation_status ENUM('pending', 'processing', 'completed', 'failed') DEFAULT 'pending',
  generation_error TEXT,
  score DECIMAL(5, 2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (blueprint_id) REFERENCES blueprints(id) ON DELETE CASCADE,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  INDEX idx_blueprint_id (blueprint_id),
  INDEX idx_generation_status (generation_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 地砖规格表
CREATE TABLE IF NOT EXISTS tile_specifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  width DECIMAL(10, 2) NOT NULL,
  height DECIMAL(10, 2) NOT NULL,
  thickness DECIMAL(5, 2),
  unit VARCHAR(20) DEFAULT 'mm',
  material VARCHAR(100),
  color VARCHAR(50),
  price DECIMAL(10, 2),
  currency VARCHAR(10) DEFAULT 'CNY',
  waste_factor DECIMAL(5, 3) DEFAULT 1.1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 地砖铺装方案表
CREATE TABLE IF NOT EXISTS tile_layouts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  layout_id INT NOT NULL,
  user_id INT NOT NULL,
  tile_spec_id INT NOT NULL,
  plan_data JSON,
  optimization_status ENUM('pending', 'processing', 'completed', 'failed') DEFAULT 'pending',
  optimization_error TEXT,
  total_area DECIMAL(15, 2),
  total_tiles_count INT,
  estimated_waste DECIMAL(10, 2),
  waste_percentage DECIMAL(5, 2),
  total_cost DECIMAL(15, 2),
  estimated_labor_hours DECIMAL(10, 2),
  estimated_time_days INT,
  beauty_score DECIMAL(5, 2),
  economy_score DECIMAL(5, 2),
  time_score DECIMAL(5, 2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (layout_id) REFERENCES layouts(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (tile_spec_id) REFERENCES tile_specifications(id),
  INDEX idx_layout_id (layout_id),
  INDEX idx_optimization_status (optimization_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 报告表
CREATE TABLE IF NOT EXISTS reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tile_layout_id INT NOT NULL,
  user_id INT NOT NULL,
  title VARCHAR(255),
  description TEXT,
  report_data JSON,
  file_path VARCHAR(500),
  file_type VARCHAR(20) DEFAULT 'pdf',
  status ENUM('pending', 'generating', 'completed', 'failed') DEFAULT 'pending',
  error_message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (tile_layout_id) REFERENCES tile_layouts(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_tile_layout_id (tile_layout_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 系统日志表
CREATE TABLE IF NOT EXISTS logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  action VARCHAR(100) NOT NULL,
  resource_type VARCHAR(50),
  resource_id INT,
  details JSON,
  ip_address VARCHAR(50),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建初始管理员用户
INSERT INTO users (username, email, password_hash, full_name, role)
VALUES ('admin', 'admin@architectureai.com', SHA2('admin123', 256), 'Administrator', 'admin')
ON DUPLICATE KEY UPDATE username=username;

-- 插入示例地砖规格
INSERT INTO tile_specifications (name, width, height, thickness, material, color, price, waste_factor)
VALUES 
  ('600x600 抛光砖', 600, 600, 10, '瓷砖', '白色', 45.00, 1.1),
  ('800x800 大理石纹', 800, 800, 12, '瓷砖', '米色', 65.00, 1.12),
  ('300x600 墙砖', 300, 600, 8, '瓷砖', '灰色', 25.00, 1.15),
  ('400x400 地砖', 400, 400, 10, '瓷砖', '黑色', 35.00, 1.1);
