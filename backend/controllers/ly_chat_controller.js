/**
 * 姓名：刘悦 | 学号：24002120220
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 功能：AI 客服「小i」对话接口（后端代理调用硅基流动 SiliconFlow 大模型）
 * 说明：API Key 仅存放在 backend/.env，前端不接触密钥
 */
const { lyOk, lyFail } = require('../utils/ly_response');

const LY_CHAT_URL = 'https://api.siliconflow.cn/v1/chat/completions';

/* 客服小i的人设 */
const LY_SYSTEM_PROMPT = [
  '你是 iCity 日记社区 App 的智能客服，名字叫小i。',
  '你说话亲切、简洁，像朋友一样，回答控制在 120 字以内，纯文本不使用 Markdown 语法。',
  '你负责解答 iCity 的产品使用问题：写日记、发布动态、分类筛选、搜索、点赞评论、',
  '注册登录、个人主页、账户与隐私设置、活动卡片（生日卡/周年卡/邀请函）等。',
  '遇到与 iCity 无关的问题，可以简单回应后再引导回日记与社区话题。',
  '不知道的问题不要编造，建议用户到「程序设置」中联系人工客服。'
].join('');

/**
 * AI 客服对话
 * POST /api/chat
 * 请求体：{ "messages": [{ "role": "user", "content": "怎么发布日记？" }] }
 */
async function lyChatReply(req, res, next) {
  try {
    const lyApiKey = process.env.SILICONFLOW_API_KEY;
    const lyModel = process.env.SILICONFLOW_MODEL || 'Qwen/Qwen2.5-7B-Instruct';
    if (!lyApiKey) {
      return lyFail(res, '未配置 SILICONFLOW_API_KEY，请在 backend/.env 中填写', 2001);
    }

    /* 只接受最近 10 条有效对话，单条内容截断到 500 字，防止请求过大 */
    const lyRawMessages = Array.isArray(req.body.messages) ? req.body.messages : [];
    const lyHistory = lyRawMessages
      .filter(function (lyMsg) {
        return lyMsg && typeof lyMsg.content === 'string' && lyMsg.content.trim();
      })
      .slice(-10)
      .map(function (lyMsg) {
        return {
          role: lyMsg.role === 'assistant' ? 'assistant' : 'user',
          content: String(lyMsg.content).trim().slice(0, 500)
        };
      });

    if (!lyHistory.length) {
      return lyFail(res, '请先输入想咨询的问题', 2002);
    }

    const lyController = new AbortController();
    const lyTimer = setTimeout(function () { lyController.abort(); }, 30000);
    let lyResp;
    let lyJson;
    try {
      lyResp = await fetch(LY_CHAT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + lyApiKey
        },
        body: JSON.stringify({
          model: lyModel,
          messages: [{ role: 'system', content: LY_SYSTEM_PROMPT }].concat(lyHistory),
          temperature: 0.7,
          max_tokens: 512,
          stream: false
        }),
        signal: lyController.signal
      });
      lyJson = await lyResp.json();
    } finally {
      clearTimeout(lyTimer);
    }

    if (!lyResp.ok) {
      console.error('[iCity] 硅基流动接口返回异常：HTTP ' + lyResp.status,
        JSON.stringify(lyJson).slice(0, 300));
      return lyFail(res, 'AI 服务暂时不可用（HTTP ' + lyResp.status + '），请稍后再试', 2003);
    }

    const lyChoice = lyJson && lyJson.choices && lyJson.choices[0];
    const lyReply = lyChoice && lyChoice.message && lyChoice.message.content
      ? String(lyChoice.message.content).trim()
      : '';
    if (!lyReply) {
      return lyFail(res, 'AI 没有返回内容，请重新提问', 2004);
    }

    console.log('[iCity] 小i 回复成功，模型：' + (lyJson.model || lyModel));
    lyOk(res, { reply: lyReply, model: lyJson.model || lyModel }, '回复成功');
  } catch (lyErr) {
    if (lyErr.name === 'AbortError') {
      return lyFail(res, 'AI 响应超时，请稍后再试', 2005);
    }
    next(lyErr);
  }
}

module.exports = { lyChatReply };
