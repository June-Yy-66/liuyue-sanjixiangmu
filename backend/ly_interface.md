# iCity 接口文档（ly_interface.md）

> 姓名：刘悦 | 学号：24002120220 | 大模型：DeepSeek-V4.1-Flash
> 统一响应格式：`{ "code": 0, "msg": "提示信息", "message": "提示信息", "data": {...} }`，`code=0` 成功，非 0 失败。`message` 与 `msg` 内容一致，用于兼容课程模板字段名。

---

## 1. 服务健康检查

- 接口路径：`/api/health`
- HTTP 方法：`GET`
- 请求参数：无
- 响应示例：

```json
{
  "code": 0,
  "msg": "服务与数据库正常",
  "data": { "time": "2026-12-05T04:49:30.670Z" }
}
```

- 修改时间：2026-12-05

---

## 2. 日记列表

- 接口路径：`/api/diaries`
- HTTP 方法：`GET`
- 请求参数（query）：

| 参数 | 必填 | 说明 | 示例 |
|---|---|---|---|
| page | 否 | 页码，默认 1 | `1` |
| pageSize | 否 | 每页条数，默认 6，最大 20 | `3` |
| categoryId | 否 | 分类 ID | `2` |
| keyword | 否 | 标题/摘要/正文关键字 | `雨` |

- 响应示例：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "list": [{
      "ly_id": 12, "ly_title": "麦理浩径徒步", "ly_summary": "走了十公里……",
      "ly_cover": "images/ly_feed_harbour.jpg", "ly_likes": 143, "ly_views": 1890,
      "ly_created_at": "2026-12-01T09:40:00.000Z", "ly_author_id": 4,
      "ly_category_id": 3, "ly_nickname": "林间", "ly_avatar": "images/ly_feed_harbour.jpg",
      "ly_category_name": "自然", "ly_slug": "nature"
    }],
    "total": 12, "page": 1, "pageSize": 3, "totalPages": 4
  }
}
```

- 修改时间：2026-12-05
- 补充（2026-12-05）：列表项新增 `ly_username` 字段，供前端显示 @账号

## 3. 日记详情

- 接口路径：`/api/diaries/:id`
- HTTP 方法：`GET`
- 请求参数：路径参数 `id`（示例 `/api/diaries/1`）
- 响应示例：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "detail": { "ly_id": 1, "ly_title": "维港夜色", "ly_content": "傍晚六点半……", "ly_views": 1561, "ly_nickname": "六月雨", "ly_category_name": "夜景" },
    "related": [{ "ly_id": 3, "ly_title": "长洲岛的一日", "ly_cover": "images/ly_feed_beach.jpg" }]
  }
}
```

- 说明：每次请求浏览量 +1；`related` 为同分类的 3 条推荐
- 修改时间：2026-12-05

## 4. 日记搜索

- 接口路径：`/api/diaries/search`
- HTTP 方法：`GET`
- 请求参数：`keyword`（必填，兼容 `kw`）、`page`、`pageSize`

| 参数 | 必填 | 示例 |
|---|---|---|
| keyword | 是 | `雨` |
| kw | 否 | 与 keyword 等价，兼容课程示例参数名 |
| page | 否 | `1` |
| pageSize | 否 | `6` |

- 响应示例：与列表接口一致，额外返回 `keyword`
- 失败示例：`{"code":1102,"msg":"请输入搜索关键字","data":null}`
- 修改时间：2026-12-05

## 5. 分类列表

- 接口路径：`/api/categories`
- HTTP 方法：`GET`
- 请求参数：无
- 响应示例：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": [
    { "ly_id": 1, "ly_name": "城市", "ly_slug": "city", "ly_sort": 1, "ly_count": 2 }
  ]
}
```

- 修改时间：2026-12-05

## 6. 用户注册

- 接口路径：`/api/users/register`
- HTTP 方法：`POST`
- 请求参数（JSON）：

```json
{ "username": "ly_test_001", "nickname": "测试用户", "password": "123456" }
```

- 响应示例：`{"code":0,"msg":"注册成功","data":{"id":9}}`
- 失败码：1001 账号格式、1002 密码长度、1003 昵称、1004 账号已存在
- 说明：密码 bcrypt 加密存储
- 修改时间：2026-12-05

## 7. 用户登录

- 接口路径：`/api/users/login`
- HTTP 方法：`POST`
- 请求参数（JSON）：`{ "username": "admin", "password": "liuyue2026" }`
- 响应示例：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": { "id": 1, "username": "admin", "nickname": "刘悦", "role": "admin" }
  }
}
```

