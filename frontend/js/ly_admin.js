/*
  姓名：刘悦 | 学号：24002120220
  时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
  功能：后台管理交互（登录鉴权、仪表盘 Canvas 图表、日记/分类/用户 CRUD、搜索分页）
*/

/* 全局状态 */
const lyAdmin = {
  ly_pane: 'Dash',
  ly_categories: [],
  ly_diary: { page: 1, pageSize: 8, totalPages: 1, keyword: '' },
  ly_user: { page: 1, pageSize: 8, totalPages: 1, keyword: '' }
};

const LY_COVERS = [
  'images/ly_feed_harbour.jpg',
  'images/ly_feed_beach.jpg',
  'images/ly_detail_bay.jpg',
  'images/ly_detail_street.jpg'
];

/**
 * 鉴权守卫：页面加载时携带 token 请求接口校验，未登录或非管理员跳转登录页
 */
async function lyGuard() {
  if (!lyGetToken()) {
    console.error('[iCity][Admin] 未登录，拦截访问');
    window.location.replace('login.html?redirect=admin.html');
    return false;
  }
  const ly_me = await lyFetchMe();
  if (!ly_me || ly_me.ly_role !== 'admin') {
    console.error('[iCity][Admin] 登录已失效或无管理员权限，拦截访问');
    lyClearLogin();
    window.location.replace('login.html?redirect=admin.html');
    return false;
  }
  document.getElementById('lyAdminUser').textContent = ly_me.ly_nickname + ' · 管理员';
  return true;
}

/**
 * 切换左侧菜单与内容面板
 */
function lySwitchPane(ly_pane, ly_title) {
  lyAdmin.ly_pane = ly_pane;
  document.querySelectorAll('.ly_pane').forEach(function (ly_el) {
    ly_el.hidden = ly_el.id !== 'lyPane' + ly_pane;
  });
  document.querySelectorAll('.ly_nav_item').forEach(function (ly_el) {
    ly_el.classList.toggle('ly_nav_on', ly_el.dataset.pane === ly_pane);
  });
  document.getElementById('lyPaneTitle').textContent = ly_title;
  if (ly_pane === 'Dash') lyLoadDashboard();
  if (ly_pane === 'Diary') lyLoadDiary();
  if (ly_pane === 'Category') lyLoadCategories();
  if (ly_pane === 'User') lyLoadUsers();
}

/* ---------------- 仪表盘 ---------------- */

/**
 * 加载仪表盘统计并绘制图表
 */
async function lyLoadDashboard() {
  try {
    const ly_data = await lyApiGet('/admin/dashboard');
    document.getElementById('lyKpiDiary').textContent = ly_data.diary.lyTotal;
    document.getElementById('lyKpiViews').textContent = ly_data.diary.lyViews;
    document.getElementById('lyKpiLikes').textContent = ly_data.diary.lyLikes;
    document.getElementById('lyKpiUsers').textContent = ly_data.userTotal;
    lyDrawBar(ly_data.byCategory);
    lyDrawLine(ly_data.trend);
    console.log('[iCity][Admin] 仪表盘数据加载完成', ly_data);
  } catch (lyErr) {
    console.error('[iCity][Admin] 仪表盘加载失败：' + lyErr.message);
  }
}

/**
 * 初始化 Canvas：按设备像素比适配清晰度
 */
function lyInitCanvas(lyCanvas) {
  const lyRatio = window.devicePixelRatio || 1;
  const lyWidth = lyCanvas.clientWidth || 480;
  const lyHeight = 260;
  lyCanvas.width = lyWidth * lyRatio;
  lyCanvas.height = lyHeight * lyRatio;
  const lyCtx = lyCanvas.getContext('2d');
  lyCtx.setTransform(lyRatio, 0, 0, lyRatio, 0, 0);
  lyCtx.clearRect(0, 0, lyWidth, lyHeight);
  return { lyCtx, lyWidth, lyHeight };
}

/**
 * 绘制分类分布柱状图
 */
