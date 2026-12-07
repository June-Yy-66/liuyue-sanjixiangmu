/*
  姓名：刘悦 | 学号：24002120220
  时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
  功能：日记详情页交互（URL 参数 id 请求接口、详情渲染、相关推荐）
*/

/**
 * 从 URL 读取 id，非法时返回 1
 */
function ly_getDetailId() {
  const ly_param = new URLSearchParams(window.location.search).get('id');
  const ly_id = parseInt(ly_param, 10);
  if (!ly_param || !ly_id || ly_id <= 0) {
    console.error('[iCity] URL 参数 id 缺失或不合法，回退为 id=1');
    return 1;
  }
  console.log('[iCity] URL 参数解析成功：id=' + ly_id);
  return ly_id;
}

/**
 * 渲染详情内容
 */
function ly_renderDetail(ly_detail) {
  document.getElementById('lyDtMedia').innerHTML =
    '<img src="' + lyEscapeHtml(ly_detail.ly_cover) + '" alt="' + lyEscapeHtml(ly_detail.ly_title) + '">';
  document.getElementById('lyDtTitle').textContent = ly_detail.ly_title;

  const ly_date = new Date(ly_detail.ly_created_at);
  const ly_dateText = isNaN(ly_date.getTime())
    ? ''
    : ly_date.getFullYear() + '-' + String(ly_date.getMonth() + 1).padStart(2, '0') + '-' +
      String(ly_date.getDate()).padStart(2, '0');
  document.getElementById('lyDtMeta').innerHTML =
    '<span>' + lyEscapeHtml(ly_detail.ly_nickname) + '</span><i>·</i>' +
    '<span>' + ly_dateText + '</span><i>·</i>' +
    '<span>' + lyEscapeHtml(ly_detail.ly_category_name) + '</span><i>·</i>' +
    '<span>' + ly_detail.ly_likes + ' 喜欢</span>';

  const ly_body = document.getElementById('lyDtBody');
  ly_body.innerHTML = '';
  String(ly_detail.ly_content).split(/\n+/).forEach(function (ly_para) {
    if (!ly_para.trim()) return;
    const ly_p = document.createElement('p');
    ly_p.textContent = ly_para.trim();
    ly_body.appendChild(ly_p);
  });

  document.title = ly_detail.ly_title + ' - iCity';
  console.log('[iCity] 详情内容渲染完成：' + ly_detail.ly_title);
}

/**
 * 渲染相关推荐
 */
function ly_renderRelated(ly_list) {
  const ly_listEl = document.getElementById('lyDtRecList');
  ly_listEl.innerHTML = '';
  if (!ly_list.length) {
    ly_listEl.innerHTML = '<li class="ly_dt_rec_item">暂无相关推荐</li>';
    return;
  }
  ly_list.forEach(function (ly_item) {
    const ly_li = document.createElement('li');
    ly_li.className = 'ly_dt_rec_item';
    ly_li.innerHTML =
      '<a class="ly_dt_rec_link" href="profile.html?id=' + ly_item.ly_id + '">' +
        '<span class="ly_dt_rec_thumb"><img src="' + lyEscapeHtml(ly_item.ly_cover) +
          '" alt="' + lyEscapeHtml(ly_item.ly_title) + '" loading="lazy"></span>' +
        '<span class="ly_dt_rec_info">' +
          '<strong>' + lyEscapeHtml(ly_item.ly_title) + '</strong>' +
          '<em>' + lyEscapeHtml(ly_item.ly_summary) + '</em>' +
          '<span>' + lyEscapeHtml(ly_item.ly_nickname) + ' · ' + lyFormatDate(ly_item.ly_created_at) + '</span>' +
        '</span>' +
      '</a>';
    ly_listEl.appendChild(ly_li);
  });
  console.log('[iCity] 相关推荐渲染完成，共 ' + ly_list.length + ' 条');
}

/**
 * 绑定操作按钮：设置跳转程序设置页，私信与底部消息入口跳转 AI 客服
 */
function ly_initButtons() {
  const ly_links = {
    lyDtGear: 'about.html',
    lyDtSet: 'about.html',
    lyDtChat: 'chat.html',
    lyDtTabChat: 'chat.html'
  };
  Object.keys(ly_links).forEach(function (ly_key) {
    const ly_el = document.getElementById(ly_key);
    if (ly_el) {
      ly_el.addEventListener('click', function (ly_event) {
        ly_event.preventDefault();
        console.log('[iCity] 跳转页面：' + ly_links[ly_key]);
        window.location.href = ly_links[ly_key];
      });
    }
  });

  const ly_logs = {
    lyDtCrown: '点击封面右上角「会员」',
    lyDtEdit: '点击「修改资料」',
    lyDtUpgrade: '点击「升级」'
  };
  Object.keys(ly_logs).forEach(function (ly_key) {
    const ly_el = document.getElementById(ly_key);
    if (ly_el) {
      ly_el.addEventListener('click', function () { console.log('[iCity] ' + ly_logs[ly_key]); });
    }
  });
}

/**
 * 详情页初始化入口：请求接口后渲染
 */
async function ly_initDetailPage() {
  const ly_id = ly_getDetailId();
  try {
    const ly_data = await lyApiGet('/diaries/' + ly_id);
    ly_renderDetail(ly_data.detail);
    ly_renderRelated(ly_data.related);
  } catch (lyErr) {
    document.getElementById('lyDtTitle').textContent = '内容加载失败';
    document.getElementById('lyDtBody').innerHTML =
      '<p>未能加载该篇日记，请返回列表重试。</p>';
    console.error('[iCity] 详情加载失败：' + lyErr.message);
  }
  ly_initButtons();
}

document.addEventListener('DOMContentLoaded', ly_initDetailPage);
