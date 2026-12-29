-- green 데이터베이스 테이블 구조 (2026-12-29, 데이터 없음)
create database if not exists green default character set utf8mb4;
use green;


CREATE TABLE IF NOT EXISTS `goods` (
  `g_code` int(11) DEFAULT NULL,
  `g_name` varchar(20) DEFAULT NULL,
  `g_cost` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
CREATE TABLE IF NOT EXISTS `book_store` (
  `CODE` varchar(5) DEFAULT NULL,
  `NAME` varchar(50) DEFAULT NULL,
  `AREA1` varchar(10) DEFAULT NULL,
  `AREA2` varchar(10) DEFAULT NULL,
  `AREA3` varchar(10) DEFAULT NULL,
  `BOOKCNT` int(4) DEFAULT NULL,
  `OWNER_NM` varchar(10) DEFAULT NULL,
  `TEL_NUM` varchar(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
CREATE TABLE IF NOT EXISTS `fruits` (
  `num` int(5) NOT NULL AUTO_INCREMENT,
  `name` varchar(20) NOT NULL DEFAULT '',
  `price` int(10) DEFAULT NULL,
  `color` varchar(20) DEFAULT NULL,
  `country` varchar(20) DEFAULT NULL,
  `reg_date` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`num`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
CREATE TABLE IF NOT EXISTS `noodles` (
  `num` int(10) NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  `company` varchar(10) NOT NULL,
  `kind` char(1) NOT NULL,
  `price` int(5) NOT NULL,
  `e_date` varchar(8) NOT NULL,
  `reg_date` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`num`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
CREATE TABLE IF NOT EXISTS `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `username` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `tel` varchar(20) NOT NULL,
  `datetime` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
CREATE TABLE IF NOT EXISTS `question` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `content` text DEFAULT NULL,
  `date` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


