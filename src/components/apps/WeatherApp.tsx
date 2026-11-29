import { AlertOctagon, AlertTriangle, Volume2 } from "lucide-react";
import type { WeatherData } from "../../types";
import { formatTemp } from "../../hooks/useWeather";
import { WeatherGlyph } from "../WeatherWidget";
import { speakText } from "../../utils/speech";

interface WeatherAppProps {
  weather: WeatherData;
  unit: "F" | "C";
  textSize: "large" | "xlarge";
  onActivity: () => void;
}

export function WeatherApp({
  weather,
  unit,
  textSize,
  onActivity,
}: WeatherAppProps) {
  const isXL = textSize === "xlarge";
  const alert = weather.alert ?? null;

  const handleReadAloud = () => {
    onActivity();
    const alertPrefix = alert
      ? `${
          alert.severity === "warning" ? "Weather warning" : "Weather alert"
        }: ${alert.title}. ${alert.summary} `
      : "";
    speakText(
      `${alertPrefix}Weather for ${weather.city}. Currently ${formatTemp(
        weather.tempF,
        unit
      )} and ${weather.condition}. Today's high is ${formatTemp(
        weather.highF,
        unit
      )} and the low is ${formatTemp(weather.lowF, unit)}. ${weather.tip}`
    );
  };

  return (
    <div className="flex flex-col h-full bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] overflow-y-auto p-4 space-y-4">
      {/* Active Weather Alert or Warning Card */}
      {alert && (
        <section
          role={alert.severity === "warning" ? "alert" : "status"}
          className={`p-4 rounded-2xl border-2 space-y-2.5 ${
            alert.severity === "warning"
              ? "bg-[#FEF2F2] dark:bg-[#3A1414] hc:bg-[#000000] border-[#B91C1C] hc:border-[#FF6B6B] text-[#7F1D1D] dark:text-[#FECACA] hc:text-[#FFFFFF]"
              : "bg-[#FEF3C7] dark:bg-[#3B2506] hc:bg-[#000000] border-[#D97706] hc:border-[#FACC15] text-[#78350F] dark:text-[#FDE68A] hc:text-[#FFFFFF]"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {alert.severity === "warning" ? (
              <AlertOctagon className="w-6 h-6 text-[#B91C1C] dark:text-[#FCA5A5] hc:text-[#FF6B6B] shrink-0" />
            ) : (
              <AlertTriangle className="w-6 h-6 text-[#B45309] dark:text-[#FCD34D] hc:text-[#FACC15] shrink-0" />
            )}
            <p className="text-sm font-extrabold">
              {alert.severity === "warning"
                ? "Weather Warning"
                : "Weather Alert"}
            </p>
          </div>
          <h2
            className={`font-extrabold leading-snug ${
              isXL ? "text-2xl" : "text-xl"
            }`}
          >
            {alert.title}
          </h2>
          <p
            className={`leading-relaxed font-medium hc:text-[#FEF08A] ${
              isXL ? "text-lg" : "text-base"
            }`}
          >
            {alert.summary}
          </p>
        </section>
      )}

      {/* Main Current Weather Card */}
      <section className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A]">
              {weather.city}
            </p>
            <p
              className={`font-mono-tabular font-extrabold tracking-tight text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] leading-none mt-1 ${
                isXL ? "text-5xl" : "text-4xl"
              }`}
            >
              {formatTemp(weather.tempF, unit)}
            </p>
            <p
              className={`font-bold text-[#334155] dark:text-[#E2E8F0] hc:text-[#FFFFFF] mt-2 ${
                isXL ? "text-2xl" : "text-xl"
              }`}
            >
              {weather.condition}
            </p>
            <p className="font-mono-tabular text-sm font-semibold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A] mt-1">
              High {formatTemp(weather.highF, unit)} · Low{" "}
              {formatTemp(weather.lowF, unit)}
            </p>
          </div>

          <WeatherGlyph icon={weather.icon} className="w-14 h-14 shrink-0" />
        </div>

        <p
          className={`pt-3 border-t border-[#ECE9E2] dark:border-[#242C38] hc:border-[#FFFFFF] text-[#141923] dark:text-[#F3F5F8] hc:text-[#FEF08A] font-semibold leading-relaxed ${
            isXL ? "text-xl" : "text-lg"
          }`}
        >
          {weather.tip}
        </p>

        <button
          type="button"
          onClick={handleReadAloud}
          className="w-full min-h-[52px] rounded-xl bg-[#1D4ED8] hc:bg-[#FACC15] text-white hc:text-[#000000] hc:border-2 hc:border-[#FFFFFF] font-bold text-base flex items-center justify-center gap-2 active:scale-[0.985] transition-transform"
        >
          <Volume2 className="w-5 h-5" />
          <span>
            {alert ? "Read Warning & Weather Aloud" : "Read Weather Aloud"}
          </span>
        </button>
      </section>

      {/* Simple 3-Day Outlook */}
      <section className="p-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF]">
        <h2 className="text-sm font-bold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A] mb-2">
          Next 3 Days
        </h2>
        <div className="divide-y divide-[#ECE9E2] dark:divide-[#242C38] hc:divide-[#FFFFFF]">
          {weather.days.map((day) => (
            <div
              key={day.label}
              className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <WeatherGlyph icon={day.icon} className="w-6 h-6 shrink-0" />
                <div className="min-w-0">
                  <p
                    className={`font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] truncate ${
                      isXL ? "text-xl" : "text-lg"
                    }`}
                  >
                    {day.label}
                  </p>
                  <p className="text-sm font-medium text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A] truncate">
                    {day.condition}
                  </p>
                </div>
              </div>

              <span className="font-mono-tabular text-base font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] whitespace-nowrap shrink-0">
                {formatTemp(day.highF, unit)} / {formatTemp(day.lowF, unit)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
