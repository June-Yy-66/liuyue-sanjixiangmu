# iCity 数据库构建记录（ly_database.md）

> 姓名：刘悦 | 学号：24002120220 | 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
> 说明：按执行顺序记录，仅凭本文件即可在新机器上完整重建数据库。
> 连接凭据见 `backend/.env`（DB_USER、DB_PASSWORD、DB_HOST、DB_NAME），本文件不含密码。

## 1. 创建数据库

```sql
CREATE DATABASE IF NOT EXISTS ly_icity DEFAULT CHARSET utf8mb4 COLLATE utf8mb4_general_ci;
USE ly_icity;
```

## 2. 用户表 ly_user

```sql
CREATE TABLE IF NOT EXISTS ly_user (
  ly_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  ly_username VARCHAR(50) NOT NULL COMMENT '登录账号',
  ly_password VARCHAR(100) NOT NULL COMMENT 'bcrypt 加密密码',
  ly_nickname VARCHAR(50) NOT NULL COMMENT '昵称',
  ly_avatar VARCHAR(255) NOT NULL DEFAULT '' COMMENT '头像地址',
  ly_role ENUM('user','admin') NOT NULL DEFAULT 'user' COMMENT '角色',
  ly_status TINYINT NOT NULL DEFAULT 1 COMMENT '1正常 0禁用',
  ly_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (ly_id),
  UNIQUE KEY ly_uk_username (ly_username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';
```

测试数据（密码均为 bcrypt 加密：admin/liuyue 明文 `liuyue2026`，其余明文 `123456`）：

```sql
INSERT INTO ly_user (ly_username, ly_password, ly_nickname, ly_avatar, ly_role, ly_status, ly_created_at) VALUES
('admin',    '$2a$10$KSidN1JgrNLdfHbLMendUOmC1lnugDdyFFPqnT78jilScYL3tcVh6', '刘悦',   'images/ly_detail_bay.jpg',    'admin', 1, '2026-10-01 09:00:00'),
('liuyue',   '$2a$10$KSidN1JgrNLdfHbLMendUOmC1lnugDdyFFPqnT78jilScYL3tcVh6', '六月雨', 'images/ly_detail_bay.jpg',    'user',  1, '2026-10-02 10:15:00'),
('adao',     '$2a$10$ftmx6TooZHC26H..VeIniuxOy1IY0FZODNckq80zeATRcxr.i39MG', '阿岛',   'images/ly_feed_beach.jpg',    'user',  1, '2026-10-03 11:20:00'),
('linjian',  '$2a$10$ftmx6TooZHC26H..VeIniuxOy1IY0FZODNckq80zeATRcxr.i39MG', '林间',   'images/ly_feed_harbour.jpg',  'user',  1, '2026-10-04 14:05:00'),
('xiaoman',  '$2a$10$ftmx6TooZHC26H..VeIniuxOy1IY0FZODNckq80zeATRcxr.i39MG', '小满',   'images/ly_detail_street.jpg', 'user',  1, '2026-10-05 16:40:00'),
('chenyu',   '$2a$10$ftmx6TooZHC26H..VeIniuxOy1IY0FZODNckq80zeATRcxr.i39MG', '陈屿',   'images/ly_detail_bay.jpg',    'user',  1, '2026-10-06 08:30:00'),
('suwan',    '$2a$10$ftmx6TooZHC26H..VeIniuxOy1IY0FZODNckq80zeATRcxr.i39MG', '苏晚',   'images/ly_feed_beach.jpg',    'user',  1, '2026-10-07 19:10:00'),
('muzi',     '$2a$10$ftmx6TooZHC26H..VeIniuxOy1IY0FZODNckq80zeATRcxr.i39MG', '木子',   'images/ly_feed_harbour.jpg',  'user',  1, '2026-10-08 21:25:00');
```

## 3. 分类表 ly_category

```sql
CREATE TABLE IF NOT EXISTS ly_category (
  ly_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '分类ID',
  ly_name VARCHAR(30) NOT NULL COMMENT '分类名称',
  ly_slug VARCHAR(30) NOT NULL COMMENT '分类标识',
  ly_sort INT NOT NULL DEFAULT 0 COMMENT '排序值',
  ly_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (ly_id),
  UNIQUE KEY ly_uk_slug (ly_slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='日记分类表';
```

```sql
INSERT INTO ly_category (ly_name, ly_slug, ly_sort, ly_created_at) VALUES
('城市', 'city',    1, '2026-10-01 09:10:00'),
('海岛', 'island',  2, '2026-10-01 09:11:00'),
('自然', 'nature',  3, '2026-10-01 09:12:00'),
('生活', 'life',    4, '2026-10-01 09:13:00'),
('美食', 'food',    5, '2026-10-01 09:14:00'),
('建筑', 'arch',    6, '2026-10-01 09:15:00'),
('夜景', 'night',   7, '2026-10-01 09:16:00'),
('人文', 'culture', 8, '2026-10-01 09:17:00');
```

