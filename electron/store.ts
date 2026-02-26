import Store from "electron-store";
import type { AppConfig } from "./types.js";
import { defaultConfig } from "./types.js";

const store = new Store<AppConfig>({
  defaults: defaultConfig,
});

export function getConfig(): AppConfig {
  // 使用 Object spread 获取整个配置
  const config = { ...defaultConfig } as AppConfig;
  
  // 从 store 中读取各个字段
  config.reminder = store.get("reminder") as AppConfig["reminder"];
  config.channels = store.get("channels") as AppConfig["channels"];
  config.todayCount = store.get("todayCount") as number;
  config.firstRun = store.get("firstRun") as boolean;

  // 检查是否需要重置今日计数
  const today = new Date().toDateString();
  const lastResetDate = store.get("lastResetDate") as string;
  if (lastResetDate !== today) {
    config.todayCount = 0;
    config.lastResetDate = today;
    store.set("todayCount", 0);
    store.set("lastResetDate", today);
  } else {
    config.lastResetDate = lastResetDate;
  }

  return config;
}

export function setConfig(updates: Partial<AppConfig>): AppConfig {
  // 更新每个字段
  for (const [key, value] of Object.entries(updates)) {
    store.set(key as keyof AppConfig, value);
  }
  return getConfig();
}

export function incrementCount(): number {
  const count = (store.get("todayCount") as number) + 1;
  store.set("todayCount", count);
  return count;
}

export function resetCount(): void {
  store.set("todayCount", 0);
  store.set("lastResetDate", new Date().toDateString());
}
