# 💧 喝水提醒助手

一个简洁优雅的 macOS Electron 桌面应用，定时提醒你喝水，保持健康的生活习惯。

## ✨ 功能特性

- **⏰ 定时提醒** - 自定义提醒间隔和时间范围
- **🔵 悬浮球模式** - 最小化为桌面悬浮球，实时显示倒计时
- **🔔 多渠道通知** - 支持系统通知、企业微信、飞书
- **📊 今日统计** - 记录今日喝水次数
- **🎨 原生体验** - macOS 原生毛玻璃效果，流畅动画

## 📸 截图

| 主窗口 | 悬浮球 |
|:---:|:---:|
| 设置提醒间隔、时间范围、通知渠道 | 实时倒计时、一键展开 |

## 🚀 快速开始

### 环境要求

- macOS 12+
- Node.js 18+
- pnpm 8+

### 安装与运行

```bash
# 克隆仓库
git clone https://github.com/Lpbzzz/water-reminder.git
cd water-reminder

# 安装依赖
pnpm install

# 开发模式
pnpm dev

# 构建
pnpm build

# 打包 dmg
pnpm electron:build
```

## 📦 下载安装

前往 [Releases](https://github.com/Lpbzzz/water-reminder/releases) 页面下载最新的 `.dmg` 安装包。

## 🛠 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | Electron 40 + React 19 + TypeScript |
| 构建 | Vite 7 |
| UI | Ant Design 6 + Tailwind CSS 4 |
| 状态 | electron-store |
| 代码检查 | Biome |

## 📁 项目结构

```
water-reminder/
├── electron/           # Electron 主进程
│   ├── main.ts         # 窗口管理、IPC
│   ├── scheduler.ts    # 倒计时管理器
│   ├── notifier.ts     # 通知发送
│   └── tray.ts         # 托盘图标
├── src/                # React 渲染进程
│   ├── components/     # UI 组件
│   ├── hooks/          # React Hooks
│   └── App.tsx         # 应用入口
└── .github/workflows/  # GitHub Actions
```

## 🔔 通知配置

### 企业微信

1. 在企业微信管理后台创建群机器人
2. 获取 Webhook 地址
3. 在设置页面填入 Webhook

### 飞书

1. 在飞书群组添加自定义机器人
2. 获取 Webhook 地址和签名密钥（可选）
3. 在设置页面配置

## 📄 许可证

[MIT](LICENSE)

---

<div align="center">
Made with ❤️ by <a href="https://github.com/Lpbzzz">Lpbzzz</a>
</div>