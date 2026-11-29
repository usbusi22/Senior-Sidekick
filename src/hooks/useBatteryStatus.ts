import { useEffect, useState } from "react";
import type { BatteryAlertSeverity, BatteryStatus } from "../types";

export const BATTERY_ALERT_THRESHOLD = 25;
export const BATTERY_WARNING_THRESHOLD = 15;

interface BatteryManagerLike extends EventTarget {
  level: number;
  charging: boolean;
  addEventListener(type: "levelchange" | "chargingchange", listener: () => void): void;
  removeEventListener(type: "levelchange" | "chargingchange", listener: () => void): void;
}

interface NavigatorWithBattery extends Navigator {
  getBattery?: () => Promise<BatteryManagerLike>;
}

function deriveStatus(level: number, charging: boolean): BatteryStatus {
  const percentage = Math.max(0, Math.min(100, Math.round(level * 100)));
  let statusLabel: BatteryStatus["statusLabel"] = "Good";
  let severity: BatteryAlertSeverity = "none";

  if (charging) {
    statusLabel = "Charging";
  } else if (percentage <= BATTERY_WARNING_THRESHOLD) {
    statusLabel = "Charge Battery";
    severity = "warning";
  } else if (percentage <= BATTERY_ALERT_THRESHOLD) {
    statusLabel = "Low Battery";
    severity = "alert";
  } else if (percentage >= 95) {
    statusLabel = "Full";
  }

  return { percentage, charging, severity, statusLabel };
}

export function useBatteryStatus(): BatteryStatus {
  const [battery, setBattery] = useState<BatteryStatus>(() =>
    deriveStatus(0.86, false)
  );

  useEffect(() => {
    let mounted = true;
    let manager: BatteryManagerLike | null = null;

    const handleChange = () => {
      if (!mounted || !manager) return;
      setBattery(deriveStatus(manager.level, manager.charging));
    };

    const nav = navigator as NavigatorWithBattery;
    if (typeof nav.getBattery === "function") {
      nav
        .getBattery()
        .then((bm) => {
          if (!mounted) return;
          manager = bm;
          setBattery(deriveStatus(bm.level, bm.charging));
          bm.addEventListener("levelchange", handleChange);
          bm.addEventListener("chargingchange", handleChange);
        })
        .catch(() => {
          // Keep default fallback when Battery Status API is restricted
        });
    }

    return () => {
      mounted = false;
      if (manager) {
        manager.removeEventListener("levelchange", handleChange);
        manager.removeEventListener("chargingchange", handleChange);
      }
    };
  }, []);

  return battery;
}
