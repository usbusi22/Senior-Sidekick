import { useState } from "react";
import {
  BookOpen,
  Clock,
  CloudSun,
  Contrast,
  HeartPulse,
  Home,
  LayoutGrid,
  Moon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Sun,
  UserPlus,
  X,
} from "lucide-react";
import type {
  AppScreen,
  Contact,
  HealthIntervalUnit,
  LaunchableMenuId,
  SidekickSettings,
  SleepModeConfig,
  TimeoutAppId,
} from "../types";
import { DEFAULT_APP_TIMEOUTS, DEFAULT_ASSIGNED_APPS } from "../data/defaults";
import { isInSleepWindow } from "../utils/speech";
import { CaregiverSetupGuide } from "./CaregiverSetupGuide";

interface CaregiverPanelProps {
  activeScreen: AppScreen;
  remainingSeconds: number;
  activeTimeoutSeconds: number;
  isTimerPaused: boolean;
  onTogglePauseTimer: () => void;
  onForceReturnHome: () => void;
  settings: SidekickSettings;
  onUpdateSettings: (partial: Partial<SidekickSettings>) => void;
  onAddContact: (contact: Contact) => void;
  onResetDefaults: () => void;
  weatherError?: string | null;
  healthElapsedLabel: string;
  onResetHealthLastUsed: () => void;
  activeTab: "controls" | "guide";
  onChangeTab: (tab: "controls" | "guide") => void;
  isMobileSheet?: boolean;
  onCloseMobileSheet?: () => void;
}

const CONTACT_COLORS = ["#15803D", "#1D4ED8", "#0F766E", "#B45309", "#B91C1C"];

const SCREEN_NAMES: Record<AppScreen, string> = {
  home: "Home Screen",
  assistant: "AI Assistant",
  phone: "Phone",
  text: "Text",
  email: "Email",
  notes: "Notes",
  calendar: "Calendar",
  sos: "SOS Emergency",
  web: "Web",
  maps: "Maps",
  calculator: "Calculator",
  news: "News",
  weather: "Weather",
  health: "Health App",
};

const HEALTH_APP_PRESETS = ["Google Fit", "Samsung Health", "Omron Connect"];

const PER_APP_TIMEOUT_OPTIONS = [
  { seconds: 15, label: "15s" },
  { seconds: 30, label: "30s" },
  { seconds: 45, label: "45s" },
  { seconds: 60, label: "1 min" },
  { seconds: 120, label: "2 min" },
  { seconds: 300, label: "5 min" },
  { seconds: 600, label: "10 min" },
  { seconds: 900, label: "15 min" },
  { seconds: 1800, label: "30 min" },
];

const MENU_APP_CONFIGS: Array<{
  id: LaunchableMenuId;
  label: string;
  presets: string[];
}> = [
  {
    id: "phone",
    label: "Phone",
    presets: ["Phone by Google", "Samsung Phone"],
  },
  {
    id: "text",
    label: "Text",
    presets: ["Google Messages", "Samsung Messages", "WhatsApp"],
  },
  {
    id: "email",
    label: "Email",
    presets: ["Gmail", "Samsung Email", "Outlook"],
  },
  {
    id: "calendar",
    label: "Calendar",
    presets: ["Google Calendar", "Samsung Calendar"],
  },
  {
    id: "web",
    label: "Web",
    presets: ["Chrome", "Samsung Internet", "Firefox"],
  },
  {
    id: "news",
    label: "News",
    presets: ["Google News", "Samsung News", "AP News", "NPR"],
  },
  {
    id: "maps",
    label: "Maps",
    presets: ["Google Maps", "Waze"],
  },
  {
    id: "notes",
    label: "Notes",
    presets: ["Google Keep", "Samsung Notes"],
  },
  {
    id: "calculator",
    label: "Calculator",
    presets: ["Calculator", "Samsung Calculator"],
  },
];

const EXTRA_TIMEOUT_BUTTONS: Array<{ id: TimeoutAppId; label: string }> = [
  { id: "assistant", label: "AI Assistant" },
  { id: "weather", label: "Weather" },
  { id: "health", label: "Health App" },
];

function SleepModeRow({
  label,
  config,
  onChange,
}: {
  label: string;
  config: SleepModeConfig;
  onChange: (next: SleepModeConfig) => void;
}) {
  const quietNow = isInSleepWindow(new Date(), config);

  return (
    <div className="ml-2 pl-3 py-2 rounded-xl bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] border border-[#E2DED5] dark:border-[#242C38] hc:border hc:border-[#FFFFFF] pr-3 space-y-2">
      <label className="flex items-center justify-between gap-2 cursor-pointer">
        <span className="flex items-center gap-1.5 text-xs font-bold text-[#334155] dark:text-[#CBD5E1] hc:text-[#FFFFFF]">
          <Moon className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA] hc:text-[#FACC15] shrink-0" />
          <span>Sleep Mode ({label})</span>
          {quietNow && (
            <span className="text-[11px] font-semibold text-[#1D4ED8] dark:text-[#93C5FD] hc:text-[#FACC15]">
              · Quiet now
            </span>
          )}
        </span>
        <input
          type="checkbox"
          checked={config.enabled}
          onChange={(e) => onChange({ ...config, enabled: e.target.checked })}
          className="w-4 h-4 accent-[#1D4ED8] hc:accent-[#FACC15] rounded shrink-0"
        />
      </label>

      {config.enabled && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A]">
            Quiet
          </span>
          <input
            type="time"
            aria-label={`${label} Sleep Mode start time`}
            value={config.start}
            onChange={(e) => onChange({ ...config, start: e.target.value })}
            className="min-h-[34px] px-2 rounded-lg bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#CBD5E1] dark:border-[#334155] hc:border hc:border-[#FFFFFF] font-mono-tabular font-bold text-xs"
          />
          <span className="font-semibold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A]">
            to
          </span>
          <input
            type="time"
            aria-label={`${label} Sleep Mode end time`}
            value={config.end}
            onChange={(e) => onChange({ ...config, end: e.target.value })}
            className="min-h-[34px] px-2 rounded-lg bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#CBD5E1] dark:border-[#334155] hc:border hc:border-[#FFFFFF] font-mono-tabular font-bold text-xs"
          />
        </div>
      )}
    </div>
  );
}

