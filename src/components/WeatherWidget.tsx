import {
  AlertOctagon,
  AlertTriangle,
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Sun,
} from "lucide-react";
import type { WeatherData, WeatherIconType } from "../types";
import { formatTemp } from "../hooks/useWeather";

export function WeatherGlyph({
  icon,
  className = "w-6 h-6",
}: {
  icon: WeatherIconType;
  className?: string;
}) {
  switch (icon) {
    case "sun":
      return (
        <Sun
          className={`${className} text-[#B45309] dark:text-[#FBBF24] hc:text-[#FACC15]`}
          strokeWidth={2.3}
        />
      );
    case "partly":
      return (
        <CloudSun
          className={`${className} text-[#B45309] dark:text-[#FBBF24] hc:text-[#FACC15]`}
          strokeWidth={2.3}
        />
      );
    case "rain":
      return (
        <CloudRain
          className={`${className} text-[#1D4ED8] dark:text-[#60A5FA] hc:text-[#38BDF8]`}
          strokeWidth={2.3}
        />
      );
    case "snow":
      return (
        <CloudSnow
          className={`${className} text-[#0F766E] dark:text-[#5EEAD4] hc:text-[#38BDF8]`}
          strokeWidth={2.3}
        />
      );
    case "fog":
      return (
        <CloudFog
          className={`${className} text-[#4B5565] dark:text-[#CBD5E1] hc:text-[#FFFFFF]`}
          strokeWidth={2.3}
        />
      );
    case "storm":
      return (
        <CloudLightning
          className={`${className} text-[#B91C1C] dark:text-[#FCA5A5] hc:text-[#FACC15]`}
          strokeWidth={2.3}
        />
      );
    default:
      return (
        <Cloud
          className={`${className} text-[#4B5565] dark:text-[#CBD5E1] hc:text-[#FFFFFF]`}
          strokeWidth={2.3}
        />
      );
  }
}

interface WeatherWidgetProps {
  weather: WeatherData;
  unit: "F" | "C";
  textSize: "large" | "xlarge";
  onOpenWeather: () => void;
}

export function WeatherWidget({
  weather,
  unit,
  textSize,
  onOpenWeather,
}: WeatherWidgetProps) {
  const isXL = textSize === "xlarge";
  const alert = weather.alert ?? null;
  const isWarning = alert?.severity === "warning";
  const isAlert = alert?.severity === "alert";

  if (isWarning && alert) {
    return (
      <button
        type="button"
        onClick={onOpenWeather}
        role="alert"
        aria-label={`Weather Warning: ${alert.title}. Currently ${formatTemp(
          weather.tempF,
          unit
        )} in ${weather.city}. Tap to open weather details.`}
        className="weather-bar-warning w-full h-full min-h-[56px] px-3.5 py-2 rounded-2xl bg-[#B91C1C] border-2 border-[#7F1D1D] hc:border-2 hc:border-[#FFFFFF] text-white flex items-center justify-between gap-3 text-left shrink-0 active:scale-[0.985] transition-all"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <AlertOctagon
            className="w-6 h-6 text-white shrink-0"
            strokeWidth={2.4}
          />
          <div className="min-w-0">
            <p
              className={`font-extrabold leading-tight truncate ${
                isXL ? "text-base" : "text-[15px]"
              }`}
            >
              Weather Warning · {alert.title}
            </p>
            <p className="text-xs font-bold text-red-100 hc:text-[#FFFFFF] truncate">
              Tap to read safety details
            </p>
          </div>
        </div>

        <span
          className={`font-mono-tabular font-extrabold text-white shrink-0 ${
            isXL ? "text-2xl" : "text-xl"
          }`}
        >
          {formatTemp(weather.tempF, unit)}
        </span>
      </button>
    );
  }

  if (isAlert && alert) {
    return (
      <button
        type="button"
        onClick={onOpenWeather}
        role="status"
        aria-label={`Weather Alert: ${alert.title}. Currently ${formatTemp(
          weather.tempF,
          unit
        )} in ${weather.city}. Tap to open weather details.`}
        className="weather-bar-alert w-full h-full min-h-[56px] px-3.5 py-2 rounded-2xl bg-[#FEF3C7] dark:bg-[#451A03] hc:bg-[#FACC15] border-2 border-[#D97706] hc:border-2 hc:border-[#FFFFFF] text-[#78350F] dark:text-[#FEF3C7] hc:text-[#000000] flex items-center justify-between gap-3 text-left shrink-0 active:scale-[0.985] transition-all"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <AlertTriangle
            className="w-6 h-6 text-[#92400E] dark:text-[#FDE68A] hc:text-[#000000] shrink-0"
            strokeWidth={2.4}
          />
          <div className="min-w-0">
            <p
              className={`font-extrabold leading-tight truncate ${
                isXL ? "text-base" : "text-[15px]"
              }`}
            >
              Weather Alert · {alert.title}
            </p>
            <p className="text-xs font-bold text-[#92400E] dark:text-[#FDE68A] hc:text-[#000000] truncate">
              Tap to read forecast details
            </p>
          </div>
        </div>

        <span
          className={`font-mono-tabular font-extrabold shrink-0 ${
            isXL ? "text-2xl" : "text-xl"
          }`}
        >
          {formatTemp(weather.tempF, unit)}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onOpenWeather}
      aria-label={`Weather in ${weather.city}: ${formatTemp(
        weather.tempF,
        unit
      )}, ${weather.condition}. High ${formatTemp(
        weather.highF,
        unit
      )}, low ${formatTemp(weather.lowF, unit)}. Tap for forecast.`}
      className="w-full h-full min-h-[56px] px-3.5 py-2 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] hover:border-[#94A3B8] dark:hover:border-[#475569] hc:hover:border-[#FACC15] shadow-[0_1px_2px_rgba(15,23,42,0.05)] hc:shadow-none flex items-center justify-between gap-3 text-left shrink-0 active:scale-[0.985] transition-all"
    >
      <div className="flex items-center gap-3 min-w-0">
        <WeatherGlyph icon={weather.icon} className="w-7 h-7 shrink-0" />
        <div className="flex items-baseline gap-2 min-w-0">
          <span
            className={`font-mono-tabular font-extrabold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] shrink-0 ${
              isXL ? "text-2xl" : "text-xl"
            }`}
          >
            {formatTemp(weather.tempF, unit)}
          </span>
          <span
            className={`font-semibold text-[#334155] dark:text-[#CBD5E1] hc:text-[#FEF08A] truncate ${
              isXL ? "text-base" : "text-sm"
            }`}
          >
            {weather.condition}
          </span>
        </div>
      </div>

      <div className="text-right shrink-0">
        <p className="font-mono-tabular text-xs font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] whitespace-nowrap">
          H {formatTemp(weather.highF, unit)} · L {formatTemp(weather.lowF, unit)}
        </p>
        <p className="text-xs font-semibold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A] truncate max-w-[120px] ml-auto">
          {weather.city}
        </p>
      </div>
    </button>
  );
}
