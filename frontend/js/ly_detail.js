/*
  姓名：刘悦 | 学号：24002120220
  时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
  功能：日记详情页交互（URL 参数 id 取数、详情内容渲染、相关推荐、按钮日志）
*/

/* 详情数据（配图均为本地图片） */
const ly_detailPosts = [
  {
    ly_id: 1, ly_title: '维港夜色', ly_category: 'city', ly_author: '六月雨', ly_date: '2026-12-04 14:03', ly_image: 'images/ly_detail_bay.jpg', ly_likes: 36,
    ly_body: ['傍晚六点半，天还没有完全暗下来，海面先亮起了一层淡蓝。',
      '天星小轮慢慢靠岸，甲板上的人举着手机，谁都没有说话。',
      '我在码头坐到路灯亮起来，才想起该回家了。']
  },
  {
    ly_id: 2, ly_title: '海棠湾的黄昏', ly_category: 'island', ly_author: '阿岛', ly_date: '2026-12-02 18:40', ly_image: 'images/ly_feed_beach.jpg', ly_likes: 128,
    ly_body: ['泳池的水面很静，把整片天空完整地复制了一遍。',
      '棕榈树的影子落在池边，风一吹就散开。',
      '这是我今年最喜欢的一个傍晚。']
  },
  {
    ly_id: 3, ly_title: '中环的雨', ly_category: 'city', ly_author: '六月雨', ly_date: '2026-12-02 19:15', ly_image: 'images/ly_detail_street.jpg', ly_likes: 54,
    ly_body: ['下班的时候开始下雨，伞面被雨水敲得很响。',
      '路边的店铺亮着暖黄的灯，玻璃上全是水珠。',
      '一片梧桐叶落在伞上，像是这座城市留给我的纪念。']
  },
  {
    ly_id: 4, ly_title: '椰林小径', ly_category: 'nature', ly_author: '林间', ly_date: '2026-11-30 17:20', ly_image: 'images/ly_feed_beach.jpg', ly_likes: 87,
    ly_body: ['傍晚六点，影子被拉得很长。',
      '沿着小径走到底，能听见海浪翻上沙滩的声音。']
  },
  {
    ly_id: 5, ly_title: '一杯冰饮的下午', ly_category: 'life', ly_author: '小满', ly_date: '2026-11-30 15:02', ly_image: 'images/ly_detail_bay.jpg', ly_likes: 42,
    ly_body: ['什么都不做，只是坐着看海。',
      '冰块在杯子里慢慢化掉，时间也一起慢了下来。']
  },
  {
    ly_id: 6, ly_title: '太平山顶', ly_category: 'city', ly_author: '六月雨', ly_date: '2026-11-29 20:10', ly_image: 'images/ly_feed_harbour.jpg', ly_likes: 201,
    ly_body: ['坐缆车上去的时候，整座城市正在亮灯。',
      '风很大，把云吹得很快。',
      '站在栏杆边看了一会儿，觉得所有的忙碌都值得。']
  },
  {
    ly_id: 7, ly_title: '潮水退去之后', ly_category: 'nature', ly_author: '林间', ly_date: '2026-11-28 16:45', ly_image: 'images/ly_feed_beach.jpg', ly_likes: 66,
    ly_body: ['沙滩上留下细细的波纹，一直延伸到视线尽头。',
      '捡了两块石头，又放回了海里。']
  },
  {
    ly_id: 8, ly_title: '离岛慢船', ly_category: 'island', ly_author: '阿岛', ly_date: '2026-11-27 11:30', ly_image: 'images/ly_feed_harbour.jpg', ly_likes: 73,
    ly_body: ['船开得很慢，海很蓝。',
      '坐在船尾看浪花翻起来，一路都没有信号。']
  },
  {
    ly_id: 9, ly_title: '周末散步', ly_category: 'life', ly_author: '小满', ly_date: '2026-11-26 21:05', ly_image: 'images/ly_feed_beach.jpg', ly_likes: 31,
    ly_body: ['沿着海边一直走到没有路灯的地方。',
      '远处的城市像一串灯，安静地浮在海上。']
  },
  {
    ly_id: 10, ly_title: '叮叮车经过', ly_category: 'city', ly_author: '六月雨', ly_date: '2026-11-25 18:22', ly_image: 'images/ly_detail_street.jpg', ly_likes: 95,
    ly_body: ['木门开合的一瞬间，像旧电影。',
      '车厢里的灯是暖的，窗外的人走得很慢。']
  },
  {
    ly_id: 11, ly_title: '岛上的一整天', ly_category: 'island', ly_author: '阿岛', ly_date: '2026-11-24 09:40', ly_image: 'images/ly_feed_beach.jpg', ly_likes: 118,
    ly_body: ['只带了一本书和一副耳机。',
      '从早上的第一班船，坐到傍晚的最后一班船。']
  },
  {
    ly_id: 12, ly_title: '云和海的分界线', ly_category: 'nature', ly_author: '林间', ly_date: '2026-11-23 17:55', ly_image: 'images/ly_detail_bay.jpg', ly_likes: 59,
    ly_body: ['分不清哪里是天空，哪里是水。',
      '风停下来的那几分钟，海面像一面镜子。']
  }
];

