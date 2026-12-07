import React from "react";
import ResetIcon from "../icons/ResetIcon";

interface ResetButtonProps {
  onClick: () => void;
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
  children?: React.ReactNode;
}

export const ResetButton: React.FC<ResetButtonProps> = React.memo(
  ({ onClick, disabled = false, className = "", ariaLabel, children }) => (
    <button
      type="button"
      aria-label={ariaLabel}
      className={`group/reset inline-grid h-[30px] min-w-[30px] place-items-center px-1 rounded-[8px] border border-transparent transition-colors duration-200 [&>svg]:transition-transform [&>svg]:duration-[400ms] [&>svg]:ease-glide motion-reduce:[&>svg]:transition-none ${
        disabled
          ? "opacity-50 cursor-not-allowed text-ink-3"
          : "text-ink-3 hover:cursor-pointer hover:bg-wash hover:text-text active:translate-y-[1px] hover:[&>svg]:-rotate-[70deg]"
      } ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children ?? <ResetIcon />}
    </button>
  ),
);
