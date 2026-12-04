/*
  姓名：刘悦 | 学号：24002120220
  时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
  功能：iCity 启动页交互逻辑（页面加载日志、入口点击日志）
*/

/**
 * 将脚本加载信息输出到浏览器控制台，便于调试
 */
function ly_logPageReady() {
  console.log('[iCity] 启动页加载完成：icity 我的日记');
}

/**
 * 为「随便看看」入口绑定点击事件，输出点击日志（暂不做页面跳转）
 */
function ly_initPeekEntry() {
  const ly_peekEl = document.querySelector('.ly_peek');
  if (!ly_peekEl) {
    return;
  }
  ly_peekEl.addEventListener('click', function (ly_event) {
    ly_event.preventDefault();
    console.log('[iCity] 点击了「随便看看」入口');
  });
}

/**
 * 为注册、登录按钮绑定点击日志，便于观察跳转行为
 */
function ly_initAuthEntries() {
  const ly_regLink = document.querySelector('.ly_btn_reg');
  const ly_loginLink = document.querySelector('.ly_btn_login');

  if (ly_regLink) {
    ly_regLink.addEventListener('click', function () {
      console.log('[iCity] 前往注册页 register.html');
    });
  }
  if (ly_loginLink) {
    ly_loginLink.addEventListener('click', function () {
      console.log('[iCity] 前往登录页 login.html');
    });
  }
}

/**
 * 启动页初始化入口
 */
function ly_initIndexPage() {
  ly_logPageReady();
  ly_initPeekEntry();
  ly_initAuthEntries();
}

document.addEventListener('DOMContentLoaded', ly_initIndexPage);