/* 分类中文名 */
const ly_detailCategories = { city: '城市', island: '海岛', nature: '自然', life: '生活' };

/**
 * 从 URL 中读取 id 参数，非法或缺省时回退到第一条
 */
function ly_getDetailId() {
  const ly_param = new URLSearchParams(window.location.search).get('id');
  const ly_id = parseInt(ly_param, 10);
  const ly_hit = ly_detailPosts.find(function (ly_item) {
    return ly_item.ly_id === ly_id;
  });
  if (!ly_param) {
    console.error('[iCity] 缺少 URL 参数 id，已使用默认数据 id=1');
    return 1;
  }
  if (!ly_hit) {
    console.error('[iCity] URL 参数 id=' + ly_param + ' 无对应数据，已使用默认数据 id=1');
    return 1;
  }
  console.log('[iCity] URL 参数解析成功：id=' + ly_id);
  return ly_id;
}

/**
 * 渲染详情内容区域
 */
function ly_renderDetail(ly_post) {
  const ly_media = document.getElementById('lyDtMedia');
  ly_media.innerHTML = '<img src="' + ly_post.ly_image + '" alt="' + ly_post.ly_title + '">';

  document.getElementById('lyDtTitle').textContent = ly_post.ly_title;

  const ly_meta = document.getElementById('lyDtMeta');
  ly_meta.innerHTML = '<span>' + ly_post.ly_author + '</span><i>·</i><span>' + ly_post.ly_date +
    '</span><i>·</i><span>' + ly_detailCategories[ly_post.ly_category] + '</span><i>·</i><span>' + ly_post.ly_likes + ' 喜欢</span>';

  const ly_body = document.getElementById('lyDtBody');
  ly_body.innerHTML = '';
  ly_post.ly_body.forEach(function (ly_para) {
    const ly_p = document.createElement('p');
    ly_p.textContent = ly_para;
    ly_body.appendChild(ly_p);
  });

  document.title = ly_post.ly_title + ' - iCity';
  console.log('[iCity] 详情内容渲染完成：' + ly_post.ly_title);
}

/**
 * 渲染相关推荐：优先同分类，最多 3 条，不足时用其他分类补齐
 */
function ly_renderRelated(ly_post) {
  const ly_listEl = document.getElementById('lyDtRecList');
  const ly_sameCategory = ly_detailPosts.filter(function (ly_item) {
    return ly_item.ly_category === ly_post.ly_category && ly_item.ly_id !== ly_post.ly_id;
  });
  const ly_others = ly_detailPosts.filter(function (ly_item) {
    return ly_item.ly_category !== ly_post.ly_category && ly_item.ly_id !== ly_post.ly_id;
  });
  const ly_related = ly_sameCategory.concat(ly_others).slice(0, 3);

  ly_listEl.innerHTML = '';
  ly_related.forEach(function (ly_item) {
    const ly_li = document.createElement('li');
    ly_li.className = 'ly_dt_rec_item';
    ly_li.innerHTML =
      '<a class="ly_dt_rec_link" href="detail.html?id=' + ly_item.ly_id + '">' +
        '<span class="ly_dt_rec_thumb"><img src="' + ly_item.ly_image + '" alt="' + ly_item.ly_title + '" loading="lazy"></span>' +
        '<span class="ly_dt_rec_info">' +
          '<strong>' + ly_item.ly_title + '</strong>' +
          '<em>' + ly_item.ly_body[0] + '</em>' +
          '<span>' + ly_item.ly_author + ' · ' + ly_detailCategories[ly_item.ly_category] + ' · ' + ly_item.ly_likes + ' 喜欢</span>' +
        '</span>' +
      '</a>';
    ly_listEl.appendChild(ly_li);
  });

  console.log('[iCity] 相关推荐渲染完成，共 ' + ly_related.length + ' 条');
}

/**
 * 绑定页面上的操作按钮（仅输出日志）
 */
function ly_initButtons() {
  const ly_logs = {
    lyDtGear: '点击封面左上角「设置」',
    lyDtCrown: '点击封面右上角「会员」',
    lyDtEdit: '点击「修改资料」',
    lyDtChat: '点击「私信」',
    lyDtUpgrade: '点击「升级」',
    lyDtSet: '点击「设置」按钮',
    lyDtTabChat: '点击底部「消息」入口'
  };
  Object.keys(ly_logs).forEach(function (ly_key) {
    const ly_el = document.getElementById(ly_key);
    if (ly_el) {
      ly_el.addEventListener('click', function () {
        console.log('[iCity] ' + ly_logs[ly_key]);
      });
    }
  });
}

/**
 * 详情页初始化入口
 */
function ly_initDetailPage() {
  const ly_id = ly_getDetailId();
  const ly_post = ly_detailPosts.find(function (ly_item) {
    return ly_item.ly_id === ly_id;
  });
  ly_renderDetail(ly_post);
  ly_renderRelated(ly_post);
  ly_initButtons();
  console.log('[iCity] 详情页初始化完成，id=' + ly_id);
}

document.addEventListener('DOMContentLoaded', ly_initDetailPage);
