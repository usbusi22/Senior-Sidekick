import { Home } from "lucide-react";
import type { BatteryStatus } from "../types";
import { BatteryIndicator } from "./BatteryIndicator";

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  battery: BatteryStatus;
  remainingSeconds: number;
  totalTimeoutSeconds: number;
  isPaused: boolean;
  pauseReason?: string;
  showReturnBanner: boolean;
  onGoHome: () => void;
  onStayHere: () => void;
  onAcknowledgeBatteryWarning: () => void;
}

export function AppHeader({
  title,
  subtitle,
  battery,
  remainingSeconds,
  totalTimeoutSeconds,
  isPaused,
  pauseReason,
  showReturnBanner,
  onGoHome,
  onStayHere,
  onAcknowledgeBatteryWarning,
}: AppHeaderProps) {
  const showWarning =
    !isPaused &&
    showReturnBanner &&
    remainingSeconds <= Math.min(10, Math.max(5, Math.floor(totalTimeoutSeconds / 2)));

  const formatRemaining = (secs: number) => {
    if (secs >= 60) {
      const m = Math.floor(secs / 60);
      const s = secs % 60;
      return `${m}:${String(s).padStart(2, "0")}`;
    }
    return `${secs}s`;
  };

  return (
    <div className="shrink-0">
      <header className="h-16 px-3.5 bg-[#FFFFFF] dark:bg-[#171D27] hc:bg-[#000000] border-b border-[#DEDAD1] dark:border-[#242C38] hc:border-b-2 hc:border-[#FFFFFF] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onGoHome}
          className="min-h-[46px] px-4 rounded-xl bg-[#141923] dark:bg-[#F3F5F8] hc:bg-[#FACC15] text-[#FFFFFF] dark:text-[#141923] hc:text-[#000000] hc:border-2 hc:border-[#FFFFFF] font-bold text-base flex items-center gap-2 active:scale-[0.97] transition-transform whitespace-nowrap shrink-0"
        >
          <Home className="w-5 h-5" strokeWidth={2.5} />
          <span>Home</span>
        </button>

        <div className="min-w-0 text-center">
          <h1 className="text-lg font-bold tracking-tight text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] truncate leading-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-[11px] font-semibold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A] truncate leading-tight mt-0.5">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex flex-col items-end justify-center gap-1 shrink-0">
          <BatteryIndicator
            battery={battery}
            compact
            onAcknowledgeWarning={onAcknowledgeBatteryWarning}
          />
          <div
            className="text-right font-mono-tabular text-[11px] font-semibold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A] whitespace-nowrap leading-none"
            aria-live="off"
          >
            {isPaused ? (
              <span>{pauseReason || "Paused"}</span>
            ) : (
              <span>Home {formatRemaining(remainingSeconds)}</span>
            )}
          </div>
        </div>
      </header>

      {showWarning && (
        <div
          role="status"
          aria-live="polite"
          className="px-4 py-2.5 bg-[#FEF3C7] dark:bg-[#3B2A10] hc:bg-[#FACC15] border-b border-[#F59E0B]/40 hc:border-b-2 hc:border-[#FFFFFF] flex items-center justify-between gap-3"
        >
          <span className="text-sm font-bold text-[#78350F] dark:text-[#FDE68A] hc:text-[#000000] tabular-nums">
            Going Home in {remainingSeconds}s
          </span>
          <button
            type="button"
            onClick={onStayHere}
            className="min-h-[40px] px-3.5 rounded-lg bg-[#92400E] dark:bg-[#F59E0B] hc:bg-[#000000] text-white dark:text-[#141923] hc:text-[#FFFFFF] hc:border-2 hc:border-[#FFFFFF] text-sm font-bold whitespace-nowrap shrink-0 active:scale-[0.97] transition-transform"
          >
            Stay Here
          </button>
        </div>
      )}
    </div>
  );
}
