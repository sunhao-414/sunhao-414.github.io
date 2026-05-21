-- 创建数据库与表（在 MySQL 客户端或 init-db 脚本中执行）
CREATE DATABASE IF NOT EXISTS my_blog
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE my_blog;

CREATE TABLE IF NOT EXISTS posts (
  id VARCHAR(32) NOT NULL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  summary TEXT NOT NULL,
  content MEDIUMTEXT NOT NULL,
  tags JSON NULL,
  author VARCHAR(100) NOT NULL DEFAULT '博主',
  created_at DATETIME(3) NOT NULL,
  updated_at DATETIME(3) NOT NULL,
  KEY idx_posts_created (created_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS comments (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  post_id VARCHAR(32) NOT NULL,
  author VARCHAR(100) NOT NULL,
  content TEXT NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  KEY idx_comments_post (post_id, created_at),
  CONSTRAINT fk_comments_post FOREIGN KEY (post_id) REFERENCES posts (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS site_stats (
  id TINYINT NOT NULL PRIMARY KEY DEFAULT 1,
  site_views INT UNSIGNED NOT NULL DEFAULT 0,
  CONSTRAINT chk_site_stats_singleton CHECK (id = 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS post_views (
  post_id VARCHAR(32) NOT NULL PRIMARY KEY,
  view_count INT UNSIGNED NOT NULL DEFAULT 0,
  CONSTRAINT fk_post_views_post FOREIGN KEY (post_id) REFERENCES posts (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO site_stats (id, site_views) VALUES (1, 0);
