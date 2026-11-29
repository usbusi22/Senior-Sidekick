import type {
  CalendarEvent,
  Contact,
  EmailMessage,
  LaunchableMenuId,
  NoteItem,
  SidekickSettings,
  TextThread,
  TimeoutAppId,
} from "../types";

export function formatLocalISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDays(base: Date, days: number): Date {
  const next = new Date(base);
  next.setDate(next.getDate() + days);
  return next;
}

export const DEFAULT_ASSIGNED_APPS: Record<LaunchableMenuId, string> = {
  phone: "Phone by Google",
  text: "Google Messages",
  email: "Gmail",
  calendar: "Google Calendar",
  web: "Chrome",
  news: "Google News",
  maps: "Google Maps",
  notes: "Google Keep",
  calculator: "Calculator",
};

export const DEFAULT_APP_TIMEOUTS: Record<TimeoutAppId, number> = {
  assistant: 45,
  phone: 45,
  text: 45,
  email: 45,
  calendar: 45,
  web: 45,
  news: 45,
  maps: 45,
  notes: 45,
  calculator: 45,
  weather: 45,
  health: 45,
};

export const DEFAULT_SETTINGS: SidekickSettings = {
  textSize: "large",
  theme: "light",
  autoSpeakAssistant: false,
  showReturnBanner: true,
  showWeatherBar: true,
  weatherCity: "San Francisco",
  weatherUnit: "F",
  announceWeatherWarning: true,
  weatherSleepMode: { enabled: false, start: "21:00", end: "05:00" },
  weatherAlertOverride: "live",
  announceBatteryWarning: true,
  batterySleepMode: { enabled: true, start: "21:00", end: "05:00" },
  batteryAlertOverride: "live",
  showHealthBox: false,
  healthAppName: "",
  healthAlertAfterValue: 8,
  healthAlertAfterUnit: "hours",
  healthWarningAfterValue: 12,
  healthWarningAfterUnit: "hours",
  announceHealthWarning: true,
  healthSleepMode: { enabled: true, start: "21:00", end: "05:00" },
  healthAlertOverride: "live",
  assignedApps: { ...DEFAULT_ASSIGNED_APPS },
  appTimeouts: { ...DEFAULT_APP_TIMEOUTS },
  emergencyInfo: {
    fullName: "Arthur Miller",
    homeAddress: "418 Maple Oak Lane, Apt 2B",
    medicalNotes: "Takes morning blood pressure medicine. No known allergies.",
  },
};

export const DEFAULT_CONTACTS: Contact[] = [
  {
    id: "c-margaret",
    name: "Margaret",
    relation: "Daughter",
    phone: "(555) 234-8910",
    accentColor: "#15803D",
    initials: "MA",
  },
  {
    id: "c-david",
    name: "David",
    relation: "Son",
    phone: "(555) 391-4420",
    accentColor: "#1D4ED8",
    initials: "DA",
  },
  {
    id: "c-dr-patel",
    name: "Dr. Patel",
    relation: "Primary Doctor",
    phone: "(555) 602-1180",
    accentColor: "#0F766E",
    initials: "DP",
  },
  {
    id: "c-helen",
    name: "Helen",
    relation: "Neighbor",
    phone: "(555) 844-2735",
    accentColor: "#B45309",
    initials: "HE",
  },
];

export const DEFAULT_THREADS: TextThread[] = [
  {
    contactId: "c-margaret",
    unread: true,
    messages: [
      {
        id: "m-1",
        sender: "them",
        text: "Good morning! I will stop by around 4:00 PM today with groceries and fresh soup.",
        time: "9:15 AM",
      },
      {
        id: "m-2",
        sender: "me",
        text: "Thank you, Margaret. I will be home.",
        time: "9:22 AM",
      },
      {
        id: "m-3",
        sender: "them",
        text: "Let me know if you need anything from the pharmacy before I come over.",
        time: "9:40 AM",
      },
    ],
  },
  {
    contactId: "c-david",
    unread: false,
    messages: [
      {
        id: "m-4",
        sender: "them",
        text: "Thinking of you today! Call me anytime this weekend if you want to chat.",
        time: "Yesterday",
      },
    ],
  },
  {
    contactId: "c-helen",
    unread: false,
    messages: [
      {
        id: "m-5",
        sender: "them",
        text: "I brought your newspaper up to the front porch bench.",
        time: "Yesterday",
      },
    ],
  },
];

