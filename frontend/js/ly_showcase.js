/*
  姓名：刘悦 | 学号：24002120220
  时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
  功能：作品展示页交互（模块切换、预览框刷新、说明文字与新窗口链接同步）
*/

/**
 * 切换展示页面：更新高亮、预览地址、说明文字和新窗口链接
 */
function ly_switchPage(ly_item) {
  const ly_frame = document.getElementById('lyShowFrame');
  const ly_title = document.getElementById('lyShowTitle');
  const ly_desc = document.getElementById('lyShowDesc');
  const ly_open = document.getElementById('lyShowOpen');

  document.querySelectorAll('.ly_show_item').forEach(function (ly_btn) {
    ly_btn.classList.toggle('ly_show_item_on', ly_btn === ly_item);
  });

  ly_frame.src = ly_item.dataset.src;
  ly_title.textContent = ly_item.dataset.name;
  ly_desc.textContent = ly_item.dataset.desc;
  ly_open.href = ly_item.dataset.src;

  console.log('[iCity] 展示模块切换为：' + ly_item.dataset.name + '（' + ly_item.dataset.src + '）');
}

/**
 * 绑定模块导航的点击事件
 */
function ly_initShowcase() {
  const ly_items = document.querySelectorAll('.ly_show_item');
  ly_items.forEach(function (ly_item) {
    ly_item.addEventListener('click', function () {
      if (ly_item.classList.contains('ly_show_item_on')) {
        return;
      }
      ly_switchPage(ly_item);
    });
  });

  const ly_frame = document.getElementById('lyShowFrame');
  ly_frame.addEventListener('error', function () {
    console.error('[iCity] 预览页面加载失败');
  });

  console.log('[iCity] 作品展示页加载完成，共 ' + ly_items.length + ' 个页面');
}

document.addEventListener('DOMContentLoaded', ly_initShowcase);