function lyDrawBar(lyRows) {
  const { lyCtx, lyWidth, lyHeight } = lyInitCanvas(document.getElementById('lyChartBar'));
  const lyPad = { top: 20, right: 14, bottom: 34, left: 34 };
  const lyMax = Math.max.apply(null, lyRows.map(function (lyItem) { return lyItem.lyCount; }).concat([1]));
  const lyAreaW = lyWidth - lyPad.left - lyPad.right;
  const lyAreaH = lyHeight - lyPad.top - lyPad.bottom;
  const lySlot = lyAreaW / lyRows.length;
  const lyBarW = Math.min(30, lySlot * 0.55);

  // 网格与坐标
  lyCtx.strokeStyle = '#eef1f7';
  lyCtx.fillStyle = '#98a2b5';
  lyCtx.font = '11px sans-serif';
  for (let ly_i = 0; ly_i <= 4; ly_i++) {
    const ly_y = lyPad.top + lyAreaH - (lyAreaH * ly_i) / 4;
    lyCtx.beginPath();
    lyCtx.moveTo(lyPad.left, ly_y);
    lyCtx.lineTo(lyWidth - lyPad.right, ly_y);
    lyCtx.stroke();
    lyCtx.fillText(Math.round((lyMax * ly_i) / 4), 6, ly_y + 4);
  }

  lyRows.forEach(function (lyItem, lyIndex) {
    const lyH = lyAreaH * (lyItem.lyCount / lyMax);
    const lyX = lyPad.left + lySlot * lyIndex + (lySlot - lyBarW) / 2;
    const lyY = lyPad.top + lyAreaH - lyH;
    const lyGrad = lyCtx.createLinearGradient(0, lyY, 0, lyY + lyH);
    lyGrad.addColorStop(0, '#5b93ff');
    lyGrad.addColorStop(1, '#2f6bff');
    lyCtx.fillStyle = lyGrad;
    lyCtx.beginPath();
    lyCtx.roundRect(lyX, lyY, lyBarW, lyH, 4);
    lyCtx.fill();
    lyCtx.fillStyle = '#5c6880';
    lyCtx.textAlign = 'center';
    lyCtx.fillText(lyItem.ly_name, lyX + lyBarW / 2, lyHeight - 12);
    lyCtx.fillStyle = '#2f6bff';
    lyCtx.fillText(lyItem.lyCount, lyX + lyBarW / 2, lyY - 6);
    lyCtx.textAlign = 'left';
  });
}

/**
 * 绘制近 7 天新增折线图
 */
function lyDrawLine(lyRows) {
  const { lyCtx, lyWidth, lyHeight } = lyInitCanvas(document.getElementById('lyChartLine'));
  const lyPad = { top: 22, right: 20, bottom: 34, left: 34 };
  const lyAreaW = lyWidth - lyPad.left - lyPad.right;
  const lyAreaH = lyHeight - lyPad.top - lyPad.bottom;
  const lyMax = Math.max.apply(null, lyRows.map(function (lyItem) { return lyItem.lyCount; }).concat([1]));
  const lyStep = lyRows.length > 1 ? lyAreaW / (lyRows.length - 1) : 0;

  const lyTickCount = lyMax <= 4 ? lyMax : 4;
  lyCtx.strokeStyle = '#eef1f7';
  lyCtx.fillStyle = '#98a2b5';
  lyCtx.font = '11px sans-serif';
  for (let ly_i = 0; ly_i <= lyTickCount; ly_i++) {
    const lyY = lyPad.top + lyAreaH - (lyAreaH * ly_i) / lyTickCount;
    lyCtx.beginPath();
    lyCtx.moveTo(lyPad.left, lyY);
    lyCtx.lineTo(lyWidth - lyPad.right, lyY);
    lyCtx.stroke();
    lyCtx.fillText(Math.round((lyMax * ly_i) / lyTickCount), 6, lyY + 4);
  }

  const lyPoints = lyRows.map(function (lyItem, lyIndex) {
    return {
      x: lyPad.left + lyStep * lyIndex,
      y: lyPad.top + lyAreaH - lyAreaH * (lyItem.lyCount / lyMax),
      label: lyItem.lyDay,
      value: lyItem.lyCount
    };
  });

  // 折线 + 渐变填充
  if (lyPoints.length) {
    lyCtx.beginPath();
    lyCtx.moveTo(lyPoints[0].x, lyPad.top + lyAreaH);
    lyPoints.forEach(function (lyPoint) { lyCtx.lineTo(lyPoint.x, lyPoint.y); });
    lyCtx.lineTo(lyPoints[lyPoints.length - 1].x, lyPad.top + lyAreaH);
    lyCtx.closePath();
    const lyFill = lyCtx.createLinearGradient(0, lyPad.top, 0, lyPad.top + lyAreaH);
    lyFill.addColorStop(0, 'rgba(47,107,255,.22)');
    lyFill.addColorStop(1, 'rgba(47,107,255,0)');
    lyCtx.fillStyle = lyFill;
    lyCtx.fill();

    lyCtx.beginPath();
    lyPoints.forEach(function (lyPoint, lyIndex) {
      if (lyIndex === 0) lyCtx.moveTo(lyPoint.x, lyPoint.y);
      else lyCtx.lineTo(lyPoint.x, lyPoint.y);
    });
    lyCtx.strokeStyle = '#2f6bff';
    lyCtx.lineWidth = 2;
    lyCtx.stroke();

    lyPoints.forEach(function (lyPoint) {
      lyCtx.beginPath();
      lyCtx.arc(lyPoint.x, lyPoint.y, 3.5, 0, Math.PI * 2);
      lyCtx.fillStyle = '#fff';
      lyCtx.fill();
      lyCtx.strokeStyle = '#2f6bff';
      lyCtx.stroke();
      lyCtx.fillStyle = '#5c6880';
      lyCtx.textAlign = 'center';
      lyCtx.fillText(lyPoint.label, lyPoint.x, lyHeight - 12);
      lyCtx.fillStyle = '#2f6bff';
      lyCtx.fillText(lyValueSafe(lyPoint.value), lyPoint.x, lyPoint.y - 10);
      lyCtx.textAlign = 'left';
    });
  }
}

