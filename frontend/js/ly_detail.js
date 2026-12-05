/*
  姓名：刘悦 | 学号：24002120220
  时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
  功能：「世界」动态详情页交互（频道切换、接口动态渲染、点赞、跳转个人主页）
*/

/* 当前频道 */
let ly_worldKind = '世界';

/**
 * 相对时间：x秒钟前 / x分钟前 / x小时前 / x天前
 * @param {string} lyValue 时间字符串
 */
function ly_relativeTime(lyValue) {
  const ly_time = new Date(lyValue).getTime();
  if (isNaN(ly_time)) return '';
  const ly_diff = Math.max(0, Math.floor((Date.now() - ly_time) / 1000));
  if (ly_diff < 60) return ly_diff + '秒钟前';
  if (ly_diff < 3600) return Math.floor(ly_diff / 60) + '分钟前';
  if (ly_diff < 86400) return Math.floor(ly_diff / 3600) + '小时前';
  return Math.floor(ly_diff / 86400) + '天前';
}

/**
 * 渲染单条动态
 * @param {object} ly_item 接口返回的日记
 * @param {number} ly_index 序号，0 为纯文字动态，1 为带双图动态
 */
function ly_renderPost(ly_item, ly_index) {
  const ly_text = ly_index === 0 ? ly_item.ly_content : ly_item.ly_summary;
  const ly_hasImgs = ly_index === 1;
  const ly_secondImg = ly_item.ly_cover === 'images/ly_detail_street.jpg'
    ? 'images/ly_detail_bay.jpg'
    : 'images/ly_detail_street.jpg';

  const ly_article = document.createElement('article');
  ly_article.className = 'ly_detail_post';
  ly_article.innerHTML =
    '<header class="ly_detail_post_head">' +
      '<img class="ly_detail_avatar" src="' + lyEscapeHtml(ly_item.ly_cover) + '" alt="' +
        lyEscapeHtml(ly_item.ly_nickname) + '头像">' +
      '<span class="ly_detail_user">' +
        '<strong class="ly_detail_name">' + lyEscapeHtml(ly_item.ly_nickname) + '</strong>' +
        '<em class="ly_detail_handle">@' + lyEscapeHtml(ly_item.ly_username) + '</em>' +
      '</span>' +
    '</header>' +
    (ly_hasImgs
      ? '<div class="ly_detail_imgs">' +
          '<img src="' + lyEscapeHtml(ly_item.ly_cover) + '" alt="动态配图一">' +
          '<img src="' + lyEscapeHtml(ly_secondImg) + '" alt="动态配图二">' +
        '</div>'
      : '') +
    '<p class="ly_detail_text">' + lyEscapeHtml(ly_text) + '</p>' +
    '<footer class="ly_detail_acts">' +
      '<button class="ly_detail_act" type="button" data-act="like">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 20.2 4.8 13a4.5 4.5 0 0 1 6.3-6.4l.9.9.9-.9A4.5 4.5 0 0 1 19.2 13Z"/></svg>' +
      '</button>' +
      '<button class="ly_detail_act" type="button" data-act="comment">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H9l-4 3.4V16H6.5A2.5 2.5 0 0 1 4 13.5Z"/></svg>' +
      '</button>' +
      '<button class="ly_detail_act" type="button" data-act="time">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="8.2"/><path d="M12 7.6V12l3 1.8"/></svg>' +
        '<span>' + ly_relativeTime(ly_item.ly_created_at) + '</span>' +
      '</button>' +
      '<button class="ly_detail_act ly_detail_more" type="button" data-act="more">⋯</button>' +
    '</footer>';

  // 进入个人主页
  const ly_openProfile = function () {
    console.log('[iCity] 打开用户主页：profile.html?id=' + ly_item.ly_id);
    window.location.href = 'profile.html?id=' + ly_item.ly_id;
  };
  ly_article.querySelector('.ly_detail_post_head').addEventListener('click', ly_openProfile);
  ly_article.querySelectorAll('.ly_detail_imgs img').forEach(function (ly_img) {
    ly_img.addEventListener('click', ly_openProfile);
  });

  // 点赞（本地切换）
  const ly_likeBtn = ly_article.querySelector('[data-act="like"]');
  ly_likeBtn.addEventListener('click', function () {
    const ly_on = ly_likeBtn.classList.toggle('ly_detail_act_on');
    console.log('[iCity] ' + (ly_on ? '点赞' : '取消点赞') + '：' + ly_item.ly_title);
  });

  ly_article.querySelector('[data-act="comment"]').addEventListener('click', function () {
    console.log('[iCity] 点击评论：' + ly_item.ly_title);
  });
  ly_article.querySelector('[data-act="more"]').addEventListener('click', function () {
    console.log('[iCity] 点击更多操作：' + ly_item.ly_title);
  });

  return ly_article;
}

