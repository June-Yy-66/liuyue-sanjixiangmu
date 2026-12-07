/*
  姓名：刘悦 | 学号：24002120220
  时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
  功能：「随便看看」列表页交互（接口取数、分类下拉筛选、卡片渲染、服务端分页）
*/

/* 页面状态 */
const ly_listState = {
  ly_categoryId: 0,
  ly_page: 1,
  ly_pageSize: 3,
  ly_totalPages: 1,
  ly_categories: []
};

/**
 * 渲染下拉菜单中的分类项（全部 + 接口返回的分类）
 */
function ly_renderDropdown() {
  const ly_menu = document.getElementById('lyDropdown');
  const ly_items = [{ ly_id: 0, ly_name: '全部' }].concat(ly_listState.ly_categories);
  ly_menu.innerHTML = '';
  ly_items.forEach(function (ly_cat) {
    const ly_btn = document.createElement('button');
    ly_btn.type = 'button';
    ly_btn.className = 'ly_drop_item' + (ly_listState.ly_categoryId === ly_cat.ly_id ? ' ly_drop_item_on' : '');
    ly_btn.innerHTML = '<span>' + lyEscapeHtml(ly_cat.ly_name) + '</span>' +
      (ly_listState.ly_categoryId === ly_cat.ly_id ? '<span class="ly_drop_check">✓</span>' : '');
    ly_btn.addEventListener('click', function () {
      ly_selectCategory(ly_cat);
    });
    ly_menu.appendChild(ly_btn);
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
}

/**
 * 选择分类：重置页码并重新请求列表
 */
function ly_selectCategory(ly_cat) {
  ly_listState.ly_categoryId = ly_cat.ly_id;
  ly_listState.ly_page = 1;
  ly_toggleDropdown(false);
  ly_renderDropdown();
  ly_loadList();
  console.log('[iCity] 选择分类：' + ly_cat.ly_name);
}

/**
 * 请求接口并渲染卡片与分页
 */
async function ly_loadList() {
  const ly_listEl = document.getElementById('lyCardList');
  ly_listEl.innerHTML = '<p class="ly_empty">加载中…</p>';
  try {
    const ly_query = '?page=' + ly_listState.ly_page + '&pageSize=' + ly_listState.ly_pageSize +
      (ly_listState.ly_categoryId ? '&categoryId=' + ly_listState.ly_categoryId : '');
    const ly_data = await lyApiGet('/diaries' + ly_query);
    ly_listState.ly_totalPages = Math.max(ly_data.totalPages, 1);
    ly_renderCards(ly_data.list);
    ly_renderPager();
    console.log('[iCity] 列表加载完成：第 ' + ly_data.page + ' 页，共 ' + ly_data.total + ' 条');
  } catch (lyErr) {
    ly_listEl.innerHTML = '<p class="ly_empty">列表加载失败，请确认后端服务已启动</p>';
    console.error('[iCity] 列表加载失败：' + lyErr.message);
  }
}

/**
 * 渲染卡片列表
 * @param {Array} ly_rows 接口返回的日记数组
 */
function ly_renderCards(ly_rows) {
  const ly_listEl = document.getElementById('lyCardList');
  ly_listEl.innerHTML = '';
  if (!ly_rows.length) {
    ly_listEl.innerHTML = '<p class="ly_empty">该分类下暂时没有内容</p>';
    return;
  }

  /* 九宫格配图池（全部为本地图片） */
  const ly_gridPool = [
    'images/ly_home_bay.jpg',
    'images/ly_detail_street.jpg',
    'images/ly_detail_bay.jpg',
    'images/ly_feed_beach.jpg',
    'images/ly_feed_harbour.jpg'
  ];

  ly_rows.forEach(function (ly_item, ly_idx) {
    const ly_card = document.createElement('article');
    ly_card.className = 'ly_card';
    const ly_avatar = ly_item.ly_avatar
      ? '<img src="' + lyEscapeHtml(ly_item.ly_avatar) + '" alt="头像">'
      : '<svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="19" r="8" fill="#c4c4c4"/><path d="M8 48c1.6-10 8-15 16-15s14.4 5 16 15Z" fill="#c4c4c4"/></svg>';

    /* 第二条卡片使用九宫格配图 */
    const ly_isGrid = ly_idx === 1;
    let ly_media;
    if (ly_isGrid) {
      const ly_imgs = [];
      for (let ly_i = 0; ly_i < 9; ly_i++) {
        ly_imgs.push(ly_i === 0 ? ly_item.ly_cover : ly_gridPool[(ly_i - 1) % ly_gridPool.length]);
      }
      ly_media = '<div class="ly_card_grid">' + ly_imgs.map(function (ly_src, ly_i) {
        return '<img src="' + lyEscapeHtml(ly_src) + '" alt="' + lyEscapeHtml(ly_item.ly_title) +
          '配图' + (ly_i + 1) + '" loading="lazy">';
      }).join('') + '</div>';
    } else {
      ly_media = '<div class="ly_card_media"><img src="' + lyEscapeHtml(ly_item.ly_cover) + '" alt="' +
        lyEscapeHtml(ly_item.ly_title) + '" loading="lazy"></div>';
    }

    ly_card.innerHTML =
      '<div class="ly_card_author">' +
        '<span class="ly_card_avatar" aria-hidden="true">' + ly_avatar + '</span>' +
        '<span class="ly_card_user">' +
          '<strong class="ly_card_name">' + lyEscapeHtml(ly_item.ly_nickname) + '</strong>' +
          '<em class="ly_card_handle">@' + lyEscapeHtml(ly_item.ly_username) + '</em>' +
        '</span>' +
        '<span class="ly_card_date">' + lyFormatDate(ly_item.ly_created_at) + '</span>' +
      '</div>' +
      ly_media +
      '<div class="ly_card_body">' +
        '<h2 class="ly_card_title">' + lyEscapeHtml(ly_item.ly_title) + '</h2>' +
        '<p class="ly_card_desc">' + lyEscapeHtml(ly_item.ly_summary) + '</p>' +
        '<div class="ly_card_meta">' +
          '<span class="ly_card_tag">' + lyEscapeHtml(ly_item.ly_category_name) + '</span>' +
          '<span class="ly_card_like"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 20.2 4.8 13a4.5 4.5 0 0 1 6.3-6.4l.9.9.9-.9A4.5 4.5 0 0 1 19.2 13Z"/></svg><span>' +
            ly_item.ly_likes + '</span></span>' +
        '</div>' +
      '</div>';

    ly_card.querySelectorAll('img').forEach(function (ly_img) {
      ly_img.addEventListener('error', function () {
        console.error('[iCity] 图片加载失败：' + ly_img.getAttribute('src'));
      });
    });

    ly_card.addEventListener('click', function () {
      console.log('[iCity] 打开详情：profile.html?id=' + ly_item.ly_id);
      window.location.href = 'profile.html?id=' + ly_item.ly_id;
    });
    ly_card.style.cursor = 'pointer';
    ly_listEl.appendChild(ly_card);
  });
}

/**
 * 渲染服务端分页控件
 */
function ly_renderPager() {
  const ly_pagerEl = document.getElementById('lyPager');
  const ly_pages = ly_listState.ly_totalPages;
  ly_pagerEl.innerHTML = '';

  const ly_prev = document.createElement('button');
  ly_prev.type = 'button';
  ly_prev.className = 'ly_pager_item';
  ly_prev.textContent = '‹';
  ly_prev.disabled = ly_listState.ly_page === 1;
  ly_prev.addEventListener('click', function () { ly_goPage(ly_listState.ly_page - 1); });
  ly_pagerEl.appendChild(ly_prev);

  for (let ly_i = 1; ly_i <= ly_pages; ly_i++) {
    const ly_btn = document.createElement('button');
    ly_btn.type = 'button';
    ly_btn.className = 'ly_pager_item' + (ly_i === ly_listState.ly_page ? ' ly_pager_on' : '');
    ly_btn.textContent = ly_i;
    ly_btn.addEventListener('click', function () { ly_goPage(ly_i); });
    ly_pagerEl.appendChild(ly_btn);
  }

  const ly_next = document.createElement('button');
  ly_next.type = 'button';
  ly_next.className = 'ly_pager_item';
  ly_next.textContent = '›';
  ly_next.disabled = ly_listState.ly_page === ly_pages;
  ly_next.addEventListener('click', function () { ly_goPage(ly_listState.ly_page + 1); });
  ly_pagerEl.appendChild(ly_next);
}

/**
 * 跳转到指定页码
 */
function ly_goPage(ly_page) {
  if (ly_page < 1 || ly_page > ly_listState.ly_totalPages || ly_page === ly_listState.ly_page) {
    return;
  }
  ly_listState.ly_page = ly_page;
  ly_loadList();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * 列表页初始化入口
 */
async function ly_initListPage() {
  document.getElementById('lyDropToggle').addEventListener('click', function (ly_event) {
    ly_event.stopPropagation();
    ly_toggleDropdown();
  });
  document.addEventListener('click', function () { ly_toggleDropdown(false); });
  document.addEventListener('keydown', function (ly_event) {
    if (ly_event.key === 'Escape') ly_toggleDropdown(false);
  });

  ly_renderDropdown();
  ly_loadList();

  try {
    ly_listState.ly_categories = await lyApiGet('/categories');
    ly_renderDropdown();
  } catch (lyErr) {
    console.error('[iCity] 分类加载失败：' + lyErr.message);
  }
}

document.addEventListener('DOMContentLoaded', ly_initListPage);
