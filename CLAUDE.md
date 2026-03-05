# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

💧 喝水提醒助手 - 一个 macOS Electron 桌面应用，用于定时提醒用户喝水。

## 技术栈

- **框架**: Electron 40 + React 19 + TypeScript + Vite
- **UI**: Ant Design 6 + Tailwind CSS 4
- **包管理**: pnpm
- **代码检查**: Biome

## 核心架构

### 双窗口模式
- **主窗口**: 380x600，完整设置界面，可通过托盘或悬浮球展开
- **悬浮球窗口**: 100x100，始终置顶 (`alwaysOnTop`)，显示倒计时
- 两种模式通过收缩/展开动画无缝切换，保持统一中心点位置

### 窗口切换动画
- **收缩动画**: 主窗口从 380x600 缩小到 100x100 并淡出，悬浮球淡入
- **展开动画**: 悬浮球位置为中心，主窗口从小到大展开并淡入
- 动画时长 250ms，使用 `easeOutQuart` 缓动函数

### 进程通信 (IPC)
`electron/preload.ts` 通过 `contextBridge` 暴露 `window.electronAPI`，主要通道：

| 通道 | 用途 |
|------|------|
| `get-config` / `set-config` | 配置读写 |
| `switch-to-floating` / `switch-to-main` | 窗口模式切换 |
| `get-floating-mode` | 获取当前模式 |
| `get-countdown` / `reset-countdown` | 倒计时查询/重置 |
| `set-floating-position` | 设置悬浮球位置 |
| `trigger-reminder` | 立即触发提醒 |
| `test-notification` | 测试通知 |
| `reset-count` | 重置今日计数 |

渲染进程监听事件：`count-updated`, `update-countdown`, `trigger-reminder`, `reset-hover-state`

### 数据流
1. 配置持久化存储于 `electron-store` (JSON 文件)
2. `scheduler.ts` 根据 `reminder.interval` 定时触发提醒
3. `notifier.ts` 并行发送所有启用的通知渠道
4. 倒计时每秒推送到所有活跃窗口

### 通知渠道
- **系统通知**: macOS 原生 Notification API
- **企业微信**: Webhook + Markdown 消息
- **飞书**: Webhook + 签名验证 + Card 消息

## 开发命令

```bash
pnpm install          # 安装依赖
pnpm dev              # 开发模式（Vite HMR + Electron）
pnpm build            # 构建前端 + Electron
pnpm build:electron   # 仅编译 Electron 主进程
pnpm electron:build   # 构建并打包为 .dmg
pnpm lint             # Biome check
pnpm format           # Biome format --write
```

## 构建产物

| 目录 | 说明 |
|------|------|
| `dist/` | Vite 构建的 React 前端资源 |
| `dist-electron/` | TypeScript 编译的 Electron 主进程代码 |
| `release/` | electron-builder 打包的 .dmg 安装包 |

## TypeScript 配置

- `tsconfig.app.json` - React 渲染进程
- `tsconfig.electron.json` - Electron 主进程
- `tsconfig.preload.json` - Preload 脚本
- 路径别名：`@/*` → `src/*`
