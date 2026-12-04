/*
  姓名：刘悦 | 学号：24002120220
  时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
  功能：iCity ID 注册页 / 登录页交互（星空生成、密码显隐、表单校验与日志）
*/

/* 睁眼图标 */
const LY_EYE_OPEN =
  '<svg viewBox="0 0 24 24" fill="none" stroke="#c2c2c2" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M2.6 12S6.1 6.2 12 6.2 21.4 12 21.4 12 17.9 17.8 12 17.8 2.6 12 2.6 12Z"/>' +
  '<circle cx="12" cy="12" r="2.6"/></svg>';

/* 闭眼图标 */
const LY_EYE_CLOSED =
  '<svg viewBox="0 0 24 24" fill="none" stroke="#c2c2c2" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M3 14c2.6 2.6 5.6 3.9 9 3.9s6.4-1.3 9-3.9"/>' +
  '<path d="m6.2 16.2-1.4 2.1M12 17.9v2.3M17.8 16.2l1.4 2.1"/></svg>';

/**
 * 在星空容器内随机生成星星，模拟夜空效果
 * @param {number} ly_count 星星数量
 */
function ly_createStars(ly_count) {
  const ly_wrap = document.querySelector('.ly_stars');
  if (!ly_wrap) {
    return;
  }
  for (let ly_i = 0; ly_i < ly_count; ly_i++) {
    const ly_star = document.createElement('span');
    ly_star.className = 'ly_star';
    ly_star.style.left = (Math.random() * 100).toFixed(2) + '%';
    ly_star.style.top = (Math.random() * 78).toFixed(2) + '%';
    const ly_size = (Math.random() * 1.6 + 1).toFixed(2);
    ly_star.style.width = ly_size + 'px';
    ly_star.style.height = ly_size + 'px';
    ly_star.style.opacity = (Math.random() * 0.6 + 0.25).toFixed(2);
    ly_wrap.appendChild(ly_star);
  }
}

/**
 * 绑定密码框右侧眼睛按钮，切换密码明文 / 密文显示
 */
function ly_initEyeToggle() {
  const ly_eyes = document.querySelectorAll('.ly_eye');
  ly_eyes.forEach(function (ly_btn) {
    ly_btn.addEventListener('click', function () {
      const ly_input = document.getElementById(ly_btn.getAttribute('data-target'));
      if (!ly_input) {
        return;
      }
      const ly_isPwd = ly_input.type === 'password';
      ly_input.type = ly_isPwd ? 'text' : 'password';
      ly_btn.innerHTML = ly_isPwd ? LY_EYE_CLOSED : LY_EYE_OPEN;
      console.log('[iCity] 密码显示状态切换为：' + (ly_isPwd ? '明文' : '密文'));
    });
  });
}

/**
 * 显示底部轻提示，2 秒后自动隐藏
 * @param {string} ly_msg 提示文案
 */
function ly_showToast(ly_msg) {
  const ly_toast = document.getElementById('ly_toast');
  if (!ly_toast) {
    return;
  }
  ly_toast.textContent = ly_msg;
  ly_toast.classList.add('ly_toast_show');
  clearTimeout(ly_toast._ly_timer);
  ly_toast._ly_timer = setTimeout(function () {
    ly_toast.classList.remove('ly_toast_show');
  }, 2000);
}

/**
 * 校验邮箱格式是否合法
 * @param {string} ly_email 邮箱字符串
 * @returns {boolean} 是否合法
 */
function ly_isValidEmail(ly_email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ly_email);
}

/**
 * 注册表单校验：邮箱、用户名、密码（不少于 6 位）、协议勾选
 */
function ly_initRegisterForm() {
  const ly_form = document.getElementById('ly_register_form');
  if (!ly_form) {
    return;
  }

  ly_form.addEventListener('submit', function (ly_event) {
    ly_event.preventDefault();

    const ly_email = document.getElementById('ly_reg_email').value.trim();
    const ly_user = document.getElementById('ly_reg_user').value.trim();
    const ly_pwd = document.getElementById('ly_reg_pwd').value;
    const ly_agree = document.getElementById('ly_reg_agree').checked;

    if (!ly_isValidEmail(ly_email)) {
      console.error('[iCity] 注册失败：邮箱格式不正确', ly_email);
      ly_showToast('请输入正确的邮箱地址');
      return;
    }
    if (ly_user.length < 2 || ly_user.length > 20) {
      console.error('[iCity] 注册失败：用户名长度需为 2-20 个字符', ly_user);
      ly_showToast('用户名长度需为 2-20 个字符');
      return;
    }
    if (ly_pwd.length < 6) {
      console.error('[iCity] 注册失败：密码不足 6 位');
      ly_showToast('密码不能少于 6 位');
      return;
    }
    if (!ly_agree) {
      console.error('[iCity] 注册失败：未勾选使用协议');
      ly_showToast('请先阅读并同意使用协议');
      return;
    }

    const ly_payload = { email: ly_email, username: ly_user, password: ly_pwd };
    console.log('[iCity] 注册信息校验通过，待提交后端：', ly_payload);
    ly_showToast('注册信息校验通过');
  });
}

/**
 * 登录表单校验：账号必填、密码必填
 */
function ly_initLoginForm() {
  const ly_form = document.getElementById('ly_login_form');
  if (!ly_form) {
    return;
  }

  ly_form.addEventListener('submit', function (ly_event) {
    ly_event.preventDefault();

    const ly_account = document.getElementById('ly_login_account').value.trim();
    const ly_pwd = document.getElementById('ly_login_pwd').value;

    if (!ly_account) {
      console.error('[iCity] 登录失败：账号为空');
      ly_showToast('请输入 iCity ID 或邮箱');
      return;
    }
    if (!ly_pwd) {
      console.error('[iCity] 登录失败：密码为空');
      ly_showToast('请输入密码');
      return;
    }

    const ly_payload = { account: ly_account, password: ly_pwd };
    console.log('[iCity] 登录信息校验通过，待提交后端：', ly_payload);
    ly_showToast('登录信息校验通过');
  });

  const ly_forgot = document.getElementById('ly_forgot');
  if (ly_forgot) {
    ly_forgot.addEventListener('click', function (ly_event) {
      ly_event.preventDefault();
      console.log('[iCity] 点击「忘记密码」');
    });
  }
}

/**
 * 注册页 / 登录页公共初始化
 */
function ly_initAuthPage() {
  ly_createStars(70);
  ly_initEyeToggle();
  ly_initRegisterForm();
  ly_initLoginForm();
  console.log('[iCity] 账号页面加载完成：' + document.title);
}

document.addEventListener('DOMContentLoaded', ly_initAuthPage);
