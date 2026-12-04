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
 * 绑定底部标签栏中暂无页面的按钮
 */
function ly_initTabbar() {
  const ly_chatBtn = document.getElementById('lyTabChat');
  ly_chatBtn.addEventListener('click', function () {
    console.log('[iCity] 点击底部「消息」入口，页面待开发');
  });
}

/**
 * 首页初始化入口
 */
function ly_initHomePage() {
  ly_renderDots();
  ly_initSwipe();
  ly_initCloseButtons();
  ly_initTabbar();
  ly_startAutoPlay();
  console.log('[iCity] 我的日记首页加载完成，轮播共 ' + ly_slideCount + ' 张');
}

document.addEventListener('DOMContentLoaded', ly_initHomePage);
