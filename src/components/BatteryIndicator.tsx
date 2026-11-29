import {
  BatteryCharging,
  BatteryFull,
  BatteryLow,
  BatteryMedium,
  BatteryWarning,
} from "lucide-react";
import type { BatteryStatus } from "../types";

interface BatteryIndicatorProps {
  battery: BatteryStatus;
  compact?: boolean;
  onAcknowledgeWarning?: () => void;
}

export function BatteryIndicator({
  battery,
  compact = false,
  onAcknowledgeWarning,
}: BatteryIndicatorProps) {
  const { percentage, charging, severity, statusLabel } = battery;
  const isWarning = severity === "warning";
  const isAlert = severity === "alert";

  const Icon = charging
    ? BatteryCharging
    : isWarning
    ? BatteryWarning
    : isAlert
    ? BatteryLow
    : percentage >= 60
    ? BatteryFull
    : BatteryMedium;

  const boxClass = isWarning
    ? "battery-box-warning bg-[#B91C1C] border-2 border-[#7F1D1D] hc:border-2 hc:border-[#FFFFFF] text-white"
    : isAlert
    ? "battery-box-alert bg-[#FEF3C7] dark:bg-[#451A03] hc:bg-[#FACC15] border-2 border-[#D97706] hc:border-2 hc:border-[#FFFFFF] text-[#78350F] dark:text-[#FEF3C7] hc:text-[#000000]"
    : "bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] shadow-[0_1px_2px_rgba(15,23,42,0.05)] hc:shadow-none text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF]";

  const iconColorClass = isWarning
    ? "text-white"
    : isAlert
    ? "text-[#92400E] dark:text-[#FDE68A] hc:text-[#000000]"
    : "text-[#15803D] dark:text-[#4ADE80] hc:text-[#4ADE80]";

  const subtextClass = isWarning
    ? "text-red-100 hc:text-[#FFFFFF]"
    : isAlert
    ? "text-[#92400E] dark:text-[#FDE68A] hc:text-[#000000]"
    : charging
    ? "text-[#15803D] dark:text-[#4ADE80] hc:text-[#4ADE80]"
    : "text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A]";

  const compactLabel = isWarning
    ? "Charge"
    : isAlert
    ? "Low"
    : charging
    ? "Charging"
    : null;

  const content = compact ? (
    <div className="flex items-center gap-1.5 whitespace-nowrap">
      <Icon
        className={`w-4 h-4 shrink-0 ${iconColorClass}`}
        strokeWidth={2.4}
        aria-hidden="true"
      />
      <span className="font-mono-tabular text-xs font-extrabold leading-none">
        {percentage}%
      </span>
      {compactLabel && (
        <span className={`text-[11px] font-bold leading-none ${subtextClass}`}>
          · {compactLabel}
        </span>
      )}
    </div>
  ) : (
    <div className="flex items-center gap-1.5 whitespace-nowrap">
      <Icon
        className={`w-5 h-5 shrink-0 ${iconColorClass}`}
        strokeWidth={2.3}
        aria-hidden="true"
      />
      <div className="text-left leading-tight">
        <span className="block font-mono-tabular text-sm font-extrabold leading-none">
          {percentage}%
        </span>
        <span
          className={`block text-[11px] font-bold leading-tight mt-0.5 ${subtextClass}`}
        >
          {isWarning ? "Charge" : isAlert ? "Low" : statusLabel}
        </span>
      </div>
    </div>
  );

  const sharedClasses = `${boxClass} ${
    compact ? "rounded-xl px-2.5 py-1" : "rounded-2xl min-h-[48px] px-2.5 py-1.5"
  } inline-flex items-center justify-center shrink-0 transition-colors`;

  const ariaLabel = isWarning
    ? `Battery warning: ${percentage} percent. Charge battery.${
        onAcknowledgeWarning ? " Tap to quiet voice reminder." : ""
      }`
    : isAlert
    ? `Battery alert: ${percentage} percent. Low battery.`
    : `Battery ${percentage} percent, ${statusLabel}`;

  if (isWarning && onAcknowledgeWarning) {
    return (
      <button
        type="button"
        onClick={onAcknowledgeWarning}
        role="alert"
        aria-label={ariaLabel}
        title="Tap to quiet voice reminder"
        className={`${sharedClasses} active:scale-[0.97]`}
      >
        {content}
      </button>
    );
  }

  return (
    <div
      role={isWarning ? "alert" : "status"}
      aria-label={ariaLabel}
      title={`Battery ${percentage}% · ${statusLabel}`}
      className={sharedClasses}
    >
      {content}
    </div>
  );
}
