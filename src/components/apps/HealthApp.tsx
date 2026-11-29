import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  HeartPulse,
  ShieldAlert,
  Smartphone,
} from "lucide-react";
import type {
  HealthCheckIn,
  HealthIntervalUnit,
  HealthStatus,
} from "../../types";

interface HealthAppProps {
  health: HealthStatus;
  checkIns: HealthCheckIn[];
  alertAfterValue: number;
  alertAfterUnit: HealthIntervalUnit;
  warningAfterValue: number;
  warningAfterUnit: HealthIntervalUnit;
  textSize: "large" | "xlarge";
  onLaunchHealthApp: () => void;
  onOpenSOS: () => void;
  onActivity: () => void;
}

function formatInterval(value: number, unit: HealthIntervalUnit): string {
  const clean = Math.max(1, value);
  if (unit === "minutes") {
    return clean === 1 ? "1 minute" : `${clean} minutes`;
  }
  return clean === 1 ? "1 hour" : `${clean} hours`;
}

export function HealthApp({
  health,
  checkIns,
  alertAfterValue,
  alertAfterUnit,
  warningAfterValue,
  warningAfterUnit,
  textSize,
  onLaunchHealthApp,
  onOpenSOS,
  onActivity,
}: HealthAppProps) {
  const [launchedNow, setLaunchedNow] = useState(false);
  const isXL = textSize === "xlarge";
  const displayName = health.appName.trim() || "Assigned Health App";

  const handleOpenAssignedApp = () => {
    onActivity();
    onLaunchHealthApp();
    setLaunchedNow(true);
  };

  return (
    <div className="flex flex-col h-full bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] overflow-y-auto p-4 space-y-4">
      {/* Primary Assigned Health App Launch Card */}
      <section className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] space-y-4">
        <div className="flex items-center gap-3.5">
          <div className="w-13 h-13 rounded-2xl bg-[#FEE2E2] dark:bg-[#3A171C] hc:bg-[#FFFFFF] text-[#B91C1C] dark:text-[#FCA5A5] hc:text-[#000000] flex items-center justify-center shrink-0">
            <HeartPulse className="w-7 h-7" strokeWidth={2.4} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A]">
              Assigned Health App
            </p>
            <h2
              className={`font-extrabold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] leading-tight truncate ${
                isXL ? "text-2xl" : "text-xl"
              }`}
            >
              {displayName}
            </h2>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] border border-[#DEDAD1] dark:border-[#242C38] hc:border-2 hc:border-[#FFFFFF] flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#15803D] dark:text-[#4ADE80] hc:text-[#4ADE80] shrink-0" />
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF]">
              Last opened: {health.elapsedLabel}
            </p>
            <p className="text-xs text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A]">
              Reminder timer resets automatically each time you open Health App.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenAssignedApp}
          className="w-full min-h-[54px] px-4 rounded-xl bg-[#15803D] hc:bg-[#4ADE80] text-white hc:text-[#000000] hc:border-2 hc:border-[#FFFFFF] font-extrabold text-base flex items-center justify-center gap-2.5 active:scale-[0.98] transition-transform"
        >
          <Smartphone className="w-5 h-5 shrink-0" />
          <span>Open {displayName}</span>
        </button>

        {launchedNow && (
          <p className="text-xs font-semibold text-[#15803D] dark:text-[#4ADE80] hc:text-[#4ADE80] leading-relaxed">
            On an Android phone, Senior Sidekick launches{" "}
            <span className="font-bold">{displayName}</span> directly while
            keeping your Auto-Return timer active. Your check-in timer has been
            reset.
          </p>
        )}
      </section>

      {/* Reminder Schedule Info */}
      <section className="p-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] space-y-2.5">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-[#1D4ED8] dark:text-[#60A5FA] hc:text-[#FACC15]" />
          <h3 className="text-base font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF]">
            Reminder Schedule
          </h3>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3 rounded-xl bg-[#FEF3C7] dark:bg-[#3B2A10] hc:bg-[#000000] border border-[#F59E0B]/40 hc:border-2 hc:border-[#FACC15]">
            <p className="text-[11px] font-bold uppercase text-[#92400E] dark:text-[#FDE68A] hc:text-[#FACC15]">
              Amber Alert
            </p>
            <p className="text-sm font-extrabold text-[#78350F] dark:text-[#FEF3C7] hc:text-[#FFFFFF] mt-0.5">
              After {formatInterval(alertAfterValue, alertAfterUnit)}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#FEE2E2] dark:bg-[#3A171C] hc:bg-[#000000] border border-[#EF4444]/40 hc:border-2 hc:border-[#FF6B6B]">
            <p className="text-[11px] font-bold uppercase text-[#991B1B] dark:text-[#FCA5A5] hc:text-[#FF6B6B]">
              Red Warning
            </p>
            <p className="text-sm font-extrabold text-[#7F1D1D] dark:text-[#FEE2E2] hc:text-[#FFFFFF] mt-0.5">
              After {formatInterval(warningAfterValue, warningAfterUnit)}
            </p>
          </div>
        </div>
      </section>

      {/* Recent Health App Launches */}
      <section className="p-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] space-y-3">
        <h3 className="text-base font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF]">
          Recent Check-Ins
        </h3>
        {checkIns.length === 0 ? (
          <p className="text-sm text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A]">
            Your recent Health App check-ins will appear here.
          </p>
        ) : (
          <div className="divide-y divide-[#ECE9E2] dark:divide-[#2B3442] hc:divide-[#FFFFFF]">
            {checkIns.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2"
              >
                <span className="text-sm font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] truncate">
                  Opened {item.appName}
                </span>
                <span className="font-mono-tabular text-xs font-semibold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A] shrink-0">
                  {item.timeLabel}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Calm Shortcut to SOS if not feeling well */}
      <button
        type="button"
        onClick={() => {
          onActivity();
          onOpenSOS();
        }}
        className="w-full min-h-[50px] px-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border-2 border-[#B91C1C] dark:border-[#EF4444] hc:border-[#FF6B6B] text-[#B91C1C] dark:text-[#FCA5A5] hc:text-[#FF6B6B] font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
      >
        <ShieldAlert className="w-5 h-5 shrink-0" />
        <span>Not feeling well? Open SOS Emergency</span>
      </button>
    </div>
  );
}
