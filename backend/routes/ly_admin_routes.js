/**
 * 姓名：刘悦 | 学号：24002120220
 * 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 功能：后台管理路由（全部需登录且为管理员）
 */
const express = require('express');
const { lyAuthRequired, lyAdminRequired } = require('../middleware/ly_auth');
const {
  lyAdminDiaryList, lyAdminDiaryCreate, lyAdminDiaryUpdate, lyAdminDiaryDelete,
  lyAdminCategoryList, lyAdminCategoryCreate, lyAdminCategoryUpdate, lyAdminCategoryDelete,
  lyAdminUserList, lyAdminUserUpdate, lyAdminUserDelete, lyAdminDashboard
} = require('../controllers/ly_admin_controller');

const lyRouter = express.Router();

lyRouter.use(lyAuthRequired, lyAdminRequired);

lyRouter.get('/dashboard', lyAdminDashboard);

lyRouter.get('/diaries', lyAdminDiaryList);
lyRouter.post('/diaries', lyAdminDiaryCreate);
lyRouter.put('/diaries/:id', lyAdminDiaryUpdate);
lyRouter.delete('/diaries/:id', lyAdminDiaryDelete);

lyRouter.get('/categories', lyAdminCategoryList);
lyRouter.post('/categories', lyAdminCategoryCreate);
lyRouter.put('/categories/:id', lyAdminCategoryUpdate);
lyRouter.delete('/categories/:id', lyAdminCategoryDelete);

lyRouter.get('/users', lyAdminUserList);
lyRouter.put('/users/:id', lyAdminUserUpdate);
lyRouter.delete('/users/:id', lyAdminUserDelete);

module.exports = lyRouter;
