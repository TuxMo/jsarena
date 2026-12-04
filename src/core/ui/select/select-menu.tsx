export type SelectOption = { readonly value: string; readonly label: string };

export type SelectMenuProps = {
  readonly label: string;
  readonly value: string;
  readonly options: readonly SelectOption[];
  readonly onChange: (value: string) => void;
  readonly disabled?: boolean;
};

export function SelectMenu({ label, value, options, onChange, disabled }: SelectMenuProps) {
  const selected = options.find((option) => option.value === value) ?? options[0];
  return (
    <details className="select-menu" data-disabled={disabled || undefined}>
      <summary
        aria-label={`${label}: ${selected?.label ?? ""}`}
        tabIndex={disabled ? -1 : undefined}
      >
        <span>{selected?.label}</span>
        <span className="select-menu-chevron" aria-hidden="true" />
      </summary>
      <div className="select-menu-options" role="listbox" aria-label={label}>
        {options.map((option) => (
          <div key={option.value}>
            <button
              type="button"
              role="option"
              aria-selected={option.value === value}
              onClick={(event) => {
                onChange(option.value);
                const optionButton = event.currentTarget;
                const menu = optionButton.closest("details");
                menu?.removeAttribute("open");
              }}
            >
              {option.label}
            </button>
          </div>
        ))}
      </div>
    </details>
  );
}
