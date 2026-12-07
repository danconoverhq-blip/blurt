import React from "react";
import { useTranslation } from "react-i18next";
import { Cog, FlaskConical, History, Info, Sparkles, Cpu } from "lucide-react";
import BlurtTextLogo from "./icons/BlurtTextLogo";
import BlurtHand from "./icons/BlurtHand";
import { MascotMark } from "./shared/Mascot";
import { Keycaps } from "./shared/Keycaps";
import { useSettings } from "../hooks/useSettings";
import { useOsType } from "../hooks/useOsType";
import { APP_NAME, BRAND_BYLINE } from "@/lib/constants/brand";
import {
  GeneralSettings,
  AdvancedSettings,
  HistorySettings,
  AboutSettings,
  PostProcessingSettings,
  ModelsSettings,
} from "./settings";

export type SidebarSection = keyof typeof SECTIONS_CONFIG;

interface IconProps {
  width?: number | string;
  height?: number | string;
  size?: number | string;
  className?: string;
  [key: string]: any;
}

interface SectionConfig {
  labelKey: string;
  icon: React.ComponentType<IconProps>;
  /** `null` when App renders the section itself (Debug, with its handlers). */
  component: React.ComponentType | null;
  enabled: (settings: any) => boolean;
}

export const SECTIONS_CONFIG = {
  general: {
    labelKey: "sidebar.general",
    icon: BlurtHand,
    component: GeneralSettings,
    enabled: () => true,
  },
  history: {
    labelKey: "sidebar.history",
    icon: History,
    component: HistorySettings,
    enabled: () => true,
  },
  models: {
    labelKey: "sidebar.models",
    icon: Cpu,
    component: ModelsSettings,
    enabled: () => true,
  },
  advanced: {
    labelKey: "sidebar.advanced",
    icon: Cog,
    component: AdvancedSettings,
    enabled: () => true,
  },
  postprocessing: {
    labelKey: "sidebar.postProcessing",
    icon: Sparkles,
    component: PostProcessingSettings,
    enabled: (settings) => settings?.post_process_enabled ?? false,
  },
  debug: {
    labelKey: "sidebar.debug",
    icon: FlaskConical,
    component: null,
    enabled: (settings) => settings?.debug_mode ?? false,
  },
  about: {
    labelKey: "sidebar.about",
    icon: Info,
    component: AboutSettings,
    enabled: () => true,
  },
} as const satisfies Record<string, SectionConfig>;

interface SidebarProps {
  activeSection: SidebarSection;
  onSectionChange: (section: SidebarSection) => void;
}

/** A nav row's height plus the gap under it: the marker moves by this. */
const ROW_STEP = 40;

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSectionChange,
}) => {
  const { t } = useTranslation();
  const { settings, getSetting } = useSettings();
  const osType = useOsType();
  const shortcut = getSetting("bindings")?.transcribe?.current_binding ?? "";

  const availableSections = Object.entries(SECTIONS_CONFIG)
    .filter(([_, config]) => config.enabled(settings))
    .map(([id, config]) => ({ id: id as SidebarSection, ...config }));
  const activeIndex = availableSections.findIndex(
    (section) => section.id === activeSection,
  );

  return (
    <div className="flex h-full w-[176px] flex-none flex-col border-e border-line bg-linear-to-b from-transparent to-wash px-[10px] pt-[16px] pb-[12px]">
      {/* The lockup the journey ends on: the B, the rest of the name, the byline. */}
      <div
        className="flex h-[44px] items-end gap-px ps-[10px]"
        role="img"
        aria-label={`${APP_NAME} ${BRAND_BYLINE}`}
      >
        <MascotMark height={42} />
        <BlurtTextLogo mark={false} width={76} className="mb-[4px] block" />
      </div>
      <p
        aria-hidden="true"
        className="mt-[7px] mb-[14px] ms-[10px] whitespace-nowrap text-start text-[10px] leading-[1.2] font-semibold text-ink-3"
      >
        {BRAND_BYLINE}
      </p>
      <nav className="relative flex flex-col gap-[4px]">
        {/* One marker that slides to the open page. */}
        {activeIndex >= 0 && (
          <span
            aria-hidden="true"
            className="nav-marker"
            style={{ transform: `translateY(${activeIndex * ROW_STEP}px)` }}
          />
        )}
        {availableSections.map((section) => {
          const Icon = section.icon;
          const isActive = activeSection === section.id;

          return (
            <button
              key={section.id}
              type="button"
              aria-current={isActive ? "page" : undefined}
              className={`group relative flex h-[36px] w-full cursor-pointer items-center gap-[10px] rounded-[10px] px-[10px] text-start transition-colors duration-200 focus:outline-none focus-visible:ring-1 focus-visible:ring-logo-primary ${
                isActive
                  ? "text-text"
                  : "text-ink-2 hover:bg-wash hover:text-text"
              }`}
              onClick={() => onSectionChange(section.id)}
            >
              <Icon
                width={18}
                height={18}
                className={`shrink-0 transition-[color,scale] duration-300 ease-spring ${
                  isActive ? "scale-[1.08] text-logo-primary" : ""
                }`}
              />
              <span
                className="truncate text-sm font-[550]"
                title={t(section.labelKey)}
              >
                {t(section.labelKey)}
              </span>
            </button>
          );
        })}
      </nav>
      {/* A reminder of the one thing to remember. */}
      {shortcut && (
        <div className="mt-auto rounded-[12px] border border-line bg-wash px-[12px] py-[11px] text-start text-[12px] leading-[1.5] text-ink-2">
          <Keycaps
            binding={shortcut}
            osType={osType}
            size="line"
            className="mb-[9px] flex! flex-wrap"
          />
          {t("sidebar.shortcutTip")}
        </div>
      )}
    </div>
  );
};
