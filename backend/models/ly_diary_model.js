/**
 * 姓名：刘悦 | 学号：24002120220
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 功能：日记数据模型（列表/详情/搜索/增删改/统计）
 */
const { lyPool } = require('../config/ly_db');

/**
 * 通用查询：分页 + 分类筛选 + 关键字搜索（仅已发布）
 */
async function lyFindDiaries({ page = 1, pageSize = 6, categoryId = 0, keyword = '', status = 1 }) {
  const lyWhere = [];
  const lyParams = [];
  if (status !== null) {
    lyWhere.push('d.ly_status = ?');
    lyParams.push(status);
  }
  if (categoryId) {
    lyWhere.push('d.ly_category_id = ?');
    lyParams.push(categoryId);
  }
  if (keyword) {
    lyWhere.push('(d.ly_title LIKE ? OR d.ly_summary LIKE ? OR d.ly_content LIKE ?)');
    const lyLike = `%${keyword}%`;
    lyParams.push(lyLike, lyLike, lyLike);
  }
  const lyWhereSql = lyWhere.length ? `WHERE ${lyWhere.join(' AND ')}` : '';
  const lyOffset = (page - 1) * pageSize;

  const [[{ lyTotal }]] = await lyPool.query(
    `SELECT COUNT(*) AS lyTotal FROM ly_diary d ${lyWhereSql}`,
    lyParams
  );

  const [lyRows] = await lyPool.query(
    `SELECT d.ly_id, d.ly_title, d.ly_summary, d.ly_cover, d.ly_likes, d.ly_views,
            d.ly_created_at, d.ly_author_id, d.ly_category_id,
            u.ly_nickname, u.ly_username, u.ly_avatar, c.ly_name AS ly_category_name, c.ly_slug
       FROM ly_diary d
       JOIN ly_user u ON u.ly_id = d.ly_author_id
       JOIN ly_category c ON c.ly_id = d.ly_category_id
       ${lyWhereSql}
       ORDER BY d.ly_created_at DESC
       LIMIT ? OFFSET ?`,
    [...lyParams, Number(pageSize), Number(lyOffset)]
  );

  return { lyTotal, lyRows };
}

/**
 * 详情：按 ID 查询，附带作者与分类
 */
async function lyFindDiaryById(lyId) {
  const [lyRows] = await lyPool.query(
    `SELECT d.*, u.ly_nickname, u.ly_username, u.ly_avatar, c.ly_name AS ly_category_name, c.ly_slug
       FROM ly_diary d
       JOIN ly_user u ON u.ly_id = d.ly_author_id
       JOIN ly_category c ON c.ly_id = d.ly_category_id
      WHERE d.ly_id = ?`,
    [lyId]
  );
  return lyRows[0] || null;
}

/**
 * 浏览量 +1
 */
async function lyIncreaseViews(lyId) {
  await lyPool.query('UPDATE ly_diary SET ly_views = ly_views + 1 WHERE ly_id = ?', [lyId]);
}

/**
 * 相关推荐：同分类，排除自身
 */
async function lyFindRelated(lyCategoryId, lyExcludeId, lyLimit = 3) {
  const [lyRows] = await lyPool.query(
    `SELECT d.ly_id, d.ly_title, d.ly_summary, d.ly_cover, d.ly_created_at, u.ly_nickname
       FROM ly_diary d JOIN ly_user u ON u.ly_id = d.ly_author_id
      WHERE d.ly_category_id = ? AND d.ly_id <> ? AND d.ly_status = 1
      ORDER BY d.ly_created_at DESC LIMIT ?`,
    [lyCategoryId, lyExcludeId, Number(lyLimit)]
  );
  return lyRows;
}

/**
 * 新增日记
 */
async function lyCreateDiary(lyData) {
  const [lyRes] = await lyPool.query(
    `INSERT INTO ly_diary
      (ly_title, ly_summary, ly_content, ly_cover, ly_author_id, ly_category_id, ly_status)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [lyData.title, lyData.summary, lyData.content, lyData.cover,
     lyData.authorId, lyData.categoryId, lyData.status]
  );
  return lyRes.insertId;
}

/**
 * 修改日记
 */
async function lyUpdateDiary(lyId, lyData) {
  const [lyRes] = await lyPool.query(
    `UPDATE ly_diary SET ly_title = ?, ly_summary = ?, ly_content = ?, ly_cover = ?,
            ly_category_id = ?, ly_status = ? WHERE ly_id = ?`,
    [lyData.title, lyData.summary, lyData.content, lyData.cover,
     lyData.categoryId, lyData.status, lyId]
  );
  return lyRes.affectedRows;
}

/**
 * 删除日记
 */
async function lyDeleteDiary(lyId) {
  const [lyRes] = await lyPool.query('DELETE FROM ly_diary WHERE ly_id = ?', [lyId]);
  return lyRes.affectedRows;
}

/**
 * 仪表盘统计：总览、分类分布、近 7 天每日新增
 */
async function lyDiaryStats() {
  const [[lySummary]] = await lyPool.query(
    `SELECT COUNT(*) AS lyTotal, COALESCE(SUM(ly_likes), 0) AS lyLikes,
            COALESCE(SUM(ly_views), 0) AS lyViews FROM ly_diary`
  );
  const [lyByCategory] = await lyPool.query(
    `SELECT c.ly_name, COUNT(d.ly_id) AS lyCount
       FROM ly_category c LEFT JOIN ly_diary d ON d.ly_category_id = c.ly_id
      GROUP BY c.ly_id ORDER BY lyCount DESC`
  );
  const [lyDaily] = await lyPool.query(
    `SELECT DATE_FORMAT(ly_created_at, '%Y-%m-%d') AS lyDate, COUNT(*) AS lyCount
       FROM ly_diary
      WHERE ly_created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
      GROUP BY lyDate ORDER BY lyDate`
  );
  // 补齐最近 7 天（含今天），没有新增的日期补 0，保证图表横轴固定 7 个点
  const lyTrend = [];
  for (let ly_i = 6; ly_i >= 0; ly_i--) {
    const lyDay = new Date();
    lyDay.setDate(lyDay.getDate() - ly_i);
    const lyKey = lyDay.getFullYear() + '-' +
      String(lyDay.getMonth() + 1).padStart(2, '0') + '-' +
      String(lyDay.getDate()).padStart(2, '0');
    const lyHit = lyDaily.find(function (lyItem) { return lyItem.lyDate === lyKey; });
    lyTrend.push({ lyDay: lyKey.slice(5), lyCount: lyHit ? lyHit.lyCount : 0 });
  }
  return { lySummary, lyByCategory, lyTrend };
}

module.exports = {
  lyFindDiaries, lyFindDiaryById, lyIncreaseViews, lyFindRelated,
  lyCreateDiary, lyUpdateDiary, lyDeleteDiary, lyDiaryStats
};