/**
 * 加载「世界」动态（接口取最新的 2 条）
 */
async function ly_loadWorld() {
  const ly_feed = document.getElementById('lyDetailFeed');
  ly_feed.innerHTML = '<p class="ly_detail_empty">正在加载动态…</p>';
  try {
    const ly_data = await lyApiGet('/diaries?page=1&pageSize=2');
    // 列表接口不含正文，首条动态额外取详情以展示完整长文
    if (ly_data.list[0]) {
      try {
        const ly_detail = await lyApiGet('/diaries/' + ly_data.list[0].ly_id);
        ly_data.list[0].ly_content = ly_detail.detail.ly_content;
      } catch (lyErr) {
        console.error('[iCity] 首条正文加载失败：' + lyErr.message);
      }
    }
    ly_feed.innerHTML = '';
    ly_data.list.forEach(function (ly_item, ly_index) {
      ly_feed.appendChild(ly_renderPost(ly_item, ly_index));
    });
    console.log('[iCity] 世界动态加载完成，共 ' + ly_data.list.length + ' 条');
  } catch (lyErr) {
    ly_feed.innerHTML = '<p class="ly_detail_empty">动态加载失败，请确认后端服务已启动</p>';
    console.error('[iCity] 世界动态加载失败：' + lyErr.message);
  }
}

/**
 * 切换频道
 * @param {Element} ly_tab 被点击的选项卡
 */
function ly_switchTab(ly_tab) {
  const ly_map = {
    '世界': '世界 · World',
    '朋友': '朋友 · Friends',
    '通知': '通知 · Notifications',
    '喜欢': '喜欢 · Likes'
  };
  ly_worldKind = ly_tab.dataset.kind;
  document.querySelectorAll('.ly_detail_tab').forEach(function (ly_el) {
    ly_el.classList.toggle('ly_detail_tab_on', ly_el === ly_tab);
  });
  document.getElementById('lyDetailBarText').textContent = ly_map[ly_worldKind];
  console.log('[iCity] 切换频道：' + ly_worldKind);

  if (ly_worldKind === '世界') {
    ly_loadWorld();
  } else {
    document.getElementById('lyDetailFeed').innerHTML =
      '<p class="ly_detail_empty">「' + ly_worldKind + '」频道暂无内容</p>';
  }
}

/**
 * 页面初始化
 */
function ly_initDetail() {
  document.getElementById('lyDetailTabs').addEventListener('click', function (ly_event) {
    const ly_tab = ly_event.target.closest('.ly_detail_tab');
    if (ly_tab) ly_switchTab(ly_tab);
  });

  document.querySelector('.ly_detail_bar').addEventListener('click', function () {
    console.log('[iCity] 点击频道筛选栏');
  });

  const ly_chat = document.getElementById('lyDetailChat');
  if (ly_chat) {
    ly_chat.addEventListener('click', function () {
      console.log('[iCity] 点击底部消息入口');
    });
  }

  ly_loadWorld();
  console.log('[iCity] 世界详情页加载完成');
}

document.addEventListener('DOMContentLoaded', ly_initDetail);
