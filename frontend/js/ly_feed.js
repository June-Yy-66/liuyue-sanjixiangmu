/*
  姓名：刘悦 | 学号：24002120220
  时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
  功能：「随便看看」信息流首页交互（加载日志、点赞切换、图片加载异常输出）
*/

/**
 * 输出信息流首页加载信息到浏览器控制台
 */
function ly_logFeedReady() {
  const ly_posts = document.querySelectorAll('.ly_post');
  console.log('[iCity] 随便看看首页加载完成，动态数量：' + ly_posts.length);
}

/**
 * 绑定点赞按钮，点击后切换点赞状态并同步计数
 */
function ly_initLikeButtons() {
  const ly_likeButtons = document.querySelectorAll('.ly_action_like');
  ly_likeButtons.forEach(function (ly_btn) {
    ly_btn.addEventListener('click', function () {
      const ly_countEl = ly_btn.querySelector('.ly_like_count');
      const ly_isOn = ly_btn.classList.toggle('ly_action_on');
      const ly_count = parseInt(ly_countEl.textContent, 10) || 0;
      ly_countEl.textContent = ly_isOn ? ly_count + 1 : Math.max(ly_count - 1, 0);
      console.log('[iCity] 点赞状态：' + (ly_isOn ? '已点赞' : '已取消'));
    });
  });
}

/**
 * 监听图片加载失败，将错误信息输出到控制台
 */
function ly_initImageErrorLog() {
  const ly_images = document.querySelectorAll('.ly_post_media img, .ly_grid_item img');
  ly_images.forEach(function (ly_img) {
    ly_img.addEventListener('error', function () {
      console.error('[iCity] 图片加载失败：' + ly_img.getAttribute('src'));
    });
  });
}

/**
 * 信息流首页初始化入口
 */
function ly_initFeedPage() {
  ly_logFeedReady();
  ly_initLikeButtons();
  ly_initImageErrorLog();
}

document.addEventListener('DOMContentLoaded', ly_initFeedPage);
