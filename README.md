<p align="center">
  <img src="https://raw.githubusercontent.com/electron/electron/main/assets/electron_logo_200.png" alt="Electron" width="80" />
  <img src="https://vuejs.org/images/logo.png" alt="Vue 3" width="80" style="margin-left: 20px;" />
  <img src="https://element-plus.org/images/element-plus-logo-small.svg" alt="Element Plus" width="80" style="margin-left: 20px;" />
</p>

<h1 align="center">🎯 智能点名系统</h1>

<p align="center">
  <strong>基于 Electron + Vue 3 + Element Plus 的桌面端随机点名工具</strong>
</p>

<p align="center">
  <a href="#-功能特性">功能特性</a> •
  <a href="#-技术栈">技术栈</a> •
  <a href="#-快速开始">快速开始</a> •
  <a href="#-使用指南">使用指南</a> •
  <a href="#-项目结构">项目结构</a> •
  <a href="#-开发说明">开发说明</a> •
  <a href="#-许可证">许可证</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Electron-44-47848F?style=for-the-badge&logo=electron&logoColor=white" alt="Electron 44" />
  <img src="https://img.shields.io/badge/Vue-3.5-42B883?style=for-the-badge&logo=vue.js&logoColor=white" alt="Vue 3.5" />
  <img src="https://img.shields.io/badge/Element_Plus-2.14-409EFF?style=for-the-badge&logo=element&logoColor=white" alt="Element Plus" />
  <img src="https://img.shields.io/badge/Vite-7-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 7" />
  <img src="https://img.shields.io/badge/SQLite-3-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="MIT License" />
</p>

---

## ✨ 功能特性

| 功能 | 说明 |
|------|------|
| 🎲 **随机点名** | 流畅的滚动动画效果，公平随机抽取学生，支持重置抽取池 |
| 🏫 **多班级管理** | 创建、删除、切换多个班级，数据隔离互不干扰 |
| 👥 **学生管理** | 增删改查学生信息，支持实时搜索、批量删除 |
| 📊 **Excel 导入** | 支持 `.xlsx/.xls` 批量导入，智能识别“姓名/班级”、“Name/Class”等列名 |
| ✏️ **手动录入** | 界面直接粘贴姓名列表（每行一个），快速完成录入 |
| 💾 **本地持久化** | 基于 SQLite 本地存储，数据不上云，隐私安全零担忧 |
| 🖥️ **跨平台打包** | 一键构建 Windows `.exe` / macOS `.dmg` / Linux `AppImage` |

---

## 🛠 技术栈

<div align="center">

| 类别 | 技术选型 | 版本 |
|------|----------|------|
| **桌面框架** | Electron + electron-vite | 44 / 5 |
| **前端框架** | Vue 3 + Vue Router 4 | 3.5 / 4.6 |
| **UI 组件库** | Element Plus + animal-island-vue | 2.14 / 1.0 |
| **数据库** | better-sqlite3 (Node.js 内置 `node:sqlite`) | — |
| **打包工具** | electron-builder | 26 |
| **Excel 解析** | xlsx (SheetJS) | 0.18 |

</div>

---

## 🚀 快速开始

### 环境要求

- **Node.js** ≥ 18
- **包管理器**：pnpm / npm / yarn

### 1️⃣ 克隆仓库

```bash
git clone https://github.com/your-username/electron-student-picker.git
cd electron-student-picker
```

### 2️⃣ 安装依赖

```bash
# 推荐使用 pnpm（速度更快、磁盘占用更小）
pnpm install

# 或使用 npm
npm install
```

### 3️⃣ 启动开发环境

```bash
pnpm dev
# 或
npm run dev
```

> 开发模式下支持热重载，修改代码即时预览。

### 4️⃣ 构建生产版本

```bash
# Windows (生成 .exe 安装包)
pnpm build:win

# macOS (生成 .dmg)
pnpm build:mac

# 仅构建不打包（输出到 out/ 目录）
pnpm build
```

