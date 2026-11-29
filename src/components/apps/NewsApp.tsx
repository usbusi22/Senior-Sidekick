import { useState } from "react";
import {
  ArrowLeft,
  ChevronRight,
  Newspaper,
  Smartphone,
  Volume2,
  VolumeX,
} from "lucide-react";
import { speakText, stopSpeaking } from "../../utils/speech";

interface NewsAppProps {
  assignedAppName: string;
  textSize: "large" | "xlarge";
  onActivity: () => void;
}

interface NewsStory {
  id: string;
  section: string;
  source: string;
  timeAgo: string;
  headline: string;
  body: string;
}

const DAILY_HEADLINES: NewsStory[] = [
  {
    id: "news-1",
    section: "Community",
    source: "Local Daily",
    timeAgo: "1 hour ago",
    headline: "Neighborhood Farmers Market Adds Covered Seating and Shuttle",
    body: "The Saturday farmers market on Main Street has added shaded benches and a free neighborhood shuttle running every thirty minutes from 8:00 AM to 1:00 PM. Local growers say fresh apples, baked bread, and autumn soups are in full supply this weekend.",
  },
  {
    id: "news-2",
    section: "Health",
    source: "Wellness Desk",
    timeAgo: "2 hours ago",
    headline: "Short 15-Minute Afternoon Walks Show Steady Heart Benefits",
    body: "A new multi-year study highlights that gentle, unhurried walks of fifteen minutes after lunch help support healthy blood pressure, steadier sleep, and afternoon energy—especially when paired with a glass of water before heading out.",
  },
  {
    id: "news-3",
    section: "Science",
    source: "Sky & Nature",
    timeAgo: "4 hours ago",
    headline: "Bright Evening Planets Visible in the Western Sky After Sunset",
    body: "Clear skies this week offer an easy view of Venus and Jupiter shortly after dusk with no telescope required. Astronomers suggest looking toward the western horizon about thirty minutes after sunset.",
  },
  {
    id: "news-4",
    section: "Arts",
    source: "Library Bulletin",
    timeAgo: "Today",
    headline: "Public Library Expands Free Large-Print and Audiobook Collection",
    body: "More than four hundred new large-print mysteries, biographies, and narrated audiobooks have arrived at the main branch. Library staff can also reserve titles by phone for quick front-desk pickup.",
  },
];

