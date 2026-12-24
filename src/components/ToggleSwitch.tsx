interface ToggleSwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  ariaLabel: string;
  id?: string;
}

export function ToggleSwitch({ checked, onChange, ariaLabel, id }: ToggleSwitchProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border p-1 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
        checked ? 'border-primary bg-primary' : 'border-outline bg-surface-container-high'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-6 w-6 rounded-full transition-transform duration-200 ${
          checked
            ? 'translate-x-6 bg-on-primary'
            : 'translate-x-0 bg-on-surface-variant'
        }`}
      />
    </button>
  );
}
