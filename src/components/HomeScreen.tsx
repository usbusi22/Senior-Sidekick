import { useEffect, useRef, useState } from "react";
import {
  Calculator,
  Calendar,
  ChevronRight,
  Globe,
  Mail,
  MapPin,
  MessageSquare,
  Newspaper,
  NotebookPen,
  Phone,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import type {
  AppScreen,
  BatteryStatus,
  CalendarEvent,
  Contact,
  EmailMessage,
  HealthStatus,
  LaunchableMenuId,
  NoteItem,
  TextThread,
  WeatherData,
} from "../types";
import { DEFAULT_ASSIGNED_APPS, formatLocalISODate } from "../data/defaults";
import { BatteryIndicator } from "./BatteryIndicator";
import { HealthIndicator } from "./HealthIndicator";
import { WeatherWidget } from "./WeatherWidget";

const HOLD_DURATION_MS = 3000;
const HOLD_REVEAL_DELAY_MS = 350;

interface HomeScreenProps {
  now: Date;
  battery: BatteryStatus;
  health: HealthStatus;
  showHealthBox: boolean;
  contacts: Contact[];
  threads: TextThread[];
  emails: EmailMessage[];
  notes: NoteItem[];
  events: CalendarEvent[];
  weather: WeatherData;
  weatherUnit: "F" | "C";
  showWeatherBar: boolean;
  assignedApps: Record<LaunchableMenuId, string>;
  textSize: "large" | "xlarge";
  autoReturnedNotice: boolean;
  onDismissNotice: () => void;
  onOpenApp: (app: Exclude<AppScreen, "home">) => void;
  onAcknowledgeBatteryWarning: () => void;
  onUnlockCaregiverSetup: () => void;
}

interface PrimaryMenuItem {
  id: Exclude<AppScreen, "home" | "weather" | "health">;
  label: string;
  subtitle: string;
  iconBg: string;
  cardBorder: string;
  hasNotification?: boolean;
  icon: typeof Sparkles;
}

interface CompactToolItem {
  id: Exclude<AppScreen, "home" | "weather" | "health">;
  label: string;
  ariaLabel: string;
  iconBg: string;
  icon: typeof Globe;
}

export function HomeScreen({
  now,
  battery,
  health,
  showHealthBox,
  contacts,
  threads,
  emails,
  notes,
  events,
  weather,
  weatherUnit,
  showWeatherBar,
  assignedApps,
  textSize,
  autoReturnedNotice,
  onDismissNotice,
  onOpenApp,
  onAcknowledgeBatteryWarning,
  onUnlockCaregiverSetup,
}: HomeScreenProps) {
  const isXL = textSize === "xlarge";
  const [holdElapsedMs, setHoldElapsedMs] = useState(0);
  const holdStartRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const triggeredRef = useRef(false);

  const cancelHold = () => {
    holdStartRef.current = null;
    triggeredRef.current = false;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setHoldElapsedMs(0);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const beginHold = () => {
    cancelHold();
    holdStartRef.current = performance.now();
    triggeredRef.current = false;

    const tick = (timestamp: number) => {
      if (holdStartRef.current === null) return;
      const elapsed = timestamp - holdStartRef.current;
      if (elapsed >= HOLD_DURATION_MS) {
        if (!triggeredRef.current) {
          triggeredRef.current = true;
          cancelHold();
          onUnlockCaregiverSetup();
        }
        return;
      }
      setHoldElapsedMs(elapsed);
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  const showHoldFeedback = holdElapsedMs >= HOLD_REVEAL_DELAY_MS;
  const holdProgressPct = Math.min(
    100,
    Math.round((holdElapsedMs / HOLD_DURATION_MS) * 100)
  );
  const holdRemainingSec = Math.max(
    1,
    Math.ceil((HOLD_DURATION_MS - holdElapsedMs) / 1000)
  );

  const dayLabel = now.toLocaleDateString("en-US", {
    weekday: "short",
    month: "long",
    day: "numeric",
  });

  const timeLabel = now.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

  // Live 1-line inline notifications / subtitles right on each menu button
  const topNames = contacts
    .slice(0, 2)
    .map((c) => c.name)
    .join(", ");
  const phoneSubtitle = topNames ? `Call ${topNames}` : "Call family or dial";

  const unreadThreads = threads.filter((t) => t.unread);
  let textSubtitle = "Message family";
  if (unreadThreads.length > 0) {
    const firstUnreadContact = contacts.find(
      (c) => c.id === unreadThreads[0].contactId
    );
    textSubtitle =
      unreadThreads.length === 1 && firstUnreadContact
        ? `New from ${firstUnreadContact.name}`
        : `${unreadThreads.length} new messages`;
  } else if (threads.length > 0) {
    const latestContact = contacts.find((c) => c.id === threads[0].contactId);
    if (latestContact) {
      textSubtitle = `Chat with ${latestContact.name}`;
    }
  }

  const unreadEmails = emails.filter((e) => e.unread);
  let emailSubtitle = "Read emails";
  if (unreadEmails.length === 1) {
    emailSubtitle = `New: ${unreadEmails[0].fromName}`;
  } else if (unreadEmails.length > 1) {
    emailSubtitle = `${unreadEmails.length} new emails`;
  } else if (emails.length > 0) {
    emailSubtitle = `From ${emails[0].fromName}`;
  }

  const todayISO = formatLocalISODate(now);
  const todayEvents = events.filter((e) => e.date === todayISO);
  const calendarSubtitle =
    todayEvents.length > 0
      ? `Today · ${todayEvents[0].time} ${todayEvents[0].title}`
      : events.length > 0
      ? `Next · ${events[0].title}`
      : "No plans today";

  const primaryContact = contacts[0];
  const sosSubtitle = primaryContact
    ? `Call ${primaryContact.name} or 911`
    : "Emergency call & alert";

  const resolveAssigned = (id: LaunchableMenuId) =>
    assignedApps[id]?.trim() || DEFAULT_ASSIGNED_APPS[id];

  const notesAria =
    notes.length === 1
      ? `Notes (${resolveAssigned("notes")}), 1 saved note`
      : `Notes (${resolveAssigned("notes")}), ${notes.length} saved notes`;

  const standardBorder =
    "border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] hover:border-[#94A3B8] dark:hover:border-[#475569] hc:hover:border-[#FACC15]";

  // Rows 2–6: Left 2/3-width primary items paired with Right 1/3-width launch tools
  const splitRows: Array<{
    primary: PrimaryMenuItem;
    secondary: CompactToolItem;
  }> = [
    {
      primary: {
        id: "phone",
        label: "Phone",
        subtitle: phoneSubtitle,
        iconBg: "bg-[#15803D] text-white hc:bg-[#4ADE80] hc:text-[#000000]",
        cardBorder: standardBorder,
        icon: Phone,
      },
      secondary: {
        id: "web",
        label: "Web",
        ariaLabel: `Open Web (${resolveAssigned("web")})`,
        iconBg: "bg-[#0369A1] text-white hc:bg-[#38BDF8] hc:text-[#000000]",
        icon: Globe,
      },
    },
    {
      primary: {
        id: "text",
        label: "Text",
        subtitle: textSubtitle,
        iconBg: "bg-[#0F766E] text-white hc:bg-[#2DD4BF] hc:text-[#000000]",
        cardBorder: standardBorder,
        hasNotification: unreadThreads.length > 0,
        icon: MessageSquare,
      },
      secondary: {
        id: "news",
        label: "News",
        ariaLabel: `Open News (${resolveAssigned("news")})`,
        iconBg: "bg-[#4338CA] text-white hc:bg-[#C084FC] hc:text-[#000000]",
        icon: Newspaper,
      },
    },
    {
      primary: {
        id: "email",
        label: "Email",
        subtitle: emailSubtitle,
        iconBg:
          "bg-[#334155] dark:bg-[#475569] text-white hc:bg-[#FFFFFF] hc:text-[#000000]",
        cardBorder: standardBorder,
        hasNotification: unreadEmails.length > 0,
        icon: Mail,
      },
      secondary: {
        id: "maps",
        label: "Maps",
        ariaLabel: `Open Maps (${resolveAssigned("maps")})`,
        iconBg: "bg-[#047857] text-white hc:bg-[#4ADE80] hc:text-[#000000]",
        icon: MapPin,
      },
    },
    {
      primary: {
        id: "calendar",
        label: "Calendar",
        subtitle: calendarSubtitle,
        iconBg: "bg-[#6B21A8] text-white hc:bg-[#E879F9] hc:text-[#000000]",
        cardBorder: standardBorder,
        icon: Calendar,
      },
      secondary: {
        id: "notes",
        label: "Notes",
        ariaLabel: notesAria,
        iconBg: "bg-[#B45309] text-white hc:bg-[#FACC15] hc:text-[#000000]",
        icon: NotebookPen,
      },
    },
    {
      primary: {
        id: "sos",
        label: "SOS",
        subtitle: sosSubtitle,
        iconBg: "bg-[#B91C1C] text-white hc:bg-[#FF6B6B] hc:text-[#000000]",
        cardBorder:
          "border-2 border-[#B91C1C] dark:border-[#EF4444] hc:border-2 hc:border-[#FF6B6B] hover:border-[#991B1B] dark:hover:border-[#F87171] hc:hover:border-[#FACC15]",
        icon: ShieldAlert,
      },
      secondary: {
        id: "calculator",
        label: "Calculator",
        ariaLabel: `Open Calculator (${resolveAssigned("calculator")})`,
        iconBg:
          "bg-[#475569] dark:bg-[#64748B] text-white hc:bg-[#FFFFFF] hc:text-[#000000]",
        icon: Calculator,
      },
    },
  ];

  return (
    <div className="flex flex-col h-full bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF]">
      {/* Calm Orientation Header: Day/Date/Time (Hold 3s for Setup), Optional Health App & Battery */}
      <header className="relative px-3.5 pt-4 pb-3 flex items-center justify-between gap-2 border-b border-[#DEDAD1] dark:border-[#242C38] hc:border-b-2 hc:border-[#FFFFFF] bg-[#FFFFFF] dark:bg-[#171D27] hc:bg-[#000000] shrink-0 select-none">
        <div
          role="button"
          tabIndex={0}
          aria-label="Current date and time. Caregivers: press and hold for 3 seconds to open Setup."
          title="Caregivers: hold for 3 seconds to open Setup"
          onPointerDown={(e) => {
            if (e.button !== 0 && e.pointerType === "mouse") return;
            beginHold();
          }}
          onPointerUp={cancelHold}
          onPointerLeave={cancelHold}
          onPointerCancel={cancelHold}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && !e.repeat) {
              e.preventDefault();
              beginHold();
            }
          }}
          onKeyUp={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              cancelHold();
            }
          }}
          className="min-w-0 cursor-default touch-none rounded-lg"
        >
          <p className="text-xs font-semibold text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A] truncate">
            {showHoldFeedback ? `Hold ${holdRemainingSec}s for Setup` : dayLabel}
          </p>
          <p
            className={`font-mono-tabular font-bold tracking-tight text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] leading-tight whitespace-nowrap ${
              isXL ? "text-[28px]" : "text-[25px]"
            }`}
          >
            {timeLabel}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {showHealthBox && (
            <HealthIndicator
              health={health}
              onOpenHealth={() => onOpenApp("health")}
            />
          )}
          <BatteryIndicator
            battery={battery}
            onAcknowledgeWarning={onAcknowledgeBatteryWarning}
          />
        </div>

        {/* Quiet Caregiver Hold Progress Bar (only appears after holding >350ms) */}
        {showHoldFeedback && (
          <div
            aria-hidden="true"
            className="absolute left-0 right-0 bottom-0 h-1 bg-[#E2E8F0] dark:bg-[#242C38] hc:bg-[#262626]"
          >
            <div
              className="h-full bg-[#1D4ED8] dark:bg-[#60A5FA] hc:bg-[#FACC15]"
              style={{ width: `${holdProgressPct}%` }}
            />
          </div>
        )}
      </header>

      {/* Gentle Reassurance Banner after Auto-Return */}
      {autoReturnedNotice && (
        <button
          type="button"
          onClick={onDismissNotice}
          className="mx-3.5 mt-2.5 px-4 py-2 rounded-xl bg-[#E8EEF9] dark:bg-[#1C2A44] hc:bg-[#FACC15] border border-[#C3D4F2] dark:border-[#2F4670] hc:border-2 hc:border-[#FFFFFF] text-left flex items-center justify-between gap-3 shrink-0"
        >
          <span className="text-sm font-semibold hc:font-extrabold text-[#1E3A6D] dark:text-[#C7DCFF] hc:text-[#000000]">
            Returned to Home screen automatically
          </span>
          <span className="text-xs font-bold text-[#1D4ED8] dark:text-[#93C5FD] hc:text-[#000000] whitespace-nowrap shrink-0">
            OK
          </span>
        </button>
      )}

      {/* Main Home Menu: Row 1 Full AI Assistant, Rows 2–6 Split 2/3 + 1/3, Row 7 Weather Card + Clean Bottom Clearance */}
      <nav
        aria-label="Main Phone Menu"
        className="flex-1 flex flex-col gap-2 px-3.5 pt-2.5 pb-[max(2rem,env(safe-area-inset-bottom))] overflow-y-auto"
      >
        {/* Row 1: Prominent Full-Width AI Assistant */}
        <button
          type="button"
          onClick={() => onOpenApp("assistant")}
          className="flex-[1.2] min-h-[68px] w-full rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border-2 border-[#1D4ED8] dark:border-[#3B82F6] hc:border-2 hc:border-[#38BDF8] hover:border-[#1E40AF] dark:hover:border-[#60A5FA] hc:hover:border-[#FACC15] shadow-[0_1px_2px_rgba(15,23,42,0.05)] hc:shadow-none active:scale-[0.985] transition-all duration-150 px-3.5 py-2 gap-3.5 flex items-center text-left"
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 bg-[#1D4ED8] text-white hc:bg-[#38BDF8] hc:text-[#000000] hc:border-2 hc:border-[#000000]">
            <Sparkles className="w-6 h-6" strokeWidth={2.4} />
          </div>

          <div className="flex-1 min-w-0">
            <span
              className={`block font-bold tracking-tight text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] leading-tight truncate ${
                isXL ? "text-[24px]" : "text-[21px]"
              }`}
            >
              AI Assistant
            </span>
            <span
              className={`block font-medium hc:font-semibold text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A] truncate leading-snug ${
                isXL ? "text-[15px]" : "text-sm"
              }`}
            >
              Ask a question or get a reminder
            </span>
          </div>

          <ChevronRight
            className="w-6 h-6 text-[#64748B] dark:text-[#94A3B8] hc:text-[#FFFFFF] shrink-0"
            strokeWidth={2.5}
          />
        </button>

        {/* Rows 2–6: 2/3 Left Primary Button + 1/3 Right Tool Button */}
        {splitRows.map(({ primary, secondary }) => {
          const PrimaryIcon = primary.icon;
          const SecondaryIcon = secondary.icon;
          return (
            <div
              key={primary.id}
              className="flex-1 min-h-[54px] grid grid-cols-3 gap-2"
            >
              {/* 2/3-Width Left Menu Choice */}
              <button
                type="button"
                onClick={() => onOpenApp(primary.id)}
                className={`col-span-2 h-full w-full rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] shadow-[0_1px_2px_rgba(15,23,42,0.05)] hc:shadow-none active:scale-[0.985] transition-all duration-150 px-3 py-1.5 gap-2.5 flex items-center text-left ${primary.cardBorder}`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 hc:border-2 hc:border-[#000000] ${primary.iconBg}`}
                >
                  <PrimaryIcon className="w-5 h-5" strokeWidth={2.4} />
                </div>

                <div className="flex-1 min-w-0">
                  <span
                    className={`block font-bold tracking-tight text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] leading-tight truncate ${
                      isXL ? "text-[20px]" : "text-[18px]"
                    }`}
                  >
                    {primary.label}
                  </span>
                  <span
                    className={`block truncate leading-snug ${
                      primary.hasNotification
                        ? "font-bold text-[#0F766E] dark:text-[#5EEAD4] hc:text-[#FACC15]"
                        : "font-medium hc:font-semibold text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A]"
                    } ${isXL ? "text-sm" : "text-[13px]"}`}
                  >
                    {primary.subtitle}
                  </span>
                </div>

                <ChevronRight
                  className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8] hc:text-[#FFFFFF] shrink-0"
                  strokeWidth={2.5}
                />
              </button>

              {/* 1/3-Width Right Launch Tool */}
              <button
                type="button"
                onClick={() => onOpenApp(secondary.id)}
                aria-label={secondary.ariaLabel}
                className={`col-span-1 h-full w-full rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] ${standardBorder} shadow-[0_1px_2px_rgba(15,23,42,0.05)] hc:shadow-none active:scale-[0.97] transition-all duration-150 px-2 py-1.5 flex flex-col items-center justify-center gap-1 text-center`}
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 hc:border hc:border-[#000000] ${secondary.iconBg}`}
                >
                  <SecondaryIcon className="w-4 h-4" strokeWidth={2.4} />
                </div>
                <span
                  className={`font-bold tracking-tight text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] leading-none truncate max-w-full ${
                    isXL ? "text-sm" : "text-[13px]"
                  }`}
                >
                  {secondary.label}
                </span>
              </button>
            </div>
          );
        })}

        {/* Row 7: Weather in its own Rounded-Corner Frame (moved up to SOS's previous row, leaving clean space below for phone software buttons) */}
        {showWeatherBar && (
          <div className="flex-1 min-h-[56px]">
            <WeatherWidget
              weather={weather}
              unit={weatherUnit}
              textSize={textSize}
              onOpenWeather={() => onOpenApp("weather")}
            />
          </div>
        )}
      </nav>
    </div>
  );
}