/**
 * 数值安全输出
 */
function lyValueSafe(lyValue) {
  return String(lyValue == null ? 0 : lyValue);
}

/* ---------------- 日记管理 ---------------- */

/**
 * 加载日记列表
 */
async function lyLoadDiary() {
  try {
    const ly_state = lyAdmin.ly_diary;
    const ly_data = await lyApiGet('/admin/diaries?page=' + ly_state.page +
      '&pageSize=' + ly_state.pageSize + '&keyword=' + encodeURIComponent(ly_state.keyword));
    ly_state.totalPages = Math.max(ly_data.totalPages, 1);
    const lyTable = document.getElementById('lyDiaryTable');
    lyTable.innerHTML =
      '<thead><tr><th>ID</th><th>标题</th><th>分类</th><th>作者</th><th>赞/浏览</th><th>状态</th><th>创建时间</th><th>操作</th></tr></thead><tbody>' +
      (ly_data.list.length ? ly_data.list.map(function (lyItem) {
        return '<tr>' +
          '<td>' + lyItem.ly_id + '</td>' +
          '<td>' + lyEscapeHtml(lyItem.ly_title) + '</td>' +
          '<td>' + lyEscapeHtml(lyItem.ly_category_name) + '</td>' +
          '<td>' + lyEscapeHtml(lyItem.ly_nickname) + '</td>' +
          '<td>' + lyItem.ly_likes + ' / ' + lyItem.ly_views + '</td>' +
          '<td>' + (lyItem.ly_status === 1 ? '<span class="ly_tag">已发布</span>' : '<span class="ly_tag ly_tag_off">草稿</span>') + '</td>' +
          '<td>' + lyFormatDate(lyItem.ly_created_at) + '</td>' +
          '<td><div class="ly_op">' +
            '<button type="button" data-edit="' + lyItem.ly_id + '">编辑</button>' +
            '<button type="button" class="ly_del" data-del="' + lyItem.ly_id + '">删除</button>' +
          '</div></td></tr>';
      }).join('') : '<tr><td colspan="8" class="ly_empty_row">暂无数据</td></tr>') +
      '</tbody>';

    lyTable.querySelectorAll('[data-edit]').forEach(function (lyBtn) {
      lyBtn.addEventListener('click', function () { lyOpenDiaryModal(Number(lyBtn.dataset.edit)); });
    });
    lyTable.querySelectorAll('[data-del]').forEach(function (lyBtn) {
      lyBtn.addEventListener('click', function () { lyDeleteDiary(Number(lyBtn.dataset.del)); });
    });

    lyRenderPager('lyDiaryPager', ly_state.page, ly_state.totalPages, function (lyPage) {
      ly_state.page = lyPage;
      lyLoadDiary();
    });
  } catch (lyErr) {
    console.error('[iCity][Admin] 日记列表加载失败：' + lyErr.message);
  }
}

