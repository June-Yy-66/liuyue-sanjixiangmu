/*
  姓名：刘悦 | 学号：24002120220
  时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
  功能：「随便看看」列表页交互（标题旁下拉分类筛选、卡片渲染、分页、点赞）
*/

/* 分类配置 */
const ly_categories = [
  { key: 'all', label: '全部' },
  { key: 'city', label: '城市' },
  { key: 'island', label: '海岛' },
  { key: 'nature', label: '自然' },
  { key: 'life', label: '生活' }
];

/* 列表数据（配图均为本地图片，不使用网络资源） */
const ly_posts = [
  { ly_id: 1, ly_title: '维港夜色', ly_desc: '海风把霓虹吹皱，天星小轮慢慢靠岸。', ly_category: 'city', ly_image: 'images/ly_feed_harbour.jpg', ly_date: '12-01', ly_likes: 36, ly_author: '六月雨', ly_handle: '@xiaoxiaoliuyue' },
  { ly_id: 2, ly_title: '海棠湾的黄昏', ly_desc: '泳池把天空完整地复制了一遍。', ly_category: 'island', ly_image: 'images/ly_feed_beach.jpg', ly_date: '12-02', ly_likes: 128, ly_author: '阿岛', ly_handle: '@adao_island' },
  { ly_id: 3, ly_title: '中环的雨', ly_desc: '下班的人撑着伞，从玻璃幕墙下走过。', ly_category: 'city', ly_image: 'images/ly_feed_harbour.jpg', ly_date: '12-02', ly_likes: 54, ly_author: '六月雨', ly_handle: '@xiaoxiaoliuyue' },
  { ly_id: 4, ly_title: '椰林小径', ly_desc: '傍晚六点，影子被拉得很长。', ly_category: 'nature', ly_image: 'images/ly_feed_beach.jpg', ly_date: '11-30', ly_likes: 87, ly_author: '林间', ly_handle: '@linjian_photo' },
  { ly_id: 5, ly_title: '一杯冰饮的下午', ly_desc: '什么都不做，只是坐着看海。', ly_category: 'life', ly_image: 'images/ly_feed_beach.jpg', ly_date: '11-30', ly_likes: 42, ly_author: '小满', ly_handle: '@xiaoman_days' },
  { ly_id: 6, ly_title: '太平山顶', ly_desc: '整座城市在脚下亮起来的样子。', ly_category: 'city', ly_image: 'images/ly_feed_harbour.jpg', ly_date: '11-29', ly_likes: 201, ly_author: '六月雨', ly_handle: '@xiaoxiaoliuyue' },
  { ly_id: 7, ly_title: '潮水退去之后', ly_desc: '沙滩上留下细细的波纹。', ly_category: 'nature', ly_image: 'images/ly_feed_beach.jpg', ly_date: '11-28', ly_likes: 66, ly_author: '林间', ly_handle: '@linjian_photo' },
  { ly_id: 8, ly_title: '离岛慢船', ly_desc: '船开得很慢，海很蓝。', ly_category: 'island', ly_image: 'images/ly_feed_harbour.jpg', ly_date: '11-27', ly_likes: 73, ly_author: '阿岛', ly_handle: '@adao_island' },
  { ly_id: 9, ly_title: '周末散步', ly_desc: '沿着海边一直走到没有路灯的地方。', ly_category: 'life', ly_image: 'images/ly_feed_beach.jpg', ly_date: '11-26', ly_likes: 31, ly_author: '小满', ly_handle: '@xiaoman_days' },
  { ly_id: 10, ly_title: '叮叮车经过', ly_desc: '木门开合的一瞬间，像旧电影。', ly_category: 'city', ly_image: 'images/ly_feed_harbour.jpg', ly_date: '11-25', ly_likes: 95, ly_author: '六月雨', ly_handle: '@xiaoxiaoliuyue' },
  { ly_id: 11, ly_title: '岛上的一整天', ly_desc: '只带了一本书和一副耳机。', ly_category: 'island', ly_image: 'images/ly_feed_beach.jpg', ly_date: '11-24', ly_likes: 118, ly_author: '阿岛', ly_handle: '@adao_island' },
  { ly_id: 12, ly_title: '云和海的分界线', ly_desc: '分不清哪里是天空，哪里是水。', ly_category: 'nature', ly_image: 'images/ly_feed_harbour.jpg', ly_date: '11-23', ly_likes: 59, ly_author: '林间', ly_handle: '@linjian_photo' }
];

/* 每页条数 */
const ly_pageSize = 3;

/* 页面状态 */
const ly_state = { ly_category: 'all', ly_page: 1 };