- 失败码：1005 账号或密码错误、1006 账号被禁用
- 修改时间：2026-12-05

## 8. 当前登录用户

- 接口路径：`/api/users/me`
- HTTP 方法：`GET`
- 请求头：`Authorization: Bearer <token>`
- 响应示例：`{"code":0,"msg":"操作成功","data":{"ly_id":1,"ly_username":"admin","ly_nickname":"刘悦","ly_role":"admin"}}`
- 未登录：`{"code":401,"msg":"未登录，请先登录"}`（HTTP 401）
- 修改时间：2026-12-05

## 9. 后台-日记列表

- 接口路径：`/api/admin/diaries`
- HTTP 方法：`GET`
- 请求头：`Authorization: Bearer <token>`（管理员）
- 请求参数：`page`、`pageSize`（默认 8）、`keyword`、`categoryId`
- 响应示例：`{"code":0,"msg":"操作成功","data":{"list":[...],"total":12,"page":1,"pageSize":8,"totalPages":2}}`
- 说明：包含草稿（`ly_status=0`）
- 修改时间：2026-12-05

## 10. 后台-新增日记

- 接口路径：`/api/admin/diaries`
- HTTP 方法：`POST`
- 请求参数（JSON）：

```json
{ "title": "接口测试日记", "summary": "测试", "content": "测试内容", "cover": "images/ly_feed_harbour.jpg", "authorId": 1, "categoryId": 1, "status": 1 }
```

- 响应示例：`{"code":0,"msg":"新增成功","data":{"id":13}}`
- 修改时间：2026-12-05

## 11. 后台-修改日记

- 接口路径：`/api/admin/diaries/:id`
- HTTP 方法：`PUT`
- 请求参数（JSON）：同新增日记
- 响应示例：`{"code":0,"msg":"修改成功","data":null}`
- 修改时间：2026-12-05

## 12. 后台-删除日记

- 接口路径：`/api/admin/diaries/:id`
- HTTP 方法：`DELETE`
- 响应示例：`{"code":0,"msg":"删除成功","data":null}`
- 修改时间：2026-12-05

## 13. 后台-分类列表

- 接口路径：`/api/admin/categories`
- HTTP 方法：`GET`
- 响应格式同 `/api/categories`
- 修改时间：2026-12-05

## 14. 后台-分类增删改

- 新增：`POST /api/admin/categories`，参数 `{ "name": "测试分类", "slug": "ly_test_cat", "sort": 99 }` → `{"code":0,"msg":"新增成功","data":{"id":9}}`
- 修改：`PUT /api/admin/categories/:id`，参数同上 → `{"code":0,"msg":"修改成功"}`
- 删除：`DELETE /api/admin/categories/:id` → 分类下有日记时返回 `{"code":1203,"msg":"该分类下仍有日记，无法删除"}`
- 修改时间：2026-12-05

## 15. 后台-用户列表

- 接口路径：`/api/admin/users`
- HTTP 方法：`GET`
- 请求参数：`page`、`pageSize`（默认 8）、`keyword`
- 响应示例：`{"code":0,"msg":"操作成功","data":{"list":[...],"total":9,"page":1,"pageSize":8,"totalPages":2}}`
- 修改时间：2026-12-05

## 16. 后台-修改/删除用户

- 修改：`PUT /api/admin/users/:id`，参数 `{ "nickname": "测试用户改", "role": "user", "status": 0 }` → `{"code":0,"msg":"修改成功"}`
- 删除：`DELETE /api/admin/users/:id` → 不能删除自己（1204），有日记时禁止删除（1205）
- 修改时间：2026-12-05

## 17. 后台-仪表盘统计

- 接口路径：`/api/admin/dashboard`
- HTTP 方法：`GET`
- 请求头：`Authorization: Bearer <token>`（管理员）
- 响应示例：

```json
{
  "code": 0,
  "msg": "操作成功",
  "data": {
    "diary": { "lyTotal": 12, "lyLikes": 1193, "lyViews": 14401 },
    "userTotal": 8,
    "categoryTotal": 8,
    "byCategory": [{ "ly_name": "自然", "lyCount": 3 }],
    "trend": [
      { "lyDay": "12-03", "lyCount": 0 },
      { "lyDay": "12-04", "lyCount": 1 },
      { "lyDay": "12-05", "lyCount": 0 },
      { "lyDay": "12-06", "lyCount": 2 },
      { "lyDay": "12-07", "lyCount": 1 },
      { "lyDay": "12-08", "lyCount": 2 },
      { "lyDay": "12-09", "lyCount": 1 }
    ]
  }
}
```