/**
 * 打开日记新增/编辑弹窗
 * @param {number} lyId 编辑时传入日记 id，0 表示新增
 */
async function lyOpenDiaryModal(lyId) {
  let lyDetail = null;
  if (lyId) {
    const lyData = await lyApiGet('/diaries/' + lyId);
    lyDetail = lyData.detail;
  }
  const lyCategoryOptions = lyAdmin.ly_categories.map(function (lyCat) {
    return '<option value="' + lyCat.ly_id + '"' +
      (lyDetail && lyDetail.ly_category_id === lyCat.ly_id ? ' selected' : '') + '>' +
      lyEscapeHtml(lyCat.ly_name) + '</option>';
  }).join('');
  const lyCoverOptions = LY_COVERS.map(function (lyCover) {
    return '<option value="' + lyCover + '"' + (lyDetail && lyDetail.ly_cover === lyCover ? ' selected' : '') + '>' +
      lyCover.replace('images/', '') + '</option>';
  }).join('');

  lyOpenModal(lyId ? '编辑日记' : '新增日记',
    '<div class="ly_field"><label>标题</label><input id="lyMF_Title" maxlength="100" value="' +
      (lyDetail ? lyEscapeHtml(lyDetail.ly_title) : '') + '"></div>' +
    '<div class="ly_field"><label>摘要</label><input id="lyMF_Summary" maxlength="255" value="' +
      (lyDetail ? lyEscapeHtml(lyDetail.ly_summary) : '') + '"></div>' +
    '<div class="ly_field"><label>正文</label><textarea id="lyMF_Content">' +
      (lyDetail ? lyEscapeHtml(lyDetail.ly_content) : '') + '</textarea></div>' +
    '<div class="ly_field"><label>封面图</label><select id="lyMF_Cover">' + lyCoverOptions + '</select></div>' +
    '<div class="ly_field"><label>分类</label><select id="lyMF_Category">' + lyCategoryOptions + '</select></div>' +
    '<div class="ly_field"><label>状态</label><select id="lyMF_Status">' +
      '<option value="1"' + (!lyDetail || lyDetail.ly_status === 1 ? ' selected' : '') + '>已发布</option>' +
      '<option value="0"' + (lyDetail && lyDetail.ly_status === 0 ? ' selected' : '') + '>草稿</option></select></div>',
    async function () {
      const lyPayload = {
        title: document.getElementById('lyMF_Title').value.trim(),
        summary: document.getElementById('lyMF_Summary').value.trim(),
        content: document.getElementById('lyMF_Content').value.trim(),
        cover: document.getElementById('lyMF_Cover').value,
        categoryId: Number(document.getElementById('lyMF_Category').value),
        status: Number(document.getElementById('lyMF_Status').value)
      };
      if (!lyPayload.title || !lyPayload.content) {
        alert('标题和正文不能为空');
        return false;
      }
      if (lyId) await lyApiSend('/admin/diaries/' + lyId, lyPayload, 'PUT');
      else await lyApiSend('/admin/diaries', lyPayload, 'POST');
      alert(lyId ? '修改成功' : '新增成功');
      lyLoadDiary();
      return true;
    });
}

/**
 * 删除日记
 */
async function lyDeleteDiary(lyId) {
  if (!confirm('确定删除这篇日记吗？')) return;
  try {
    await lyApiSend('/admin/diaries/' + lyId, null, 'DELETE');
    alert('删除成功');
    lyLoadDiary();
  } catch (lyErr) {
    alert(lyErr.message);
  }
}

/* ---------------- 分类管理 ---------------- */

/**
 * 加载分类列表
 */
