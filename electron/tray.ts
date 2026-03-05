import { Tray, Menu, nativeImage, BrowserWindow, app } from "electron";
import type { NativeImage } from "electron";

let tray: Tray | null = null;

// 创建托盘图标
function createTrayIcon(): NativeImage {
  const size = 16;
  const canvas = Buffer.alloc(size * size * 4);
  
  // 绘制一个简单的蓝色圆形
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const cx = size / 2;
      const cy = size / 2;
      const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
      
      if (dist <= 6) {
        canvas[idx] = 79;     // R
        canvas[idx + 1] = 195; // G
        canvas[idx + 2] = 247; // B
        canvas[idx + 3] = 255; // A
      } else {
        canvas[idx + 3] = 0;
      }
    }
  }

  const icon = nativeImage.createFromBuffer(canvas, { width: size, height: size });
  
  if (process.platform === "darwin") {
    return icon.resize({ width: 16, height: 16 });
  }
  return icon;
}

// 创建托盘
export function createTray(mainWindow: BrowserWindow | null): Tray {
  const icon = createTrayIcon();
  tray = new Tray(icon);

  const contextMenu = Menu.buildFromTemplate([
    {
      label: "显示设置",
      click: () => {
        if (mainWindow) {
          // 重置 hover 状态，避免样式残留
          mainWindow.webContents.send("reset-hover-state");
          mainWindow.show();
          mainWindow.focus();
          // 更新统一的中心点位置
          const bounds = mainWindow.getBounds();
          // 注意：这里需要通过 main.ts 中的全局变量更新，所以发送一个消息
          // 实际上我们在 main.ts 的 move 事件中已经处理了
        }
      },
    },
    {
      label: "立即提醒",
      click: () => {
        if (mainWindow) {
          mainWindow.webContents.send("trigger-reminder");
        }
      },
    },
    {
      type: "separator",
    },
    {
      label: "退出",
      click: () => {
        app.quit();
      },
    },
  ]);

  tray.setToolTip("💧 喝水提醒 - 点击查看菜单");
  tray.setContextMenu(contextMenu);

  // 点击托盘图标只显示菜单，不显示窗口
  tray.on("click", () => {
    tray?.popUpContextMenu();
  });

  console.log("托盘图标已创建");
  return tray;
}

// 更新托盘图标状态
export function updateTrayIcon(status: "normal" | "reminding" | "paused"): void {
  if (!tray) return;

  const colors = {
    normal: [79, 195, 247],    // #4FC3F7
    reminding: [255, 87, 34],  // #FF5722
    paused: [158, 158, 158],   // #9E9E9E
  };

  const color = colors[status];
  const size = 16;
  const canvas = Buffer.alloc(size * size * 4);
  
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const cx = size / 2;
      const cy = size / 2;
      const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
      
      if (dist <= 6) {
        canvas[idx] = color[0];
        canvas[idx + 1] = color[1];
        canvas[idx + 2] = color[2];
        canvas[idx + 3] = 255;
      } else {
        canvas[idx + 3] = 0;
      }
    }
  }

  const icon = nativeImage.createFromBuffer(canvas, { width: size, height: size });
  tray.setImage(icon.resize({ width: 16, height: 16 }));
}

// 获取托盘实例
export function getTray(): Tray | null {
  return tray;
}
