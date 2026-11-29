import { useState } from "react";
import { CalendarPlus, Trash2, Volume2 } from "lucide-react";
import type { CalendarEvent } from "../../types";
import { addDays, formatLocalISODate } from "../../data/defaults";
import { speakText } from "../../utils/speech";

interface CalendarAppProps {
  now: Date;
  events: CalendarEvent[];
  setEvents: React.Dispatch<React.SetStateAction<CalendarEvent[]>>;
  textSize: "large" | "xlarge";
  onActivity: () => void;
}

const TIME_PRESETS = [
  "9:00 AM",
  "10:30 AM",
  "12:00 PM",
  "2:00 PM",
  "4:00 PM",
  "6:00 PM",
];

export function CalendarApp({
  now,
  events,
  setEvents,
  textSize,
  onActivity,
}: CalendarAppProps) {
  const [tab, setTab] = useState<"today" | "upcoming" | "add">("today");
  const [title, setTitle] = useState("");
  const [dateChoice, setDateChoice] = useState<string>(formatLocalISODate(now));
  const [timeChoice, setTimeChoice] = useState("2:00 PM");
  const [location, setLocation] = useState("");

  const isXL = textSize === "xlarge";
  const todayISO = formatLocalISODate(now);
  const tomorrowISO = formatLocalISODate(addDays(now, 1));

  const todayEvents = events.filter((e) => e.date === todayISO);
  const upcomingEvents = [...events]
    .filter((e) => e.date >= todayISO)
    .sort((a, b) => a.date.localeCompare(b.date));

  const formatFriendlyDate = (iso: string) => {
    if (iso === todayISO) return "Today";
    if (iso === tomorrowISO) return "Tomorrow";
    const [y, m, d] = iso.split("-").map(Number);
    const parsed = new Date(y, (m || 1) - 1, d || 1);
    return parsed.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    onActivity();
    const newEvent: CalendarEvent = {
      id: `ev-${Date.now()}`,
      title: cleanTitle,
      date: dateChoice,
      time: timeChoice.trim() || "12:00 PM",
      location: location.trim() || undefined,
    };

    setEvents((prev) => [...prev, newEvent]);
    setTitle("");
    setLocation("");
    setTab(dateChoice === todayISO ? "today" : "upcoming");
  };

  const renderEventCard = (event: CalendarEvent) => (
    <div
      key={event.id}
      className="p-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] space-y-2"
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-mono-tabular font-bold text-base text-[#6B21A8] dark:text-[#D8B4FE] hc:text-[#E879F9]">
          {formatFriendlyDate(event.date)} · {event.time}
        </span>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              onActivity();
              speakText(
                `${formatFriendlyDate(event.date)} at ${event.time}. ${event.title}${
                  event.location ? ` at ${event.location}` : ""
                }.`
              );
            }}
            aria-label={`Read ${event.title} aloud`}
            className="min-w-[40px] min-h-[40px] rounded-lg bg-[#F3E8FF] dark:bg-[#3B175E] hc:bg-[#FACC15] text-[#6B21A8] dark:text-[#E9D5FF] hc:text-[#000000] flex items-center justify-center"
          >
            <Volume2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              onActivity();
              setEvents((prev) => prev.filter((item) => item.id !== event.id));
            }}
            aria-label={`Remove ${event.title}`}
            className="min-w-[40px] min-h-[40px] rounded-lg border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FF6B6B] text-[#64748B] dark:text-[#94A3B8] hc:text-[#FF6B6B] hover:text-[#B91C1C] flex items-center justify-center"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <p
        className={`font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] leading-snug ${
          isXL ? "text-2xl" : "text-xl"
        }`}
      >
        {event.title}
      </p>

      {(event.location || event.notes) && (
        <p className="text-base font-medium text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A]">
          {[event.location, event.notes].filter(Boolean).join(" · ")}
        </p>
      )}
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000]">
      {/* 3-Tab Segmented Navigation */}
      <div className="p-3 bg-[#FFFFFF] dark:bg-[#171D27] hc:bg-[#000000] border-b border-[#DEDAD1] dark:border-[#242C38] hc:border-b-2 hc:border-[#FFFFFF] shrink-0">
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#EFECE6] dark:bg-[#11151C] hc:bg-[#000000] hc:border-2 hc:border-[#FFFFFF]">
          {(
            [
              { id: "today", label: "Today" },
              { id: "upcoming", label: "Upcoming" },
              { id: "add", label: "Add Plan" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onActivity();
                setTab(item.id);
              }}
              className={`min-h-[46px] rounded-lg font-bold text-sm transition-colors whitespace-nowrap ${
                tab === item.id
                  ? "bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#FACC15] text-[#141923] dark:text-white hc:text-[#000000] shadow-sm hc:shadow-none"
                  : "text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FFFFFF]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {tab === "today" && (
          <>
            <div className="px-1 pb-1">
              <p className="text-sm font-semibold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A]">
                Today&apos;s Date
              </p>
              <p className="text-xl font-extrabold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF]">
                {now.toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>

            {todayEvents.length === 0 ? (
              <div className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF]">
                <p className="text-lg font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF]">
                  Nothing scheduled for today
                </p>
                <p className="text-base text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A] mt-1">
                  Enjoy a calm day, or tap Add Plan above to add an appointment.
                </p>
              </div>
            ) : (
              todayEvents.map(renderEventCard)
            )}
          </>
        )}

        {tab === "upcoming" && (
          <>
            {upcomingEvents.length === 0 ? (
              <div className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF]">
                <p className="text-lg font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF]">
                  No upcoming plans
                </p>
                <p className="text-base text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A] mt-1">
                  Tap Add Plan to schedule an appointment or reminder.
                </p>
              </div>
            ) : (
              upcomingEvents.map(renderEventCard)
            )}
          </>
        )}

        {tab === "add" && (
          <form onSubmit={handleAddEvent} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="event-title"
                className="block text-sm font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF]"
              >
                What is the plan?
              </label>
              <input
                id="event-title"
                type="text"
                required
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  onActivity();
                }}
                placeholder="e.g. Dentist visit or Lunch with Margaret"
                className="w-full min-h-[52px] px-4 rounded-xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#CBD5E1] dark:border-[#334155] hc:border-2 hc:border-[#FFFFFF] text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] hc:placeholder:text-[#CBD5E1] text-base font-medium"
              />
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF]">
                Which day?
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onActivity();
                    setDateChoice(todayISO);
                  }}
                  className={`min-h-[46px] rounded-xl font-bold text-base border hc:border-2 ${
                    dateChoice === todayISO
                      ? "bg-[#6B21A8] hc:bg-[#E879F9] text-white hc:text-[#000000] border-[#6B21A8] hc:border-[#FFFFFF]"
                      : "bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] border-[#CBD5E1] dark:border-[#334155] hc:border-[#FFFFFF]"
                  }`}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onActivity();
                    setDateChoice(tomorrowISO);
                  }}
                  className={`min-h-[46px] rounded-xl font-bold text-base border hc:border-2 ${
                    dateChoice === tomorrowISO
                      ? "bg-[#6B21A8] hc:bg-[#E879F9] text-white hc:text-[#000000] border-[#6B21A8] hc:border-[#FFFFFF]"
                      : "bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] border-[#CBD5E1] dark:border-[#334155] hc:border-[#FFFFFF]"
                  }`}
                >
                  Tomorrow
                </button>
              </div>
              <input
                type="date"
                aria-label="Choose another date"
                value={dateChoice}
                onChange={(e) => {
                  setDateChoice(e.target.value);
                  onActivity();
                }}
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#CBD5E1] dark:border-[#334155] hc:border-2 hc:border-[#FFFFFF] text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] font-mono-tabular text-base"
              />
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF]">
                What time?
              </span>
              <div className="grid grid-cols-3 gap-2">
                {TIME_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      onActivity();
                      setTimeChoice(preset);
                    }}
                    className={`min-h-[44px] rounded-xl font-mono-tabular font-bold text-sm border hc:border-2 whitespace-nowrap ${
                      timeChoice === preset
                        ? "bg-[#141923] dark:bg-[#F3F5F8] hc:bg-[#FACC15] text-white dark:text-[#141923] hc:text-[#000000] border-[#141923] hc:border-[#FFFFFF]"
                        : "bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] border-[#CBD5E1] dark:border-[#334155] hc:border-[#FFFFFF]"
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="event-location"
                className="block text-sm font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF]"
              >
                Where? (Optional)
              </label>
              <input
                id="event-location"
                type="text"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  onActivity();
                }}
                placeholder="e.g. Oakview Clinic or At Home"
                className="w-full min-h-[50px] px-4 rounded-xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#CBD5E1] dark:border-[#334155] hc:border-2 hc:border-[#FFFFFF] text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] hc:placeholder:text-[#CBD5E1] text-base"
              />
            </div>

            <button
              type="submit"
              disabled={!title.trim()}
              className="w-full min-h-[56px] rounded-2xl bg-[#6B21A8] hc:bg-[#E879F9] disabled:bg-[#94A3B8] hc:disabled:bg-[#262626] hc:disabled:text-[#A3A3A3] text-white hc:text-[#000000] hc:border-2 hc:border-[#FFFFFF] font-bold text-lg flex items-center justify-center gap-2 active:scale-[0.985] transition-transform"
            >
              <CalendarPlus className="w-5 h-5" />
              <span>Save to Calendar</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