/**
 * 获取当前分类下的数据列表
 */
function ly_getFilteredPosts() {
  if (ly_state.ly_category === 'all') {
    return ly_posts;
  }
  return ly_posts.filter(function (ly_item) {
    return ly_item.ly_category === ly_state.ly_category;
  });
}

/**
 * 获取某分类的中文名称
 */
function ly_getCategoryLabel(ly_key) {
  const ly_hit = ly_categories.find(function (ly_item) {
    return ly_item.key === ly_key;
  });
  return ly_hit ? ly_hit.label : '';
}

/**
 * 渲染下拉菜单中的分类项
 */
function ly_renderDropdown() {
  const ly_menu = document.getElementById('lyDropdown');
  ly_menu.innerHTML = '';
  ly_categories.forEach(function (ly_cat) {
    const ly_item = document.createElement('button');
    ly_item.type = 'button';
    ly_item.className = 'ly_drop_item' + (ly_state.ly_category === ly_cat.key ? ' ly_drop_item_on' : '');
    ly_item.innerHTML = '<span>' + ly_cat.label + '</span>' +
      (ly_state.ly_category === ly_cat.key ? '<span class="ly_drop_check">✓</span>' : '');
    ly_item.addEventListener('click', function () {
      ly_selectCategory(ly_cat.key);
    });
    ly_menu.appendChild(ly_item);
  });
}

/**
 * 打开或收起分类下拉菜单
 */
function ly_toggleDropdown(ly_open) {
  const ly_menu = document.getElementById('lyDropdown');
  const ly_toggle = document.getElementById('lyDropToggle');
  const ly_willOpen = typeof ly_open === 'boolean' ? ly_open : ly_menu.hidden;
  ly_menu.hidden = !ly_willOpen;
  ly_toggle.classList.toggle('ly_drop_on', ly_willOpen);
  if (ly_willOpen) {
    console.log('[iCity] 打开分类下拉菜单');
  }
}

/**
 * 选择分类，重置到第一页并重新渲染
 */
function ly_selectCategory(ly_key) {
  ly_state.ly_category = ly_key;
  ly_state.ly_page = 1;
  ly_toggleDropdown(false);
  ly_renderDropdown();
  ly_renderCards();
  ly_renderPager();
  console.log('[iCity] 选择分类：' + ly_getCategoryLabel(ly_key));
}

/**
 * 渲染当前页的卡片列表
 */
function ly_renderCards() {
  const ly_listEl = document.getElementById('lyCardList');
  const ly_data = ly_getFilteredPosts();
  const ly_start = (ly_state.ly_page - 1) * ly_pageSize;
  const ly_current = ly_data.slice(ly_start, ly_start + ly_pageSize);

  ly_listEl.innerHTML = '';

  if (ly_current.length === 0) {
    ly_listEl.innerHTML = '<p class="ly_empty">该分类下暂时没有内容</p>';
    console.error('[iCity] 分类「' + ly_getCategoryLabel(ly_state.ly_category) + '」暂无数据');
    return;
  }

  ly_current.forEach(function (ly_item) {
    const ly_card = document.createElement('article');
    ly_card.className = 'ly_card';
    ly_card.innerHTML =
      '<div class="ly_card_author">' +
        '<span class="ly_card_avatar" aria-hidden="true">' +
          '<svg viewBox="0 0 48 48" fill="none">' +
            '<circle cx="24" cy="19" r="8" fill="#c4c4c4"/>' +
            '<path d="M8 48c1.6-10 8-15 16-15s14.4 5 16 15Z" fill="#c4c4c4"/>' +
          '</svg>' +
        '</span>' +
        '<span class="ly_card_user">' +
          '<strong class="ly_card_name">' + ly_item.ly_author + '</strong>' +
          '<em class="ly_card_handle">' + ly_item.ly_handle + '</em>' +
        '</span>' +
        '<span class="ly_card_date">' + ly_item.ly_date + '</span>' +
      '</div>' +
      '<div class="ly_card_media"><img src="' + ly_item.ly_image + '" alt="' + ly_item.ly_title + '" loading="lazy"></div>' +
      '<div class="ly_card_body">' +
        '<h2 class="ly_card_title">' + ly_item.ly_title + '</h2>' +
        '<p class="ly_card_desc">' + ly_item.ly_desc + '</p>' +
        '<div class="ly_card_meta">' +
          '<span class="ly_card_tag">' + ly_getCategoryLabel(ly_item.ly_category) + '</span>' +
          '<button class="ly_card_like" type="button" aria-label="点赞">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">' +
              '<path d="M12 20.2 4.8 13a4.5 4.5 0 0 1 6.3-6.4l.9.9.9-.9A4.5 4.5 0 0 1 19.2 13Z"/>' +
            '</svg>' +
            '<span>' + ly_item.ly_likes + '</span>' +
          '</button>' +
        '</div>' +
      '</div>';

    const ly_likeBtn = ly_card.querySelector('.ly_card_like');
    ly_likeBtn.addEventListener('click', function (ly_event) {
      ly_event.stopPropagation();
      const ly_isOn = ly_likeBtn.classList.toggle('ly_card_liked');
      const ly_numEl = ly_likeBtn.querySelector('span');
      const ly_num = parseInt(ly_numEl.textContent, 10) || 0;
      ly_numEl.textContent = ly_isOn ? ly_num + 1 : Math.max(ly_num - 1, 0);
      console.log('[iCity] 《' + ly_item.ly_title + '》点赞：' + (ly_isOn ? '已点赞' : '已取消'));
    });

    const ly_img = ly_card.querySelector('img');
    ly_img.addEventListener('error', function () {
      console.error('[iCity] 图片加载失败：' + ly_item.ly_image);
    });

    // 点击卡片进入详情页，通过 URL 传递 id
    ly_card.addEventListener('click', function () {
      console.log('[iCity] 打开详情：detail.html?id=' + ly_item.ly_id);
      window.location.href = 'detail.html?id=' + ly_item.ly_id;
    });
    ly_card.style.cursor = 'pointer';

    ly_listEl.appendChild(ly_card);
  });

  console.log('[iCity] 第 ' + ly_state.ly_page + ' 页渲染完成，本页 ' + ly_current.length + ' 条');
}

