import { useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Globe,
  Newspaper,
  Search,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { speakText, stopSpeaking } from "../../utils/speech";

interface WebAppProps {
  assignedAppName: string;
  textSize: "large" | "xlarge";
  onActivity: () => void;
}

interface SavedSite {
  id: string;
  title: string;
  domain: string;
  summary: string;
  readerText: string;
  icon: typeof Globe;
}

const SAVED_SITES: SavedSite[] = [
  {
    id: "site-news",
    title: "Local Morning News",
    domain: "localnews.example.org",
    summary: "Community updates, transit, and neighborhood events",
    readerText:
      "Community Headlines: The Oakview farmers market opens Saturday morning at 8 AM on Main Street. City library hours remain 9 AM to 6 PM Monday through Saturday.",
    icon: Newspaper,
  },
  {
    id: "site-library",
    title: "Public Library & Audiobooks",
    domain: "oakviewlibrary.example.org",
    summary: "Large-print books, audiobooks, and free classes",
    readerText:
      "Oakview Public Library: Large-print editions and audiobooks can be borrowed for three weeks with no late fees. Call the front desk anytime for help reserving a title.",
    icon: BookOpen,
  },
  {
    id: "site-senior",
    title: "Senior Center Schedule",
    domain: "mapleparkseniors.example.org",
    summary: "Weekly walking club, lunches, and social hours",
    readerText:
      "Maple Park Senior Center: Morning walking group meets Tuesdays and Thursdays at 9:30 AM. Community lunch is served Wednesday at noon.",
    icon: Sparkles,
  },
];

export function WebApp({
  assignedAppName,
  textSize,
  onActivity,
}: WebAppProps) {
  const [query, setQuery] = useState("");
  const [activePage, setActivePage] = useState<{
    title: string;
    domain: string;
    body: string;
  } | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const isXL = textSize === "xlarge";
  const displayBrowser = assignedAppName.trim() || "Chrome";

  const openPage = (title: string, domain: string, body: string) => {
    onActivity();
    stopSpeaking();
    setIsSpeaking(false);
    setActivePage({ title, domain, body });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = query.trim();
    if (!clean) return;
    openPage(
      `Web Search: ${clean}`,
      displayBrowser,
      `On an Android phone, Senior Sidekick opens ${displayBrowser} directly to search for "${clean}" while keeping your Auto-Return timer active in the background.`
    );
  };

  const handleToggleSpeak = () => {
    if (!activePage) return;
    onActivity();
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }
    setIsSpeaking(true);
    speakText(`${activePage.title}. ${activePage.body}`, () =>
      setIsSpeaking(false)
    );
  };

  if (activePage) {
    return (
      <div className="flex flex-col h-full bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000]">
        <div className="px-3.5 py-2.5 bg-[#FFFFFF] dark:bg-[#171D27] hc:bg-[#000000] border-b border-[#DEDAD1] dark:border-[#242C38] hc:border-b-2 hc:border-[#FFFFFF] flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              onActivity();
              stopSpeaking();
              setIsSpeaking(false);
              setActivePage(null);
            }}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#EFECE6] dark:bg-[#232B38] hc:bg-[#FACC15] text-[#141923] dark:text-[#F3F5F8] hc:text-[#000000] font-bold text-sm flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Bookmarks</span>
          </button>

          <button
            type="button"
            onClick={handleToggleSpeak}
            className={`min-h-[44px] px-3.5 rounded-xl font-bold text-sm flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              isSpeaking
                ? "bg-[#B91C1C] hc:bg-[#FF6B6B] text-white hc:text-[#000000]"
                : "bg-[#0369A1] hc:bg-[#38BDF8] text-white hc:text-[#000000]"
            }`}
          >
            {isSpeaking ? (
              <>
                <VolumeX className="w-4 h-4" />
                <span>Stop</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" />
                <span>Read Aloud</span>
              </>
            )}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <article className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] space-y-3">
            <div className="border-b border-[#ECE9E2] dark:border-[#2B3442] hc:border-[#FFFFFF] pb-3">
              <p className="text-xs font-mono-tabular font-semibold text-[#0369A1] dark:text-[#38BDF8] hc:text-[#38BDF8] truncate">
                {activePage.domain}
              </p>
              <h2
                className={`font-extrabold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] leading-snug mt-0.5 ${
                  isXL ? "text-2xl" : "text-xl"
                }`}
              >
                {activePage.title}
              </h2>
            </div>
            <p
              className={`leading-relaxed text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] hc:font-semibold ${
                isXL ? "text-xl" : "text-lg"
              }`}
            >
              {activePage.body}
            </p>
          </article>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] overflow-y-auto p-4 space-y-4">
      {/* Simple Web Search */}
      <form
        onSubmit={handleSearch}
        className="p-3.5 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] flex items-center gap-2"
      >
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            onActivity();
          }}
          placeholder="Search the web..."
          aria-label="Search the web"
          className="flex-1 min-w-0 min-h-[48px] px-3.5 rounded-xl bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] border border-[#CBD5E1] dark:border-[#334155] hc:border-2 hc:border-[#FFFFFF] text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] hc:placeholder:text-[#CBD5E1] text-base font-medium"
        />
        <button
          type="submit"
          disabled={!query.trim()}
          className="min-h-[48px] px-4 rounded-xl bg-[#0369A1] hc:bg-[#38BDF8] disabled:bg-[#94A3B8] text-white hc:text-[#000000] font-bold flex items-center gap-1.5 shrink-0 active:scale-[0.97] transition-transform"
        >
          <Search className="w-5 h-5" />
          <span>Go</span>
        </button>
      </form>

      {/* Saved Family Bookmarks */}
      <div className="space-y-2.5">
        <p className="text-xs font-bold uppercase tracking-wider text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A] px-1">
          Saved Websites
        </p>
        {SAVED_SITES.map((site) => {
          const Icon = site.icon;
          return (
            <button
              key={site.id}
              type="button"
              onClick={() => openPage(site.title, site.domain, site.readerText)}
              className="w-full min-h-[78px] p-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] hover:border-[#0369A1] hc:hover:border-[#FACC15] flex items-center gap-3.5 text-left active:scale-[0.985] transition-all"
            >
              <div className="w-12 h-12 rounded-xl bg-[#0369A1] hc:bg-[#38BDF8] text-white hc:text-[#000000] flex items-center justify-center shrink-0">
                <Icon className="w-6 h-6" strokeWidth={2.3} />
              </div>
              <div className="flex-1 min-w-0">
                <p
                  className={`font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] truncate ${
                    isXL ? "text-xl" : "text-lg"
                  }`}
                >
                  {site.title}
                </p>
                <p className="text-sm text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A] truncate mt-0.5">
                  {site.summary}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
