interface ToggleSwitchProps {
  enabled: boolean;
  onChange?: (enabled: boolean) => void;
}

export function ToggleSwitch({ enabled, onChange }: ToggleSwitchProps) {
  return (
    <button type="button" role="switch" aria-checked={enabled} onClick={() => onChange?.(!enabled)} className={`relative w-10 h-5 rounded-full cursor-pointer [-webkit-app-region:no-drag] ${enabled ? 'bg-orange-500' : 'bg-gray-300'}`}>
      <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow ${enabled ? 'translate-x-5' : ''}`} />
    </button>
  );
}