/**
 * 渲染分页控件
 */
function ly_renderPager() {
  const ly_pagerEl = document.getElementById('lyPager');
  const ly_total = ly_getFilteredPosts().length;
  const ly_pages = Math.max(Math.ceil(ly_total / ly_pageSize), 1);

  ly_pagerEl.innerHTML = '';

  const ly_prev = document.createElement('button');
  ly_prev.type = 'button';
  ly_prev.className = 'ly_pager_item';
  ly_prev.textContent = '‹';
  ly_prev.disabled = ly_state.ly_page === 1;
  ly_prev.addEventListener('click', function () {
    ly_goPage(ly_state.ly_page - 1);
  });
  ly_pagerEl.appendChild(ly_prev);

  for (let ly_i = 1; ly_i <= ly_pages; ly_i++) {
    const ly_btn = document.createElement('button');
    ly_btn.type = 'button';
    ly_btn.className = 'ly_pager_item' + (ly_i === ly_state.ly_page ? ' ly_pager_on' : '');
    ly_btn.textContent = ly_i;
    ly_btn.addEventListener('click', function () {
      ly_goPage(ly_i);
    });
    ly_pagerEl.appendChild(ly_btn);
  }

  const ly_next = document.createElement('button');
  ly_next.type = 'button';
  ly_next.className = 'ly_pager_item';
  ly_next.textContent = '›';
  ly_next.disabled = ly_state.ly_page === ly_pages;
  ly_next.addEventListener('click', function () {
    ly_goPage(ly_state.ly_page + 1);
  });
  ly_pagerEl.appendChild(ly_next);
}

/**
 * 跳转到指定页码并重新渲染
 */
function ly_goPage(ly_page) {
  const ly_pages = Math.max(Math.ceil(ly_getFilteredPosts().length / ly_pageSize), 1);
  if (ly_page < 1 || ly_page > ly_pages || ly_page === ly_state.ly_page) {
    return;
  }
  ly_state.ly_page = ly_page;
  console.log('[iCity] 翻到第 ' + ly_page + ' 页 / 共 ' + ly_pages + ' 页');
  ly_renderCards();
  ly_renderPager();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * 列表页初始化入口
 */
function ly_initListPage() {
  ly_renderDropdown();
  ly_renderCards();
  ly_renderPager();

  document.getElementById('lyDropToggle').addEventListener('click', function (ly_event) {
    ly_event.stopPropagation();
    ly_toggleDropdown();
  });

  document.addEventListener('click', function () {
    ly_toggleDropdown(false);
  });

  document.addEventListener('keydown', function (ly_event) {
    if (ly_event.key === 'Escape') {
      ly_toggleDropdown(false);
    }
  });

  console.log('[iCity] 列表页初始化完成，共 ' + ly_posts.length + ' 条数据');
}

document.addEventListener('DOMContentLoaded', ly_initListPage);