export function CaregiverPanel({
  activeScreen,
  remainingSeconds,
  activeTimeoutSeconds,
  isTimerPaused,
  onTogglePauseTimer,
  onForceReturnHome,
  settings,
  onUpdateSettings,
  onAddContact,
  onResetDefaults,
  weatherError,
  healthElapsedLabel,
  onResetHealthLastUsed,
  activeTab,
  onChangeTab,
  isMobileSheet = false,
  onCloseMobileSheet,
}: CaregiverPanelProps) {
  const [showAddContact, setShowAddContact] = useState(false);
  const [name, setName] = useState("");
  const [relation, setRelation] = useState("");
  const [phone, setPhone] = useState("");
  const [cityInput, setCityInput] = useState(settings.weatherCity);
  const [confirmReset, setConfirmReset] = useState(false);
  const [expandedPresetsId, setExpandedPresetsId] =
    useState<LaunchableMenuId | null>(null);

  const progressPct =
    activeScreen === "home" || activeScreen === "sos"
      ? 100
      : Math.max(
          0,
          Math.min(
            100,
            Math.round(
              (remainingSeconds / Math.max(1, activeTimeoutSeconds)) * 100
            )
          )
        );

  const handleSetAssignedApp = (id: LaunchableMenuId, value: string) => {
    onUpdateSettings({
      assignedApps: {
        ...settings.assignedApps,
        [id]: value,
      },
    });
  };

  const handleSetAppTimeout = (id: TimeoutAppId, rawValue: string) => {
    const parsed = Number.parseInt(rawValue, 10);
    if (!Number.isFinite(parsed) || parsed < 5) return;
    onUpdateSettings({
      appTimeouts: {
        ...settings.appTimeouts,
        [id]: parsed,
      },
    });
  };

  const allTimeoutIds: TimeoutAppId[] = [
    ...MENU_APP_CONFIGS.map((m) => m.id),
    ...EXTRA_TIMEOUT_BUTTONS.map((b) => b.id),
  ];

  const hasCustomAppOrTimeout =
    allTimeoutIds.some(
      (id) => settings.appTimeouts[id] !== DEFAULT_APP_TIMEOUTS[id]
    ) ||
    MENU_APP_CONFIGS.some(
      (item) =>
        (settings.assignedApps[item.id]?.trim() ||
          DEFAULT_ASSIGNED_APPS[item.id]) !== DEFAULT_ASSIGNED_APPS[item.id]
    );

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    if (!cleanName || !cleanPhone) return;

    const words = cleanName.split(/\s+/);
    const initials =
      words.length >= 2
        ? `${words[0][0]}${words[1][0]}`.toUpperCase()
        : cleanName.slice(0, 2).toUpperCase();

    const newContact: Contact = {
      id: `c-${Date.now()}`,
      name: cleanName,
      relation: relation.trim() || "Family",
      phone: cleanPhone,
      accentColor:
        CONTACT_COLORS[Math.floor(Math.random() * CONTACT_COLORS.length)],
      initials,
    };

    onAddContact(newContact);
    setName("");
    setRelation("");
    setPhone("");
    setShowAddContact(false);
  };

  return (
    <aside
      aria-label="Caregiver Setup and Auto-Return Controls"
      className="flex flex-col gap-5 text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF]"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">
            Senior Sidekick · Caregiver Setup
          </h2>
          <p className="text-sm text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A] mt-1 leading-relaxed max-w-xl">
            Hold the Home screen clock for 3 seconds to unlock Setup on a phone.
            Open-source under GNU GPLv3.
          </p>
        </div>
        {isMobileSheet && onCloseMobileSheet && (
          <button
            type="button"
            onClick={onCloseMobileSheet}
            aria-label="Close Setup"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-[#EFECE6] dark:bg-[#232B38] hc:bg-[#000000] hc:border-2 hc:border-[#FFFFFF] hc:text-[#FFFFFF] flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Controls vs Setup Guide Tab Switch */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#E4E0D8] dark:bg-[#171D27] hc:bg-[#000000] hc:border-2 hc:border-[#FFFFFF]">
        <button
          type="button"
          onClick={() => onChangeTab("controls")}
          className={`min-h-[44px] px-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 whitespace-nowrap transition-colors ${
            activeTab === "controls"
              ? "bg-[#FFFFFF] dark:bg-[#253041] hc:bg-[#FACC15] text-[#141923] dark:text-white hc:text-[#000000] shadow-sm hc:shadow-none"
              : "text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FFFFFF]"
          }`}
        >
          <SlidersHorizontal className="w-4 h-4 shrink-0" />
          <span>Controls</span>
        </button>

        <button
          type="button"
          onClick={() => onChangeTab("guide")}
          className={`min-h-[44px] px-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 whitespace-nowrap transition-colors ${
            activeTab === "guide"
              ? "bg-[#FFFFFF] dark:bg-[#253041] hc:bg-[#FACC15] text-[#141923] dark:text-white hc:text-[#000000] shadow-sm hc:shadow-none"
              : "text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FFFFFF]"
          }`}
        >
          <BookOpen className="w-4 h-4 shrink-0" />
          <span>Setup Guide</span>
        </button>
      </div>

      {activeTab === "guide" ? (
        <CaregiverSetupGuide />
      ) : (
        <>
          {/* Auto-Return to Home Control */}
          <section className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#171D27] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#242C38] hc:border-2 hc:border-[#FFFFFF] space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Clock className="w-5 h-5 text-[#1D4ED8] dark:text-[#60A5FA] hc:text-[#FACC15]" />
                <h3 className="text-base font-bold">Auto-Return to Home Timer</h3>
              </div>
              <span className="font-mono-tabular text-sm font-semibold text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A]">
                {activeScreen === "home"
                  ? "At Home Screen"
                  : activeScreen === "sos"
                  ? "SOS Emergency · No Timeout"
                  : isTimerPaused
                  ? `${SCREEN_NAMES[activeScreen]} · Paused`
                  : `${SCREEN_NAMES[activeScreen]} · ${remainingSeconds}s left`}
              </span>
            </div>

            {/* Clean Progress Track */}
            <div className="h-2.5 w-full rounded-full bg-[#EFECE6] dark:bg-[#242C38] hc:bg-[#1F1F1F] hc:border hc:border-[#FFFFFF] overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  activeScreen === "home" || activeScreen === "sos"
                    ? "bg-[#15803D] hc:bg-[#4ADE80]"
                    : remainingSeconds <= 10
                    ? "bg-[#B45309] hc:bg-[#FACC15]"
                    : "bg-[#1D4ED8] hc:bg-[#38BDF8]"
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <p className="text-xs text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A] leading-relaxed">
              Each launch button (except SOS) uses its own return-to-Home delay
              configured below.
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onTogglePauseTimer}
                className="min-h-[44px] px-4 rounded-xl bg-[#F7F6F2] dark:bg-[#1E2633] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] hc:text-[#FFFFFF] text-sm font-bold flex items-center gap-2 whitespace-nowrap"
              >
                {isTimerPaused ? (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Resume Timer</span>
                  </>
                ) : (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>Pause Timer</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={activeScreen === "home"}
                onClick={onForceReturnHome}
                className="min-h-[44px] px-4 rounded-xl bg-[#1D4ED8] hc:bg-[#FACC15] disabled:bg-[#94A3B8] hc:disabled:bg-[#262626] hc:disabled:text-[#A3A3A3] hc:disabled:border-[#525252] text-white hc:text-[#000000] hc:border-2 hc:border-[#FFFFFF] text-sm font-bold flex items-center gap-2 whitespace-nowrap"
              >
                <Home className="w-4 h-4" />
                <span>Test Return Home</span>
              </button>
            </div>
          </section>

          {/* Launch Apps (9 Main Menu Items) & Per-Button Timeout Delays (All Except SOS) */}
          <section className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#171D27] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#242C38] hc:border-2 hc:border-[#FFFFFF] space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <LayoutGrid className="w-5 h-5 text-[#1D4ED8] dark:text-[#60A5FA] hc:text-[#FACC15] shrink-0" />
                  <h3 className="text-base font-bold">
                    Launch Apps &amp; Per-Button Timeouts
                  </h3>
                </div>
                <p className="text-xs text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A] leading-relaxed">
                  Choose which app each of the 9 main menu buttons launches and
                  set individual return-to-Home delays for every button except
                  SOS.
                </p>
              </div>
              {hasCustomAppOrTimeout && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      assignedApps: { ...DEFAULT_ASSIGNED_APPS },
                      appTimeouts: { ...DEFAULT_APP_TIMEOUTS },
                    })
                  }
                  className="min-h-[36px] px-3 rounded-lg bg-[#EFECE6] dark:bg-[#232B38] hc:bg-[#000000] hc:border hc:border-[#FFFFFF] text-xs font-bold whitespace-nowrap shrink-0"
                >
                  Reset All
                </button>
              )}
            </div>

            {/* 9 Main Menu Items: Assigned App + Individual Timeout */}
            <div className="divide-y divide-[#ECE9E2] dark:divide-[#242C38] hc:divide-[#FFFFFF]">
              {MENU_APP_CONFIGS.map((item) => {
                const currentApp =
                  settings.assignedApps[item.id] ??
                  DEFAULT_ASSIGNED_APPS[item.id];
                const currentTimeout =
                  settings.appTimeouts[item.id] ??
                  DEFAULT_APP_TIMEOUTS[item.id];
                const isCustomApp =
                  (currentApp.trim() || DEFAULT_ASSIGNED_APPS[item.id]) !==
                  DEFAULT_ASSIGNED_APPS[item.id];
                const showPresets = expandedPresetsId === item.id;

                return (
                  <div
                    key={item.id}
                    className="py-3 first:pt-0 last:pb-0 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor={`assign-app-${item.id}`}
                        className="text-sm font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF]"
                      >
                        {item.label}
                      </label>

                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-semibold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A]">
                          Timeout
                        </span>
                        <select
                          aria-label={`${item.label} timeout to Home delay`}
                          value={String(currentTimeout)}
                          onChange={(e) =>
                            handleSetAppTimeout(item.id, e.target.value)
                          }
                          className="min-h-[36px] px-2.5 rounded-lg bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] border border-[#CBD5E1] dark:border-[#334155] hc:border-2 hc:border-[#FFFFFF] font-mono-tabular text-xs font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF]"
                        >
                          {PER_APP_TIMEOUT_OPTIONS.map((opt) => (
                            <option key={opt.seconds} value={opt.seconds}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <input
                        id={`assign-app-${item.id}`}
                        type="text"
                        value={currentApp}
                        onChange={(e) =>
                          handleSetAssignedApp(item.id, e.target.value)
                        }
                        placeholder={DEFAULT_ASSIGNED_APPS[item.id]}
                        aria-label={`${item.label} assigned app`}
                        className="flex-1 min-w-0 min-h-[40px] px-3 rounded-xl bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] border border-[#CBD5E1] dark:border-[#334155] hc:border-2 hc:border-[#FFFFFF] hc:text-[#FFFFFF] hc:placeholder:text-[#CBD5E1] text-sm font-medium"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedPresetsId(showPresets ? null : item.id)
                        }
                        className={`min-h-[40px] px-2.5 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                          showPresets
                            ? "bg-[#141923] dark:bg-[#F3F5F8] hc:bg-[#FACC15] text-white dark:text-[#141923] hc:text-[#000000] border-[#141923] dark:border-[#F3F5F8]"
                            : "bg-[#F7F6F2] dark:bg-[#1E2633] hc:bg-[#000000] border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] text-[#141923] dark:text-[#E2E8F0] hc:text-[#FFFFFF]"
                        }`}
                      >
                        Presets
                      </button>
                      {isCustomApp && (
                        <button
                          type="button"
                          onClick={() =>
                            handleSetAssignedApp(
                              item.id,
                              DEFAULT_ASSIGNED_APPS[item.id]
                            )
                          }
                          className="min-h-[40px] px-2.5 rounded-xl bg-[#EFECE6] dark:bg-[#232B38] hc:bg-[#000000] hc:border-2 hc:border-[#FFFFFF] text-xs font-bold whitespace-nowrap shrink-0"
                        >
                          Default
                        </button>
                      )}
                    </div>

                    {showPresets && (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {item.presets.map((preset) => {
                          const active =
                            (currentApp.trim() ||
                              DEFAULT_ASSIGNED_APPS[item.id]) === preset;
                          return (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => {
                                handleSetAssignedApp(item.id, preset);
                                setExpandedPresetsId(null);
                              }}
                              className={`min-h-[34px] px-2.5 rounded-lg border text-xs font-bold whitespace-nowrap transition-colors ${
                                active
                                  ? "bg-[#1D4ED8] hc:bg-[#FACC15] text-white hc:text-[#000000] border-[#1D4ED8] hc:border-[#FFFFFF]"
                                  : "bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] text-[#141923] dark:text-[#E2E8F0] hc:text-[#FFFFFF] hover:border-[#94A3B8] hc:hover:border-[#FACC15]"
                              }`}
                            >
                              {preset}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Other Launch Buttons: Timeout Delay Only (AI Assistant, Weather, Health App) */}
            <div className="pt-3 border-t border-[#ECE9E2] dark:border-[#242C38] hc:border-[#FFFFFF] space-y-2.5">
              <p className="text-xs font-bold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A]">
                Other Launch Buttons (Timeout Delay Only)
              </p>
              <div className="space-y-2">
                {EXTRA_TIMEOUT_BUTTONS.map((btn) => {
                  const currentTimeout =
                    settings.appTimeouts[btn.id] ??
                    DEFAULT_APP_TIMEOUTS[btn.id];
                  return (
                    <div
                      key={btn.id}
                      className="flex items-center justify-between gap-3"
                    >
                      <span className="text-sm font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF]">
                        {btn.label}
                      </span>
                      <select
                        aria-label={`${btn.label} timeout to Home delay`}
                        value={String(currentTimeout)}
                        onChange={(e) =>
                          handleSetAppTimeout(btn.id, e.target.value)
                        }
                        className="min-h-[38px] px-2.5 rounded-lg bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] border border-[#CBD5E1] dark:border-[#334155] hc:border-2 hc:border-[#FFFFFF] font-mono-tabular text-xs font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF]"
                      >
                        {PER_APP_TIMEOUT_OPTIONS.map((opt) => (
                          <option key={opt.seconds} value={opt.seconds}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8] hc:text-[#FEF08A] leading-relaxed">
                Health App&apos;s launch target is configured below. SOS stays
                open until you tap Home (no auto-return timeout).
              </p>
            </div>
          </section>

          {/* Display & Accessibility Preferences */}
          <section className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#171D27] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#242C38] hc:border-2 hc:border-[#FFFFFF] space-y-4">
            <h3 className="text-base font-bold">Display &amp; Voice Comfort</h3>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A]">
                  Text Size
                </span>
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#EFECE6] dark:bg-[#11151C] hc:bg-[#000000] hc:border-2 hc:border-[#FFFFFF]">
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ textSize: "large" })}
                    className={`min-h-[42px] rounded-lg text-sm font-bold whitespace-nowrap ${
                      settings.textSize === "large"
                        ? "bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#FACC15] text-[#141923] dark:text-white hc:text-[#000000] shadow-sm hc:shadow-none"
                        : "text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FFFFFF]"
                    }`}
                  >
                    Large
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ textSize: "xlarge" })}
                    className={`min-h-[42px] rounded-lg text-sm font-bold whitespace-nowrap ${
                      settings.textSize === "xlarge"
                        ? "bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#FACC15] text-[#141923] dark:text-white hc:text-[#000000] shadow-sm hc:shadow-none"
                        : "text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FFFFFF]"
                    }`}
                  >
                    Extra Large
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A]">
                  Screen Contrast
                </span>
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#EFECE6] dark:bg-[#11151C] hc:bg-[#000000] hc:border-2 hc:border-[#FFFFFF]">
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ theme: "light" })}
                    className={`min-h-[44px] px-2 rounded-lg text-sm font-bold flex items-center justify-center gap-1.5 whitespace-nowrap ${
                      settings.theme === "light"
                        ? "bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#FACC15] text-[#141923] dark:text-white hc:text-[#000000] shadow-sm hc:shadow-none"
                        : "text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FFFFFF]"
                    }`}
                  >
                    <Sun className="w-4 h-4 shrink-0" />
                    <span>Daylight</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ theme: "dark" })}
                    className={`min-h-[44px] px-2 rounded-lg text-sm font-bold flex items-center justify-center gap-1.5 whitespace-nowrap ${
                      settings.theme === "dark"
                        ? "bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#FACC15] text-[#141923] dark:text-white hc:text-[#000000] shadow-sm hc:shadow-none"
                        : "text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FFFFFF]"
                    }`}
                  >
                    <Moon className="w-4 h-4 shrink-0" />
                    <span>Dark</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ theme: "high-contrast" })}
                    className={`min-h-[44px] px-2 rounded-lg text-sm font-bold flex items-center justify-center gap-1.5 whitespace-nowrap ${
                      settings.theme === "high-contrast"
                        ? "bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#FACC15] text-[#141923] dark:text-white hc:text-[#000000] shadow-sm hc:shadow-none"
                        : "text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FFFFFF]"
                    }`}
                  >
                    <Contrast className="w-4 h-4 shrink-0" />
                    <span>High-Contrast</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-[#ECE9E2] dark:border-[#242C38] hc:border-[#FFFFFF]">
              <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
                <span className="text-sm font-semibold">
                  Read AI Assistant answers aloud automatically
                </span>
                <input
                  type="checkbox"
                  checked={settings.autoSpeakAssistant}
                  onChange={(e) =>
                    onUpdateSettings({ autoSpeakAssistant: e.target.checked })
                  }
                  className="w-5 h-5 accent-[#1D4ED8] hc:accent-[#FACC15] rounded"
                />
              </label>

              <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
                <span className="text-sm font-semibold">
                  Show 10-second gentle warning before returning Home
                </span>
                <input
                  type="checkbox"
                  checked={settings.showReturnBanner}
                  onChange={(e) =>
                    onUpdateSettings({ showReturnBanner: e.target.checked })
                  }
                  className="w-5 h-5 accent-[#1D4ED8] hc:accent-[#FACC15] rounded"
                />
              </label>

              <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
                <span className="text-sm font-semibold flex items-center gap-2">
                  <CloudSun className="w-4 h-4 text-[#B45309] dark:text-[#FBBF24] hc:text-[#FACC15]" />
                  <span>Show Weather card on Home screen</span>
                </span>
                <input
                  type="checkbox"
                  checked={settings.showWeatherBar}
                  onChange={(e) =>
                    onUpdateSettings({ showWeatherBar: e.target.checked })
                  }
                  className="w-5 h-5 accent-[#1D4ED8] hc:accent-[#FACC15] rounded"
                />
              </label>

              {settings.showWeatherBar && (
                <div className="space-y-1.5">
                  <label className="flex items-start justify-between gap-3 py-1 cursor-pointer">
                    <span className="space-y-0.5">
                      <span className="block text-sm font-semibold">
                        Read aloud &ldquo;Weather warning&rdquo; when issued
                      </span>
                      <span className="block text-xs text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A]">
                        Speaks once when issued, then repeats calmly every 5
                        minutes until tapped
                      </span>
                    </span>
                    <input
                      type="checkbox"
                      checked={settings.announceWeatherWarning}
                      onChange={(e) =>
                        onUpdateSettings({
                          announceWeatherWarning: e.target.checked,
                        })
                      }
                      className="mt-0.5 w-5 h-5 accent-[#1D4ED8] hc:accent-[#FACC15] rounded shrink-0"
                    />
                  </label>
                  {settings.announceWeatherWarning && (
                    <SleepModeRow
                      label="Weather voice"
                      config={settings.weatherSleepMode}
                      onChange={(next) =>
                        onUpdateSettings({ weatherSleepMode: next })
                      }
                    />
                  )}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="flex items-start justify-between gap-3 py-1 cursor-pointer">
                  <span className="space-y-0.5">
                    <span className="block text-sm font-semibold">
                      Read aloud &ldquo;Charge Battery&rdquo; at warning level
                    </span>
                    <span className="block text-xs text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A]">
                      Speaks once at 15% or below, then repeats calmly every 5
                      minutes until plugged in or tapped
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    checked={settings.announceBatteryWarning}
                    onChange={(e) =>
                      onUpdateSettings({
                        announceBatteryWarning: e.target.checked,
                      })
                    }
                    className="mt-0.5 w-5 h-5 accent-[#1D4ED8] hc:accent-[#FACC15] rounded shrink-0"
                  />
                </label>
                {settings.announceBatteryWarning && (
                  <SleepModeRow
                    label="Battery voice"
                    config={settings.batterySleepMode}
                    onChange={(next) =>
                      onUpdateSettings({ batterySleepMode: next })
                    }
                  />
                )}
              </div>

              <label className="flex items-start justify-between gap-3 py-1 cursor-pointer">
                <span className="space-y-0.5">
                  <span className="text-sm font-semibold flex items-center gap-2">
                    <HeartPulse className="w-4 h-4 text-[#B91C1C] dark:text-[#FCA5A5] hc:text-[#FF6B6B]" />
                    <span>Show &ldquo;Health App&rdquo; button in Home header</span>
                  </span>
                  <span className="block text-xs text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A]">
                    Off by default until a caregiver assigns a health app below
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={settings.showHealthBox}
                  onChange={(e) =>
                    onUpdateSettings({ showHealthBox: e.target.checked })
                  }
                  className="mt-0.5 w-5 h-5 accent-[#1D4ED8] hc:accent-[#FACC15] rounded shrink-0"
                />
              </label>

              {settings.showHealthBox && (
                <div className="space-y-1.5">
                  <label className="flex items-start justify-between gap-3 py-1 cursor-pointer">
                    <span className="space-y-0.5">
                      <span className="block text-sm font-semibold">
                        Read aloud &ldquo;Time to check Health App&rdquo; at
                        warning threshold
                      </span>
                      <span className="block text-xs text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A]">
                        Speaks once when overdue, then repeats calmly every 5
                        minutes until tapped
                      </span>
                    </span>
                    <input
                      type="checkbox"
                      checked={settings.announceHealthWarning}
                      onChange={(e) =>
                        onUpdateSettings({
                          announceHealthWarning: e.target.checked,
                        })
                      }
                      className="mt-0.5 w-5 h-5 accent-[#1D4ED8] hc:accent-[#FACC15] rounded shrink-0"
                    />
                  </label>
                  {settings.announceHealthWarning && (
                    <SleepModeRow
                      label="Health App voice"
                      config={settings.healthSleepMode}
                      onChange={(next) =>
                        onUpdateSettings({ healthSleepMode: next })
                      }
                    />
                  )}
                </div>
              )}
            </div>

            {settings.showWeatherBar && (
              <div className="pt-3 border-t border-[#ECE9E2] dark:border-[#242C38] hc:border-[#FFFFFF] space-y-3">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const clean = cityInput.trim();
                    if (clean) {
                      onUpdateSettings({ weatherCity: clean });
                    }
                  }}
                  className="space-y-2"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={cityInput}
                      onChange={(e) => setCityInput(e.target.value)}
                      placeholder="City (e.g. Seattle)"
                      aria-label="Weather city"
                      className="flex-1 min-w-[150px] min-h-[42px] px-3.5 rounded-xl bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] border border-[#CBD5E1] dark:border-[#334155] hc:border-2 hc:border-[#FFFFFF] hc:text-[#FFFFFF] hc:placeholder:text-[#CBD5E1] text-sm font-medium"
                    />
                    <button
                      type="submit"
                      className="min-h-[42px] px-3.5 rounded-xl bg-[#141923] dark:bg-[#F3F5F8] hc:bg-[#FACC15] text-white dark:text-[#141923] hc:text-[#000000] text-sm font-bold whitespace-nowrap"
                    >
                      Set City
                    </button>
                    <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EFECE6] dark:bg-[#11151C] hc:bg-[#000000] hc:border-2 hc:border-[#FFFFFF] shrink-0">
                      {(["F", "C"] as const).map((u) => (
                        <button
                          key={u}
                          type="button"
                          onClick={() => onUpdateSettings({ weatherUnit: u })}
                          className={`min-h-[34px] px-2.5 rounded-lg font-mono-tabular text-xs font-bold whitespace-nowrap ${
                            settings.weatherUnit === u
                              ? "bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#FACC15] text-[#141923] dark:text-white hc:text-[#000000]"
                              : "text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FFFFFF]"
                          }`}
                        >
                          °{u}
                        </button>
                      ))}
                    </div>
                  </div>
                  {weatherError && (
                    <p className="text-xs font-semibold text-[#B91C1C] dark:text-[#FCA5A5] hc:text-[#FF6B6B]">
                      {weatherError}
                    </p>
                  )}
                </form>

                {/* Preview Alert / Warning States */}
                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A]">
                    Weather Bar Alert State (preview flashing colors)
                  </span>
                  <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#EFECE6] dark:bg-[#11151C] hc:bg-[#000000] hc:border-2 hc:border-[#FFFFFF]">
                    {(
                      [
                        { id: "live", label: "Live / Normal" },
                        { id: "alert", label: "Test Alert" },
                        { id: "warning", label: "Test Warning" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onUpdateSettings({ weatherAlertOverride: opt.id })
                        }
                        className={`min-h-[40px] px-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                          settings.weatherAlertOverride === opt.id
                            ? opt.id === "warning"
                              ? "bg-[#B91C1C] hc:bg-[#FF6B6B] text-white hc:text-[#000000]"
                              : opt.id === "alert"
                              ? "bg-[#D97706] hc:bg-[#FACC15] text-white hc:text-[#000000]"
                              : "bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#FACC15] text-[#141923] dark:text-white hc:text-[#000000] shadow-sm hc:shadow-none"
                            : "text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FFFFFF]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Preview Battery Alert / Warning States */}
            <div className="pt-3 border-t border-[#ECE9E2] dark:border-[#242C38] hc:border-[#FFFFFF] space-y-1.5">
              <span className="text-xs font-semibold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A]">
                Battery Indicator Alert State (alert ≤ 25%, warning ≤ 15%)
              </span>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#EFECE6] dark:bg-[#11151C] hc:bg-[#000000] hc:border-2 hc:border-[#FFFFFF]">
                {(
                  [
                    { id: "live", label: "Live / Normal" },
                    { id: "alert", label: "Test Alert" },
                    { id: "warning", label: "Test Warning" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ batteryAlertOverride: opt.id })
                    }
                    className={`min-h-[40px] px-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                      settings.batteryAlertOverride === opt.id
                        ? opt.id === "warning"
                          ? "bg-[#B91C1C] hc:bg-[#FF6B6B] text-white hc:text-[#000000]"
                          : opt.id === "alert"
                          ? "bg-[#D97706] hc:bg-[#FACC15] text-white hc:text-[#000000]"
                          : "bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#FACC15] text-[#141923] dark:text-white hc:text-[#000000] shadow-sm hc:shadow-none"
                        : "text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FFFFFF]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Health App Assignment & Elapsed-Time Reminder Thresholds */}
            <div className="pt-3 border-t border-[#ECE9E2] dark:border-[#242C38] hc:border-[#FFFFFF] space-y-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="assigned-health-app"
                  className="block text-xs font-semibold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A]"
                >
                  Assign Health App (assigning an app enables the Home button)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="assigned-health-app"
                    type="text"
                    value={settings.healthAppName}
                    onChange={(e) => {
                      const val = e.target.value;
                      onUpdateSettings({
                        healthAppName: val,
                        showHealthBox: val.trim().length > 0,
                      });
                    }}
                    placeholder="None assigned (e.g. Samsung Health, Google Fit)"
                    className="flex-1 min-w-0 min-h-[42px] px-3.5 rounded-xl bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] border border-[#CBD5E1] dark:border-[#334155] hc:border-2 hc:border-[#FFFFFF] hc:text-[#FFFFFF] hc:placeholder:text-[#CBD5E1] text-sm font-medium"
                  />
                  {settings.healthAppName.trim() && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSettings({
                          healthAppName: "",
                          showHealthBox: false,
                          healthAlertOverride: "live",
                        })
                      }
                      className="min-h-[42px] px-3 rounded-xl bg-[#EFECE6] dark:bg-[#232B38] hc:bg-[#000000] hc:border-2 hc:border-[#FFFFFF] text-xs font-bold whitespace-nowrap shrink-0"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {HEALTH_APP_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() =>
                        onUpdateSettings({
                          healthAppName: preset,
                          showHealthBox: true,
                        })
                      }
                      className="min-h-[34px] px-2.5 rounded-lg bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] text-xs font-bold text-[#141923] dark:text-[#E2E8F0] hc:text-[#FFFFFF] hover:border-[#94A3B8] hc:hover:border-[#FACC15]"
                    >
                      + {preset}
                    </button>
                  ))}
                </div>
              </div>

              {settings.showHealthBox && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <span className="block text-xs font-semibold text-[#92400E] dark:text-[#FDE68A] hc:text-[#FACC15]">
                        Amber Alert after unused for
                      </span>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min={1}
                          max={720}
                          aria-label="Health App Alert threshold value"
                          value={settings.healthAlertAfterValue}
                          onChange={(e) => {
                            const parsed = Number.parseInt(e.target.value, 10);
                            if (Number.isFinite(parsed) && parsed >= 1) {
                              onUpdateSettings({
                                healthAlertAfterValue: Math.min(720, parsed),
                              });
                            }
                          }}
                          className="w-20 min-h-[40px] px-2.5 rounded-xl bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] border border-[#CBD5E1] dark:border-[#334155] hc:border-2 hc:border-[#FFFFFF] font-mono-tabular text-sm font-bold"
                        />
                        <select
                          aria-label="Health App Alert threshold unit"
                          value={settings.healthAlertAfterUnit}
                          onChange={(e) =>
                            onUpdateSettings({
                              healthAlertAfterUnit: e.target
                                .value as HealthIntervalUnit,
                            })
                          }
                          className="flex-1 min-h-[40px] px-2.5 rounded-xl bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] border border-[#CBD5E1] dark:border-[#334155] hc:border-2 hc:border-[#FFFFFF] text-sm font-bold"
                        >
                          <option value="minutes">Minutes</option>
                          <option value="hours">Hours</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="block text-xs font-semibold text-[#B91C1C] dark:text-[#FCA5A5] hc:text-[#FF6B6B]">
                        Red Warning after unused for
                      </span>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min={1}
                          max={720}
                          aria-label="Health App Warning threshold value"
                          value={settings.healthWarningAfterValue}
                          onChange={(e) => {
                            const parsed = Number.parseInt(e.target.value, 10);
                            if (Number.isFinite(parsed) && parsed >= 1) {
                              onUpdateSettings({
                                healthWarningAfterValue: Math.min(720, parsed),
                              });
                            }
                          }}
                          className="w-20 min-h-[40px] px-2.5 rounded-xl bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] border border-[#CBD5E1] dark:border-[#334155] hc:border-2 hc:border-[#FFFFFF] font-mono-tabular text-sm font-bold"
                        />
                        <select
                          aria-label="Health App Warning threshold unit"
                          value={settings.healthWarningAfterUnit}
                          onChange={(e) =>
                            onUpdateSettings({
                              healthWarningAfterUnit: e.target
                                .value as HealthIntervalUnit,
                            })
                          }
                          className="flex-1 min-h-[40px] px-2.5 rounded-xl bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] border border-[#CBD5E1] dark:border-[#334155] hc:border-2 hc:border-[#FFFFFF] text-sm font-bold"
                        >
                          <option value="minutes">Minutes</option>
                          <option value="hours">Hours</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono-tabular font-semibold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A]">
                      Last used: {healthElapsedLabel}
                    </span>
                    <button
                      type="button"
                      onClick={onResetHealthLastUsed}
                      className="min-h-[34px] px-2.5 rounded-lg bg-[#EFECE6] dark:bg-[#232B38] hc:bg-[#000000] hc:border hc:border-[#FFFFFF] font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF]"
                    >
                      Mark Checked Now
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A]">
                      Health App Reminder State (preview flashing colors)
                    </span>
                    <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#EFECE6] dark:bg-[#11151C] hc:bg-[#000000] hc:border-2 hc:border-[#FFFFFF]">
                      {(
                        [
                          { id: "live", label: "Live / Normal" },
                          { id: "alert", label: "Test Alert" },
                          { id: "warning", label: "Test Warning" },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            onUpdateSettings({ healthAlertOverride: opt.id })
                          }
                          className={`min-h-[40px] px-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                            settings.healthAlertOverride === opt.id
                              ? opt.id === "warning"
                                ? "bg-[#B91C1C] hc:bg-[#FF6B6B] text-white hc:text-[#000000]"
                                : opt.id === "alert"
                                ? "bg-[#D97706] hc:bg-[#FACC15] text-white hc:text-[#000000]"
                                : "bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#FACC15] text-[#141923] dark:text-white hc:text-[#000000] shadow-sm hc:shadow-none"
                              : "text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FFFFFF]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </section>

          {/* Caregiver Quick Add Contact */}
          <section className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#171D27] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#242C38] hc:border-2 hc:border-[#FFFFFF] space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#15803D] dark:text-[#4ADE80] hc:text-[#4ADE80]" />
                <h3 className="text-base font-bold">Family &amp; Care Contacts</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddContact((v) => !v)}
                className="min-h-[40px] px-3.5 rounded-xl bg-[#F7F6F2] dark:bg-[#1E2633] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FACC15] hc:text-[#FACC15] text-sm font-bold flex items-center gap-1.5 whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>{showAddContact ? "Cancel" : "Add Person"}</span>
              </button>
            </div>

            {showAddContact ? (
              <form onSubmit={handleSaveContact} className="space-y-3 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Name (e.g. Sarah)"
                    className="min-h-[44px] px-3.5 rounded-xl bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] border border-[#CBD5E1] dark:border-[#334155] hc:border-2 hc:border-[#FFFFFF] hc:text-[#FFFFFF] hc:placeholder:text-[#CBD5E1] text-sm font-medium"
                  />
                  <input
                    type="text"
                    value={relation}
                    onChange={(e) => setRelation(e.target.value)}
                    placeholder="Role (e.g. Granddaughter)"
                    className="min-h-[44px] px-3.5 rounded-xl bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] border border-[#CBD5E1] dark:border-[#334155] hc:border-2 hc:border-[#FFFFFF] hc:text-[#FFFFFF] hc:placeholder:text-[#CBD5E1] text-sm font-medium"
                  />
                </div>
                <div className="flex items-center gap-2.5">
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone (e.g. (555) 412-9080)"
                    className="flex-1 min-w-0 min-h-[44px] px-3.5 rounded-xl bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] border border-[#CBD5E1] dark:border-[#334155] hc:border-2 hc:border-[#FFFFFF] hc:text-[#FFFFFF] hc:placeholder:text-[#CBD5E1] text-sm font-mono-tabular"
                  />
                  <button
                    type="submit"
                    className="min-h-[44px] px-4 rounded-xl bg-[#15803D] hc:bg-[#4ADE80] text-white hc:text-[#000000] hc:border-2 hc:border-[#FFFFFF] text-sm font-bold whitespace-nowrap"
                  >
                    Save Contact
                  </button>
                </div>
              </form>
            ) : (
              <p className="text-sm text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A]">
                Contacts added here immediately appear in both the Phone
                speed-dial and Text messaging screens, and the AI Assistant can
                reference them.
              </p>
            )}
          </section>

          {/* Emergency ICE Info (shown on SOS screen) */}
          <section className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#171D27] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#242C38] hc:border-2 hc:border-[#FFFFFF] space-y-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-[#B91C1C] dark:text-[#FCA5A5] hc:text-[#FF6B6B]" />
              <h3 className="text-base font-bold">SOS Emergency Info (ICE)</h3>
            </div>
            <div className="space-y-2.5">
              <input
                type="text"
                value={settings.emergencyInfo.fullName}
                onChange={(e) =>
                  onUpdateSettings({
                    emergencyInfo: {
                      ...settings.emergencyInfo,
                      fullName: e.target.value,
                    },
                  })
                }
                placeholder="Full Name"
                aria-label="Emergency Info Full Name"
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] border border-[#CBD5E1] dark:border-[#334155] hc:border-2 hc:border-[#FFFFFF] hc:text-[#FFFFFF] text-sm font-medium"
              />
              <input
                type="text"
                value={settings.emergencyInfo.homeAddress}
                onChange={(e) =>
                  onUpdateSettings({
                    emergencyInfo: {
                      ...settings.emergencyInfo,
                      homeAddress: e.target.value,
                    },
                  })
                }
                placeholder="Home Address"
                aria-label="Emergency Info Home Address"
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] border border-[#CBD5E1] dark:border-[#334155] hc:border-2 hc:border-[#FFFFFF] hc:text-[#FFFFFF] text-sm font-medium"
              />
              <input
                type="text"
                value={settings.emergencyInfo.medicalNotes}
                onChange={(e) =>
                  onUpdateSettings({
                    emergencyInfo: {
                      ...settings.emergencyInfo,
                      medicalNotes: e.target.value,
                    },
                  })
                }
                placeholder="Medical notes or allergies"
                aria-label="Emergency Info Medical Notes"
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] border border-[#CBD5E1] dark:border-[#334155] hc:border-2 hc:border-[#FFFFFF] hc:text-[#FFFFFF] text-sm font-medium"
              />
            </div>
          </section>

          {/* Quiet Footer Action: Reset Demo Data */}
          <div className="flex items-center justify-between gap-4 px-1">
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8] hc:text-[#FFFFFF]">
              All notes, plans, and settings save automatically on this device.
            </p>

            {confirmReset ? (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[36px] px-3 rounded-lg text-xs font-bold text-[#4B5565] dark:text-[#CBD5E1] hc:text-[#FFFFFF] hc:border hc:border-[#FFFFFF]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetDefaults();
                    setConfirmReset(false);
                  }}
                  className="min-h-[36px] px-3 rounded-lg bg-[#B91C1C] hc:bg-[#FF6B6B] text-white hc:text-[#000000] text-xs font-bold whitespace-nowrap"
                >
                  Confirm Reset
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="min-h-[36px] px-2.5 rounded-lg text-xs font-semibold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FACC15] hover:text-[#141923] dark:hover:text-white flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Sample Data</span>
              </button>
            )}
          </div>
        </>
      )}
    </aside>
  );
}