## 4. 日记表 ly_diary

```sql
CREATE TABLE IF NOT EXISTS ly_diary (
  ly_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '日记ID',
  ly_title VARCHAR(100) NOT NULL COMMENT '标题',
  ly_summary VARCHAR(255) NOT NULL DEFAULT '' COMMENT '摘要',
  ly_content TEXT NOT NULL COMMENT '正文',
  ly_cover VARCHAR(255) NOT NULL DEFAULT '' COMMENT '封面图',
  ly_author_id INT UNSIGNED NOT NULL COMMENT '作者ID',
  ly_category_id INT UNSIGNED NOT NULL COMMENT '分类ID',
  ly_likes INT NOT NULL DEFAULT 0 COMMENT '点赞数',
  ly_views INT NOT NULL DEFAULT 0 COMMENT '浏览数',
  ly_status TINYINT NOT NULL DEFAULT 1 COMMENT '1已发布 0草稿',
  ly_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  ly_updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (ly_id),
  KEY ly_idx_category (ly_category_id),
  KEY ly_idx_author (ly_author_id),
  KEY ly_idx_created (ly_created_at),
  CONSTRAINT ly_fk_diary_user FOREIGN KEY (ly_author_id) REFERENCES ly_user (ly_id),
  CONSTRAINT ly_fk_diary_category FOREIGN KEY (ly_category_id) REFERENCES ly_category (ly_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='日记表';
```

```sql
INSERT INTO ly_diary (ly_title, ly_summary, ly_content, ly_cover, ly_author_id, ly_category_id, ly_likes, ly_views, ly_status, ly_created_at) VALUES
('维港夜色', '从尖沙咀望向对岸，霓虹在水面碎成一片金色。', '傍晚六点半到星光大道，天还没完全暗下来。等灯光秀开始时，整片海面像被点亮了。风有点凉，站着看了很久。', 'images/ly_feed_harbour.jpg', 2, 7, 128, 1560, 1, '2026-11-20 20:30:00'),
('中环的雨', '雨天的中环，石板街比平时更有故事感。', '雨下得不大，撑伞沿砵典乍街往上走，两旁的铁皮摊位被雨洗得发亮。拐进一家茶餐厅躲雨，点了一杯热奶茶。', 'images/ly_detail_street.jpg', 2, 1, 96, 1120, 1, '2026-11-21 15:10:00'),
('长洲岛的一日', '没有汽车的离岛，自行车铃声响了一整天。', '从中环坐船四十分钟到长洲，租了辆自行车环岛。午饭吃了大鱼蛋和芒果糯米糍，海边风很大，晒得刚好。', 'images/ly_feed_beach.jpg', 4, 2, 87, 940, 1, '2026-11-22 13:40:00'),
('太平山顶的风', '缆车爬坡时，整座城市慢慢倾斜成一张地图。', '赶在日落前上了山顶，观景台上人不少。太阳落下去以后，楼宇的灯一盏一盏亮起来，像有人在慢慢打开开关。', 'images/ly_detail_bay.jpg', 3, 3, 154, 2100, 1, '2026-11-23 18:20:00'),
('街市里的烟火气', '旺角街市，早上七点最热闹。', '跟着本地人挤进街市，菜贩的吆喝声此起彼伏。买了一袋车厘子，摊主多塞了两颗让我尝。', 'images/ly_detail_street.jpg', 5, 4, 73, 860, 1, '2026-11-24 07:50:00'),
('大澳渔村的水上人家', '棚屋架在水面上，晾着的咸鱼在风里轻轻晃。', '坐了很久的巴士到大澳，村里比想象中安静。买了虾酱和咸鱼，坐在棚屋边看船进出，时间过得很慢。', 'images/ly_feed_beach.jpg', 6, 2, 65, 720, 1, '2026-11-25 11:05:00'),
('南丫岛的黄昏', '从榕树湾走到索罟湾，正好赶上落日。', '徒步路线不长，但一路都是海。傍晚坐在码头边，看渡轮把天色一点点带走。', 'images/ly_detail_bay.jpg', 3, 2, 91, 1010, 1, '2026-11-26 18:45:00'),
('叮叮车慢行记', '两块钱，从西环坐到铜锣湾。', '坐在叮叮车二层最前面，看街景一格格往后退。车速很慢，慢到能看清每间店铺的招牌。', 'images/ly_detail_street.jpg', 7, 1, 112, 1340, 1, '2026-11-27 16:30:00'),
('石澳的浪', '沙滩不大，浪声却很大。', '周末去石澳，人不算多。脱了鞋沿着海岸线走，海水漫过脚背又退回去，反复很多次。', 'images/ly_feed_beach.jpg', 8, 3, 58, 640, 1, '2026-11-28 10:15:00'),
('深水埗的旧时光', '旧楼、铁闸、街边修表摊，像走进老电影。', '在鸭寮街逛了一下午，淘到一台还能用的胶片相机。老板说这台机器比我还大几岁。', 'images/ly_detail_street.jpg', 5, 8, 84, 970, 1, '2026-11-29 14:25:00'),
('清晨的茶餐厅', '一盅两件，是这座城的起床方式。', '六点半的茶餐厅已经坐满，点了一笼虾饺和一杯鸳鸯。邻桌的伯伯在看马报，偶尔抬头搭两句话。', 'images/ly_detail_street.jpg', 7, 5, 102, 1250, 1, '2026-11-30 07:20:00'),
('麦理浩径徒步', '走了十公里，只遇到三个人和一群牛。', '第二段从浪茄走到北潭凹，一路山和海交替。中午在沙滩上休息，包里的水喝掉一半，天黑前赶到了终点。', 'images/ly_feed_harbour.jpg', 4, 3, 143, 1890, 1, '2026-12-01 09:40:00');
```