async function lyLoadCategories() {
  try {
    lyAdmin.ly_categories = await lyApiGet('/categories');
    const lyRows = lyAdmin.ly_categories;
    const lyTable = document.getElementById('lyCategoryTable');
    lyTable.innerHTML =
      '<thead><tr><th>ID</th><th>名称</th><th>标识</th><th>排序</th><th>日记数</th><th>操作</th></tr></thead><tbody>' +
      (lyRows.length ? lyRows.map(function (lyItem) {
        return '<tr><td>' + lyItem.ly_id + '</td>' +
          '<td>' + lyEscapeHtml(lyItem.ly_name) + '</td>' +
          '<td>' + lyEscapeHtml(lyItem.ly_slug) + '</td>' +
          '<td>' + lyItem.ly_sort + '</td>' +
          '<td>' + lyItem.ly_count + '</td>' +
          '<td><div class="ly_op">' +
            '<button type="button" data-cedit="' + lyItem.ly_id + '">编辑</button>' +
            '<button type="button" class="ly_del" data-cdel="' + lyItem.ly_id + '">删除</button>' +
          '</div></td></tr>';
      }).join('') : '<tr><td colspan="6" class="ly_empty_row">暂无数据</td></tr>') +
      '</tbody>';

    lyTable.querySelectorAll('[data-cedit]').forEach(function (lyBtn) {
      const lyId = Number(lyBtn.dataset.cedit);
      lyBtn.addEventListener('click', function () {
        const lyItem = lyAdmin.ly_categories.find(function (lyCat) { return lyCat.ly_id === lyId; });
        lyOpenCategoryModal(lyItem);
      });
    });
    lyTable.querySelectorAll('[data-cdel]').forEach(function (lyBtn) {
      lyBtn.addEventListener('click', function () { lyDeleteCategory(Number(lyBtn.dataset.cdel)); });
    });
  } catch (lyErr) {
    console.error('[iCity][Admin] 分类列表加载失败：' + lyErr.message);
  }
}

/**
 * 打开分类新增/编辑弹窗
 */
function lyOpenCategoryModal(lyItem) {
  lyOpenModal(lyItem ? '编辑分类' : '新增分类',
    '<div class="ly_field"><label>名称</label><input id="lyMF_CName" maxlength="30" value="' +
      (lyItem ? lyEscapeHtml(lyItem.ly_name) : '') + '"></div>' +
    '<div class="ly_field"><label>标识（小写字母/数字/下划线）</label><input id="lyMF_CSlug" maxlength="30" value="' +
      (lyItem ? lyEscapeHtml(lyItem.ly_slug) : '') + '"></div>' +
    '<div class="ly_field"><label>排序值</label><input id="lyMF_CSort" type="number" value="' +
      (lyItem ? lyItem.ly_sort : 0) + '"></div>',
    async function () {
      const lyPayload = {
        name: document.getElementById('lyMF_CName').value.trim(),
        slug: document.getElementById('lyMF_CSlug').value.trim(),
        sort: Number(document.getElementById('lyMF_CSort').value) || 0
      };
      if (!lyPayload.name || !/^[a-z0-9_-]{2,30}$/.test(lyPayload.slug)) {
        alert('请填写名称，标识需为 2-30 位小写字母、数字或下划线');
        return false;
      }
      if (lyItem) await lyApiSend('/admin/categories/' + lyItem.ly_id, lyPayload, 'PUT');
      else await lyApiSend('/admin/categories', lyPayload, 'POST');
      alert(lyItem ? '修改成功' : '新增成功');
      lyLoadCategories();
      return true;
    });
}

/**
 * 删除分类
 */
async function lyDeleteCategory(lyId) {
  if (!confirm('确定删除该分类吗？')) return;
  try {
    await lyApiSend('/admin/categories/' + lyId, null, 'DELETE');
    alert('删除成功');
    lyLoadCategories();
  } catch (lyErr) {
    alert(lyErr.message);
  }
}

/* ---------------- 用户管理 ---------------- */

/**
 * 加载用户列表
 */
