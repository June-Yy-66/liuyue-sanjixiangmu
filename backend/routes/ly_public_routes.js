/**
 * 姓名：刘悦 | 学号：24002120220
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 功能：前台日记与分类路由
 */
const express = require('express');
const { lyDiaryList, lyDiaryDetail, lyDiarySearch } = require('../controllers/ly_diary_controller');
const { lyCategoryList } = require('../controllers/ly_category_controller');
const { lyChatReply } = require('../controllers/ly_chat_controller');

const lyRouter = express.Router();

lyRouter.post('/chat', lyChatReply);
lyRouter.get('/diaries/search', lyDiarySearch);
lyRouter.get('/diaries', lyDiaryList);
lyRouter.get('/diaries/:id', lyDiaryDetail);
lyRouter.get('/categories', lyCategoryList);

module.exports = lyRouter;
