import { HeartPulse } from "lucide-react";
import type { HealthStatus } from "../types";

interface HealthIndicatorProps {
  health: HealthStatus;
  onOpenHealth: () => void;
}

export function HealthIndicator({
  health,
  onOpenHealth,
}: HealthIndicatorProps) {
  const { appName, severity, statusLabel, elapsedLabel } = health;
  const isWarning = severity === "warning";
  const isAlert = severity === "alert";

  const boxClass = isWarning
    ? "health-box-warning bg-[#B91C1C] border-2 border-[#7F1D1D] hc:border-2 hc:border-[#FFFFFF] text-white"
    : isAlert
    ? "health-box-alert bg-[#FEF3C7] dark:bg-[#451A03] hc:bg-[#FACC15] border-2 border-[#D97706] hc:border-2 hc:border-[#FFFFFF] text-[#78350F] dark:text-[#FEF3C7] hc:text-[#000000]"
    : "bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] shadow-[0_1px_2px_rgba(15,23,42,0.05)] hc:shadow-none text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] hover:border-[#94A3B8] dark:hover:border-[#475569] hc:hover:border-[#FACC15]";

  const iconColorClass = isWarning
    ? "text-white"
    : isAlert
    ? "text-[#92400E] dark:text-[#FDE68A] hc:text-[#000000]"
    : "text-[#B91C1C] dark:text-[#FCA5A5] hc:text-[#FF6B6B]";

  const subtextClass = isWarning
    ? "text-red-100 hc:text-[#FFFFFF]"
    : isAlert
    ? "text-[#92400E] dark:text-[#FDE68A] hc:text-[#000000]"
    : "text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A]";

  const displayApp = appName.trim() || "Health App";
  const ariaLabel = isWarning
    ? `Health App warning: overdue (${elapsedLabel}). Tap to open ${displayApp}.`
    : isAlert
    ? `Health App alert: time to check in (${elapsedLabel}). Tap to open ${displayApp}.`
    : `Health App (${displayApp}). Last used ${elapsedLabel}. Tap to open.`;

  return (
    <button
      type="button"
      onClick={onOpenHealth}
      role={isWarning ? "alert" : undefined}
      aria-label={ariaLabel}
      title={`${displayApp} · ${statusLabel}`}
      className={`${boxClass} rounded-2xl min-h-[48px] px-2.5 py-1.5 inline-flex items-center justify-center shrink-0 active:scale-[0.97] transition-all`}
    >
      <div className="flex items-center gap-1.5 whitespace-nowrap">
        <HeartPulse
          className={`w-5 h-5 shrink-0 ${iconColorClass}`}
          strokeWidth={2.3}
          aria-hidden="true"
        />
        <div className="text-left leading-tight">
          <span className="block text-[13px] font-extrabold leading-none">
            Health App
          </span>
          <span
            className={`block text-[11px] font-bold leading-tight mt-0.5 ${subtextClass}`}
          >
            {statusLabel}
          </span>
        </div>
      </div>
    </button>
  );
}
