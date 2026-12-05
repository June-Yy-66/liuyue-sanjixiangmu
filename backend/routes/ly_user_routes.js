/**
 * 姓名：刘悦 | 学号：24002120220
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 功能：用户路由（注册、登录、当前用户）
 */
const express = require('express');
const { lyRegister, lyLogin, lyProfile } = require('../controllers/ly_user_controller');
const { lyAuthRequired } = require('../middleware/ly_auth');

const lyRouter = express.Router();

lyRouter.post('/register', lyRegister);
lyRouter.post('/login', lyLogin);
lyRouter.get('/me', lyAuthRequired, lyProfile);

module.exports = lyRouter;
