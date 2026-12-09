/**
 * 姓名：刘悦 | 学号：24002120220
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 功能：统一响应格式工具（code=0 成功，非 0 失败）
 */

/**
 * 成功响应
 * 同时输出 msg 与 message（课程模板使用 message），两者内容一致
 */
function lyOk(res, data = null, msg = '操作成功') {
  res.json({ code: 0, msg, message: msg, data });
}

/**
 * 失败响应
 */
function lyFail(res, msg = '操作失败', code = 1, httpStatus = 200) {
  res.status(httpStatus).json({ code, msg, message: msg, data: null });
}

module.exports = { lyOk, lyFail };
