const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
require('express-async-errors');

const logger = require('./utils/logger');
const errorHandler = require('./api/middleware/errorHandler');

const app = express();

// 安全中间件
app.use(helmet());
app.use(compression());

// CORS 配置
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true
}));

// 请求限制
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 分钟
  max: parseInt(process.env.API_RATE_LIMIT || '100')
});
app.use('/api/', limiter);

// 请求解析
app.use(express.json({ limit: process.env.MAX_UPLOAD_SIZE || '50mb' }));
app.use(express.urlencoded({ limit: process.env.MAX_UPLOAD_SIZE || '50mb', extended: true }));

// 日志中间件
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API 路由
const v1Router = express.Router();

// TODO: 注册所有路由
// v1Router.use('/blueprints', require('./api/routes/blueprintRoutes'));
// v1Router.use('/layouts', require('./api/routes/layoutRoutes'));
// v1Router.use('/tiles', require('./api/routes/tileRoutes'));
// v1Router.use('/reports', require('./api/routes/reportRoutes'));

app.use('/api/v1', v1Router);

// 404 处理
app.use((req, res) => {
  res.status(404).json({
    code: 'NOT_FOUND',
    message: 'Route not found',
    path: req.path
  });
});

// 错误处理中间件
app.use(errorHandler);

module.exports = app;