构建产物输出至 `release/` 目录，可直接分发。

---

## 📖 使用指南

### 🎯 点名页面 (`/`)

<img src="https://via.placeholder.com/800x450/2c3e50/ecf0f1?text=PickerPage+Screenshot" alt="点名页面预览" width="100%" />

| 操作 | 说明 |
|------|------|
| **选择班级** | 顶部下拉框快速切换当前班级 |
| **开始随机点名** | 点击大按钮启动滚动动画，随机停留一名学生 |
| **重置抽取** | 当抽取池为空时，按钮变为“重置抽取”，一键将已抽取名单放回池中 |
| **导入 Excel** | 点击“导入”选择文件，需包含“姓名”和“班级”列（支持多种列名别名） |
| **手动录入** | 点击“录入”弹窗填写班级与姓名列表，每行一个 |
| **已抽取名单** | 底部实时显示本轮已抽取学生，按顺序排列 |

---

### ⚙️ 后台管理页面 (`/admin`)

<img src="https://via.placeholder.com/800x450/2c3e50/ecf0f1?text=AdminPage+Screenshot" alt="管理页面预览" width="100%" />

**左侧 · 班级列表**
- ➕ 新建班级 / 🗑️ 删除班级（级联删除该班级所有学生）
- 点击班级名称切换右侧学生列表

**右侧 · 学生表格**
- 🔍 实时搜索姓名过滤
- ☑️ 多选框批量选择 → 点击“删除 ×N”批量移除
- ➕ 新增单个学生
- 🗑️ 单行删除按钮

---

## 📁 项目结构

```text
electron-student-picker/
├── src/
│   ├── main/                    # 🖥️ 主进程
│   │   ├── index.js             # 窗口创建、IPC 注册、菜单、生命周期
│   │   └── db.js                # SQLite 初始化、连接单例、建表
│   ├── preload/                 # 🔗 预加载脚本（安全桥接）
│   │   └── index.js             # contextBridge 暴露 window.api
│   └── renderer/                # 🌐 渲染进程
│       ├── src/
│       │   ├── views/
│       │   │   ├── PickerPage.vue   # 点名页面：动画、导入、录入、历史
│       │   │   └── AdminPage.vue    # 管理页面：班级/学生 CRUD、搜索、批量操作
│       │   ├── router/index.js      # Vue Router 配置（Memory History）
│       │   ├── App.vue              # 根布局：顶部导航栏 + 路由出口
│       │   ├── main.js              # 入口：挂载 Vue + Element Plus + animal-island-vue
│       │   └── assets/base.css      # 全局基础样式
│       └── index.html             # HTML 模板
├── electron.vite.config.mjs       # Vite + electron-vite 配置
├── package.json                   # 依赖、脚本、electron-builder 配置
├── .gitignore
└── README.md
```

---

## 🗄️ 数据存储

- **数据库文件**：可执行文件同级目录下的 `db/data.db`
- **表结构**：

```sql
CREATE TABLE students (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  class TEXT NOT NULL,
  UNIQUE(name, class)   -- 同班级下姓名唯一
);
```

- **WAL 模式**：启用 `PRAGMA journal_mode = WAL`，读写并发性能更优

---

## 🔧 开发说明

### IPC 通信架构

```
┌─────────────────┐     IPC (invoke/handle)      ┌─────────────────┐
│  Renderer       │  ◄─────────────────────────►  │  Main           │
│  (Vue 3)        │   window.api.xxx()            │  (Electron)     │
└─────────────────┘                               └─────────────────┘
         ▲                                                ▲
         │                                                │
         ▼                                                ▼
┌─────────────────┐                               ┌─────────────────┐
│  Preload        │  contextBridge.exposeInMainWorld│  SQLite         │
│  (contextBridge)│  ('api', {...})                 │  (better-sqlite3)│
└─────────────────┘                               └─────────────────┘
```

