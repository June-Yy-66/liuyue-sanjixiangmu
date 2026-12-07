/*
  姓名：刘悦 | 学号：24002120220
  时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
  功能：AI 客服「小i」聊天页交互（发送消息、打字动画、快捷提问、会话本地保存）
*/

/* 会话存储键 */
const LY_CHAT_STORE_KEY = 'ly_chat_history';

/* 本地会话状态：{ role: 'user' | 'assistant', content: string } */
const ly_chatState = {
  ly_history: [],
  ly_sending: false
};

/* 客服头像（与页头保持一致的机器人形象） */
const LY_CHAT_AVATAR_SVG =
  '<svg viewBox="0 0 48 48" fill="none">' +
    '<rect x="11" y="14" width="26" height="22" rx="8" fill="#4a7fd4"/>' +
    '<circle cx="19.5" cy="24" r="2.6" fill="#ffffff"/>' +
    '<circle cx="28.5" cy="24" r="2.6" fill="#ffffff"/>' +
    '<path d="M20 30.5c2.6 1.8 5.4 1.8 8 0" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M24 14V9" stroke="#4a7fd4" stroke-width="2.4" stroke-linecap="round"/>' +
    '<circle cx="24" cy="7" r="2.2" fill="#8fc8e8"/>' +
  '</svg>';

/* 默认欢迎语 */
const LY_CHAT_WELCOME = '你好呀，我是 iCity 的智能客服小i～\n' +
  '写日记、发动态、分类搜索、登录注册、个人资料这些问题都可以问我，直接说就好。';

/**
 * 读取本地保存的会话记录
 */
function ly_chatLoadHistory() {
  try {
    const lyData = JSON.parse(localStorage.getItem(LY_CHAT_STORE_KEY) || '[]');
    ly_chatState.ly_history = Array.isArray(lyData)
      ? lyData.filter(function (lyMsg) {
          return lyMsg && (lyMsg.role === 'user' || lyMsg.role === 'assistant') &&
            typeof lyMsg.content === 'string';
        })
      : [];
  } catch (lyErr) {
    console.error('[iCity] 聊天记录解析失败：' + lyErr.message);
    ly_chatState.ly_history = [];
  }
}

/**
 * 把当前会话写入 localStorage
 */
function ly_chatSaveHistory() {
  try {
    localStorage.setItem(LY_CHAT_STORE_KEY,
      JSON.stringify(ly_chatState.ly_history.slice(-40)));
  } catch (lyErr) {
    console.error('[iCity] 聊天记录保存失败：' + lyErr.message);
  }
}

/**
 * 滚动对话区到底部
 */
function ly_chatScrollBottom() {
  const lyBody = document.getElementById('lyChatBody');
  lyBody.scrollTop = lyBody.scrollHeight;
}

/**
 * 在对话区追加一条消息气泡
 * @param {string} lyRole user 或 assistant
 * @param {string} lyText 消息内容
 * @param {boolean} lyIsError 是否为错误提示
 */
function ly_chatAppendBubble(lyRole, lyText, lyIsError) {
  const lyList = document.getElementById('lyChatList');
  const lyItem = document.createElement('li');
  const lyIsUser = lyRole === 'user';
  lyItem.className = 'ly_msg ' + (lyIsUser ? 'ly_msg_user' : 'ly_msg_bot') +
    (lyIsError ? ' ly_msg_error' : '');

  const lyAvatar = lyIsUser ? '' :
    '<span class="ly_msg_avatar" aria-hidden="true">' + LY_CHAT_AVATAR_SVG + '</span>';
  lyItem.innerHTML = lyAvatar +
    '<div class="ly_bubble">' + lyEscapeHtml(lyText) + '</div>';

  lyList.appendChild(lyItem);
  ly_chatScrollBottom();
}

/**
 * 显示「小i正在输入」动画气泡，返回该节点便于移除
 */
function ly_chatShowTyping() {
  const lyList = document.getElementById('lyChatList');
  const lyItem = document.createElement('li');
  lyItem.className = 'ly_msg ly_msg_bot';
  lyItem.id = 'lyChatTyping';
  lyItem.innerHTML =
    '<span class="ly_msg_avatar" aria-hidden="true">' + LY_CHAT_AVATAR_SVG + '</span>' +
    '<div class="ly_bubble"><span class="ly_typing"><i></i><i></i><i></i></span></div>';
  lyList.appendChild(lyItem);
  ly_chatScrollBottom();
  return lyItem;
}

/**
 * 移除「正在输入」动画气泡
 */
