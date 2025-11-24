# 保单号金额计算工具 - Electron 应用

基于 Electron + Vite + React 构建的保单号金额计算桌面应用。

## 项目架构

### 技术栈

- **Electron**: 桌面应用框架，用于构建跨平台桌面应用
- **Vite**: 现代化前端构建工具，提供快速的开发体验
- **React 19**: 前端 UI 框架
- **IndexedDB**: 浏览器本地数据库，用于持久化存储保单记录

### 项目结构

```
calculator-electron/
├── electron/                    # Electron 主进程文件
│   └── main.js                 # Electron 主入口文件
├── src/                        # React 源代码目录
│   ├── components/             # React 组件
│   │   ├── Calculator.jsx      # 主计算器组件
│   │   ├── Calculator.css      # 计算器样式
│   │   ├── RecordList.jsx      # 记录列表组件
│   │   ├── RecordList.css      # 记录列表样式
│   │   ├── RecordItem.jsx      # 单条记录组件
│   │   ├── RecordItem.css      # 单条记录样式
│   │   ├── SummaryPanel.jsx    # 汇总面板组件
│   │   ├── SummaryPanel.css    # 汇总面板样式
│   │   ├── AmountModal.jsx     # 金额输入弹窗组件
│   │   └── AmountModal.css     # 金额弹窗样式
│   ├── hooks/                  # React Hooks
│   │   └── useIndexedDB.js     # IndexedDB 数据库操作 Hook
│   ├── App.jsx                 # 应用根组件
│   ├── App.css                 # 应用根样式
│   ├── main.jsx                # React 入口文件
│   └── index.css               # 全局样式
├── public/                     # 静态资源目录
├── dist/                       # Vite 打包输出目录
├── index.html                  # HTML 入口文件
├── vite.config.js              # Vite 配置文件
├── package.json                # 项目配置和依赖
└── README.md                   # 项目说明文档
```

### 核心功能模块

#### 1. 主进程 (Electron)
- **文件**: `electron/main.js`
- **职责**: 
  - 创建和管理应用窗口
  - 处理应用生命周期事件
  - 区分开发环境和生产环境加载不同资源

#### 2. Calculator 组件
- **文件**: `src/components/Calculator.jsx`
- **职责**:
  - 统筹整个应用的业务逻辑
  - 管理保单记录的状态
  - 处理用户交互（添加、编辑、删除记录）
  - 协调各子组件的数据流

#### 3. RecordList 组件
- **文件**: `src/components/RecordList.jsx`
- **职责**:
  - 渲染保单记录列表
  - 处理记录的拖拽排序
  - 管理拖拽状态

#### 4. RecordItem 组件
- **文件**: `src/components/RecordItem.jsx`
- **职责**:
  - 渲染单条保单记录
  - 支持编辑/查看两种模式
  - 处理单条记录的操作（编辑、删除、复制）
  - 实现拖拽功能

#### 5. SummaryPanel 组件
- **文件**: `src/components/SummaryPanel.jsx`
- **职责**:
  - 显示选中记录的汇总信息
  - 实时计算总记录数、总保单数、总金额

#### 6. AmountModal 组件
- **文件**: `src/components/AmountModal.jsx`
- **职责**:
  - 提供金额输入弹窗
  - 支持设置插入位置
  - 处理键盘快捷键（Enter 确认）

#### 7. useIndexedDB Hook
- **文件**: `src/hooks/useIndexedDB.js`
- **职责**:
  - 初始化 IndexedDB 数据库
  - 提供数据加载和保存方法
  - 处理从 localStorage 迁移数据
  - 管理数据库连接状态

### 数据流架构

```
用户输入
    ↓
Calculator (状态管理)
    ↓
useIndexedDB (数据持久化)
    ↓
IndexedDB (本地存储)
    ↓
RecordList (列表渲染)
    ↓
RecordItem (单条记录)
```

### 关键功能

1. **保单记录管理**
   - 添加新保单记录（自动解析保单号）
   - 编辑已有记录
   - 删除单条或批量删除记录
   - 记录排序（拖拽排序、翻转列表）

2. **数据筛选**
   - 按保单号前缀筛选
   - 全选/取消全选

3. **数据导出**
   - 复制单条记录到 Excel
   - 批量复制选中记录到 Excel
   - 复制单个保单号

4. **数据持久化**
   - 使用 IndexedDB 存储所有记录
   - 支持从 localStorage 迁移旧数据
   - 自动保存所有更改

5. **用户交互优化**
   - 拖拽排序记录
   - 键盘快捷键支持（Enter 提交）
   - 吸顶输入区域
   - 浮动汇总面板
   - 回到顶部按钮
   - 复制成功提示

## 安装依赖

使用 pnpm 安装项目依赖：

```bash
# 安装所有依赖
pnpm install
```

## 开发运行

```bash
# 启动开发模式（同时启动 Vite 和 Electron）
pnpm dev

# 或者分别启动
# 终端1: 启动 Vite 开发服务器
pnpm dev

# 终端2: 启动 Electron
pnpm electron:start
```

## 构建打包

```bash
# 构建前端资源
pnpm build

# 打包当前平台的应用
pnpm electron:build

# 打包 Windows 应用（生成 .exe 安装包和 zip）
pnpm electron:build:win

# 打包 macOS 应用（生成 .dmg 和 .zip）
pnpm electron:build:mac

# 打包 Linux 应用（生成 AppImage 和 deb）
pnpm electron:build:linux
```

打包后的文件会输出到 `release/` 目录。

## 环境要求

- Node.js: >= 18.x
- pnpm: >= 8.x（推荐使用 pnpm 作为包管理器）

## 数据存储

- 使用浏览器 IndexedDB 进行本地数据存储
- 数据库名: `PolicyRecordsDB`
- 存储对象: `records`
- 支持从旧版 localStorage 自动迁移数据

## 开发说明

### 添加新功能
1. 在 `src/components/` 目录下创建新组件
2. 在 `Calculator.jsx` 中引入并集成新组件
3. 如需数据持久化，使用 `useIndexedDB` Hook

### 修改样式
- 全局样式: `src/index.css`
- 组件样式: 各组件对应的 `.css` 文件

### 调试
- 开发模式会自动打开 DevTools
- 使用 React DevTools 调试组件状态
- 使用 Application 面板查看 IndexedDB 数据

## 注意事项

1. 项目使用 pnpm 作为包管理器，确保已全局安装 pnpm
2. IndexedDB 数据存储在用户本地，卸载应用不会自动删除
3. 拖拽功能在触摸屏设备上可能表现不同
4. 复制到 Excel 功能需要浏览器支持 Clipboard API

## License

ISC