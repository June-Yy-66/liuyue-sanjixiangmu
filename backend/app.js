/**
 * 姓名：刘悦 | 学号：24002120220
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 功能：Express 入口，端口 8220，托管 frontend 静态资源并挂载 /api 路由
 */
const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { lyTestConnection } = require('./config/ly_db');
const { lyOk, lyFail } = require('./utils/ly_response');

const lyPublicRoutes = require('./routes/ly_public_routes');
const lyUserRoutes = require('./routes/ly_user_routes');
const lyAdminRoutes = require('./routes/ly_admin_routes');

const lyApp = express();
// 本地默认 8220，云服务器可通过环境变量 PORT 指定端口
const LY_PORT = Number(process.env.PORT) || 8220;

// 允许公网 HTTPS 页面（如 GitHub Pages）访问本机 loopback 后端（Chrome 私有网络访问策略）
lyApp.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Private-Network', 'true');
  next();
});
lyApp.use(cors());
lyApp.use(express.json());
lyApp.use(express.urlencoded({ extended: true }));

// 托管前端静态资源
lyApp.use(express.static(path.join(__dirname, '..', 'frontend')));

// 健康检查
lyApp.get('/api/health', async (req, res) => {
  try {
    await lyTestConnection();
    lyOk(res, { time: new Date().toISOString() }, '服务与数据库正常');
  } catch (lyErr) {
    console.error('数据库连接失败：', lyErr.message);
    lyFail(res, '数据库连接失败', 500);
  }
});

// 业务路由
lyApp.use('/api', lyPublicRoutes);
lyApp.use('/api/users', lyUserRoutes);
lyApp.use('/api/admin', lyAdminRoutes);

// 404（API 未匹配）
lyApp.use('/api', (req, res) => {
  lyFail(res, '接口不存在', 404, 404);
});

// 统一错误处理
lyApp.use((lyErr, req, res, next) => {
  console.error('服务器异常：', lyErr);
  lyFail(res, '服务器内部错误', 500);
});

// 启动
lyApp.listen(LY_PORT, async () => {
  console.log(`iCity 后端已启动：http://localhost:${LY_PORT}`);
  try {
    await lyTestConnection();
    console.log('数据库连接成功');
  } catch (lyErr) {
    console.error('数据库连接失败：', lyErr.message);
  }
});
