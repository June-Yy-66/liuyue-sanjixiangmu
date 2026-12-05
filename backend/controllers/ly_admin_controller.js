/**
 * 姓名：刘悦 | 学号：24002120220
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 功能：后台管理控制器（日记/分类/用户 CRUD、搜索分页、仪表盘统计）
 */
const { lyOk, lyFail } = require('../utils/ly_response');
const {
  lyFindDiaries, lyFindDiaryById, lyCreateDiary, lyUpdateDiary, lyDeleteDiary, lyDiaryStats
} = require('../models/ly_diary_model');
const { lyListCategories, lyCreateCategory, lyUpdateCategory, lyDeleteCategory } = require('../models/ly_category_model');
const { lyListUsers, lyUpdateUser, lyDeleteUser, lyFindUserById } = require('../models/ly_user_model');

/**
 * 校验日记提交参数
 */
function lyCheckDiaryBody(lyBody) {
  const { title = '', summary = '', content = '', categoryId = 0, cover = '' } = lyBody;
  if (!String(title).trim()) return '标题不能为空';
  if (!String(content).trim()) return '正文不能为空';
  if (!Number(categoryId)) return '请选择分类';
  if (String(title).length > 100) return '标题过长';
  return '';
}

/* ---------------- 日记管理 ---------------- */

/**
 * 后台日记列表：包含草稿，支持搜索与分页
 */
async function lyAdminDiaryList(req, res, next) {
  try {
    const lyPage = Math.max(1, Number(req.query.page) || 1);
    const lyPageSize = Math.min(50, Math.max(1, Number(req.query.pageSize) || 8));
    const { lyTotal, lyRows } = await lyFindDiaries({
      page: lyPage,
      pageSize: lyPageSize,
      categoryId: Number(req.query.categoryId) || 0,
      keyword: String(req.query.keyword || '').trim(),
      status: null
    });
    lyOk(res, { list: lyRows, total: lyTotal, page: lyPage, pageSize: lyPageSize, totalPages: Math.ceil(lyTotal / lyPageSize) });
  } catch (lyErr) {
    next(lyErr);
  }
}

/**
 * 后台新增日记
 */
async function lyAdminDiaryCreate(req, res, next) {
  try {
    const lyMsg = lyCheckDiaryBody(req.body);
    if (lyMsg) return lyFail(res, lyMsg, 1201);
    const lyId = await lyCreateDiary({
      title: String(req.body.title).trim(),
      summary: String(req.body.summary || '').trim(),
      content: String(req.body.content).trim(),
      cover: String(req.body.cover || 'images/ly_feed_harbour.jpg').trim(),
      authorId: Number(req.body.authorId) || req.lyUser.id,
      categoryId: Number(req.body.categoryId),
      status: Number(req.body.status) === 0 ? 0 : 1
    });
    lyOk(res, { id: lyId }, '新增成功');
  } catch (lyErr) {
    next(lyErr);
  }
}

/**
 * 后台修改日记
 */
async function lyAdminDiaryUpdate(req, res, next) {
  try {
    const lyId = Number(req.params.id);
    if (!lyId) return lyFail(res, 'id 参数不合法', 1101);
    if (!(await lyFindDiaryById(lyId))) return lyFail(res, '日记不存在', 404, 404);
    const lyMsg = lyCheckDiaryBody(req.body);
    if (lyMsg) return lyFail(res, lyMsg, 1201);
    await lyUpdateDiary(lyId, {
      title: String(req.body.title).trim(),
      summary: String(req.body.summary || '').trim(),
      content: String(req.body.content).trim(),
      cover: String(req.body.cover || '').trim(),
      categoryId: Number(req.body.categoryId),
      status: Number(req.body.status) === 0 ? 0 : 1
    });
    lyOk(res, null, '修改成功');
  } catch (lyErr) {
    next(lyErr);
  }
}

/**
 * 后台删除日记
 */
async function lyAdminDiaryDelete(req, res, next) {
  try {
    const lyId = Number(req.params.id);
    const lyRows = await lyDeleteDiary(lyId);
    if (!lyRows) return lyFail(res, '日记不存在', 404, 404);
    lyOk(res, null, '删除成功');
  } catch (lyErr) {
    next(lyErr);
  }
}

/* ---------------- 分类管理 ---------------- */

/**
 * 后台分类列表
 */
async function lyAdminCategoryList(req, res, next) {
  try {
    lyOk(res, await lyListCategories());
  } catch (lyErr) {
    next(lyErr);
  }
}

/**
 * 校验分类参数
 */
function lyCheckCategoryBody(lyBody) {
  if (!String(lyBody.name || '').trim()) return '分类名称不能为空';
  if (!/^[a-z0-9_-]{2,30}$/.test(String(lyBody.slug || ''))) return '标识需为 2-30 位小写字母、数字或下划线';
  return '';
}

/**
 * 后台新增分类
 */
async function lyAdminCategoryCreate(req, res, next) {
  try {
    const lyMsg = lyCheckCategoryBody(req.body);
    if (lyMsg) return lyFail(res, lyMsg, 1202);
    const lyId = await lyCreateCategory({
      name: String(req.body.name).trim(),
      slug: String(req.body.slug).trim(),
      sort: Number(req.body.sort) || 0
    });
    lyOk(res, { id: lyId }, '新增成功');
  } catch (lyErr) {
    next(lyErr);
  }
}

