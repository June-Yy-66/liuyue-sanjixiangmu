/**
 * 姓名：刘悦 | 学号：24002120220
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 功能：日记控制器（列表、详情、搜索、相关推荐）
 */
const { lyOk, lyFail } = require('../utils/ly_response');
const {
  lyFindDiaries, lyFindDiaryById, lyIncreaseViews, lyFindRelated
} = require('../models/ly_diary_model');

/**
 * 列表：支持分页、分类、关键字
 */
async function lyDiaryList(req, res, next) {
  try {
    const lyPage = Math.max(1, Number(req.query.page) || 1);
    const lyPageSize = Math.min(20, Math.max(1, Number(req.query.pageSize) || 6));
    const lyCategoryId = Number(req.query.categoryId) || 0;
    const lyKeyword = String(req.query.keyword || '').trim();
    const { lyTotal, lyRows } = await lyFindDiaries({
      page: lyPage, pageSize: lyPageSize, categoryId: lyCategoryId, keyword: lyKeyword
    });
    lyOk(res, {
      list: lyRows,
      total: lyTotal,
      page: lyPage,
      pageSize: lyPageSize,
      totalPages: Math.ceil(lyTotal / lyPageSize)
    });
  } catch (lyErr) {
    next(lyErr);
  }
}

/**
 * 详情：按 id 查询，浏览量 +1，附带同分类推荐
 */
async function lyDiaryDetail(req, res, next) {
  try {
    const lyId = Number(req.params.id);
    if (!lyId) {
      return lyFail(res, 'id 参数不合法', 1101);
    }
    const lyDiary = await lyFindDiaryById(lyId);
    if (!lyDiary) {
      return lyFail(res, '日记不存在', 404, 404);
    }
    await lyIncreaseViews(lyId);
    lyDiary.ly_views += 1;
    const lyRelated = await lyFindRelated(lyDiary.ly_category_id, lyId, 3);
    lyOk(res, { detail: lyDiary, related: lyRelated });
  } catch (lyErr) {
    next(lyErr);
  }
}

/**
 * 搜索：关键字必填，复用列表逻辑
 */
async function lyDiarySearch(req, res, next) {
  try {
    // 兼容课程示例的 kw 参数，推荐使用 keyword
    const lyKeyword = String(req.query.keyword || req.query.kw || '').trim();
    const lyPage = Math.max(1, Number(req.query.page) || 1);
    const lyPageSize = Math.min(20, Math.max(1, Number(req.query.pageSize) || 6));
    if (!lyKeyword) {
      return lyFail(res, '请输入搜索关键字', 1102);
    }
    const { lyTotal, lyRows } = await lyFindDiaries({
      page: lyPage, pageSize: lyPageSize, keyword: lyKeyword
    });
    lyOk(res, {
      list: lyRows, total: lyTotal, page: lyPage,
      pageSize: lyPageSize, totalPages: Math.ceil(lyTotal / lyPageSize), keyword: lyKeyword
    });
  } catch (lyErr) {
    next(lyErr);
  }
}

module.exports = { lyDiaryList, lyDiaryDetail, lyDiarySearch };