| 频道 | 说明 | 参数 | 返回值 |
|------|------|------|--------|
| `db:listClasses` | 获取所有班级 | — | `string[]` |
| `db:listStudents` | 获取班级学生名单 | `className` | `string[]` |
| `db:listStudentsDetail` | 获取带 ID 的详细列表 | `className` | `{id, name}[]` |
| `db:addStudent` | 添加单个学生 | `name, className` | `boolean` |
| `db:deleteStudent` | 按 ID 删除学生 | `id` | `boolean` |
| `db:deleteStudents` | 批量删除 | `number[]` | `number` (删除数) |
| `db:clearClass` | 清空班级 | `className` | `number` |
| `db:importStudents` | 批量导入 | `{name, class}[]` | `{inserted, total}` |
| `dialog:pickExcel` | 打开文件对话框并解析 | — | `{name, class}[] \| {error}` |

### 关键依赖版本

```json
{
  "electron": "^44.1.1",
  "electron-vite": "^5.0.0",
  "vue": "^3.5.42",
  "vue-router": "^4.6.4",
  "element-plus": "^2.14.5",
  "animal-island-vue": "^1.0.0",
  "xlsx": "^0.18.5"
}
```

### 代码规范

- **Vue 3** `<script setup>` 语法糖
- **ESLint + Prettier** 推荐配置（可自行接入）
- **TypeScript** 迁移建议：将 `.js` 重命名为 `.ts`，配合 `vue-tsc` 类型检查

---

## 📦 打包配置要点

`package.json` 中 `build` 字段已配置：

```json
{
  "appId": "com.example.studentpicker",
  "productName": "StudentPicker",
  "artifactName": "智能点名系统 ${version}.exe",
  "nsis": {
    "oneClick": false,
    "allowToChangeInstallationDirectory": true,
    "shortcutName": "智能点名系统"
  },
  "asarUnpack": ["node_modules/xlsx/**"]
}
```

> `xlsx` 需 `asarUnpack` 避免打包后读取文件失败。

---

## 🤝 贡献指南

欢迎提交 Issue 或 Pull Request！

1. Fork 本仓库
2. 创建特性分支：`git checkout -b feat/amazing-feature`
3. 提交更改：`git commit -m 'feat: add amazing feature'`
4. 推送分支：`git push origin feat/amazing-feature`
5. 发起 Pull Request

### 提交规范（建议遵循 Conventional Commits）

| 类型 | 说明 |
|------|------|
| `feat` | 新功能 |
| `fix` | 修复 Bug |
| `docs` | 文档更新 |
| `style` | 代码格式调整 |
| `refactor` | 重构 |
| `perf` | 性能优化 |
| `test` | 测试相关 |
| `chore` | 构建/工具/依赖更新 |

---

## 📄 许可证

本项目基于 **MIT License** 开源。

```
MIT License

Copyright (c) 2024-present

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software...
```

---

## 🙏 致谢

- [Electron](https://www.electronjs.org/) - 跨平台桌面应用框架
- [Vue.js](https://vuejs.org/) - 渐进式 JavaScript 框架
- [Element Plus](https://element-plus.org/) - Vue 3 组件库
- [animal-island-vue](https://github.com/animal-island/animal-island-vue) - 可爱的动物岛组件
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) / Node.js `node:sqlite` - 高性能 SQLite 绑定
- [SheetJS (xlsx)](https://sheetjs.com/) - Excel 解析库
- [electron-vite](https://electron-vite.org/) - 极速开发构建工具
- [electron-builder](https://www.electron.build/) - 完整的打包解决方案

---

<p align="center">
  <b>如果这个项目对你有帮助，请给个 ⭐ Star 支持一下！</b>
</p>

<p align="center">
  Made with ❤️ by <a href="https://github.com/your-username">Your Name</a>
</p>