async function lyLoadUsers() {
  try {
    const lyState = lyAdmin.ly_user;
    const lyData = await lyApiGet('/admin/users?page=' + lyState.page +
      '&pageSize=' + lyState.pageSize + '&keyword=' + encodeURIComponent(lyState.keyword));
    lyState.totalPages = Math.max(lyData.totalPages, 1);
    const lyTable = document.getElementById('lyUserTable');
    lyTable.innerHTML =
      '<thead><tr><th>ID</th><th>账号</th><th>昵称</th><th>角色</th><th>状态</th><th>注册时间</th><th>操作</th></tr></thead><tbody>' +
      (lyData.list.length ? lyData.list.map(function (lyItem) {
        return '<tr><td>' + lyItem.ly_id + '</td>' +
          '<td>' + lyEscapeHtml(lyItem.ly_username) + '</td>' +
          '<td>' + lyEscapeHtml(lyItem.ly_nickname) + '</td>' +
          '<td>' + (lyItem.ly_role === 'admin' ? '<span class="ly_tag">管理员</span>' : '普通用户') + '</td>' +
          '<td>' + (lyItem.ly_status === 1 ? '<span class="ly_tag">正常</span>' : '<span class="ly_tag ly_tag_off">禁用</span>') + '</td>' +
          '<td>' + lyFormatDate(lyItem.ly_created_at) + '</td>' +
          '<td><div class="ly_op">' +
            '<button type="button" data-uedit="' + lyItem.ly_id + '">编辑</button>' +
            '<button type="button" class="ly_del" data-udel="' + lyItem.ly_id + '">删除</button>' +
          '</div></td></tr>';
      }).join('') : '<tr><td colspan="7" class="ly_empty_row">暂无数据</td></tr>') +
      '</tbody>';

    lyTable.querySelectorAll('[data-uedit]').forEach(function (lyBtn) {
      const lyId = Number(lyBtn.dataset.uedit);
      lyBtn.addEventListener('click', function () { lyOpenUserModal(lyId); });
    });
    lyTable.querySelectorAll('[data-udel]').forEach(function (lyBtn) {
      lyBtn.addEventListener('click', function () { lyDeleteUser(Number(lyBtn.dataset.udel)); });
    });

    lyRenderPager('lyUserPager', lyState.page, lyState.totalPages, function (lyPage) {
      lyState.page = lyPage;
      lyLoadUsers();
    });
  } catch (lyErr) {
    console.error('[iCity][Admin] 用户列表加载失败：' + lyErr.message);
  }
}

/**
 * 打开用户编辑弹窗
 */
async function lyOpenUserModal(lyId) {
  const lyMe = lyGetUser();
  const lyData = await lyApiGet('/admin/users?page=1&pageSize=50');
  const lyItem = lyData.list.find(function (lyUser) { return lyUser.ly_id === lyId; });
  if (!lyItem) return;

  lyOpenModal('编辑用户',
    '<div class="ly_field"><label>账号</label><input value="' + lyEscapeHtml(lyItem.ly_username) + '" disabled></div>' +
    '<div class="ly_field"><label>昵称</label><input id="lyMF_UNick" maxlength="50" value="' +
      lyEscapeHtml(lyItem.ly_nickname) + '"></div>' +
    '<div class="ly_field"><label>角色</label><select id="lyMF_URole"' +
      (lyItem.ly_id === lyMe.id ? ' disabled' : '') + '>' +
      '<option value="user"' + (lyItem.ly_role === 'user' ? ' selected' : '') + '>普通用户</option>' +
      '<option value="admin"' + (lyItem.ly_role === 'admin' ? ' selected' : '') + '>管理员</option></select></div>' +
    '<div class="ly_field"><label>状态</label><select id="lyMF_UStatus">' +
      '<option value="1"' + (lyItem.ly_status === 1 ? ' selected' : '') + '>正常</option>' +
      '<option value="0"' + (lyItem.ly_status === 0 ? ' selected' : '') + '>禁用</option></select></div>',
    async function () {
      await lyApiSend('/admin/users/' + lyId, {
        nickname: document.getElementById('lyMF_UNick').value.trim(),
        role: document.getElementById('lyMF_URole').value,
        status: Number(document.getElementById('lyMF_UStatus').value)
      }, 'PUT');
      alert('修改成功');
      lyLoadUsers();
      return true;
    });
}

/**
 * 删除用户
 */
async function lyDeleteUser(lyId) {
  if (!confirm('确定删除该用户吗？')) return;
  try {
    await lyApiSend('/admin/users/' + lyId, null, 'DELETE');
    alert('删除成功');
    lyLoadUsers();
  } catch (lyErr) {
    alert(lyErr.message);
  }
}

/* ---------------- 通用弹窗与分页 ---------------- */

/**
 * 打开弹窗并绑定提交逻辑
 * @param {string} lyTitle 标题
 * @param {string} lyFieldsHtml 表单内容
 * @param {Function} lyOnSubmit 提交处理，返回 true 时关闭弹窗
 */
