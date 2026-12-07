/*
  姓名：刘悦 | 学号：24002120220
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
  功能：作品展示页交互（版块切换、展示区刷新、说明文字与新窗口链接同步）
*/

/**
 * 切换展示页面：更新高亮、iframe 地址、说明文字和新窗口链接
 * @param {Element} ly_item 被点击的版块按钮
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
 * 页面初始化：绑定版块点击事件，窄屏切换后滚动到展示区
 */
function ly_initShowcase() {
  const ly_items = document.querySelectorAll('.ly_show_item');
  ly_items.forEach(function (ly_item) {
    ly_item.addEventListener('click', function () {
      ly_switchPage(ly_item);
      if (window.innerWidth <= 960) {
        document.querySelector('.ly_show_stage').scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  console.log('[iCity] 作品展示页加载完成，共 ' + ly_items.length + ' 个版块');
}

document.addEventListener('DOMContentLoaded', ly_initShowcase);
