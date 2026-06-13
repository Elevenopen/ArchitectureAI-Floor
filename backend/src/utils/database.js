const mysql = require('mysql2/promise');
const logger = require('./logger');

let pool;

const initializePool = async () => {
  try {
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'aiuser',
      password: process.env.DB_PASSWORD || 'aipass123',
      database: process.env.DB_NAME || 'architecture_ai',
      waitForConnections: true,
      connectionLimit: parseInt(process.env.DB_POOL_SIZE || '10'),
      queueLimit: 0
    });

    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();

    logger.info('✅ Database connected successfully');
    return pool;
  } catch (error) {
    logger.error('Database connection error', error);
    throw error;
  }
};

const getConnection = async () => {
  if (!pool) {
    await initializePool();
  }
  return pool.getConnection();
};

const query = async (sql, values = []) => {
  const connection = await getConnection();
  try {
    const [rows] = await connection.execute(sql, values);
    return rows;
  } finally {
    connection.release();
  }
};

const queryOne = async (sql, values = []) => {
  const rows = await query(sql, values);
  return rows[0] || null;
};

const execute = async (sql, values = []) => {
  const connection = await getConnection();
  try {
    const [result] = await connection.execute(sql, values);
    return result;
  } finally {
    connection.release();
  }
};

module.exports = {
  initializePool,
  getConnection,
  query,
  queryOne,
  execute
};
