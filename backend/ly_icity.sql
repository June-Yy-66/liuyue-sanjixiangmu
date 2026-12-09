-- MySQL dump 10.13  Distrib 8.0.30, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: ly_icity
-- ------------------------------------------------------
-- Server version	8.0.30

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `ly_icity`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `ly_icity` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `ly_icity`;

--
-- Table structure for table `ly_category`
--

DROP TABLE IF EXISTS `ly_category`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ly_category` (
  `ly_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '分类ID',
  `ly_name` varchar(30) NOT NULL COMMENT '分类名称',
  `ly_slug` varchar(30) NOT NULL COMMENT '分类标识',
  `ly_sort` int NOT NULL DEFAULT '0' COMMENT '排序值',
  `ly_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`ly_id`),
  UNIQUE KEY `ly_uk_slug` (`ly_slug`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='日记分类表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ly_category`
--

LOCK TABLES `ly_category` WRITE;
/*!40000 ALTER TABLE `ly_category` DISABLE KEYS */;
INSERT INTO `ly_category` VALUES (1,'城市','city',1,'2026-10-01 09:10:00'),(2,'海岛','island',2,'2026-10-01 09:11:00'),(3,'自然','nature',3,'2026-10-01 09:12:00'),(4,'生活','life',4,'2026-10-01 09:13:00'),(5,'美食','food',5,'2026-10-01 09:14:00'),(6,'建筑','arch',6,'2026-10-01 09:15:00'),(7,'夜景','night',7,'2026-10-01 09:16:00'),(8,'人文','culture',8,'2026-10-01 09:17:00');
/*!40000 ALTER TABLE `ly_category` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ly_comment`
--

DROP TABLE IF EXISTS `ly_comment`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ly_comment` (
  `ly_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '评论ID',
  `ly_diary_id` int unsigned NOT NULL COMMENT '所属日记ID',
  `ly_user_id` int unsigned NOT NULL COMMENT '评论人ID',
  `ly_parent_id` int unsigned DEFAULT NULL COMMENT '父评论ID，NULL 表示一级评论',
  `ly_content` varchar(500) COLLATE utf8mb4_general_ci NOT NULL COMMENT '评论内容',
  `ly_likes` int NOT NULL DEFAULT '0' COMMENT '点赞数',
  `ly_status` tinyint NOT NULL DEFAULT '1' COMMENT '1正常 0已隐藏',
  `ly_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '评论时间',
  PRIMARY KEY (`ly_id`),
  KEY `ly_idx_comment_diary` (`ly_diary_id`),
  KEY `ly_idx_comment_user` (`ly_user_id`),
  KEY `ly_idx_comment_parent` (`ly_parent_id`),
  KEY `ly_idx_comment_created` (`ly_created_at`),
  CONSTRAINT `ly_fk_comment_diary` FOREIGN KEY (`ly_diary_id`) REFERENCES `ly_diary` (`ly_id`) ON DELETE CASCADE,
  CONSTRAINT `ly_fk_comment_parent` FOREIGN KEY (`ly_parent_id`) REFERENCES `ly_comment` (`ly_id`) ON DELETE CASCADE,
  CONSTRAINT `ly_fk_comment_user` FOREIGN KEY (`ly_user_id`) REFERENCES `ly_user` (`ly_id`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='日记评论表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ly_comment`
--

LOCK TABLES `ly_comment` WRITE;
/*!40000 ALTER TABLE `ly_comment` DISABLE KEYS */;
INSERT INTO `ly_comment` VALUES (1,1,3,NULL,'这个角度拍得真好，我上次去人太多，完全挤不到栏杆边。',12,1,'2026-11-20 21:05:00'),(2,1,7,1,'工作日去会好很多，周五晚上七点前到基本还有位置。',5,1,'2026-11-20 21:40:00'),(3,1,5,NULL,'灯光秀是几点开始的？想照着你的时间去一趟。',8,1,'2026-11-21 09:12:00'),(4,2,6,NULL,'砵典乍街那几家茶餐厅我也常去，奶茶确实比别处浓。',6,1,'2026-11-21 17:20:00'),(5,2,2,4,'下次带你去拐角那家，菠萝油刚出炉的时候最好吃。',4,1,'2026-11-21 18:02:00'),(6,3,8,NULL,'长洲的芒果糯米糍是真的顶，一次能吃三个。',9,1,'2026-11-22 15:30:00'),(7,4,4,NULL,'山顶的风太大了，我上次帽子直接被吹下去。',15,1,'2026-11-23 19:45:00'),(8,4,5,7,'哈哈哈哈这个画面感太强了，是在凌霄阁那边吗？',7,1,'2026-11-23 20:10:00'),(9,5,7,NULL,'街市早上六点半就开了，七点去已经算晚的。',4,1,'2026-11-24 08:35:00'),(10,6,3,NULL,'大澳的虾酱我买过一瓶，拌面特别香。',6,1,'2026-11-25 12:40:00'),(11,7,8,NULL,'榕树湾到索罟湾这段路，日落前一小时出发刚刚好。',11,1,'2026-11-26 19:20:00'),(12,8,6,NULL,'叮叮车二层第一排是最好的位置，就是要抢。',13,1,'2026-11-27 17:15:00'),(13,9,2,NULL,'石澳的浪比浅水湾大不少，下水要注意。',5,1,'2026-11-28 11:30:00'),(14,10,4,NULL,'鸭寮街淘相机要看运气，你这台成色不错。',8,1,'2026-11-29 16:05:00'),(15,11,3,NULL,'一盅两件才是正经早餐，鸳鸯记得要少甜。',10,1,'2026-11-30 08:50:00'),(16,12,7,NULL,'第二段走完腿会酸三天，但风景值了。',14,1,'2026-12-01 20:00:00');
/*!40000 ALTER TABLE `ly_comment` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ly_diary`
--

DROP TABLE IF EXISTS `ly_diary`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ly_diary` (
  `ly_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '日记ID',
  `ly_title` varchar(100) NOT NULL COMMENT '标题',
  `ly_summary` varchar(255) NOT NULL DEFAULT '' COMMENT '摘要',
  `ly_content` text NOT NULL COMMENT '正文',
  `ly_cover` varchar(255) NOT NULL DEFAULT '' COMMENT '封面图',
  `ly_author_id` int unsigned NOT NULL COMMENT '作者ID',
  `ly_category_id` int unsigned NOT NULL COMMENT '分类ID',
  `ly_likes` int NOT NULL DEFAULT '0' COMMENT '点赞数',
  `ly_views` int NOT NULL DEFAULT '0' COMMENT '浏览数',
  `ly_status` tinyint NOT NULL DEFAULT '1' COMMENT '1已发布 0草稿',
  `ly_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `ly_updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`ly_id`),
  KEY `ly_idx_category` (`ly_category_id`),
  KEY `ly_idx_author` (`ly_author_id`),
  KEY `ly_idx_created` (`ly_created_at`),
  CONSTRAINT `ly_fk_diary_category` FOREIGN KEY (`ly_category_id`) REFERENCES `ly_category` (`ly_id`),
  CONSTRAINT `ly_fk_diary_user` FOREIGN KEY (`ly_author_id`) REFERENCES `ly_user` (`ly_id`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='日记表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ly_diary`
--

LOCK TABLES `ly_diary` WRITE;
/*!40000 ALTER TABLE `ly_diary` DISABLE KEYS */;
INSERT INTO `ly_diary` VALUES (1,'维港夜色','从尖沙咀望向对岸，霓虹在水面碎成一片金色。','傍晚六点半到星光大道，天还没完全暗下来。等灯光秀开始时，整片海面像被点亮了。风有点凉，站着看了很久。','images/ly_feed_harbour.jpg',2,7,128,1562,1,'2026-11-20 20:30:00','2026-12-05 12:59:58'),(2,'中环的雨','雨天的中环，石板街比平时更有故事感。','雨下得不大，撑伞沿砵典乍街往上走，两旁的铁皮摊位被雨洗得发亮。拐进一家茶餐厅躲雨，点了一杯热奶茶。','images/ly_detail_street.jpg',2,1,96,1138,1,'2026-11-21 15:10:00','2026-12-07 16:42:11'),(3,'长洲岛的一日','没有汽车的离岛，自行车铃声响了一整天。','从中环坐船四十分钟到长洲，租了辆自行车环岛。午饭吃了大鱼蛋和芒果糯米糍，海边风很大，晒得刚好。','images/ly_feed_beach.jpg',4,2,87,941,1,'2026-11-22 13:40:00','2026-12-05 12:54:02'),(4,'太平山顶的风','缆车爬坡时，整座城市慢慢倾斜成一张地图。','赶在日落前上了山顶，观景台上人不少。太阳落下去以后，楼宇的灯一盏一盏亮起来，像有人在慢慢打开开关。','images/ly_detail_bay.jpg',3,3,154,2100,1,'2026-11-23 18:20:00','2026-12-05 12:49:18'),(5,'街市里的烟火气','旺角街市，早上七点最热闹。','跟着本地人挤进街市，菜贩的吆喝声此起彼伏。买了一袋车厘子，摊主多塞了两颗让我尝。','images/ly_detail_street.jpg',5,4,73,860,1,'2026-11-24 07:50:00','2026-12-05 12:49:18'),(6,'大澳渔村的水上人家','棚屋架在水面上，晾着的咸鱼在风里轻轻晃。','坐了很久的巴士到大澳，村里比想象中安静。买了虾酱和咸鱼，坐在棚屋边看船进出，时间过得很慢。','images/ly_feed_beach.jpg',6,2,65,720,1,'2026-11-25 11:05:00','2026-12-05 12:49:18'),(7,'南丫岛的黄昏','从榕树湾走到索罟湾，正好赶上落日。','徒步路线不长，但一路都是海。傍晚坐在码头边，看渡轮把天色一点点带走。','images/ly_detail_bay.jpg',3,2,91,1010,1,'2026-11-26 18:45:00','2026-12-05 12:49:18'),(8,'叮叮车慢行记','两块钱，从西环坐到铜锣湾。','坐在叮叮车二层最前面，看街景一格格往后退。车速很慢，慢到能看清每间店铺的招牌。','images/ly_detail_street.jpg',7,1,112,1340,1,'2026-11-27 16:30:00','2026-12-05 12:49:18'),(9,'石澳的浪','沙滩不大，浪声却很大。','周末去石澳，人不算多。脱了鞋沿着海岸线走，海水漫过脚背又退回去，反复很多次。','images/ly_feed_beach.jpg',8,3,58,640,1,'2026-11-28 10:15:00','2026-12-05 12:49:18'),(10,'深水埗的旧时光','旧楼、铁闸、街边修表摊，像走进老电影。','在鸭寮街逛了一下午，淘到一台还能用的胶片相机。老板说这台机器比我还大几岁。','images/ly_detail_street.jpg',5,8,84,970,1,'2026-11-29 14:25:00','2026-12-05 12:49:18'),(11,'清晨的茶餐厅','一盅两件，是这座城的起床方式。','六点半的茶餐厅已经坐满，点了一笼虾饺和一杯鸳鸯。邻桌的伯伯在看马报，偶尔抬头搭两句话。','images/ly_detail_street.jpg',7,5,102,1250,1,'2026-11-30 07:20:00','2026-12-05 12:49:18'),(12,'麦理浩径徒步','走了十公里，只遇到三个人和一群牛。','第二段从浪茄走到北潭凹，一路山和海交替。中午在沙滩上休息，包里的水喝掉一半，天黑前赶到了终点。','images/ly_feed_harbour.jpg',4,3,143,1895,1,'2026-12-01 09:40:00','2026-12-07 16:27:30');
/*!40000 ALTER TABLE `ly_diary` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ly_user`
--

DROP TABLE IF EXISTS `ly_user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ly_user` (
  `ly_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `ly_username` varchar(50) NOT NULL COMMENT '登录账号',
  `ly_email` varchar(100) NOT NULL DEFAULT '' COMMENT '邮箱',
  `ly_phone` varchar(20) NOT NULL DEFAULT '' COMMENT '手机号',
  `ly_password` varchar(100) NOT NULL COMMENT 'bcrypt 加密密码',
  `ly_nickname` varchar(50) NOT NULL COMMENT '昵称',
  `ly_avatar` varchar(255) NOT NULL DEFAULT '' COMMENT '头像地址',
  `ly_role` enum('user','admin') NOT NULL DEFAULT 'user' COMMENT '角色',
  `ly_status` tinyint NOT NULL DEFAULT '1' COMMENT '1正常 0禁用',
  `ly_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`ly_id`),
  UNIQUE KEY `ly_uk_username` (`ly_username`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ly_user`
--

LOCK TABLES `ly_user` WRITE;
/*!40000 ALTER TABLE `ly_user` DISABLE KEYS */;
INSERT INTO `ly_user` VALUES (1,'admin','admin@icity.com','','$2a$10$KSidN1JgrNLdfHbLMendUOmC1lnugDdyFFPqnT78jilScYL3tcVh6','刘悦','images/ly_detail_bay.jpg','admin',1,'2026-10-01 09:00:00'),(2,'liuyue','liuyue@icity.com','','$2a$10$KSidN1JgrNLdfHbLMendUOmC1lnugDdyFFPqnT78jilScYL3tcVh6','六月雨','images/ly_detail_bay.jpg','user',1,'2026-10-02 10:15:00'),(3,'adao','adao@icity.com','','$2a$10$ftmx6TooZHC26H..VeIniuxOy1IY0FZODNckq80zeATRcxr.i39MG','阿岛','images/ly_feed_beach.jpg','user',1,'2026-10-03 11:20:00'),(4,'linjian','linjian@icity.com','','$2a$10$ftmx6TooZHC26H..VeIniuxOy1IY0FZODNckq80zeATRcxr.i39MG','林间','images/ly_feed_harbour.jpg','user',1,'2026-10-04 14:05:00'),(5,'xiaoman','xiaoman@icity.com','','$2a$10$ftmx6TooZHC26H..VeIniuxOy1IY0FZODNckq80zeATRcxr.i39MG','小满','images/ly_detail_street.jpg','user',1,'2026-10-05 16:40:00'),(6,'chenyu','chenyu@icity.com','','$2a$10$ftmx6TooZHC26H..VeIniuxOy1IY0FZODNckq80zeATRcxr.i39MG','陈屿','images/ly_detail_bay.jpg','user',1,'2026-10-06 08:30:00'),(7,'suwan','suwan@icity.com','','$2a$10$ftmx6TooZHC26H..VeIniuxOy1IY0FZODNckq80zeATRcxr.i39MG','苏晚','images/ly_feed_beach.jpg','user',1,'2026-10-07 19:10:00'),(8,'muzi','muzi@icity.com','','$2a$10$ftmx6TooZHC26H..VeIniuxOy1IY0FZODNckq80zeATRcxr.i39MG','木子','images/ly_feed_harbour.jpg','user',1,'2026-10-08 21:25:00');
/*!40000 ALTER TABLE `ly_user` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed
