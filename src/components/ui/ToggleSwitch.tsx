interface ToggleSwitchProps {
  enabled: boolean;
  onChange?: (enabled: boolean) => void;
}

export function ToggleSwitch({ enabled, onChange }: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={() => onChange?.(!enabled)}
      className="relative w-11 h-6 rounded-full cursor-pointer [-webkit-app-region:no-drag] transition-all duration-200"
      style={{
        background: enabled ? 'linear-gradient(135deg, #FF6B35, #E67E22)' : '#E0E0E0',
        boxShadow: enabled ? '0 2px 8px rgba(255, 107, 53, 0.3)' : 'none'
      }}
    >
      <span
        className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200"
        style={{ transform: enabled ? 'translateX(20px)' : 'translateX(0)' }}
      />
    </button>
  );
}
