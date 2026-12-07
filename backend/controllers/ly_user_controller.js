/**
 * 姓名：刘悦 | 学号：24002120220
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 功能：用户控制器（注册、登录、当前登录用户）
 */
const bcrypt = require('bcryptjs');
const { lyOk, lyFail } = require('../utils/ly_response');
const { lySignToken } = require('../middleware/ly_auth');
const { lyFindUserByAccount, lyFindUserByEmail, lyFindUserByUsername, lyFindUserById, lyCreateUser } = require('../models/ly_user_model');

/* 账号、邮箱、手机号、密码正则 */
const LY_RE_USERNAME = /^[a-zA-Z0-9_]{4,20}$/;
const LY_RE_EMAIL = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
const LY_RE_PHONE = /^1[3-9]\d{9}$/;

/**
 * 注册：正则校验账号 / 密码长度 / 邮箱 / 手机号，账号查重后 bcrypt 加密入库
 */
async function lyRegister(req, res, next) {
  try {
    const { username = '', nickname = '', password = '', email = '', phone = '' } = req.body;
    if (!LY_RE_USERNAME.test(username)) {
      return lyFail(res, '账号需为 4-20 位字母、数字或下划线', 1001);
    }
    if (password.length < 6 || password.length > 20) {
      return lyFail(res, '密码长度需为 6-20 位', 1002);
    }
    if (!LY_RE_EMAIL.test(email)) {
      return lyFail(res, '邮箱格式不正确', 1007);
    }
    if (phone && !LY_RE_PHONE.test(phone)) {
      return lyFail(res, '手机号格式不正确', 1008);
    }
    if (!nickname.trim()) {
      return lyFail(res, '请填写昵称', 1003);
    }
    if (await lyFindUserByUsername(username)) {
      return lyFail(res, '该账号已被注册', 1004);
    }
    if (await lyFindUserByEmail(email)) {
      return lyFail(res, '该邮箱已被注册', 1009);
    }
    const lyHash = await bcrypt.hash(password, 10);
    const lyId = await lyCreateUser({
      username,
      email,
      phone,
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
 * 登录：支持用户名 / 邮箱 / 手机号登录，bcrypt 比对密码后签发 JWT
 */
async function lyLogin(req, res, next) {
  try {
    const { username = '', password = '' } = req.body;
    const lyAccount = String(username).trim();
    if (!LY_RE_USERNAME.test(lyAccount) && !LY_RE_EMAIL.test(lyAccount) && !LY_RE_PHONE.test(lyAccount)) {
      return lyFail(res, '请输入正确的账号、邮箱或手机号', 1010);
    }
    if (password.length < 6 || password.length > 20) {
      return lyFail(res, '密码长度需为 6-20 位', 1002);
    }
    const lyUser = await lyFindUserByAccount(lyAccount);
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
        email: lyUser.ly_email,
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