function ly_chatHideTyping() {
  const lyTyping = document.getElementById('lyChatTyping');
  if (lyTyping) lyTyping.remove();
}

/**
 * 设置输入区可用状态（请求期间禁止重复发送）
 */
function ly_chatSetBusy(lyBusy) {
  ly_chatState.ly_sending = lyBusy;
  document.getElementById('lyChatSend').disabled = lyBusy;
  document.getElementById('lyChatInput').disabled = lyBusy;
}

/**
 * 发送一条消息：先上屏用户气泡，再请求后端 /api/chat 获取小i回复
 * @param {string} lyText 用户输入内容
 */
async function ly_chatSend(lyText) {
  const lyContent = String(lyText || '').trim();
  if (!lyContent || ly_chatState.ly_sending) return;

  ly_chatAppendBubble('user', lyContent);
  ly_chatState.ly_history.push({ role: 'user', content: lyContent });
  ly_chatSaveHistory();
  ly_chatSetBusy(true);
  ly_chatShowTyping();

  try {
    const lyData = await lyApiSend('/chat', {
      messages: ly_chatState.ly_history.slice(-10)
    });
    ly_chatHideTyping();
    ly_chatAppendBubble('assistant', lyData.reply);
    ly_chatState.ly_history.push({ role: 'assistant', content: lyData.reply });
    ly_chatSaveHistory();
    console.log('[iCity] 小i 回复完成，使用模型：' + (lyData.model || '未知'));
  } catch (lyErr) {
    ly_chatHideTyping();
    ly_chatAppendBubble('assistant', '小i 暂时连不上啦：' + lyErr.message + '，请稍后再试～', true);
    console.error('[iCity] 小i 回复失败：' + lyErr.message);
  } finally {
    ly_chatSetBusy(false);
    document.getElementById('lyChatInput').focus();
  }
}

/**
 * 根据输入框内容自适应高度
 */
function ly_chatAutoResize() {
  const lyInput = document.getElementById('lyChatInput');
  lyInput.style.height = 'auto';
  lyInput.style.height = Math.min(lyInput.scrollHeight, 80) + 'px';
}

/**
 * 渲染已有会话；没有记录时展示欢迎语
 */
function ly_chatRenderHistory() {
  const lyList = document.getElementById('lyChatList');
  lyList.innerHTML = '';
  if (!ly_chatState.ly_history.length) {
    ly_chatAppendBubble('assistant', LY_CHAT_WELCOME);
    return;
  }
  ly_chatState.ly_history.forEach(function (lyMsg) {
    ly_chatAppendBubble(lyMsg.role, lyMsg.content);
  });
}

/**
 * 清空会话记录并恢复欢迎语
 */
function ly_chatClear() {
  if (!window.confirm('确定要清空与小i的聊天记录吗？')) return;
  ly_chatState.ly_history = [];
  ly_chatSaveHistory();
  ly_chatRenderHistory();
  console.log('[iCity] 已清空小i聊天记录');
}

/**
 * 聊天页初始化入口
 */
function ly_chatInit() {
  ly_chatLoadHistory();
  ly_chatRenderHistory();

  document.getElementById('lyChatForm').addEventListener('submit', function (lyEvent) {
    lyEvent.preventDefault();
    const lyInput = document.getElementById('lyChatInput');
    const lyText = lyInput.value;
    lyInput.value = '';
    ly_chatAutoResize();
    ly_chatSend(lyText);
  });

  const lyInput = document.getElementById('lyChatInput');
  lyInput.addEventListener('input', ly_chatAutoResize);
  lyInput.addEventListener('keydown', function (lyEvent) {
    if (lyEvent.key === 'Enter' && !lyEvent.shiftKey && !lyEvent.isComposing) {
      lyEvent.preventDefault();
      document.getElementById('lyChatForm').requestSubmit();
    }
  });

  document.querySelectorAll('.ly_chat_chip').forEach(function (lyChip) {
    lyChip.addEventListener('click', function () {
      ly_chatSend(lyChip.getAttribute('data-q'));
    });
  });

  document.getElementById('lyChatClear').addEventListener('click', ly_chatClear);

  /* 返回上一页；直接从地址栏打开时回到首页 */
  document.getElementById('lyChatBack').addEventListener('click', function (lyEvent) {
    lyEvent.preventDefault();
    if (window.history.length > 1) window.history.back();
    else window.location.href = 'index.html';
  });

  ly_chatScrollBottom();
  console.log('[iCity] 客服小i 聊天页加载完成，历史消息 ' + ly_chatState.ly_history.length + ' 条');
}

document.addEventListener('DOMContentLoaded', ly_chatInit);
