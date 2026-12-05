/**
 * 姓名：刘悦 | 学号：24002120220
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 功能：用户控制器（注册、登录、当前登录用户）
 */
const bcrypt = require('bcryptjs');
const { lyOk, lyFail } = require('../utils/ly_response');
const { lySignToken } = require('../middleware/ly_auth');
const { lyFindUserByUsername, lyFindUserById, lyCreateUser } = require('../models/ly_user_model');

/**
 * 注册：校验参数、账号查重、bcrypt 加密后入库
 */
async function lyRegister(req, res, next) {
  try {
    const { username = '', nickname = '', password = '' } = req.body;
    if (!/^[a-zA-Z0-9_]{4,20}$/.test(username)) {
      return lyFail(res, '账号需为 4-20 位字母、数字或下划线', 1001);
    }
    if (password.length < 6) {
      return lyFail(res, '密码长度不能少于 6 位', 1002);
    }
    if (!nickname.trim()) {
      return lyFail(res, '请填写昵称', 1003);
    }
    if (await lyFindUserByUsername(username)) {
      return lyFail(res, '该账号已被注册', 1004);
    }
    const lyHash = await bcrypt.hash(password, 10);
    const lyId = await lyCreateUser({
      username,
      password: lyHash,
      nickname: nickname.trim(),
      avatar: 'images/ly_detail_bay.jpg'
    });
    lyOk(res, { id: lyId }, '注册成功');
  } catch (lyErr) {
    next(lyErr);
  }
}

/**
 * 登录：bcrypt 比对密码，签发 JWT
 */
async function lyLogin(req, res, next) {
  try {
    const { username = '', password = '' } = req.body;
    const lyUser = await lyFindUserByUsername(username);
    if (!lyUser) {
      return lyFail(res, '账号或密码错误', 1005);
    }
    if (lyUser.ly_status !== 1) {
      return lyFail(res, '账号已被禁用', 1006);
    }
    const lyMatched = await bcrypt.compare(password, lyUser.ly_password);
    if (!lyMatched) {
      return lyFail(res, '账号或密码错误', 1005);
    }
    const lyToken = lySignToken({
      id: lyUser.ly_id, username: lyUser.ly_username, role: lyUser.ly_role
    });
    lyOk(res, {
      token: lyToken,
      user: {
        id: lyUser.ly_id,
        username: lyUser.ly_username,
        nickname: lyUser.ly_nickname,
        avatar: lyUser.ly_avatar,
        role: lyUser.ly_role
      }
    }, '登录成功');
  } catch (lyErr) {
    next(lyErr);
  }
}

/**
 * 当前登录用户信息（需登录）
 */
async function lyProfile(req, res, next) {
  try {
    const lyUser = await lyFindUserById(req.lyUser.id);
    if (!lyUser) {
      return lyFail(res, '用户不存在', 404, 404);
    }
    lyOk(res, lyUser);
  } catch (lyErr) {
    next(lyErr);
  }
}

module.exports = { lyRegister, lyLogin, lyProfile };