/**
 * 后台修改分类
 */
async function lyAdminCategoryUpdate(req, res, next) {
  try {
    const lyMsg = lyCheckCategoryBody(req.body);
    if (lyMsg) return lyFail(res, lyMsg, 1202);
    const lyRows = await lyUpdateCategory(Number(req.params.id), {
      name: String(req.body.name).trim(),
      slug: String(req.body.slug).trim(),
      sort: Number(req.body.sort) || 0
    });
    if (!lyRows) return lyFail(res, '分类不存在', 404, 404);
    lyOk(res, null, '修改成功');
  } catch (lyErr) {
    next(lyErr);
  }
}

/**
 * 后台删除分类：存在日记时禁止删除
 */
async function lyAdminCategoryDelete(req, res, next) {
  try {
    const lyId = Number(req.params.id);
    const [lyUsed] = await require('../config/ly_db').lyPool.query(
      'SELECT COUNT(*) AS lyCount FROM ly_diary WHERE ly_category_id = ?', [lyId]
    );
    if (lyUsed[0].lyCount > 0) return lyFail(res, '该分类下仍有日记，无法删除', 1203);
    const lyRows = await lyDeleteCategory(lyId);
    if (!lyRows) return lyFail(res, '分类不存在', 404, 404);
    lyOk(res, null, '删除成功');
  } catch (lyErr) {
    next(lyErr);
  }
}

/* ---------------- 用户管理 ---------------- */

/**
 * 后台用户列表：搜索 + 分页
 */
async function lyAdminUserList(req, res, next) {
  try {
    const lyPage = Math.max(1, Number(req.query.page) || 1);
    const lyPageSize = Math.min(50, Math.max(1, Number(req.query.pageSize) || 8));
    const { lyTotal, lyRows } = await lyListUsers({
      page: lyPage, pageSize: lyPageSize, keyword: String(req.query.keyword || '').trim()
    });
    lyOk(res, { list: lyRows, total: lyTotal, page: lyPage, pageSize: lyPageSize, totalPages: Math.ceil(lyTotal / lyPageSize) });
  } catch (lyErr) {
    next(lyErr);
  }
}

/**
 * 后台修改用户（昵称、角色、状态）
 */
async function lyAdminUserUpdate(req, res, next) {
  try {
    const lyId = Number(req.params.id);
    if (!(await lyFindUserById(lyId))) return lyFail(res, '用户不存在', 404, 404);
    const lyRole = req.body.role === 'admin' ? 'admin' : 'user';
    const lyStatus = Number(req.body.status) === 0 ? 0 : 1;
    await lyUpdateUser(lyId, {
      nickname: String(req.body.nickname || '').trim() || '未命名',
      role: lyRole,
      status: lyStatus
    });
    lyOk(res, null, '修改成功');
  } catch (lyErr) {
    next(lyErr);
  }
}

/**
 * 后台删除用户：不能删除自己，且存在日记时禁止删除
 */
async function lyAdminUserDelete(req, res, next) {
  try {
    const lyId = Number(req.params.id);
    if (lyId === req.lyUser.id) return lyFail(res, '不能删除当前登录账号', 1204);
    const [lyUsed] = await require('../config/ly_db').lyPool.query(
      'SELECT COUNT(*) AS lyCount FROM ly_diary WHERE ly_author_id = ?', [lyId]
    );
    if (lyUsed[0].lyCount > 0) return lyFail(res, '该用户仍有日记，无法删除', 1205);
    const lyRows = await lyDeleteUser(lyId);
    if (!lyRows) return lyFail(res, '用户不存在', 404, 404);
    lyOk(res, null, '删除成功');
  } catch (lyErr) {
    next(lyErr);
  }
}

/* ---------------- 仪表盘 ---------------- */

/**
 * 仪表盘数据：日记/分类/用户总量、分类分布、月度趋势
 */
async function lyAdminDashboard(req, res, next) {
  try {
    const lyStats = await lyDiaryStats();
    const [[lyUserCount]] = await require('../config/ly_db').lyPool.query('SELECT COUNT(*) AS lyTotal FROM ly_user');
    const [lyCategoryRows] = await require('../config/ly_db').lyPool.query('SELECT COUNT(*) AS lyTotal FROM ly_category');
    lyOk(res, {
      diary: lyStats.lySummary,
      userTotal: lyUserCount.lyTotal,
      categoryTotal: lyCategoryRows[0].lyTotal,
      byCategory: lyStats.lyByCategory,
      trend: lyStats.lyTrend
    });
  } catch (lyErr) {
    next(lyErr);
  }
}

module.exports = {
  lyAdminDiaryList, lyAdminDiaryCreate, lyAdminDiaryUpdate, lyAdminDiaryDelete,
  lyAdminCategoryList, lyAdminCategoryCreate, lyAdminCategoryUpdate, lyAdminCategoryDelete,
  lyAdminUserList, lyAdminUserUpdate, lyAdminUserDelete, lyAdminDashboard
};
