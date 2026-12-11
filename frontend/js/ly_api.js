/*
  姓名：刘悦 | 学号：24002120220
  时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
  功能：前端接口请求与登录态工具（fetch 封装、token 存取、登录态判断）
*/

/* 公网后端地址：cloudflared 临时隧道，重启隧道后需同步更新此处 */
const LY_PUBLIC_API = 'https://cardiovascular-decided-hispanic-poker.trycloudflare.com/api';

/* 接口根地址：后端同源部署时用 /api；静态托管时用公网后端，未配置则回退本机 8220 */
const LY_IS_STATIC_PAGES = /\.github\.io$/i.test(window.location.hostname);
const LY_API_BASE = (window.location.protocol === 'file:' || LY_IS_STATIC_PAGES)
  ? (LY_PUBLIC_API || 'http://localhost:8220/api')
  : '/api';

/**
 * 统一处理 401：清除登录态并跳转登录页（登录页自身除外）
 */
function lyHandleUnauthorized() {
  lyClearLogin();
  const ly_page = window.location.pathname.split('/').pop() || 'index.html';
  if (ly_page === 'login.html') {
    return;
  }
  const ly_back = encodeURIComponent(ly_page + window.location.search);
  console.error('[iCity] 登录已失效，跳转登录页');
  window.location.href = 'login.html?redirect=' + ly_back;
}

/**
 * 统一 GET 请求，返回后端 data 字段；失败时抛出错误
 * @param {string} ly_path 接口路径（不含 /api）
 */
async function lyApiGet(ly_path) {
  const ly_token = lyGetToken();
  const ly_res = await fetch(LY_API_BASE + ly_path, {
    headers: ly_token ? { Authorization: 'Bearer ' + ly_token } : {}
  });
  const ly_json = await ly_res.json();
  console.log('[iCity][API] GET ' + ly_path, ly_json);
  if (ly_res.status === 401 || ly_json.code === 401) {
    lyHandleUnauthorized();
    throw new Error(ly_json.msg || '登录已失效，请重新登录');
  }
  if (ly_json.code !== 0) {
    console.error('[iCity][API] 请求失败：' + ly_json.msg);
    throw new Error(ly_json.msg);
  }
  return ly_json.data;
}

/**
 * 统一 POST/PUT/DELETE 请求，自动携带 token
 * @param {string} ly_path 接口路径
 * @param {object} ly_body 请求体
 * @param {string} ly_method 请求方法
 */
async function lyApiSend(ly_path, ly_body, ly_method) {
  const ly_token = lyGetToken();
  const ly_res = await fetch(LY_API_BASE + ly_path, {
    method: ly_method || 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(ly_token ? { Authorization: 'Bearer ' + ly_token } : {})
    },
    body: ly_body ? JSON.stringify(ly_body) : undefined
  });
  const ly_json = await ly_res.json();
  console.log('[iCity][API] ' + (ly_method || 'POST') + ' ' + ly_path, ly_json);
  if (ly_res.status === 401 || ly_json.code === 401) {
    lyHandleUnauthorized();
    throw new Error(ly_json.msg || '登录已失效，请重新登录');
  }
  if (ly_json.code !== 0) {
    console.error('[iCity][API] 请求失败：' + ly_json.msg + '（code=' + ly_json.code + '）');
    throw new Error(ly_json.msg);
  }
  return ly_json.data;
}

/**
 * 读取本地保存的 token
 */
function lyGetToken() {
  return localStorage.getItem('ly_token') || '';
}

/**
 * 保存登录态（token + 用户信息）
 */
function lySaveLogin(lyToken, lyUser) {
  localStorage.setItem('ly_token', lyToken);
  localStorage.setItem('ly_user', JSON.stringify(lyUser));
  console.log('[iCity] 登录态已保存：' + lyUser.nickname + '（' + lyUser.role + '）');
}

/**
 * 读取当前登录用户，未登录返回 null
 */
function lyGetUser() {
  try {
    return JSON.parse(localStorage.getItem('ly_user') || 'null');
  } catch (lyErr) {
    console.error('[iCity] 登录信息解析失败', lyErr);
    return null;
  }
}

/**
 * 清除本地保存的登录态
 */
function lyClearLogin() {
  localStorage.removeItem('ly_token');
  localStorage.removeItem('ly_user');
}

/**
 * 携带 token 校验登录态，返回当前用户；无效时自动清除本地登录态
 */
async function lyFetchMe() {
  if (!lyGetToken()) {
    return null;
  }
  try {
    return await lyApiGet('/users/me');
  } catch (lyErr) {
    console.error('[iCity] 登录态校验失败：' + lyErr.message);
    lyClearLogin();
    return null;
  }
}

/**
 * 退出登录
 */
function lyLogout() {
  lyClearLogin();
  console.log('[iCity] 已退出登录');
  window.location.href = 'login.html';
}

/**
 * HTML 转义，防止内容中的标签破坏页面
 */
function lyEscapeHtml(lyText) {
  return String(lyText == null ? '' : lyText)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/**
 * 时间格式化为 MM-DD
 */
function lyFormatDate(lyValue) {
  const lyDate = new Date(lyValue);
  if (isNaN(lyDate.getTime())) return '';
  const lyPad = function (lyNum) { return String(lyNum).padStart(2, '0'); };
  return lyPad(lyDate.getMonth() + 1) + '-' + lyPad(lyDate.getDate());
}
