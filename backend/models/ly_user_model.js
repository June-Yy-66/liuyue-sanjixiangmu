/**
 * 姓名：刘悦 | 学号：24002120220
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 功能：用户数据模型
 */
const { lyPool } = require('../config/ly_db');

/**
 * 按账号查询（登录用，含密码）
 */
async function lyFindUserByUsername(lyUsername) {
  const [lyRows] = await lyPool.query('SELECT * FROM ly_user WHERE ly_username = ?', [lyUsername]);
  return lyRows[0] || null;
}

/**
 * 按账号查询（登录用，支持用户名 / 邮箱 / 手机号，含密码）
 */
async function lyFindUserByAccount(lyAccount) {
  const [lyRows] = await lyPool.query(
    'SELECT * FROM ly_user WHERE ly_username = ? OR (ly_email <> \'\' AND ly_email = ?) OR (ly_phone <> \'\' AND ly_phone = ?)',
    [lyAccount, lyAccount, lyAccount]
  );
  return lyRows[0] || null;
}

/**
 * 按邮箱查询（注册查重用）
 */
async function lyFindUserByEmail(lyEmail) {
  const [lyRows] = await lyPool.query('SELECT ly_id FROM ly_user WHERE ly_email = ? LIMIT 1', [lyEmail]);
  return lyRows[0] || null;
}

/**
 * 按 ID 查询（不含密码）
 */
async function lyFindUserById(lyId) {
  const [lyRows] = await lyPool.query(
    'SELECT ly_id, ly_username, ly_email, ly_phone, ly_nickname, ly_avatar, ly_role, ly_status, ly_created_at FROM ly_user WHERE ly_id = ?',
    [lyId]
  );
  return lyRows[0] || null;
}

/**
 * 新增用户
 */
async function lyCreateUser(lyData) {
  const [lyRes] = await lyPool.query(
    'INSERT INTO ly_user (ly_username, ly_email, ly_phone, ly_password, ly_nickname, ly_avatar) VALUES (?, ?, ?, ?, ?, ?)',
    [lyData.username, lyData.email, lyData.phone, lyData.password, lyData.nickname, lyData.avatar]
  );
  return lyRes.insertId;
}

/**
 * 后台用户列表：搜索 + 分页
 */
async function lyListUsers({ page = 1, pageSize = 8, keyword = '' }) {
  const lyWhere = keyword ? 'WHERE ly_username LIKE ? OR ly_nickname LIKE ?' : '';
  const lyParams = keyword ? [`%${keyword}%`, `%${keyword}%`] : [];
  const [[{ lyTotal }]] = await lyPool.query(`SELECT COUNT(*) AS lyTotal FROM ly_user ${lyWhere}`, lyParams);
  const [lyRows] = await lyPool.query(
    `SELECT ly_id, ly_username, ly_nickname, ly_avatar, ly_role, ly_status, ly_created_at
       FROM ly_user ${lyWhere} ORDER BY ly_id ASC LIMIT ? OFFSET ?`,
    [...lyParams, Number(pageSize), Number((page - 1) * pageSize)]
  );
  return { lyTotal, lyRows };
}

/**
 * 修改用户状态/角色/昵称
 */
async function lyUpdateUser(lyId, lyData) {
  const [lyRes] = await lyPool.query(
    'UPDATE ly_user SET ly_nickname = ?, ly_role = ?, ly_status = ? WHERE ly_id = ?',
    [lyData.nickname, lyData.role, lyData.status, lyId]
  );
  return lyRes.affectedRows;
}

/**
 * 删除用户
 */
async function lyDeleteUser(lyId) {
  const [lyRes] = await lyPool.query('DELETE FROM ly_user WHERE ly_id = ?', [lyId]);
  return lyRes.affectedRows;
}

module.exports = {
  lyFindUserByAccount, lyFindUserByEmail, lyFindUserByUsername,
  lyFindUserById, lyCreateUser, lyListUsers, lyUpdateUser, lyDeleteUser
};
