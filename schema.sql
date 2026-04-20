-- ==========================================================
--  CODE INDENTER  –  MySQL Schema
-- ==========================================================

CREATE DATABASE IF NOT EXISTS code_indenter
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE code_indenter;

DROP TABLE IF EXISTS indent_history;

CREATE TABLE indent_history (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  language       VARCHAR(30)  NOT NULL DEFAULT 'javascript',
  style          VARCHAR(10)  NOT NULL DEFAULT '4',
  original_code  LONGTEXT     NOT NULL,
  indented_code  LONGTEXT     NOT NULL,
  original_lines INT          NOT NULL DEFAULT 0,
  indented_lines INT          NOT NULL DEFAULT 0,
  created_at     DATETIME     DEFAULT CURRENT_TIMESTAMP
);
