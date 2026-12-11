/*
  姓名：刘悦 | 学号：24002120220
  时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
  功能：「程序设置 / 关于」页交互（返回、完成、图标切换与本地存储、设置项点击反馈）
*/

/**
 * 显示轻提示
 * @param {string} ly_text 提示文案
 */
function ly_aboutToast(ly_text) {
  const ly_toast = document.getElementById('lyAboutToast');
  ly_toast.textContent = ly_text;
  ly_toast.hidden = false;
  clearTimeout(ly_aboutToast.ly_timer);
  ly_aboutToast.ly_timer = setTimeout(function () {
    ly_toast.hidden = true;
  }, 1600);
}

/**
 * 高亮选中的主屏幕图标
 * @param {Element} ly_target 目标图标按钮
 */
function ly_aboutSelectIcon(ly_target) {
  document.querySelectorAll('.ly_about_icon').forEach(function (ly_item) {
    ly_item.classList.toggle('ly_about_icon_on', ly_item === ly_target);
  });
}

/**
 * 恢复上次选择的图标（localStorage）
 */
function ly_aboutRestoreIcon() {
  const ly_saved = localStorage.getItem('ly_about_icon');
  if (!ly_saved) return;
  const ly_target = Array.prototype.find.call(
    document.querySelectorAll('.ly_about_icon'),
    function (ly_item) { return ly_item.dataset.name === ly_saved; }
  );
  if (ly_target) {
    ly_aboutSelectIcon(ly_target);
    console.log('[iCity] 已恢复上次选择的主屏幕图标：' + ly_saved);
  }
}

/**
 * 绑定页头、图标与设置项事件
 */
function ly_aboutInit() {
  // 返回
  document.getElementById('lyAboutBack').addEventListener('click', function () {
    console.log('[iCity] 点击「返回」');
    if (window.history.length > 1) window.history.back();
    else window.location.href = 'index.html';
  });

  // 完成：保存当前图标并回到个人主页
  document.getElementById('lyAboutDone').addEventListener('click', function () {
    const ly_current = document.querySelector('.ly_about_icon_on');
    if (ly_current) localStorage.setItem('ly_about_icon', ly_current.dataset.name);
    ly_aboutToast('设置已保存');
    console.log('[iCity] 点击「完成」，当前图标：' + (ly_current ? ly_current.dataset.name : '默认'));
  });

  // 图标切换
  document.querySelectorAll('.ly_about_icon').forEach(function (ly_item) {
    ly_item.addEventListener('click', function () {
      ly_aboutSelectIcon(ly_item);
      localStorage.setItem('ly_about_icon', ly_item.dataset.name);
      ly_aboutToast('已切换为「' + ly_item.dataset.name + '」图标');
      console.log('[iCity] 切换主屏幕图标：' + ly_item.dataset.name);
    });
  });

  // 设置项点击（本地日志 + 提示；无 data-row 的链接项如后台管理直接跳转）
  document.querySelectorAll('.ly_about_row').forEach(function (ly_row) {
    ly_row.addEventListener('click', function () {
      const ly_name = ly_row.dataset.row;
      if (!ly_name) {
        return;
      }
      console.log('[iCity] 点击设置项：' + ly_name);
      ly_aboutToast(ly_name + ' · 功能开发中');
    });
  });

  ly_aboutRestoreIcon();
  console.log('[iCity] 程序设置页加载完成，图标共 ' + document.querySelectorAll('.ly_about_icon').length + ' 个');
}

document.addEventListener('DOMContentLoaded', ly_aboutInit);
