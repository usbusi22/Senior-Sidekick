/**
 * Senior Sidekick
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type {
  AppScreen,
  AssistantMessage,
  CalendarEvent,
  Contact,
  EmailMessage,
  HealthAlertSeverity,
  HealthCheckIn,
  HealthIntervalUnit,
  HealthStatus,
  LaunchableMenuId,
  NoteItem,
  SidekickSettings,
  TextThread,
  TimeoutAppId,
} from "./types";
import {
  createDefaultEvents,
  DEFAULT_APP_TIMEOUTS,
  DEFAULT_ASSIGNED_APPS,
  DEFAULT_CONTACTS,
  DEFAULT_EMAILS,
  DEFAULT_NOTES,
  DEFAULT_SETTINGS,
  DEFAULT_THREADS,
} from "./data/defaults";
import { HomeScreen } from "./components/HomeScreen";
import { AppHeader } from "./components/AppHeader";
import { AssistantApp } from "./components/apps/AssistantApp";
import { PhoneApp } from "./components/apps/PhoneApp";
import { TextApp } from "./components/apps/TextApp";
import { EmailApp } from "./components/apps/EmailApp";
import { NotesApp } from "./components/apps/NotesApp";
import { CalendarApp } from "./components/apps/CalendarApp";
import { SOSApp } from "./components/apps/SOSApp";
import { WebApp } from "./components/apps/WebApp";
import { MapsApp } from "./components/apps/MapsApp";
import { CalculatorApp } from "./components/apps/CalculatorApp";
import { NewsApp } from "./components/apps/NewsApp";
import { WeatherApp } from "./components/apps/WeatherApp";
import { HealthApp } from "./components/apps/HealthApp";
import { CaregiverPanel } from "./components/CaregiverPanel";
import { isInSleepWindow, speakText, stopSpeaking } from "./utils/speech";
import { useWeather } from "./hooks/useWeather";
import { useBatteryStatus } from "./hooks/useBatteryStatus";

const STORAGE_KEYS = {
  settings: "senior_sidekick_settings_v2",
  contacts: "sidekick_home_contacts_v1",
  threads: "sidekick_home_threads_v1",
  emails: "sidekick_home_emails_v1",
  notes: "sidekick_home_notes_v1",
  events: "sidekick_home_events_v1",
  healthCheckIns: "senior_sidekick_health_checkins_v1",
} as const;

function toThresholdMinutes(value: number, unit: HealthIntervalUnit): number {
  const safeVal = Math.max(1, Number.isFinite(value) ? value : 1);
  return unit === "hours" ? safeVal * 60 : safeVal;
}

function formatElapsedCompact(elapsedMinutes: number): string {
  if (elapsedMinutes < 1) return "Just now";
  if (elapsedMinutes < 60) return `${Math.floor(elapsedMinutes)}m ago`;
  const hours = Math.floor(elapsedMinutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const APP_TITLES: Record<Exclude<AppScreen, "home">, string> = {
  assistant: "AI Assistant",
  phone: "Phone",
  text: "Text",
  email: "Email",
  notes: "Notes",
  calendar: "Calendar",
  sos: "SOS Emergency",
  web: "Web",
  maps: "Maps",
  calculator: "Calculator",
  news: "News",
  weather: "Weather",
  health: "Health App",
};

const LAUNCHABLE_MENU_IDS = new Set<string>([
  "phone",
  "text",
  "email",
  "calendar",
  "web",
  "news",
  "maps",
  "notes",
  "calculator",
]);

function getScreenTimeoutSeconds(
  screen: AppScreen,
  settings: SidekickSettings
): number {
  if (screen === "home" || screen === "sos") {
    return 0;
  }
  const id = screen as TimeoutAppId;
  const configured = settings.appTimeouts[id];
  return typeof configured === "number" && configured >= 5
    ? configured
    : DEFAULT_APP_TIMEOUTS[id];
}

function getAssignedAppSubtitle(
  screen: Exclude<AppScreen, "home">,
  settings: SidekickSettings
): string | undefined {
  if (LAUNCHABLE_MENU_IDS.has(screen)) {
    const id = screen as LaunchableMenuId;
    return settings.assignedApps[id]?.trim() || DEFAULT_ASSIGNED_APPS[id];
  }
  if (screen === "health" && settings.healthAppName.trim()) {
    return settings.healthAppName.trim();
  }
  return undefined;
}

export default function App() {
  const [settings, setSettings] = useState<SidekickSettings>(() => {
    const stored = loadStored<
      Partial<SidekickSettings> & { timeoutSeconds?: number }
    >(STORAGE_KEYS.settings, {});
    const legacyBase =
      typeof stored.timeoutSeconds === "number" && stored.timeoutSeconds >= 5
        ? stored.timeoutSeconds
        : 45;
    const baseTimeouts: Record<TimeoutAppId, number> = {
      assistant: legacyBase,
      phone: legacyBase,
      text: legacyBase,
      email: legacyBase,
      calendar: legacyBase,
      web: legacyBase,
      news: legacyBase,
      maps: legacyBase,
      notes: legacyBase,
      calculator: legacyBase,
      weather: legacyBase,
      health: legacyBase,
    };
    return {
      ...DEFAULT_SETTINGS,
      ...stored,
      weatherSleepMode: {
        ...DEFAULT_SETTINGS.weatherSleepMode,
        ...(stored.weatherSleepMode ?? {}),
      },
      batterySleepMode: {
        ...DEFAULT_SETTINGS.batterySleepMode,
        ...(stored.batterySleepMode ?? {}),
      },
      healthSleepMode: {
        ...DEFAULT_SETTINGS.healthSleepMode,
        ...(stored.healthSleepMode ?? {}),
      },
      assignedApps: {
        ...DEFAULT_ASSIGNED_APPS,
        ...(stored.newsAppName ? { news: stored.newsAppName } : {}),
        ...(stored.assignedApps ?? {}),
      },
      appTimeouts: {
        ...baseTimeouts,
        ...(stored.appTimeouts ?? {}),
      },
      emergencyInfo: {
        ...DEFAULT_SETTINGS.emergencyInfo,
        ...(stored.emergencyInfo ?? {}),
      },
    };
  });
  const [contacts, setContacts] = useState<Contact[]>(() =>
    loadStored<Contact[]>(STORAGE_KEYS.contacts, DEFAULT_CONTACTS)
  );
  const [threads, setThreads] = useState<TextThread[]>(() =>
    loadStored<TextThread[]>(STORAGE_KEYS.threads, DEFAULT_THREADS)
  );
  const [emails, setEmails] = useState<EmailMessage[]>(() =>
    loadStored<EmailMessage[]>(STORAGE_KEYS.emails, DEFAULT_EMAILS)
  );
  const [notes, setNotes] = useState<NoteItem[]>(() =>
    loadStored<NoteItem[]>(STORAGE_KEYS.notes, DEFAULT_NOTES)
  );
  const [events, setEvents] = useState<CalendarEvent[]>(() =>
    loadStored<CalendarEvent[]>(STORAGE_KEYS.events, createDefaultEvents())
  );
  const [assistantMessages, setAssistantMessages] = useState<
    AssistantMessage[]
  >([]);

  const [activeScreen, setActiveScreen] = useState<AppScreen>("home");
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [manualTimerPaused, setManualTimerPaused] = useState(false);
  const [inActivePhoneCall, setInActivePhoneCall] = useState(false);
  const [inActiveEmergency, setInActiveEmergency] = useState(false);
  const [autoReturnedNotice, setAutoReturnedNotice] = useState(false);
  const [mobileSetupOpen, setMobileSetupOpen] = useState(false);
  const [caregiverTab, setCaregiverTab] = useState<"controls" | "guide">(
    "controls"
  );
  const [now, setNow] = useState<Date>(() => new Date());
  const { weather, error: weatherError } = useWeather(settings.weatherCity);
  const liveBattery = useBatteryStatus();
  const [healthCheckIns, setHealthCheckIns] = useState<HealthCheckIn[]>(() =>
    loadStored<HealthCheckIn[]>(STORAGE_KEYS.healthCheckIns, [])
  );
  const [acknowledgedAlertId, setAcknowledgedAlertId] = useState<string | null>(
    null
  );
  const [batteryWarningAcknowledged, setBatteryWarningAcknowledged] =
    useState(false);
  const [healthWarningAcknowledged, setHealthWarningAcknowledged] =
    useState(false);

  const recordHealthAppUsed = useCallback(
    (appNameOverride?: string) => {
      const usedAt = Date.now();
      const label = new Date(usedAt).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      });
      const entry: HealthCheckIn = {
        id: `hc-${usedAt}`,
        appName:
          (appNameOverride ?? settings.healthAppName).trim() || "Health App",
        timestampMs: usedAt,
        timeLabel: label,
      };
      setHealthCheckIns((prev) => [entry, ...prev].slice(0, 10));
      setHealthWarningAcknowledged(false);
      stopSpeaking();
    },
    [settings.healthAppName]
  );

  const effectiveHealth: HealthStatus = useMemo(() => {
    const displayApp = settings.healthAppName.trim() || "Health App";
    const lastUsedMs = healthCheckIns[0]?.timestampMs ?? null;
    const elapsedMinutes =
      lastUsedMs !== null ? Math.max(0, (now.getTime() - lastUsedMs) / 60000) : 0;
    const elapsedLabel =
      lastUsedMs !== null ? formatElapsedCompact(elapsedMinutes) : "Just set up";

    if (settings.healthAlertOverride === "warning") {
      return {
        appName: displayApp,
        severity: "warning",
        statusLabel: "Overdue",
        elapsedLabel,
        lastUsedMs,
        elapsedMinutes,
      };
    }

    if (settings.healthAlertOverride === "alert") {
      return {
        appName: displayApp,
        severity: "alert",
        statusLabel: "Check in",
        elapsedLabel,
        lastUsedMs,
        elapsedMinutes,
      };
    }

    const alertMins = toThresholdMinutes(
      settings.healthAlertAfterValue,
      settings.healthAlertAfterUnit
    );
    const warningMins = toThresholdMinutes(
      settings.healthWarningAfterValue,
      settings.healthWarningAfterUnit
    );

    let severity: HealthAlertSeverity = "none";
    let statusLabel = elapsedLabel;

    if (lastUsedMs !== null && elapsedMinutes >= warningMins) {
      severity = "warning";
      statusLabel = "Overdue";
    } else if (lastUsedMs !== null && elapsedMinutes >= alertMins) {
      severity = "alert";
      statusLabel = "Check in";
    }

    return {
      appName: displayApp,
      severity,
      statusLabel,
      elapsedLabel,
      lastUsedMs,
      elapsedMinutes,
    };
  }, [
    settings.healthAppName,
    settings.healthAlertOverride,
    settings.healthAlertAfterValue,
    settings.healthAlertAfterUnit,
    settings.healthWarningAfterValue,
    settings.healthWarningAfterUnit,
    healthCheckIns,
    now,
  ]);

  // Reset health warning acknowledgement if status leaves warning state
  useEffect(() => {
    if (effectiveHealth.severity !== "warning") {
      setHealthWarningAcknowledged(false);
    }
  }, [effectiveHealth.severity]);

  const isHealthInSleep = isInSleepWindow(now, settings.healthSleepMode);
  const isBatteryInSleep = isInSleepWindow(now, settings.batterySleepMode);
  const isWeatherInSleep = isInSleepWindow(now, settings.weatherSleepMode);

  // Calm periodic voice announcement when Health App has not been used past Warning threshold (every 5 min until opened)
  useEffect(() => {
    if (
      !settings.showHealthBox ||
      !settings.announceHealthWarning ||
      isHealthInSleep ||
      effectiveHealth.severity !== "warning" ||
      healthWarningAcknowledged
    ) {
      return;
    }

    const appLabel = settings.healthAppName.trim() || "Health App";
    const announce = () => {
      if (isInSleepWindow(new Date(), settings.healthSleepMode)) return;
      speakText(
        `Health App reminder. Time to open ${appLabel}. Tap the red Health App button at the top of the screen.`
      );
    };

    announce();
    const repeatInterval = window.setInterval(announce, 5 * 60 * 1000);
    return () => {
      window.clearInterval(repeatInterval);
    };
  }, [
    settings.showHealthBox,
    settings.announceHealthWarning,
    settings.healthAppName,
    settings.healthSleepMode,
    isHealthInSleep,
    effectiveHealth.severity,
    healthWarningAcknowledged,
  ]);

  const effectiveBattery = useMemo(() => {
    if (settings.batteryAlertOverride === "alert") {
      return {
        percentage: 20,
        charging: false,
        severity: "alert" as const,
        statusLabel: "Low Battery" as const,
      };
    }
    if (settings.batteryAlertOverride === "warning") {
      return {
        percentage: 10,
        charging: false,
        severity: "warning" as const,
        statusLabel: "Charge Battery" as const,
      };
    }
    return liveBattery;
  }, [liveBattery, settings.batteryAlertOverride]);

  // Reset battery warning acknowledgement whenever battery leaves warning state (e.g. plugged in)
  useEffect(() => {
    if (effectiveBattery.severity !== "warning" || effectiveBattery.charging) {
      setBatteryWarningAcknowledged(false);
    }
  }, [effectiveBattery.severity, effectiveBattery.charging]);

  // Calm periodic voice announcement for Battery Warning ("Charge Battery", every 5 min until plugged in or tapped)
  useEffect(() => {
    if (
      !settings.announceBatteryWarning ||
      isBatteryInSleep ||
      effectiveBattery.charging ||
      effectiveBattery.severity !== "warning" ||
      batteryWarningAcknowledged
    ) {
      return;
    }

    const announce = () => {
      if (isInSleepWindow(new Date(), settings.batterySleepMode)) return;
      speakText(
        `Charge battery. Battery is at ${effectiveBattery.percentage} percent. Please plug in your charger.`
      );
    };

    announce();
    const repeatInterval = window.setInterval(announce, 5 * 60 * 1000);
    return () => {
      window.clearInterval(repeatInterval);
    };
  }, [
    settings.announceBatteryWarning,
    settings.batterySleepMode,
    isBatteryInSleep,
    effectiveBattery.charging,
    effectiveBattery.severity,
    effectiveBattery.percentage,
    batteryWarningAcknowledged,
  ]);

  const effectiveWeather = useMemo(() => {
    if (settings.weatherAlertOverride === "alert") {
      return {
        ...weather,
        alert: {
          id: "preview-alert",
          severity: "alert" as const,
          title: "Wind & Rain Advisory",
          summary:
            "Gusty winds and passing rain showers expected this afternoon. Bring a raincoat and take extra care outdoors.",
        },
      };
    }
    if (settings.weatherAlertOverride === "warning") {
      return {
        ...weather,
        alert: {
          id: "preview-warning",
          severity: "warning" as const,
          title: "Severe Storm Warning",
          summary:
            "Heavy rain and strong winds in your area until 6:00 PM. Please stay safely indoors and away from windows.",
        },
      };
    }
    return weather;
  }, [weather, settings.weatherAlertOverride]);

  // Calm periodic voice announcement for active Weather Warnings (every 5 min until viewed)
  useEffect(() => {
    const activeAlert = effectiveWeather.alert;
    if (
      !settings.showWeatherBar ||
      !settings.announceWeatherWarning ||
      isWeatherInSleep ||
      !activeAlert ||
      activeAlert.severity !== "warning" ||
      acknowledgedAlertId === activeAlert.id
    ) {
      return;
    }

    const announce = () => {
      if (isInSleepWindow(new Date(), settings.weatherSleepMode)) return;
      speakText(
        `Weather warning. ${activeAlert.title}. Tap the red weather bar for details.`
      );
    };

    announce();
    const repeatInterval = window.setInterval(announce, 5 * 60 * 1000);
    return () => {
      window.clearInterval(repeatInterval);
    };
  }, [
    effectiveWeather.alert,
    settings.showWeatherBar,
    settings.announceWeatherWarning,
    settings.weatherSleepMode,
    isWeatherInSleep,
    acknowledgedAlertId,
  ]);

  // Sync theme classes cleanly on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", settings.theme === "dark");
    root.classList.toggle("high-contrast", settings.theme === "high-contrast");
  }, [settings.theme]);

  // Persist user data to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.contacts, JSON.stringify(contacts));
    } catch {
      // Ignore
    }
  }, [contacts]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.threads, JSON.stringify(threads));
    } catch {
      // Ignore
    }
  }, [threads]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.emails, JSON.stringify(emails));
    } catch {
      // Ignore
    }
  }, [emails]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(notes));
    } catch {
      // Ignore
    }
  }, [notes]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.events, JSON.stringify(events));
    } catch {
      // Ignore
    }
  }, [events]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.healthCheckIns,
        JSON.stringify(healthCheckIns)
      );
    } catch {
      // Ignore
    }
  }, [healthCheckIns]);

  // Live clock tick (updates date/time)
  useEffect(() => {
    const clockInterval = window.setInterval(() => {
      setNow(new Date());
    }, 10000);
    return () => window.clearInterval(clockInterval);
  }, []);

  const activeScreenTimeout = useMemo(
    () => getScreenTimeoutSeconds(activeScreen, settings),
    [activeScreen, settings]
  );

  const resetInactivityTimer = useCallback(() => {
    setRemainingSeconds(activeScreenTimeout);
  }, [activeScreenTimeout]);

  const returnToHome = useCallback((wasAutomatic: boolean) => {
    stopSpeaking();
    setInActivePhoneCall(false);
    setInActiveEmergency(false);
    setActiveScreen("home");
    setRemainingSeconds(0);
    if (wasAutomatic) {
      setAutoReturnedNotice(true);
    }
  }, []);

  const handleLogFamilyAlert = useCallback(
    (recipientIds: string[], alertText: string) => {
      const timeLabel = new Date().toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      });
      setThreads((prev) => {
        const next = [...prev];
        for (const id of recipientIds) {
          const msg = {
            id: `sos-${id}-${Date.now()}`,
            sender: "me" as const,
            text: alertText,
            time: timeLabel,
          };
          const idx = next.findIndex((t) => t.contactId === id);
          if (idx >= 0) {
            next[idx] = {
              ...next[idx],
              messages: [...next[idx].messages, msg],
            };
          } else {
            next.unshift({ contactId: id, unread: false, messages: [msg] });
          }
        }
        return next;
      });
    },
    []
  );

  // Auto-dismiss the gentle "Returned to Home" banner after 7 seconds
  useEffect(() => {
    if (!autoReturnedNotice) return;
    const timeout = window.setTimeout(() => {
      setAutoReturnedNotice(false);
    }, 7000);
    return () => window.clearTimeout(timeout);
  }, [autoReturnedNotice]);

  // Update countdown whenever active screen or its configured timeout changes
  useEffect(() => {
    setRemainingSeconds(activeScreenTimeout);
  }, [activeScreenTimeout]);

  const isTimerPaused =
    manualTimerPaused ||
    inActivePhoneCall ||
    inActiveEmergency ||
    activeScreen === "sos";

  // Core Auto-Return-to-Home Inactivity Countdown (runs for every launch button except SOS)
  useEffect(() => {
    if (
      activeScreen === "home" ||
      activeScreen === "sos" ||
      activeScreenTimeout <= 0 ||
      isTimerPaused
    ) {
      return;
    }

    const tick = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          returnToHome(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(tick);
  }, [activeScreen, activeScreenTimeout, isTimerPaused, returnToHome]);

  const handleOpenApp = (app: Exclude<AppScreen, "home">) => {
    setAutoReturnedNotice(false);
    if (app === "weather" && effectiveWeather.alert) {
      setAcknowledgedAlertId(effectiveWeather.alert.id);
    }
    if (app === "health") {
      recordHealthAppUsed();
      if (settings.healthAlertOverride !== "live") {
        setSettings((prev) => ({ ...prev, healthAlertOverride: "live" }));
      }
      setHealthWarningAcknowledged(true);
    }
    setActiveScreen(app);
    setRemainingSeconds(getScreenTimeoutSeconds(app, settings));
  };

  const handleAcknowledgeBatteryWarning = useCallback(() => {
    stopSpeaking();
    setBatteryWarningAcknowledged(true);
  }, []);

  const handleUpdateSettings = (partial: Partial<SidekickSettings>) => {
    if (partial.weatherAlertOverride !== undefined) {
      setAcknowledgedAlertId(null);
      if (partial.weatherAlertOverride !== "warning") {
        stopSpeaking();
      }
    }
    if (partial.announceWeatherWarning === false) {
      stopSpeaking();
    }
    if (partial.batteryAlertOverride !== undefined) {
      setBatteryWarningAcknowledged(false);
      if (partial.batteryAlertOverride !== "warning") {
        stopSpeaking();
      }
    }
    if (partial.announceBatteryWarning === false) {
      stopSpeaking();
    }
    if (partial.healthAlertOverride !== undefined) {
      setHealthWarningAcknowledged(false);
      if (partial.healthAlertOverride !== "warning") {
        stopSpeaking();
      }
    }
    if (partial.showHealthBox === true && healthCheckIns.length === 0) {
      recordHealthAppUsed(partial.healthAppName ?? settings.healthAppName);
    }
    if (partial.announceHealthWarning === false || partial.showHealthBox === false) {
      stopSpeaking();
    }
    setSettings((prev) => ({ ...prev, ...partial }));
  };

  const handleAddContact = (contact: Contact) => {
    setContacts((prev) => [contact, ...prev]);
  };

  const handleResetDefaults = () => {
    stopSpeaking();
    setSettings(DEFAULT_SETTINGS);
    setContacts(DEFAULT_CONTACTS);
    setThreads(DEFAULT_THREADS);
    setEmails(DEFAULT_EMAILS);
    setNotes(DEFAULT_NOTES);
    setEvents(createDefaultEvents());
    setAssistantMessages([]);
    setHealthCheckIns([]);
    setAcknowledgedAlertId(null);
    setBatteryWarningAcknowledged(false);
    setHealthWarningAcknowledged(false);
    setActiveScreen("home");
    setAutoReturnedNotice(false);
    setManualTimerPaused(false);
  };

  const handsetBody = (
    <div
      onPointerDown={() => {
        if (activeScreen !== "home") resetInactivityTimer();
      }}
      onKeyDown={() => {
        if (activeScreen !== "home") resetInactivityTimer();
      }}
      onWheel={() => {
        if (activeScreen !== "home") resetInactivityTimer();
      }}
      className="relative flex flex-col w-full h-full bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] overflow-hidden"
    >
      <AnimatePresence mode="wait" initial={false}>
        {activeScreen === "home" ? (
          <motion.div
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="flex flex-col h-full"
          >
            <HomeScreen
              now={now}
              battery={effectiveBattery}
              health={effectiveHealth}
              showHealthBox={settings.showHealthBox}
              contacts={contacts}
              threads={threads}
              emails={emails}
              notes={notes}
              events={events}
              weather={effectiveWeather}
              weatherUnit={settings.weatherUnit}
              showWeatherBar={settings.showWeatherBar}
              assignedApps={settings.assignedApps}
              textSize={settings.textSize}
              autoReturnedNotice={autoReturnedNotice}
              onDismissNotice={() => setAutoReturnedNotice(false)}
              onOpenApp={handleOpenApp}
              onAcknowledgeBatteryWarning={handleAcknowledgeBatteryWarning}
              onUnlockCaregiverSetup={() => {
                setMobileSetupOpen(true);
                setCaregiverTab("guide");
              }}
            />
          </motion.div>
        ) : (
          <motion.div
            key={activeScreen}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col h-full"
          >
            <AppHeader
              title={APP_TITLES[activeScreen]}
              subtitle={getAssignedAppSubtitle(activeScreen, settings)}
              battery={effectiveBattery}
              remainingSeconds={remainingSeconds}
              totalTimeoutSeconds={activeScreenTimeout}
              isPaused={isTimerPaused}
              pauseReason={
                inActiveEmergency
                  ? "SOS Active"
                  : activeScreen === "sos"
                  ? "No Timeout"
                  : inActivePhoneCall
                  ? "On Call"
                  : "Paused"
              }
              showReturnBanner={settings.showReturnBanner}
              onGoHome={() => returnToHome(false)}
              onStayHere={resetInactivityTimer}
              onAcknowledgeBatteryWarning={handleAcknowledgeBatteryWarning}
            />

            <div className="flex-1 min-h-0">
              {activeScreen === "assistant" && (
                <AssistantApp
                  messages={assistantMessages}
                  setMessages={setAssistantMessages}
                  notes={notes}
                  events={events}
                  contacts={contacts}
                  textSize={settings.textSize}
                  autoSpeak={settings.autoSpeakAssistant}
                  onActivity={resetInactivityTimer}
                />
              )}

              {activeScreen === "phone" && (
                <PhoneApp
                  contacts={contacts}
                  textSize={settings.textSize}
                  onActivity={resetInactivityTimer}
                  onCallStateChange={setInActivePhoneCall}
                />
              )}

              {activeScreen === "text" && (
                <TextApp
                  contacts={contacts}
                  threads={threads}
                  setThreads={setThreads}
                  textSize={settings.textSize}
                  onActivity={resetInactivityTimer}
                />
              )}

              {activeScreen === "email" && (
                <EmailApp
                  emails={emails}
                  setEmails={setEmails}
                  textSize={settings.textSize}
                  onActivity={resetInactivityTimer}
                />
              )}

              {activeScreen === "notes" && (
                <NotesApp
                  notes={notes}
                  setNotes={setNotes}
                  textSize={settings.textSize}
                  onActivity={resetInactivityTimer}
                />
              )}

              {activeScreen === "calendar" && (
                <CalendarApp
                  now={now}
                  events={events}
                  setEvents={setEvents}
                  textSize={settings.textSize}
                  onActivity={resetInactivityTimer}
                />
              )}

              {activeScreen === "sos" && (
                <SOSApp
                  contacts={contacts}
                  emergencyInfo={settings.emergencyInfo}
                  textSize={settings.textSize}
                  onActivity={resetInactivityTimer}
                  onEmergencyActiveChange={setInActiveEmergency}
                  onLogFamilyAlert={handleLogFamilyAlert}
                  onGoHome={() => returnToHome(false)}
                />
              )}

              {activeScreen === "web" && (
                <WebApp
                  assignedAppName={settings.assignedApps.web}
                  textSize={settings.textSize}
                  onActivity={resetInactivityTimer}
                />
              )}

              {activeScreen === "maps" && (
                <MapsApp
                  assignedAppName={settings.assignedApps.maps}
                  emergencyInfo={settings.emergencyInfo}
                  textSize={settings.textSize}
                  onActivity={resetInactivityTimer}
                />
              )}

              {activeScreen === "calculator" && (
                <CalculatorApp
                  textSize={settings.textSize}
                  onActivity={resetInactivityTimer}
                />
              )}

              {activeScreen === "news" && (
                <NewsApp
                  assignedAppName={settings.assignedApps.news}
                  textSize={settings.textSize}
                  onActivity={resetInactivityTimer}
                />
              )}

              {activeScreen === "weather" && (
                <WeatherApp
                  weather={effectiveWeather}
                  unit={settings.weatherUnit}
                  textSize={settings.textSize}
                  onActivity={resetInactivityTimer}
                />
              )}

              {activeScreen === "health" && (
                <HealthApp
                  health={effectiveHealth}
                  checkIns={healthCheckIns}
                  alertAfterValue={settings.healthAlertAfterValue}
                  alertAfterUnit={settings.healthAlertAfterUnit}
                  warningAfterValue={settings.healthWarningAfterValue}
                  warningAfterUnit={settings.healthWarningAfterUnit}
                  textSize={settings.textSize}
                  onLaunchHealthApp={() => {
                    recordHealthAppUsed();
                    if (settings.healthAlertOverride !== "live") {
                      setSettings((prev) => ({
                        ...prev,
                        healthAlertOverride: "live",
                      }));
                    }
                  }}
                  onOpenSOS={() => handleOpenApp("sos")}
                  onActivity={resetInactivityTimer}
                />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <div className="min-h-[100dvh] w-full bg-[#EFECE6] dark:bg-[#0D1117] hc:bg-[#000000] text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF]">
      {/* Mobile Full-Bleed Native Home Screen (< lg) */}
      <div className="lg:hidden h-[100dvh] w-full flex flex-col">
        {handsetBody}
      </div>

      {/* Mobile Caregiver Setup Drawer */}
      {mobileSetupOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Caregiver Setup"
          className="lg:hidden fixed inset-0 z-50 bg-black/50 hc:bg-black/85 backdrop-blur-xs flex items-end"
        >
          <div className="w-full max-h-[90dvh] overflow-y-auto rounded-t-3xl bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] p-5 pb-8 border-t border-[#D5DAE2] dark:border-[#242C38] hc:border-t-2 hc:border-[#FFFFFF]">
            <div className="w-10 h-1.5 rounded-full bg-[#CBD5E1] dark:bg-[#334155] hc:bg-[#FACC15] mx-auto mb-4" />
            <CaregiverPanel
              activeScreen={activeScreen}
              remainingSeconds={remainingSeconds}
              activeTimeoutSeconds={activeScreenTimeout}
              isTimerPaused={isTimerPaused}
              onTogglePauseTimer={() => setManualTimerPaused((p) => !p)}
              onForceReturnHome={() => {
                returnToHome(true);
                setMobileSetupOpen(false);
              }}
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              onAddContact={handleAddContact}
              onResetDefaults={handleResetDefaults}
              weatherError={weatherError}
              healthElapsedLabel={effectiveHealth.elapsedLabel}
              onResetHealthLastUsed={() => {
                recordHealthAppUsed();
                setSettings((prev) => ({
                  ...prev,
                  healthAlertOverride: "live",
                }));
              }}
              activeTab={caregiverTab}
              onChangeTab={setCaregiverTab}
              isMobileSheet
              onCloseMobileSheet={() => setMobileSetupOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Desktop Ergonomic Two-Column Studio View (lg+) */}
      <div className="hidden lg:grid max-w-6xl mx-auto px-8 py-8 min-h-screen grid-cols-[430px_1fr] gap-10 items-start">
        {/* Left: Live Mobile Phone Handset Display */}
        <div className="flex justify-center lg:sticky lg:top-8 print:hidden">
          <div className="w-[416px] h-[790px] max-h-[calc(100vh-4rem)] rounded-[36px] border-[7px] border-[#1E2530] dark:border-[#2E3848] hc:border-[4px] hc:border-[#FFFFFF] bg-[#1E2530] hc:bg-[#000000] shadow-[0_24px_64px_rgba(15,23,42,0.18)] hc:shadow-none overflow-hidden flex flex-col">
            {handsetBody}
          </div>
        </div>

        {/* Right: Caregiver Setup & Live Inactivity Controls */}
        <div className="py-2">
          <CaregiverPanel
            activeScreen={activeScreen}
            remainingSeconds={remainingSeconds}
            activeTimeoutSeconds={activeScreenTimeout}
            isTimerPaused={isTimerPaused}
            onTogglePauseTimer={() => setManualTimerPaused((p) => !p)}
            onForceReturnHome={() => returnToHome(true)}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onAddContact={handleAddContact}
            onResetDefaults={handleResetDefaults}
            weatherError={weatherError}
            healthElapsedLabel={effectiveHealth.elapsedLabel}
            onResetHealthLastUsed={() => {
              recordHealthAppUsed();
              setSettings((prev) => ({
                ...prev,
                healthAlertOverride: "live",
              }));
            }}
            activeTab={caregiverTab}
            onChangeTab={setCaregiverTab}
          />
        </div>
      </div>
    </div>
  );
}