## 5. 执行结果校验

```sql
SELECT 'ly_user' AS ly_table, COUNT(*) AS ly_count FROM ly_user
UNION ALL SELECT 'ly_category', COUNT(*) FROM ly_category
UNION ALL SELECT 'ly_diary', COUNT(*) FROM ly_diary;
```

## 6. 用户表新增邮箱与手机号字段（2026-12-07）

```sql
ALTER TABLE ly_user
  ADD COLUMN ly_email VARCHAR(100) NOT NULL DEFAULT '' COMMENT '邮箱' AFTER ly_username,
  ADD COLUMN ly_phone VARCHAR(20) NOT NULL DEFAULT '' COMMENT '手机号' AFTER ly_email;

-- 为已有测试用户回填邮箱
UPDATE ly_user SET ly_email = CONCAT(ly_username, '@icity.com') WHERE ly_email = '';
```

- 说明：邮箱在注册时必填并用正则校验；手机号选填，填写时需匹配 `^1[3-9]\d{9}$`。
- 登录支持用户名 / 邮箱 / 手机号三种账号形式，密码仍使用 bcrypt 加密存储。

## 7. 评论表 ly_comment（2026-12-07 新增，第 4 个实体）

> 设计说明：评论挂在日记下，评论人关联用户表；`ly_parent_id` 自关联实现「回复某条评论」的两级结构，
> 为 NULL 表示一级评论。删除日记时其评论级联删除（ON DELETE CASCADE）。

```sql
CREATE TABLE IF NOT EXISTS ly_comment (
  ly_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '评论ID',
  ly_diary_id INT UNSIGNED NOT NULL COMMENT '所属日记ID',
  ly_user_id INT UNSIGNED NOT NULL COMMENT '评论人ID',
  ly_parent_id INT UNSIGNED NULL DEFAULT NULL COMMENT '父评论ID，NULL 表示一级评论',
  ly_content VARCHAR(500) NOT NULL COMMENT '评论内容',
  ly_likes INT NOT NULL DEFAULT 0 COMMENT '点赞数',
  ly_status TINYINT NOT NULL DEFAULT 1 COMMENT '1正常 0已隐藏',
  ly_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '评论时间',
  PRIMARY KEY (ly_id),
  KEY ly_idx_comment_diary (ly_diary_id),
  KEY ly_idx_comment_user (ly_user_id),
  KEY ly_idx_comment_parent (ly_parent_id),
  KEY ly_idx_comment_created (ly_created_at),
  CONSTRAINT ly_fk_comment_diary FOREIGN KEY (ly_diary_id) REFERENCES ly_diary (ly_id) ON DELETE CASCADE,
  CONSTRAINT ly_fk_comment_user FOREIGN KEY (ly_user_id) REFERENCES ly_user (ly_id),
  CONSTRAINT ly_fk_comment_parent FOREIGN KEY (ly_parent_id) REFERENCES ly_comment (ly_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='日记评论表';
```

