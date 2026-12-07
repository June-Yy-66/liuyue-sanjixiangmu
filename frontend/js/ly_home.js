/*
  姓名：刘悦 | 学号：24002120220
  时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
  功能：「我的日记」首页交互（轮播自动播放与手势切换、关闭推广卡、控制台日志）
*/

/* 轮播状态 */
const ly_carousel = document.getElementById('lyCarousel');
const ly_track = document.getElementById('lyCarouselTrack');
const ly_slides = ly_track.querySelectorAll('.ly_slide');
const ly_slideCount = ly_slides.length;
let ly_current = 0;
let ly_timer = null;

/**
 * 渲染轮播指示点，并同步当前选中状态
 */
function ly_renderDots() {
  const ly_dotsBox = document.getElementById('lyDots');
  ly_dotsBox.innerHTML = '';
  for (let ly_i = 0; ly_i < ly_slideCount; ly_i++) {
    const ly_dot = document.createElement('span');
    ly_dot.className = 'ly_dot' + (ly_i === ly_current ? ' ly_dot_on' : '');
    ly_dot.addEventListener('click', function () {
      ly_goSlide(ly_i);
      ly_restartAutoPlay();
    });
    ly_dotsBox.appendChild(ly_dot);
  }
}

/**
 * 切换到指定序号的轮播项
 */
function ly_goSlide(ly_index) {
  ly_current = (ly_index + ly_slideCount) % ly_slideCount;
  ly_track.style.transform = 'translateX(-' + ly_current * 100 + '%)';
  ly_renderDots();
  console.log('[iCity] 轮播切换到第 ' + (ly_current + 1) + ' / ' + ly_slideCount + ' 张');
}

/**
 * 启动轮播自动播放，每 4 秒切换一张
 */
function ly_startAutoPlay() {
  ly_stopAutoPlay();
  ly_timer = setInterval(function () {
    ly_goSlide(ly_current + 1);
  }, 4000);
}

/**
 * 停止轮播自动播放
 */
function ly_stopAutoPlay() {
  if (ly_timer) {
    clearInterval(ly_timer);
    ly_timer = null;
  }
}

/**
 * 重新开始自动播放
 */
function ly_restartAutoPlay() {
  ly_startAutoPlay();
}

/**
 * 绑定轮播的触摸滑动切换
 */
function ly_initSwipe() {
  let ly_startX = 0;
  let ly_startY = 0;

  ly_carousel.addEventListener('touchstart', function (ly_event) {
    ly_startX = ly_event.changedTouches[0].clientX;
    ly_startY = ly_event.changedTouches[0].clientY;
    ly_stopAutoPlay();
  }, { passive: true });

  ly_carousel.addEventListener('touchend', function (ly_event) {
    const ly_dx = ly_event.changedTouches[0].clientX - ly_startX;
    const ly_dy = ly_event.changedTouches[0].clientY - ly_startY;
    if (Math.abs(ly_dx) > 40 && Math.abs(ly_dx) > Math.abs(ly_dy)) {
      ly_goSlide(ly_dx < 0 ? ly_current + 1 : ly_current - 1);
    }
    ly_restartAutoPlay();
  }, { passive: true });
}

/**
 * 绑定推广卡片关闭按钮
 */
function ly_initCloseButtons() {
  const ly_closeButtons = ly_carousel.querySelectorAll('.ly_slide_close');
  ly_closeButtons.forEach(function (ly_btn, ly_i) {
    ly_btn.addEventListener('click', function (ly_event) {
      ly_event.stopPropagation();
      ly_carousel.style.display = 'none';
      ly_stopAutoPlay();
      console.log('[iCity] 已关闭第 ' + (ly_i + 1) + ' 张推广卡片');
    });
  });
}

/**
 * 请求接口渲染「推荐日记」列表
 */
async function ly_loadRecommend() {
  const ly_listEl = document.getElementById('lyRecList');
  if (!ly_listEl) return;
  try {
    const ly_data = await lyApiGet('/diaries?page=1&pageSize=3');
    ly_listEl.innerHTML = '';
    ly_data.list.forEach(function (ly_item) {
      const ly_li = document.createElement('li');
      ly_li.className = 'ly_rec_item';
      ly_li.innerHTML =
        '<a class="ly_rec_link" href="profile.html?id=' + ly_item.ly_id + '">' +
          '<span class="ly_rec_thumb"><img src="' + lyEscapeHtml(ly_item.ly_cover) +
            '" alt="' + lyEscapeHtml(ly_item.ly_title) + '" loading="lazy"></span>' +
          '<span class="ly_rec_body">' +
            '<strong class="ly_rec_name">' + lyEscapeHtml(ly_item.ly_title) + '</strong>' +
            '<span class="ly_rec_desc">' + lyEscapeHtml(ly_item.ly_summary) + '</span>' +
            '<span class="ly_rec_meta">' + lyEscapeHtml(ly_item.ly_nickname) + ' · ' +
              lyFormatDate(ly_item.ly_created_at) + '</span>' +
          '</span>' +
        '</a>';
      ly_listEl.appendChild(ly_li);
    });
    console.log('[iCity] 推荐日记加载完成，共 ' + ly_data.list.length + ' 条');
  } catch (lyErr) {
    ly_listEl.innerHTML = '<li class="ly_empty">推荐内容加载失败</li>';
    console.error('[iCity] 推荐日记加载失败：' + lyErr.message);
  }
}

/**
 * 刷新后读取本地 token 校验登录态，保持登录并在页头显示昵称
 */
async function ly_loadLoginState() {
  const ly_greet = document.getElementById('lyHomeGreet');
  if (!ly_greet || !lyGetToken()) {
    return;
  }
  const ly_user = await lyFetchMe();
  if (!ly_user) {
    return;
  }
  ly_greet.hidden = false;
  ly_greet.textContent = 'Hi，' + ly_user.ly_nickname;
  ly_greet.href = 'profile.html?id=' + ly_user.ly_id;
  console.log('[iCity] 刷新后仍保持登录：' + ly_user.ly_username);
}

/**
 * 首页初始化入口
 */
function ly_initHomePage() {
  ly_renderDots();
  ly_initSwipe();
  ly_initCloseButtons();
  ly_startAutoPlay();
  ly_loadRecommend();
  ly_loadLoginState();
  console.log('[iCity] 我的日记首页加载完成，轮播共 ' + ly_slideCount + ' 张');
}

document.addEventListener('DOMContentLoaded', ly_initHomePage);