export function NewsApp({
  assignedAppName,
  textSize,
  onActivity,
}: NewsAppProps) {
  const [launchedNow, setLaunchedNow] = useState(false);
  const [activeStory, setActiveStory] = useState<NewsStory | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const isXL = textSize === "xlarge";
  const displayApp = assignedAppName.trim() || "Google News";

  const handleOpenAssignedApp = () => {
    onActivity();
    stopSpeaking();
    setIsSpeaking(false);
    setLaunchedNow(true);
  };

  const handleOpenStory = (story: NewsStory) => {
    onActivity();
    stopSpeaking();
    setIsSpeaking(false);
    setActiveStory(story);
  };

  const handleToggleSpeak = () => {
    if (!activeStory) return;
    onActivity();
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }
    setIsSpeaking(true);
    speakText(`${activeStory.headline}. ${activeStory.body}`, () =>
      setIsSpeaking(false)
    );
  };

  if (activeStory) {
    return (
      <div className="flex flex-col h-full bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000]">
        <div className="px-3.5 py-2.5 bg-[#FFFFFF] dark:bg-[#171D27] hc:bg-[#000000] border-b border-[#DEDAD1] dark:border-[#242C38] hc:border-b-2 hc:border-[#FFFFFF] flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              onActivity();
              stopSpeaking();
              setIsSpeaking(false);
              setActiveStory(null);
            }}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#EFECE6] dark:bg-[#232B38] hc:bg-[#FACC15] text-[#141923] dark:text-[#F3F5F8] hc:text-[#000000] font-bold text-sm flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Headlines</span>
          </button>

          <button
            type="button"
            onClick={handleToggleSpeak}
            className={`min-h-[44px] px-3.5 rounded-xl font-bold text-sm flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              isSpeaking
                ? "bg-[#B91C1C] hc:bg-[#FF6B6B] text-white hc:text-[#000000]"
                : "bg-[#4338CA] hc:bg-[#C084FC] text-white hc:text-[#000000]"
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
          <article className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] space-y-3.5">
            <div className="border-b border-[#ECE9E2] dark:border-[#2B3442] hc:border-[#FFFFFF] pb-3 space-y-1">
              <p className="text-xs font-semibold text-[#4338CA] dark:text-[#A5B4FC] hc:text-[#FEF08A]">
                {activeStory.section} · {activeStory.source} ·{" "}
                {activeStory.timeAgo}
              </p>
              <h2
                className={`font-extrabold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] leading-snug text-balance ${
                  isXL ? "text-2xl" : "text-xl"
                }`}
              >
                {activeStory.headline}
              </h2>
            </div>
            <p
              className={`leading-relaxed text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] hc:font-semibold ${
                isXL ? "text-xl" : "text-lg"
              }`}
            >
              {activeStory.body}
            </p>
          </article>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] overflow-y-auto p-4 space-y-4">
      {/* Assigned News App Launcher Card */}
      <section className="p-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] space-y-3.5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#4338CA] hc:bg-[#C084FC] text-white hc:text-[#000000] flex items-center justify-center shrink-0">
            <Newspaper className="w-6 h-6" strokeWidth={2.3} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A]">
              Assigned News App
            </p>
            <h2
              className={`font-extrabold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] leading-tight truncate ${
                isXL ? "text-2xl" : "text-xl"
              }`}
            >
              {displayApp}
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenAssignedApp}
          className="w-full min-h-[52px] px-4 rounded-xl bg-[#4338CA] hc:bg-[#C084FC] text-white hc:text-[#000000] hc:border-2 hc:border-[#FFFFFF] font-extrabold text-base flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
        >
          <Smartphone className="w-5 h-5 shrink-0" />
          <span className="truncate">Open {displayApp}</span>
        </button>

        {launchedNow && (
          <p className="text-xs font-semibold text-[#4338CA] dark:text-[#A5B4FC] hc:text-[#FEF08A] leading-relaxed">
            On an Android phone, Senior Sidekick opens{" "}
            <span className="font-bold">{displayApp}</span> directly while
            keeping your Auto-Return timer active. Caregivers can change this
            app anytime in Caregiver Setup.
          </p>
        )}
      </section>

      {/* Calm Large-Print Headlines Preview */}
      <section className="space-y-2.5">
        <p className="text-xs font-bold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A] px-1">
          Large-Print Headlines (Tap to Read or Listen)
        </p>

        {DAILY_HEADLINES.map((story) => (
          <button
            key={story.id}
            type="button"
            onClick={() => handleOpenStory(story)}
            className="w-full min-h-[76px] p-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] hover:border-[#4338CA] dark:hover:border-[#818CF8] hc:hover:border-[#FACC15] flex items-center gap-3 text-left active:scale-[0.985] transition-all"
          >
            <div className="flex-1 min-w-0 space-y-1">
              <p className="text-xs font-semibold text-[#4338CA] dark:text-[#A5B4FC] hc:text-[#FEF08A]">
                {story.section} · {story.source} · {story.timeAgo}
              </p>
              <p
                className={`font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] leading-snug ${
                  isXL ? "text-xl" : "text-[17px]"
                }`}
              >
                {story.headline}
              </p>
            </div>
            <ChevronRight
              className="w-5 h-5 text-[#64748B] dark:text-[#94A3B8] hc:text-[#FFFFFF] shrink-0"
              strokeWidth={2.4}
            />
          </button>
        ))}
      </section>
    </div>
  );
}