```sql
INSERT INTO ly_comment (ly_diary_id, ly_user_id, ly_parent_id, ly_content, ly_likes, ly_status, ly_created_at) VALUES
(1, 3, NULL, '这个角度拍得真好，我上次去人太多，完全挤不到栏杆边。', 12, 1, '2026-11-20 21:05:00'),
(1, 7, 1,   '工作日去会好很多，周五晚上七点前到基本还有位置。', 5, 1, '2026-11-20 21:40:00'),
(1, 5, NULL, '灯光秀是几点开始的？想照着你的时间去一趟。', 8, 1, '2026-11-21 09:12:00'),
(2, 6, NULL, '砵典乍街那几家茶餐厅我也常去，奶茶确实比别处浓。', 6, 1, '2026-11-21 17:20:00'),
(2, 2, 4,   '下次带你去拐角那家，菠萝油刚出炉的时候最好吃。', 4, 1, '2026-11-21 18:02:00'),
(3, 8, NULL, '长洲的芒果糯米糍是真的顶，一次能吃三个。', 9, 1, '2026-11-22 15:30:00'),
(4, 4, NULL, '山顶的风太大了，我上次帽子直接被吹下去。', 15, 1, '2026-11-23 19:45:00'),
(4, 5, 7,   '哈哈哈哈这个画面感太强了，是在凌霄阁那边吗？', 7, 1, '2026-11-23 20:10:00'),
(5, 7, NULL, '街市早上六点半就开了，七点去已经算晚的。', 4, 1, '2026-11-24 08:35:00'),
(6, 3, NULL, '大澳的虾酱我买过一瓶，拌面特别香。', 6, 1, '2026-11-25 12:40:00'),
(7, 8, NULL, '榕树湾到索罟湾这段路，日落前一小时出发刚刚好。', 11, 1, '2026-11-26 19:20:00'),
(8, 6, NULL, '叮叮车二层第一排是最好的位置，就是要抢。', 13, 1, '2026-11-27 17:15:00'),
(9, 2, NULL, '石澳的浪比浅水湾大不少，下水要注意。', 5, 1, '2026-11-28 11:30:00'),
(10, 4, NULL, '鸭寮街淘相机要看运气，你这台成色不错。', 8, 1, '2026-11-29 16:05:00'),
(11, 3, NULL, '一盅两件才是正经早餐，鸳鸯记得要少甜。', 10, 1, '2026-11-30 08:50:00'),
(12, 7, NULL, '第二段走完腿会酸三天，但风景值了。', 14, 1, '2026-12-01 20:00:00');
```

## 8. 数据校验与整体导出（2026-12-07）

```sql
SELECT 'ly_user' AS ly_table, COUNT(*) AS ly_count FROM ly_user
UNION ALL SELECT 'ly_category', COUNT(*) FROM ly_category
UNION ALL SELECT 'ly_diary', COUNT(*) FROM ly_diary
UNION ALL SELECT 'ly_comment', COUNT(*) FROM ly_comment;
```

预期结果：`ly_user` 8 条、`ly_category` 8 条、`ly_diary` 12 条、`ly_comment` 16 条。

完整重建脚本已导出到 `backend/ly_icity.sql`（mysqldump，含建库、4 张表结构与全部测试数据），
在新机器上执行 `mysql -u root -p < backend/ly_icity.sql` 即可一键还原。

## 9. 实体关系汇总

| 关系 | 主表 | 从表 | 外键字段 | 基数 | 说明 |
| --- | --- | --- | --- | --- | --- |
| 发布 | ly_user | ly_diary | ly_author_id | 1 : N | 一个用户可发布多篇日记 |
| 归属 | ly_category | ly_diary | ly_category_id | 1 : N | 一篇日记只属于一个分类 |
| 评论 | ly_diary | ly_comment | ly_diary_id | 1 : N | 一篇日记可有多条评论，删除日记级联删评论 |
| 发表 | ly_user | ly_comment | ly_user_id | 1 : N | 一个用户可发表多条评论 |
| 回复 | ly_comment | ly_comment | ly_parent_id | 1 : N（自关联） | 一条评论可被多条评论回复 |

## 10. 调整测试数据发布时间（2026-12-09）

> 说明：仪表盘趋势图由「近 6 个月」改为「近 7 天每日新增」，为保证测试数据能体现趋势变化，
> 将 6–12 号日记的创建时间调整到最近 7 天内，1–5 号仍保留在 11 月。

```sql
UPDATE ly_diary SET ly_created_at = '2026-12-09 10:20:00' WHERE ly_id = 12;
UPDATE ly_diary SET ly_created_at = '2026-12-08 19:05:00' WHERE ly_id = 11;
UPDATE ly_diary SET ly_created_at = '2026-12-08 14:30:00' WHERE ly_id = 10;
UPDATE ly_diary SET ly_created_at = '2026-12-07 09:15:00' WHERE ly_id = 9;
UPDATE ly_diary SET ly_created_at = '2026-12-06 16:40:00' WHERE ly_id = 8;
UPDATE ly_diary SET ly_created_at = '2026-12-06 11:25:00' WHERE ly_id = 7;
UPDATE ly_diary SET ly_created_at = '2026-12-04 08:50:00' WHERE ly_id = 6;
```

调整后近 7 天分布：12-04 1 篇、12-06 2 篇、12-07 1 篇、12-08 2 篇、12-09 1 篇，其余日期为 0。