- 说明：`byCategory` 供柱状图、`trend` 供折线图使用；`trend` 固定返回近 7 天（`lyDay` 为 `MM-DD`），无新增日期补 0
- 修改时间：2026-12-09

## 鉴权说明

所有 `/api/admin/*` 接口依次经过 `lyAuthRequired` 与 `lyAdminRequired`；无 token 实测返回 HTTP 401，非管理员返回 HTTP 403。

---

## 18. AI 客服「小i」对话

- 接口路径：`/api/chat`
- HTTP 方法：`POST`
- 请求参数（JSON）：

| 参数 | 必填 | 说明 | 示例 |
|---|---|---|---|
| messages | 是 | 对话数组，后端仅取最近 10 条，单条最长 500 字 | `[{"role":"user","content":"怎么发布日记？"}]` |

请求示例：

```json
{
  "messages": [
    { "role": "user", "content": "你好，你是谁？" }
  ]
}
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "回复成功",
  "data": {
    "reply": "你好呀！我是小i，iCity日记社区的智能客服，有问题随时问我哦～",
    "model": "Qwen/Qwen2.5-7B-Instruct"
  }
}
```

- 说明：后端代理调用硅基流动 `https://api.siliconflow.cn/v1/chat/completions`，密钥只存放在 `backend/.env` 的 `SILICONFLOW_API_KEY`，模型由 `SILICONFLOW_MODEL` 配置；默认人设为 iCity 客服小i。
- 错误码：2001 未配置密钥、2002 消息为空、2003 上游接口异常、2004 返回内容为空、2005 请求超时（30 秒）
- 修改时间：2026-12-07

## 19. 登录注册校验增强（2026-12-07）

### 19.1 用户注册

- 接口路径：`/api/users/register`
- HTTP 方法：`POST`
- 请求参数：

```json
{
  "username": "testly01",
  "email": "testly01@icity.com",
  "nickname": "小悦",
  "password": "abc123",
  "phone": ""
}
```

- 校验规则：
  - 用户名 `^[a-zA-Z0-9_]{4,20}$`
  - 密码长度 6-20 位
  - 邮箱必填，`^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$`
  - 手机号选填，填写时需匹配 `^1[3-9]\d{9}$`
- 响应示例：

```json
{ "code": 0, "msg": "注册成功", "data": { "id": 10 } }
```

- 错误码：1001 用户名格式、1002 密码长度、1003 昵称为空、1004 用户名已注册、1007 邮箱格式、1008 手机号格式、1009 邮箱已注册

### 19.2 用户登录

- 接口路径：`/api/users/login`
- HTTP 方法：`POST`
- 请求参数：

```json
{ "username": "testly01@icity.com", "password": "abc123" }
```

- 说明：`username` 字段可传用户名、邮箱或手机号，后端统一正则校验后查询。
- 响应示例：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "eyJhbGciOi...",
    "user": { "id": 10, "username": "testly01", "email": "testly01@icity.com", "nickname": "小悦", "avatar": "images/ly_detail_bay.jpg", "role": "user" }
  }
}
```

- 错误码：1002 密码长度、1005 账号或密码错误、1006 账号被禁用、1010 账号格式不正确

### 19.3 当前登录用户

- 接口路径：`/api/users/me`
- HTTP 方法：`GET`
- 请求头：`Authorization: Bearer <token>`
- 响应 data 新增 `ly_email`、`ly_phone` 字段，前端刷新后据此保持登录态。
- 修改时间：2026-12-07

## 20. 后台鉴权说明（2026-12-07）

- 管理接口统一前缀 `/api/admin`，路由层统一挂载 `lyAuthRequired` + `lyAdminRequired`，无需逐个接口重复校验。
- 未携带或 token 无效：

```json
{ "code": 401, "msg": "未登录，请先登录", "data": null }
```

- 已登录但非管理员：

```json
{ "code": 403, "msg": "无管理员权限", "data": null }
```

- 前端处理：
  - `admin.html` 加载时先调用 `/api/users/me` 校验 token 与角色，失败跳转 `login.html?redirect=admin.html`。
  - `lyApiGet` / `lyApiSend` 统一拦截 HTTP 401 或 `code=401`，清除本地登录态并跳转登录页。
  - 管理员登录成功后回跳 `admin.html`，普通用户登录回跳 `index.html` 或 `redirect` 指定页面。
- 修改时间：2026-12-07

