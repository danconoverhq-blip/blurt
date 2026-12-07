import React from "react";

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  /** Names the switch for assistive tech when no visible label points at it. */
  ariaLabel?: string;
  /** The id of a visible label that names the switch. */
  ariaLabelledBy?: string;
}

/** The on/off switch on its own; ToggleSwitch puts it in a settings row. */
export const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  disabled = false,
  ariaLabel,
  ariaLabelledBy,
}) => {
  return (
    <label
      className={`flex items-center ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}
    >
      <input
        type="checkbox"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        value=""
        className="sr-only peer"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      {/* 38×22, coral when on; the thumb springs across and stretches while
          pressed. */}
      <div className="peer relative h-[22px] w-[38px] rounded-full bg-line-strong transition-colors duration-200 peer-checked:bg-background-ui peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-logo-primary peer-disabled:opacity-50 after:absolute after:start-[3px] after:top-[3px] after:h-[16px] after:w-[16px] after:rounded-full after:bg-white after:shadow-[0_1px_3px_rgb(0_0_0/0.35)] after:transition-[translate,width] after:duration-300 after:ease-spring after:content-[''] peer-checked:after:translate-x-[16px] rtl:peer-checked:after:-translate-x-[16px] peer-active:after:w-[20px] peer-checked:peer-active:after:translate-x-[12px] rtl:peer-checked:peer-active:after:-translate-x-[12px] motion-reduce:after:transition-none"></div>
    </label>
  );
};
