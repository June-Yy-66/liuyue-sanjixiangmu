/**
 * 姓名：刘悦 | 学号：24002120220
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 功能：分类控制器
 */
const { lyOk } = require('../utils/ly_response');
const { lyListCategories } = require('../models/ly_category_model');

/**
 * 前台分类列表（含分类下日记数）
 */
async function lyCategoryList(req, res, next) {
  try {
    lyOk(res, await lyListCategories());
  } catch (lyErr) {
    next(lyErr);
  }
}

module.exports = { lyCategoryList };
