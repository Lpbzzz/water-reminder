// 这个脚本用于在运行时生成图标
// 在生产环境中，请使用专业工具生成 .icns 文件

import { writeFileSync } from 'fs';
import { join } from 'path';

// 简单的 16x16 水滴图标数据（PNG 格式）
// 这是一个最小化的 PNG，用于开发测试
const createSimpleIcon = () => {
  // 在实际打包时，应该使用 electron-icon-builder 或类似工具
  console.log('图标文件应在打包时通过 electron-icon-builder 生成');
};

createSimpleIcon();
