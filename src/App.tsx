import { useCallback } from 'react';
import { Header, Footer, Loading } from '@/components/common';
import { ToggleSwitch } from '@/components/ui';
import {
  SettingsSection,
  SettingItem,
  SettingDivider,
  SettingGroupTitle,
  ChannelItem,
  WebhookInput,
  IntervalControl,
  TimeRangeInput,
} from '@/components/settings';
import { ProgressCard, CountdownCard } from '@/components/progress';
import { FloatingBall } from '@/components/floating';
import { useConfig, useCountdown, useActionState } from '@/hooks';
import { CHANNEL_CONFIGS } from '@/constants';
import type { WebhookChannelConfig } from '@/types';

function App() {
  // 检查是否是悬浮球模式
  const isFloatingMode = window.location.hash === '#floating';

  // 悬浮球模式直接返回悬浮球组件
  if (isFloatingMode) {
    return <FloatingBall />;
  }

  return <MainWindow />;
}

function MainWindow() {
  const {
    config,
    updateConfig,
    adjustInterval,
    toggleReminder,
    toggleChannel,
    resetCount,
    countAnim,
  } = useConfig();

  const { loading, testing, executeWithLoading, executeWithTesting } = useActionState();
  const { countdown } = useCountdown(config?.reminder.enabled ?? false);

  const handleClose = useCallback(() => {
    window.electronAPI?.minimizeWindow();
  }, []);

  const handleSwitchToFloating = useCallback(async () => {
    await window.electronAPI?.switchToFloating();
  }, []);

  const handleTriggerReminder = useCallback(async () => {
    await executeWithLoading(async () => {
      await window.electronAPI?.triggerReminder();
    });
  }, [executeWithLoading]);

  const handleTestNotification = useCallback(async () => {
    await executeWithTesting(async () => {
      await window.electronAPI?.testNotification();
    });
  }, [executeWithTesting]);

  const handleResetCountdown = useCallback(async () => {
    await window.electronAPI?.resetCountdown();
  }, []);

  if (!config) {
    return <Loading />;
  }

  return (
    <div className="h-full flex flex-col select-none [-webkit-user-select:none]" style={{ background: 'linear-gradient(to bottom, #FFF5EB, #FFEEE0)' }}>
      <Header onClose={handleClose} onSwitchToFloating={handleSwitchToFloating} />

      <div className="flex-1 overflow-y-auto overflow-x-hidden [-webkit-app-region:no-drag]">
        <ProgressCard
          todayCount={config.todayCount}
          onReset={resetCount}
          countAnim={countAnim}
        />

        {config.reminder.enabled && countdown !== null && (
          <CountdownCard
            countdown={countdown}
            totalInterval={config.reminder.interval}
            onReset={handleResetCountdown}
          />
        )}

        <SettingsSection>
          <SettingItem icon="🔔" label="启用提醒">
            <div
              onClick={(e) => {
                e.stopPropagation();
                toggleReminder();
              }}
            >
              <ToggleSwitch enabled={config.reminder.enabled} />
            </div>
          </SettingItem>

          <SettingItem icon="⏱" label="间隔时间">
            <IntervalControl
              value={config.reminder.interval}
              onChange={adjustInterval}
            />
          </SettingItem>

          <SettingItem icon="🌅" label="时间范围">
            <TimeRangeInput
              startTime={config.reminder.startTime}
              endTime={config.reminder.endTime}
              onStartChange={(value) =>
                updateConfig({ reminder: { ...config.reminder, startTime: value } })
              }
              onEndChange={(value) =>
                updateConfig({ reminder: { ...config.reminder, endTime: value } })
              }
              onBlur={() => updateConfig({ reminder: config.reminder })}
            />
          </SettingItem>

          <SettingDivider />

          <SettingGroupTitle icon="📢" title="通知渠道" />

          <div className="flex flex-col gap-2">
            {CHANNEL_CONFIGS.map((channel) => {
              const channelConfig = config.channels[channel.type];
              const isWebhookChannel = channel.hasWebhook && 'webhook' in channelConfig;
              const webhookConfig = isWebhookChannel
                ? (channelConfig as WebhookChannelConfig)
                : null;
              const isFeishu = channel.type === 'feishu';

              const handleWebhookChange = (value: string) => {
                if (channel.type === 'wechat') {
                  updateConfig({
                    channels: {
                      ...config.channels,
                      wechat: { ...config.channels.wechat, webhook: value },
                    },
                  });
                } else if (channel.type === 'feishu') {
                  updateConfig({
                    channels: {
                      ...config.channels,
                      feishu: { ...config.channels.feishu, webhook: value },
                    },
                  });
                }
              };

              const handleSecretChange = (value: string) => {
                if (isFeishu) {
                  updateConfig({
                    channels: {
                      ...config.channels,
                      feishu: { ...config.channels.feishu, secret: value },
                    },
                  });
                }
              };

              return (
                <ChannelItem
                  key={channel.type}
                  type={channel.type}
                  emoji={channel.emoji}
                  name={channel.name}
                  enabled={channelConfig.enabled}
                  onToggle={() => toggleChannel(channel.type)}
                >
                  {webhookConfig && (
                    <div className="flex flex-col gap-2">
                      <WebhookInput
                        value={webhookConfig.webhook}
                        placeholder="Webhook URL"
                        onChange={handleWebhookChange}
                        onBlur={() => updateConfig({ channels: config.channels })}
                      />
                      {isFeishu && (
                        <WebhookInput
                          value={config.channels.feishu.secret ?? ''}
                          placeholder="签名密钥（可选）"
                          onChange={handleSecretChange}
                          onBlur={() => updateConfig({ channels: config.channels })}
                        />
                      )}
                    </div>
                  )}
                </ChannelItem>
              );
            })}
          </div>
        </SettingsSection>
      </div>

      <Footer
        onTriggerReminder={handleTriggerReminder}
        onTestNotification={handleTestNotification}
        loading={loading}
        testing={testing}
      />
    </div>
  );
}

export default App;
