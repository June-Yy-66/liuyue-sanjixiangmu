/*
  姓名：刘悦 | 学号：24002120220
  时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
  功能：「世界」动态详情页交互（频道切换、动态渲染、点赞、跳转个人主页）
  说明：动态文案按参考图 1:1 还原，头像与配图使用本地图片
*/

/* 世界动态数据（按参考图还原） */
const LY_WORLD_POSTS = [
  {
    ly_name: 'aa_ranTuT.',
    ly_handle: 'aa_ranTut',
    ly_time: '4秒钟前',
    ly_avatar: 'images/ly_detail_bay.jpg',
    ly_text: '就像金靖说的 我们土象的门很难打开 但是打开了就可以在里面住很久…土象的爱像一场小雪 待你发觉时已经很厚了 可是很多人等不到就离开了 生性迟钝慢热 一旦动心 便是数年阴雨 土象本来就是很浓的一类人 因为没人能接住她们的表达她们的情绪 所以她们就像蜗牛一样 用淡淡的样子伪装自己 保护壳而已。但是一旦你接住了她们的情绪 你就能清晰的感受她们的强烈 所以像我这种土象摩羯即内耗又敏感真的好累.',
    ly_imgs: []
  },
  {
    ly_name: 'yezihui2018',
    ly_handle: 'yezihui2018',
    ly_time: '8秒钟前',
    ly_avatar: 'images/ly_detail_street.jpg',
    ly_text: '第一次自己去医院看病 做了很久的心理斗争 希望没事',
    ly_imgs: ['images/ly_detail_street.jpg', 'images/ly_detail_bay.jpg']
  }
];

/* 当前频道 */
let ly_worldKind = '世界';

/**
 * 渲染单条动态
 * @param {object} ly_item 动态数据
 */
function ly_renderPost(ly_item) {
  const ly_article = document.createElement('article');
  ly_article.className = 'ly_detail_post';
  ly_article.innerHTML =
    '<header class="ly_detail_post_head">' +
      '<img class="ly_detail_avatar" src="' + ly_item.ly_avatar + '" alt="' +
        ly_item.ly_name + '头像">' +
      '<span class="ly_detail_user">' +
        '<strong class="ly_detail_name">' + ly_item.ly_name + '</strong>' +
        '<em class="ly_detail_handle">@' + ly_item.ly_handle + '</em>' +
      '</span>' +
    '</header>' +
    (ly_item.ly_imgs.length
      ? '<div class="ly_detail_imgs">' + ly_item.ly_imgs.map(function (ly_src, ly_i) {
          return '<img src="' + ly_src + '" alt="动态配图' + (ly_i + 1) + '">';
        }).join('') + '</div>'
      : '') +
    '<p class="ly_detail_text">' + ly_item.ly_text + '</p>' +
    '<footer class="ly_detail_acts">' +
      '<button class="ly_detail_act" type="button" data-act="like">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 20.2 4.8 13a4.5 4.5 0 0 1 6.3-6.4l.9.9.9-.9A4.5 4.5 0 0 1 19.2 13Z"/></svg>' +
      '</button>' +
      '<button class="ly_detail_act" type="button" data-act="comment">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H9l-4 3.4V16H6.5A2.5 2.5 0 0 1 4 13.5Z"/></svg>' +
      '</button>' +
      '<button class="ly_detail_act" type="button" data-act="time">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="8.2"/><path d="M12 7.6V12l3 1.8"/></svg>' +
        '<span>' + ly_item.ly_time + '</span>' +
      '</button>' +
      '<button class="ly_detail_act ly_detail_more" type="button" data-act="more">⋯</button>' +
    '</footer>';

  // 进入个人主页
  const ly_openProfile = function () {
    console.log('[iCity] 打开用户主页：' + ly_item.ly_name);
    window.location.href = 'profile.html?id=2';
  };
  ly_article.querySelector('.ly_detail_post_head').addEventListener('click', ly_openProfile);
  ly_article.querySelectorAll('.ly_detail_imgs img').forEach(function (ly_img) {
    ly_img.addEventListener('click', ly_openProfile);
  });

  // 点赞（本地切换）
  const ly_likeBtn = ly_article.querySelector('[data-act="like"]');
  ly_likeBtn.addEventListener('click', function () {
    const ly_on = ly_likeBtn.classList.toggle('ly_detail_act_on');
    console.log('[iCity] ' + (ly_on ? '点赞' : '取消点赞') + '：' + ly_item.ly_name + ' 的动态');
  });

  ly_article.querySelector('[data-act="comment"]').addEventListener('click', function () {
    console.log('[iCity] 点击评论：' + ly_item.ly_name + ' 的动态');
  });
  ly_article.querySelector('[data-act="more"]').addEventListener('click', function () {
    console.log('[iCity] 点击更多操作：' + ly_item.ly_name + ' 的动态');
  });

  return ly_article;
}

/**
 * 渲染「世界」动态列表
 */
function ly_loadWorld() {
  const ly_feed = document.getElementById('lyDetailFeed');
  ly_feed.innerHTML = '';
  LY_WORLD_POSTS.forEach(function (ly_item) {
    ly_feed.appendChild(ly_renderPost(ly_item));
  });
  console.log('[iCity] 世界动态渲染完成，共 ' + LY_WORLD_POSTS.length + ' 条');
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
      console.log('[iCity] 打开 AI 客服小i');
      window.location.href = 'chat.html';
    });
  }

  ly_loadWorld();
  console.log('[iCity] 世界详情页加载完成');
}

document.addEventListener('DOMContentLoaded', ly_initDetail);