export const DEFAULT_EMAILS: EmailMessage[] = [
  {
    id: "em-1",
    fromName: "Oakview Clinic",
    fromAddress: "appointments@oakviewclinic.org",
    subject: "Reminder: Dr. Patel Checkup Tomorrow",
    body: "Hello Arthur,\n\nThis is a friendly reminder of your checkup with Dr. Patel tomorrow at 10:30 AM in Room 204. Please bring your current list of medications.\n\nNo need to reply unless you would like to reschedule.",
    time: "8:45 AM",
    unread: true,
    replies: [],
  },
  {
    id: "em-2",
    fromName: "Margaret",
    fromAddress: "margaret.miller@example.com",
    subject: "Photos from Sunday's Garden Lunch",
    body: "Hi Dad,\n\nIt was so lovely sitting out on the patio together on Sunday. I printed two of the best photos to bring over with your groceries this afternoon.\n\nLove,\nMargaret",
    time: "Yesterday",
    unread: false,
    replies: [],
  },
  {
    id: "em-3",
    fromName: "Oakview Pharmacy",
    fromAddress: "care@oakviewpharmacy.org",
    subject: "Prescription Ready for Pickup",
    body: "Hello Arthur,\n\nYour monthly blood pressure refill is ready at the front counter. Margaret is listed on your account for pickup whenever it is convenient.",
    time: "2 days ago",
    unread: false,
    replies: [],
  },
];

export const DEFAULT_NOTES: NoteItem[] = [
  {
    id: "n-keys",
    title: "Where I Keep Keys & Glasses",
    content:
      "House keys hang on the brass hook next to the front door. Reading glasses stay in the blue tray beside the armchair.",
    updatedAt: "Pinned reminder",
    pinned: true,
  },
  {
    id: "n-routine",
    title: "Morning Routine",
    content:
      "Take morning vitamins with breakfast and a full glass of water. Check today's calendar after coffee.",
    updatedAt: "Pinned reminder",
    pinned: true,
  },
  {
    id: "n-address",
    title: "My Home Address",
    content:
      "418 Maple Oak Lane, Apt 2B. Emergency contact: Margaret (555) 234-8910.",
    updatedAt: "Pinned reminder",
    pinned: true,
  },
];

export function createDefaultEvents(): CalendarEvent[] {
  const now = new Date();
  const todayStr = formatLocalISODate(now);
  const tomorrowStr = formatLocalISODate(addDays(now, 1));
  const twoDaysStr = formatLocalISODate(addDays(now, 2));

  return [
    {
      id: "ev-1",
      title: "Afternoon Walk with Helen",
      date: todayStr,
      time: "1:30 PM",
      location: "Front Porch",
      notes: "Bring light jacket",
    },
    {
      id: "ev-2",
      title: "Margaret Visits with Groceries",
      date: todayStr,
      time: "4:00 PM",
      location: "At Home",
      notes: "Bringing dinner soup",
    },
    {
      id: "ev-3",
      title: "Dr. Patel Checkup",
      date: tomorrowStr,
      time: "10:30 AM",
      location: "Oakview Clinic, Room 204",
      notes: "Margaret is driving",
    },
    {
      id: "ev-4",
      title: "Phone Call with David",
      date: twoDaysStr,
      time: "3:00 PM",
      location: "Phone",
      notes: "Catch up on grandkids",
    },
  ];
}
