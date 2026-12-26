import { DatabaseSync } from 'node:sqlite'
import { join, dirname } from 'path'
import { mkdirSync } from 'fs'
import { app } from 'electron'

let db = null

/** 初始化数据库，返回单例 */
export function getDb() {
  if (db) return db
  const dbDir = join(dirname(app.getPath('exe')), 'db')
  mkdirSync(dbDir, { recursive: true })
  const dbPath = join(dbDir, 'data.db')
  db = new DatabaseSync(dbPath)
  db.exec('PRAGMA journal_mode = WAL')
  db.exec(`
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      class TEXT NOT NULL,
      UNIQUE(name, class)
    );
    CREATE TABLE IF NOT EXISTS classes (
      name TEXT PRIMARY KEY
    );
    -- 迁移旧数据：把已有学生所在的班级补进 classes 表，
    -- 并清掉旧版本新建班级时插入的占位学生
    INSERT OR IGNORE INTO classes (name) SELECT DISTINCT class FROM students;
    DELETE FROM students WHERE name = '(占位)';
  `)
  return db
}

export function closeDb() {
  if (db) {
    db.close()
    db = null
  }
}