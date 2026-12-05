/**
 * 姓名：刘悦 | 学号：24002120220
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 功能：JWT 鉴权中间件（校验 Authorization: Bearer <token>）
 */
const jwt = require('jsonwebtoken');
const { lyFail } = require('../utils/ly_response');

const LY_SECRET = process.env.JWT_SECRET || 'ly_icity_secret';

/**
 * 生成 token
 */
function lySignToken(payload) {
  return jwt.sign(payload, LY_SECRET, { expiresIn: '7d' });
}

/**
 * 必须登录：未携带或 token 无效直接拦截
 */
function lyAuthRequired(req, res, next) {
  const lyHeader = req.headers.authorization || '';
  const lyToken = lyHeader.startsWith('Bearer ') ? lyHeader.slice(7) : '';
  if (!lyToken) {
    return lyFail(res, '未登录，请先登录', 401, 401);
  }
  try {
    req.lyUser = jwt.verify(lyToken, LY_SECRET);
    next();
  } catch (lyErr) {
    return lyFail(res, '登录已失效，请重新登录', 401, 401);
  }
}

/**
 * 必须是管理员：依赖 lyAuthRequired 先执行
 */
function lyAdminRequired(req, res, next) {
  if (!req.lyUser || req.lyUser.role !== 'admin') {
    return lyFail(res, '无管理员权限', 403, 403);
  }
  next();
}

module.exports = { lySignToken, lyAuthRequired, lyAdminRequired };
