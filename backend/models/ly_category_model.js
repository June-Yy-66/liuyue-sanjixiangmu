/**
 * 姓名：刘悦 | 学号：24002120220
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 功能：分类数据模型
 */
const { lyPool } = require('../config/ly_db');

/**
 * 查询全部分类（含每个分类的日记数）
 */
async function lyListCategories() {
  const [lyRows] = await lyPool.query(
    `SELECT c.ly_id, c.ly_name, c.ly_slug, c.ly_sort, COUNT(d.ly_id) AS ly_count
       FROM ly_category c LEFT JOIN ly_diary d ON d.ly_category_id = c.ly_id
      GROUP BY c.ly_id ORDER BY c.ly_sort ASC`
  );
  return lyRows;
}

/**
 * 新增分类
 */
async function lyCreateCategory(lyData) {
  const [lyRes] = await lyPool.query(
    'INSERT INTO ly_category (ly_name, ly_slug, ly_sort) VALUES (?, ?, ?)',
    [lyData.name, lyData.slug, lyData.sort]
  );
  return lyRes.insertId;
}

/**
 * 修改分类
 */
async function lyUpdateCategory(lyId, lyData) {
  const [lyRes] = await lyPool.query(
    'UPDATE ly_category SET ly_name = ?, ly_slug = ?, ly_sort = ? WHERE ly_id = ?',
    [lyData.name, lyData.slug, lyData.sort, lyId]
  );
  return lyRes.affectedRows;
}

/**
 * 删除分类（存在日记时由外键拦截）
 */
async function lyDeleteCategory(lyId) {
  const [lyRes] = await lyPool.query('DELETE FROM ly_category WHERE ly_id = ?', [lyId]);
  return lyRes.affectedRows;
}

module.exports = { lyListCategories, lyCreateCategory, lyUpdateCategory, lyDeleteCategory };
