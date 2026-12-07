/**
 * 姓名：刘悦 | 学号：24002120220
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 功能：MySQL 连接池配置（凭据从 .env 读取）
 */
const mysql = require('mysql2/promise');
require('dotenv').config();

const lyPool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'ly_icity',
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  // 本地 MySQL 8 使用 caching_sha2_password，需要允许获取公钥（仅课程本地环境）
  allowPublicKeyRetrieval: true
});

/**
 * 测试数据库连通性
 */
async function lyTestConnection() {
  const lyConn = await lyPool.getConnection();
  await lyConn.ping();
  lyConn.release();
}

module.exports = { lyPool, lyTestConnection };
