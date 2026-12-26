import { app, BrowserWindow, shell, ipcMain, dialog } from 'electron'
import { join } from 'path'
import { getDb, closeDb } from './db'
import * as XLSX from 'xlsx'

// 是否处于打包后的正式运行环境
const isProd = !process.env['ELECTRON_RENDERER_URL']

let mainWindow = null

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 760,
    minWidth: 900,
    minHeight: 600,
    title: '🎯 智能点名系统',
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.on('ready-to-show', () => mainWindow.show())

  // 外部链接用系统浏览器打开
  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (isProd) {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  } else {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  }
}

// ---------- 数据层 IPC ----------
function registerIpc() {
  const db = getDb()

  ipcMain.handle('db:listClasses', () => {
    const rows = db.prepare('SELECT name FROM classes ORDER BY name').all()
    return rows.map((r) => r.name)
  })

  // 添加班级（返回是否新增成功，班级已存在时返回 false）
  ipcMain.handle('db:addClass', (_e, className) => {
    const name = String(className ?? '').trim()
    if (!name) return false
    return db.prepare('INSERT OR IGNORE INTO classes (name) VALUES (?)').run(name).changes > 0
  })

  ipcMain.handle('db:listStudents', (_e, className) => {
    const rows = db
      .prepare('SELECT name AS n FROM students WHERE class = ? ORDER BY id')
      .all(className)
    return rows.map((r) => r.n)
  })

  // 带 ID 的详细列表，用于后台管理
  ipcMain.handle('db:listStudentsDetail', (_e, className) => {
    return db
      .prepare('SELECT id, name FROM students WHERE class = ? ORDER BY id')
      .all(className)
  })

  // 添加单个学生（返回是否新增成功）
  ipcMain.handle('db:addStudent', (_e, name, className) => {
    db.prepare('INSERT OR IGNORE INTO classes (name) VALUES (?)').run(className)
    const result = db
      .prepare('INSERT OR IGNORE INTO students (name, class) VALUES (?, ?)')
      .run(name, className)
    return result.changes > 0
  })

  // 按 ID 删除学生
  ipcMain.handle('db:deleteStudent', (_e, id) => {
    return db.prepare('DELETE FROM students WHERE id = ?').run(id).changes > 0
  })

  // 批量删除学生（按 id 数组，事务保证要么全删要么不删）
  ipcMain.handle('db:deleteStudents', (_e, ids) => {
    const stmt = db.prepare('DELETE FROM students WHERE id = ?')
    let count = 0
    db.exec('BEGIN')
    try {
      for (const id of ids) {
        count += stmt.run(id).changes
      }
      db.exec('COMMIT')
    } catch (err) {
      db.exec('ROLLBACK')
      throw err
    }
    return count
  })

  ipcMain.handle('db:clearClass', (_e, className) => {
    const changes = db.prepare('DELETE FROM students WHERE class = ?').run(className).changes
    db.prepare('DELETE FROM classes WHERE name = ?').run(className)
    return changes
  })

  ipcMain.handle('db:importStudents', (_e, rows) => {
    const stmt = db.prepare('INSERT OR IGNORE INTO students (name, class) VALUES (?, ?)')
    const classStmt = db.prepare('INSERT OR IGNORE INTO classes (name) VALUES (?)')
    let inserted = 0
    db.exec('BEGIN')
    try {
      for (const r of rows) {
        const name = String(r.name ?? '').trim()
        const cls = String(r.class ?? '').trim()
        if (!name || !cls) continue
        classStmt.run(cls)
        inserted += stmt.run(name, cls).changes
      }
      db.exec('COMMIT')
    } catch (err) {
      db.exec('ROLLBACK')
      throw err
    }
    return { inserted, total: rows.length }
  })

  // 弹出文件选择框并解析 Excel，返回 [{ name, class }]
  ipcMain.handle('dialog:pickExcel', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: '选择 Excel 文件',
      filters: [{ name: 'Excel 文件', extensions: ['xlsx', 'xls'] }],
      properties: ['openFile']
    })
    if (result.canceled || result.filePaths.length === 0) return null

    try {
      const workbook = XLSX.readFile(result.filePaths[0])
      const sheet = workbook.Sheets[workbook.SheetNames[0]]
      const data = XLSX.utils.sheet_to_json(sheet)
      // 兼容 '姓名'/'class'/'name' 等列名
      const rows = data
        .map((r) => ({
          name: String(r['姓名'] ?? r['name'] ?? r['Name'] ?? '').trim(),
          class: String(r['班级'] ?? r['class'] ?? r['Class'] ?? '').trim()
        }))
        .filter((r) => r.name && r.class)
      return rows
    } catch (err) {
      return { error: err.message }
    }
  })
}

app.whenReady().then(() => {
  registerIpc()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('will-quit', closeDb)