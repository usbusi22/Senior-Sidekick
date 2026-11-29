export type AppScreen =
  | "home"
  | "assistant"
  | "phone"
  | "text"
  | "email"
  | "notes"
  | "calendar"
  | "sos"
  | "web"
  | "maps"
  | "calculator"
  | "news"
  | "weather"
  | "health";

export type LaunchableMenuId =
  | "phone"
  | "text"
  | "email"
  | "calendar"
  | "web"
  | "news"
  | "maps"
  | "notes"
  | "calculator";

export type TimeoutAppId =
  | "assistant"
  | LaunchableMenuId
  | "weather"
  | "health";

export type WeatherIconType =
  | "sun"
  | "partly"
  | "cloud"
  | "rain"
  | "snow"
  | "fog"
  | "storm";

export interface WeatherDay {
  label: string;
  highF: number;
  lowF: number;
  condition: string;
  icon: WeatherIconType;
}

export type WeatherAlertSeverity = "none" | "alert" | "warning";

export interface WeatherAlert {
  id: string;
  severity: Exclude<WeatherAlertSeverity, "none">;
  title: string;
  summary: string;
}

export interface WeatherData {
  city: string;
  tempF: number;
  highF: number;
  lowF: number;
  condition: string;
  icon: WeatherIconType;
  tip: string;
  days: WeatherDay[];
  live: boolean;
  alert?: WeatherAlert | null;
}

export interface Contact {
  id: string;
  name: string;
  relation: string;
  phone: string;
  accentColor: string;
  initials: string;
}

export interface TextMessage {
  id: string;
  sender: "me" | "them";
  text: string;
  time: string;
}

export interface TextThread {
  contactId: string;
  unread: boolean;
  messages: TextMessage[];
}

export interface EmailReply {
  id: string;
  text: string;
  time: string;
}

export interface EmailMessage {
  id: string;
  fromName: string;
  fromAddress: string;
  subject: string;
  body: string;
  time: string;
  unread: boolean;
  replies?: EmailReply[];
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
  pinned?: boolean;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g. "2:00 PM"
  location?: string;
  notes?: string;
}

export interface AssistantMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  time: string;
}

export type BatteryAlertSeverity = "none" | "alert" | "warning";

export interface BatteryStatus {
  percentage: number;
  charging: boolean;
  severity: BatteryAlertSeverity;
  statusLabel: "Charging" | "Charge Battery" | "Low Battery" | "Good" | "Full";
}

export type HealthAlertSeverity = "none" | "alert" | "warning";
export type HealthIntervalUnit = "minutes" | "hours";

export interface HealthCheckIn {
  id: string;
  appName: string;
  timestampMs: number;
  timeLabel: string;
}

export interface HealthStatus {
  appName: string;
  severity: HealthAlertSeverity;
  statusLabel: string;
  elapsedLabel: string;
  lastUsedMs: number | null;
  elapsedMinutes: number;
}

export interface SleepModeConfig {
  enabled: boolean;
  start: string; // "HH:MM" 24-hour (default "21:00" = 9:00 PM)
  end: string; // "HH:MM" 24-hour (default "05:00" = 5:00 AM)
}

export interface EmergencyInfo {
  fullName: string;
  homeAddress: string;
  medicalNotes: string;
}

export interface SidekickSettings {
  textSize: "large" | "xlarge";
  theme: "light" | "dark" | "high-contrast";
  autoSpeakAssistant: boolean;
  showReturnBanner: boolean;
  showWeatherBar: boolean;
  weatherCity: string;
  weatherUnit: "F" | "C";
  announceWeatherWarning: boolean;
  weatherSleepMode: SleepModeConfig;
  weatherAlertOverride: "live" | "alert" | "warning";
  announceBatteryWarning: boolean;
  batterySleepMode: SleepModeConfig;
  batteryAlertOverride: "live" | "alert" | "warning";
  showHealthBox: boolean;
  healthAppName: string;
  healthAlertAfterValue: number;
  healthAlertAfterUnit: HealthIntervalUnit;
  healthWarningAfterValue: number;
  healthWarningAfterUnit: HealthIntervalUnit;
  announceHealthWarning: boolean;
  healthSleepMode: SleepModeConfig;
  healthAlertOverride: "live" | "alert" | "warning";
  assignedApps: Record<LaunchableMenuId, string>;
  appTimeouts: Record<TimeoutAppId, number>;
  newsAppName?: string;
  emergencyInfo: EmergencyInfo;
}
