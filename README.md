# iCity 移动端日记社区

> 高级网页三级项目 · 作者：刘悦（24002120220）

iCity 是一套移动端日记社区应用：前台包含欢迎页、首页、列表、世界动态、个人详情、登录、注册、程序设置和 AI 客服共 9 个页面；后端基于 Node.js + Express + MySQL 提供 23 个 RESTful 接口；另含一套带仪表盘的后台管理系统，可对日记、分类、用户三个实体进行增删改查、搜索与分页。

线上静态预览：<https://june-yy-66.github.io/liuyue-sanjixiangmu/>
（GitHub Pages 仅托管静态页面，登录、列表等依赖接口的功能需在本地运行后端）

## 功能概览

- **前台页面**：欢迎启动页、首页（轮播 + 推荐）、列表（分类下拉筛选 + 分页）、世界动态（频道切换 + 点赞）、个人详情（URL 传参 + 相关推荐）、登录、注册、程序设置、AI 客服「小i」
- **登录注册**：用户名/邮箱/手机号登录，正则校验，bcrypt 密码加密，JWT 登录态保持（刷新不丢失）
- **AI 客服**：聊天页支持快捷提问、气泡对话、打字动画、会话记忆，后端代理硅基流动大模型，密钥不下发前端
- **后台管理**：日记、分类、用户三实体 CRUD + 搜索 + 分页；未登录接口返回 401，前端统一拦截并跳转登录
- **数据仪表盘**：日记总量、浏览量、点赞、用户数统计，分类分布柱状图与近 7 天新增折线图，全部由统计接口驱动
- **交互与动画**：轮播、Tab 切换、下拉筛选、分页、表单校验、localStorage 记忆等 16 处 JS 效果，5 处 CSS 动画

## 技术架构

| 层次 | 技术选型 |
| --- | --- |
| 前端 | 原生 HTML5 + CSS3 + JavaScript（ES6+），Flex/Grid 布局，rem 移动端适配，无框架、无第三方库、无 CDN |
| 后端 | Node.js + Express，MVC 分层（routes / controllers / models），cors、jsonwebtoken、bcryptjs、dotenv |
| 数据库 | MySQL 8，库名 `ly_icity`，mysql2 连接池 |
| 图表 | 原生 Canvas 手写柱状图与折线图，数据来自统计接口 |

### 目录结构

```text
高级网页三级项目/
├── AGENTS.md                  # 项目开发规范
├── README.md                  # 项目说明（本文件）
├── index.html                 # GitHub Pages 入口，跳转 frontend/welcome.html
├── backend/                   # 后端服务
│   ├── app.js                 # 应用入口（默认端口 8220）
│   ├── config/                # 数据库连接配置
│   ├── controllers/           # 控制器
│   ├── models/                # 数据模型
│   ├── routes/                # 路由
│   ├── middleware/            # JWT 鉴权中间件
│   ├── utils/                 # 统一响应等工具
│   ├── ly_icity.sql           # 数据库导出（含建表与测试数据）
│   ├── ly_interface.md        # 接口文档
│   ├── ly_database.md         # 数据库变更记录
│   └── .env.example           # 环境变量模板
├── frontend/                  # 前端静态资源
│   ├── welcome.html           # 欢迎启动页
│   ├── index.html             # 首页
│   ├── list.html              # 列表页
│   ├── detail.html            # 世界动态页
│   ├── profile.html           # 个人详情页（URL 传参）
│   ├── login.html / register.html
│   ├── about.html             # 程序设置
│   ├── chat.html              # AI 客服
│   ├── admin.html             # 后台管理
│   ├── css/ js/ images/ fonts/ data/
│   └── 刘悦-三级项目展示-iCity.html
└── docs/                      # 接口文档、数据库文档、测试截图、AI 使用说明
```

## 本地运行步骤

### 1. 准备环境

- Node.js 18 及以上
- MySQL 8.0 及以上
- 依赖安装建议使用国内镜像：

```bash
npm config set registry https://registry.npmmirror.com
```

### 2. 初始化数据库

使用 MySQL 客户端导入建库建表脚本（文件内已包含 `CREATE DATABASE` 与测试数据）：

```bash
mysql -u root -p < backend/ly_icity.sql
```

导入后应得到库 `ly_icity` 及 4 张表：`ly_user`、`ly_category`、`ly_diary`、`ly_comment`，并附带 8 个用户、8 个分类、12 篇日记、16 条评论的测试数据。

### 3. 配置环境变量

在 `backend/` 下新建 `.env`（可复制 `.env.example`），填写：

```ini
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=你的数据库密码
DB_NAME=ly_icity
PORT=8220
JWT_SECRET=自定义的密钥
SILICONFLOW_API_KEY=硅基流动 API Key
SILICONFLOW_MODEL=Qwen/Qwen2.5-7B-Instruct
```

`.env` 已在 `.gitignore` 中排除，不会提交到仓库。

### 4. 安装依赖并启动后端

```bash
cd backend
npm i
node app.js
```

启动后访问 <http://localhost:8220>，健康检查接口：<http://localhost:8220/api/health>。

后端同时通过 `express.static` 托管 `frontend/`，因此页面直接访问：

- 欢迎页：<http://localhost:8220/welcome.html>
- 首页：<http://localhost:8220/index.html>
- 后台：<http://localhost:8220/admin.html>

> 如果前端部署在 GitHub Pages 等公网地址，需要把后端部署到公网并在 `frontend/js/ly_api.js` 中把 `LY_PUBLIC_API` 指向公网接口地址（必须是 HTTPS）。

### 5. 默认账号

| 角色 | 用户名 | 邮箱 | 密码 |
| --- | --- | --- | --- |
| 管理员 | `admin` | `admin@icity.com` | `liuyue2026` |
| 普通用户 | `liuyue` | `liuyue@icity.com` | `liuyue2026` |
| 其他测试用户 | `adao`、`linjian` 等 | 用户名@icity.com | `123456` |

## 接口说明

- 所有接口以 `/api/` 为前缀，统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {} }`
- 前台接口：列表、详情、搜索、分类、注册、登录、当前用户、AI 对话
- 后台接口：`/api/admin/*`，需在请求头携带 `Authorization: Bearer <token>`
- 完整请求参数与响应示例见 [backend/ly_interface.md](backend/ly_interface.md) 和 [docs/接口文档.html](docs/接口文档.html)

## 相关文档

- [接口文档](docs/接口文档.html)
- [数据库设计文档](docs/数据库设计文档.html)
- [后台管理说明](docs/后台管理说明.html)
- [AI 使用说明与项目总结](docs/AI使用说明与项目总结.html)
- [接口测试截图](docs/接口测试截图)
- [Postman 集合](docs/liuyue_iCity.postman_collection.json)