function lyOpenModal(lyTitle, lyFieldsHtml, lyOnSubmit) {
  const lyModal = document.getElementById('lyModal');
  document.getElementById('lyModalTitle').textContent = lyTitle;
  const lyForm = document.getElementById('lyModalForm');
  lyForm.innerHTML = lyFieldsHtml +
    '<div class="ly_modal_actions">' +
      '<button class="ly_btn" type="button" id="lyModalCancel">取消</button>' +
      '<button class="ly_btn ly_btn_main" type="submit">保存</button>' +
    '</div>';
  lyModal.hidden = false;

  document.getElementById('lyModalCancel').onclick = function () { lyModal.hidden = true; };
  lyForm.onsubmit = async function (lyEvent) {
    lyEvent.preventDefault();
    const lySaveBtn = lyForm.querySelector('button[type="submit"]');
    lySaveBtn.disabled = true;
    try {
      const lyShouldClose = await lyOnSubmit();
      if (lyShouldClose) lyModal.hidden = true;
    } catch (lyErr) {
      console.error('[iCity][Admin] 保存失败：' + lyErr.message);
      alert(lyErr.message);
    } finally {
      lySaveBtn.disabled = false;
    }
  };
}

/**
 * 渲染分页按钮
 */
function lyRenderPager(lyId, lyPage, lyTotalPages, lyOnClick) {
  const lyEl = document.getElementById(lyId);
  lyEl.innerHTML = '';

  const lyPrev = document.createElement('button');
  lyPrev.type = 'button';
  lyPrev.textContent = '‹';
  lyPrev.disabled = lyPage === 1;
  lyPrev.addEventListener('click', function () { lyOnClick(lyPage - 1); });
  lyEl.appendChild(lyPrev);

  for (let ly_i = 1; ly_i <= lyTotalPages; ly_i++) {
    const lyBtn = document.createElement('button');
    lyBtn.type = 'button';
    lyBtn.textContent = ly_i;
    if (ly_i === lyPage) lyBtn.className = 'ly_pager_on';
    lyBtn.addEventListener('click', function () { lyOnClick(ly_i); });
    lyEl.appendChild(lyBtn);
  }

  const lyNext = document.createElement('button');
  lyNext.type = 'button';
  lyNext.textContent = '›';
  lyNext.disabled = lyPage === lyTotalPages;
  lyNext.addEventListener('click', function () { lyOnClick(lyPage + 1); });
  lyEl.appendChild(lyNext);
}

/**
 * 后台页面初始化
 */
async function lyInitAdmin() {
  if (!(await lyGuard())) return;

  document.getElementById('lyAsideNav').addEventListener('click', function (lyEvent) {
    const lyBtn = lyEvent.target.closest('.ly_nav_item');
    if (!lyBtn) return;
    const lyTitles = { Dash: '仪表盘', Diary: '日记管理', Category: '分类管理', User: '用户管理' };
    lySwitchPane(lyBtn.dataset.pane, lyTitles[lyBtn.dataset.pane]);
  });

  document.getElementById('lyLogoutBtn').addEventListener('click', function () {
    if (confirm('确定退出登录吗？')) lyLogout();
  });

  document.getElementById('lyModalClose').addEventListener('click', function () {
    document.getElementById('lyModal').hidden = true;
  });
  document.getElementById('lyModal').addEventListener('click', function (lyEvent) {
    if (lyEvent.target.id === 'lyModal') lyEvent.currentTarget.hidden = true;
  });

  document.getElementById('lyDiarySearchBtn').addEventListener('click', function () {
    lyAdmin.ly_diary.keyword = document.getElementById('lyDiarySearch').value.trim();
    lyAdmin.ly_diary.page = 1;
    lyLoadDiary();
  });
  document.getElementById('lyDiaryAddBtn').addEventListener('click', function () { lyOpenDiaryModal(0); });

  document.getElementById('lyCategoryAddBtn').addEventListener('click', function () { lyOpenCategoryModal(null); });

  document.getElementById('lyUserSearchBtn').addEventListener('click', function () {
    lyAdmin.ly_user.keyword = document.getElementById('lyUserSearch').value.trim();
    lyAdmin.ly_user.page = 1;
    lyLoadUsers();
  });

  window.addEventListener('resize', function () {
    if (lyAdmin.ly_pane === 'Dash') lyLoadDashboard();
  });

  lyAdmin.ly_categories = await lyApiGet('/categories');
  lyLoadDashboard();
  console.log('[iCity][Admin] 后台初始化完成');
}

document.addEventListener('DOMContentLoaded', lyInitAdmin);
