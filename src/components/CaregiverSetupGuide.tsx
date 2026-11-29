import { useEffect, useState } from "react";
import { Check, Printer } from "lucide-react";

const CHECKLIST_STORAGE_KEY = "sidekick_caregiver_checklist_v1";

interface SetupStep {
  id: string;
  title: string;
  detail: string;
  path: string;
}

const SETUP_STEPS: SetupStep[] = [
  {
    id: "default-home",
    title: "1. Set as Default Home Screen",
    detail:
      "Make Senior Sidekick open automatically whenever the phone unlocks or the Home button is pressed.",
    path: "Android Settings → Apps → Default apps → Home app",
  },
  {
    id: "accessibility",
    title: "2. Turn On Auto-Return Timer Permission",
    detail:
      "Allows the launcher to detect idle time inside open apps (like Calendar, Email, or Messages) and return to the Home screen.",
    path: "Android Settings → Accessibility → Installed apps → Senior Sidekick",
  },
  {
    id: "verify-apps",
    title: "3. Confirm or Customize the 9 Main Menu Apps",
    detail:
      "Each of the 9 main menu buttons (Phone, Text, Email, Calendar, Web, News, Maps, Notes, and Calculator) uses sensible defaults and can be assigned to any app in Caregiver Controls.",
    path: "Caregiver Setup → Controls → Launch Apps & Per-Button Timeouts",
  },
  {
    id: "comfort-test",
    title: "4. Set Per-Button Timeouts & Contrast, Then Test",
    detail:
      "Set each launch button's return-to-Home delay (SOS stays open with no timeout), pick Text Size and Contrast, then open an app and wait to verify auto-return.",
    path: "Caregiver Setup → Controls",
  },
  {
    id: "carrier-alerts",
    title: "5. Verify Carrier & Wireless Emergency Alerts",
    detail:
      "Earthquake, AMBER, and extreme-threat alerts are delivered directly by the mobile carrier and Android system. Confirm Wireless Emergency Alerts and Earthquake Alerts are turned on so they always interrupt safely over the Home screen.",
    path: "Android Settings → Safety & emergency → Wireless emergency alerts (or Notifications → Advanced settings on Samsung)",
  },
];

const DEVICE_MAPPING: Array<{
  slot: string;
  pixel: string;
  samsung: string;
}> = [
  {
    slot: "AI Assistant",
    pixel: "Google Gemini (built-in)",
    samsung: "Google Gemini or Bixby (set under Digital assistant)",
  },
  {
    slot: "Phone",
    pixel: "Phone by Google (built-in)",
    samsung: "Samsung Phone, or install Phone by Google as default",
  },
  {
    slot: "Text",
    pixel: "Google Messages (built-in)",
    samsung: "Google Messages (default on newer Galaxy models)",
  },
  {
    slot: "Email",
    pixel: "Gmail (built-in)",
    samsung: "Gmail or Samsung Email (assign in setup)",
  },
  {
    slot: "Notes",
    pixel: "Google Keep (assign in setup)",
    samsung: "Samsung Notes or install Google Keep",
  },
  {
    slot: "Calendar",
    pixel: "Google Calendar (assign in setup)",
    samsung: "Samsung Calendar or install Google Calendar",
  },
  {
    slot: "Web, News, Maps, Notes & Calculator (Right 1/3 Tools)",
    pixel: "Chrome, Google News (or assign any News app in Controls), Google Maps, Google Keep, and Calculator",
    samsung: "Samsung Internet/Chrome, Samsung News or Google News, Google Maps, Samsung Notes, and Calculator",
  },
  {
    slot: "SOS (2/3 Emergency Button)",
    pixel: "Built-in Safeguarded SOS (calls Primary Contact or Hold for 911)",
    samsung: "Built-in Safeguarded SOS (calls Primary Contact or Hold for 911)",
  },
  {
    slot: "Weather (Row 7 Card)",
    pixel: "Pixel Weather / At a Glance (clears bottom area for software nav buttons)",
    samsung: "Samsung Weather or Google Weather (clears bottom area for software nav buttons)",
  },
  {
    slot: "Health App (Optional, Home Header)",
    pixel: "Hidden by default until assigned (e.g. Google Fit, Fitbit, or Omron Connect)",
    samsung: "Hidden by default until assigned (e.g. Samsung Health or Omron Connect)",
  },
];

