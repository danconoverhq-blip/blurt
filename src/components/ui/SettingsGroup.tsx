import React from "react";

interface SettingsGroupProps {
  title?: string;
  description?: string;
  children: React.ReactNode;
}

export const SettingsGroup: React.FC<SettingsGroupProps> = ({
  title,
  description,
  children,
}) => {
  return (
    // Raised while a menu inside is open, so it draws over the next group.
    <div className="relative space-y-[7px] has-[[aria-expanded=true]]:z-[5]">
      {title && (
        <div className="px-[14px]">
          <h2 className="text-[11px] leading-[1.4] font-[650] text-ink-3 uppercase tracking-[0.09em]">
            {title}
          </h2>
          {description && (
            <p className="text-xs text-ink-3 mt-1">{description}</p>
          )}
        </div>
      )}
      <div className="bg-surface/85 border border-line rounded-[14px] overflow-visible">
        <div className="divide-y divide-line">{children}</div>
      </div>
    </div>
  );
};