export function CaregiverSetupGuide() {
  const [completed, setCompleted] = useState<Record<string, boolean>>(() => {
    try {
      const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(
        CHECKLIST_STORAGE_KEY,
        JSON.stringify(completed)
      );
    } catch {
      // Ignore storage errors
    }
  }, [completed]);

  const toggleStep = (id: string) => {
    setCompleted((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = SETUP_STEPS.filter((s) => completed[s.id]).length;

  return (
    <div className="space-y-5">
      {/* Guided First-Time Setup Checklist */}
      <section className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#171D27] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#242C38] hc:border-2 hc:border-[#FFFFFF] space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold">First-Time Caregiver Checklist</h3>
            <p className="text-xs font-mono-tabular font-semibold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A] mt-0.5">
              {completedCount} of {SETUP_STEPS.length} steps complete
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[40px] px-3.5 rounded-xl bg-[#F7F6F2] dark:bg-[#1E2633] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FACC15] hc:text-[#FACC15] text-sm font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Printer className="w-4 h-4" />
            <span>Print Guide</span>
          </button>
        </div>

        <div className="divide-y divide-[#ECE9E2] dark:divide-[#242C38] hc:divide-[#FFFFFF]">
          {SETUP_STEPS.map((step) => {
            const done = Boolean(completed[step.id]);
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => toggleStep(step.id)}
                className="w-full py-3.5 first:pt-1 last:pb-1 flex items-start gap-3 text-left group"
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 w-6 h-6 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                    done
                      ? "bg-[#15803D] hc:bg-[#4ADE80] border-[#15803D] hc:border-[#4ADE80] text-white hc:text-[#000000]"
                      : "bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] border-[#94A3B8] hc:border-2 hc:border-[#FFFFFF]"
                  }`}
                >
                  {done && <Check className="w-4 h-4" strokeWidth={3} />}
                </span>

                <div className="min-w-0 space-y-1">
                  <p
                    className={`text-sm font-bold leading-snug ${
                      done
                        ? "line-through text-[#64748B] dark:text-[#94A3B8] hc:text-[#A3A3A3]"
                        : "text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF]"
                    }`}
                  >
                    {step.title}
                  </p>
                  <p className="text-sm text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A] leading-relaxed">
                    {step.detail}
                  </p>
                  <p className="text-xs font-mono-tabular font-semibold text-[#1D4ED8] dark:text-[#93C5FD] hc:text-[#38BDF8]">
                    {step.path}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Pixel vs Samsung Defaults Reference */}
      <section className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#171D27] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#242C38] hc:border-2 hc:border-[#FFFFFF] space-y-3">
        <div>
          <h3 className="text-base font-bold">
            Pixel &amp; Samsung App Defaults
          </h3>
          <p className="text-xs text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A] mt-0.5">
            Phone, Text, and AI Assistant follow Android system defaults; Notes
            and Calendar are assigned once in Setup.
          </p>
        </div>

        <div className="divide-y divide-[#ECE9E2] dark:divide-[#242C38] hc:divide-[#FFFFFF]">
          {DEVICE_MAPPING.map((row) => (
            <div key={row.slot} className="py-2.5 space-y-1">
              <p className="text-sm font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF]">
                {row.slot}
              </p>
              <p className="text-xs text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A]">
                <span className="font-bold text-[#141923] dark:text-[#E2E8F0] hc:text-[#FFFFFF]">
                  Pixel:
                </span>{" "}
                {row.pixel}
              </p>
              <p className="text-xs text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A]">
                <span className="font-bold text-[#141923] dark:text-[#E2E8F0] hc:text-[#FFFFFF]">
                  Samsung:
                </span>{" "}
                {row.samsung}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Caregiver Access & Maintenance */}
      <section className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#171D27] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#242C38] hc:border-2 hc:border-[#FFFFFF] space-y-2.5">
        <h3 className="text-base font-bold">
          Entering &amp; Maintaining Caregiver Setup
        </h3>
        <p className="text-sm text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A] leading-relaxed">
          To keep the Home screen free of distracting buttons, Caregiver Setup
          is hidden from everyday taps. Press and hold the{" "}
          <span className="font-bold text-[#141923] dark:text-white hc:text-[#FFFFFF]">
            clock at the top of the Home screen for 3 seconds
          </span>{" "}
          to open Setup at any time.
        </p>
        <p className="text-sm text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A] leading-relaxed">
          When installing system updates or adjusting Android settings, tap{" "}
          <span className="font-bold text-[#141923] dark:text-white hc:text-[#FFFFFF]">
            Pause Timer
          </span>{" "}
          in Controls so the phone stays in Settings until you are finished.
        </p>
        <p className="text-sm text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A] leading-relaxed">
          <span className="font-bold text-[#141923] dark:text-white hc:text-[#FFFFFF]">
            Carrier &amp; Earthquake Alerts:
          </span>{" "}
          Senior Sidekick handles local weather alerts, low battery, and
          time-based Health App reminders, while urgent carrier broadcasts (such
          as earthquake or regional emergency alerts from T-Mobile, AT&amp;T, or
          Verizon) are managed by the phone&apos;s built-in Wireless Emergency
          Alerts—double-check those remain enabled in your carrier and Android
          Safety settings.
        </p>
        <p className="text-sm text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A] leading-relaxed">
          <span className="font-bold text-[#141923] dark:text-white hc:text-[#FFFFFF]">
            Sleep Mode &amp; Quiet Hours:
          </span>{" "}
          Each read-aloud warning has its own Sleep Mode schedule (default 9:00
          PM – 5:00 AM) in Controls so voice reminders stay quiet overnight
          while visual flashing remains active. In an Android native build,
          these can also mirror Android&apos;s system Bedtime / Do Not Disturb
          schedule.
        </p>
      </section>

      {/* Open Source License Notice */}
      <section className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#171D27] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#242C38] hc:border-2 hc:border-[#FFFFFF] space-y-1.5">
        <h3 className="text-base font-bold">
          Open Source License · GNU GPLv3
        </h3>
        <p className="text-sm text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A] leading-relaxed">
          Senior Sidekick is free, open-source copyleft software released under
          the{" "}
          <span className="font-bold text-[#141923] dark:text-white hc:text-[#FFFFFF]">
            GNU General Public License v3.0 (GPL-3.0-or-later)
          </span>
          . Caregivers, families, and developers are free to inspect, customize,
          and share improvements under the same copyleft terms.
        </p>
      </section>
    </div>
  );
}
