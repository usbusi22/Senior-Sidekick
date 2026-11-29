import { useState } from "react";
import {
  ArrowLeft,
  Home,
  MapPin,
  Navigation,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { EmergencyInfo } from "../../types";
import { speakText, stopSpeaking } from "../../utils/speech";

interface MapsAppProps {
  assignedAppName: string;
  emergencyInfo: EmergencyInfo;
  textSize: "large" | "xlarge";
  onActivity: () => void;
}

interface SavedPlace {
  id: string;
  name: string;
  category: string;
  address: string;
  travelTime: string;
  note: string;
  isHome?: boolean;
}

export function MapsApp({
  assignedAppName,
  emergencyInfo,
  textSize,
  onActivity,
}: MapsAppProps) {
  const [selectedPlace, setSelectedPlace] = useState<SavedPlace | null>(null);
  const [navStarted, setNavStarted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const isXL = textSize === "xlarge";
  const displayMapsApp = assignedAppName.trim() || "Google Maps";

  const places: SavedPlace[] = [
    {
      id: "place-home",
      name: "Take Me Home",
      category: "My Home Address",
      address:
        emergencyInfo.homeAddress.trim() || "418 Maple Oak Lane, Apt 2B",
      travelTime: "Saved Home",
      note: "Show this address to a driver, caregiver, or start turn-by-turn directions home.",
      isHome: true,
    },
    {
      id: "place-doctor",
      name: "Oakview Clinic (Dr. Patel)",
      category: "Doctor's Office",
      address: "1200 Oakview Medical Plaza, Room 204",
      travelTime: "10 min drive",
      note: "Main entrance has level drop-off and wheelchair access.",
    },
    {
      id: "place-pharmacy",
      name: "Oakview Pharmacy",
      category: "Prescriptions",
      address: "1215 Oakview Ave, Suite A",
      travelTime: "8 min drive",
      note: "Next door to the clinic. Open until 7:00 PM.",
    },
    {
      id: "place-senior",
      name: "Maple Park Senior Center",
      category: "Community & Walking Club",
      address: "640 Maple Park Drive",
      travelTime: "6 min drive",
      note: "Front parking lot right beside the main door.",
    },
  ];

  const handleToggleSpeak = (place: SavedPlace) => {
    onActivity();
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }
    setIsSpeaking(true);
    speakText(`${place.name}. Address: ${place.address}. ${place.note}`, () =>
      setIsSpeaking(false)
    );
  };

  if (selectedPlace) {
    return (
      <div className="flex flex-col h-full bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000]">
        <div className="px-3.5 py-2.5 bg-[#FFFFFF] dark:bg-[#171D27] hc:bg-[#000000] border-b border-[#DEDAD1] dark:border-[#242C38] hc:border-b-2 hc:border-[#FFFFFF] flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              onActivity();
              stopSpeaking();
              setIsSpeaking(false);
              setNavStarted(false);
              setSelectedPlace(null);
            }}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#EFECE6] dark:bg-[#232B38] hc:bg-[#FACC15] text-[#141923] dark:text-[#F3F5F8] hc:text-[#000000] font-bold text-sm flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Places</span>
          </button>

          <button
            type="button"
            onClick={() => handleToggleSpeak(selectedPlace)}
            className={`min-h-[44px] px-3.5 rounded-xl font-bold text-sm flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              isSpeaking
                ? "bg-[#B91C1C] hc:bg-[#FF6B6B] text-white hc:text-[#000000]"
                : "bg-[#047857] hc:bg-[#4ADE80] text-white hc:text-[#000000]"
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
                <span>Read Address</span>
              </>
            )}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <section className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#047857] dark:text-[#4ADE80] hc:text-[#4ADE80]">
              {selectedPlace.category} · {selectedPlace.travelTime}
            </p>
            <h2
              className={`font-extrabold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] leading-tight ${
                isXL ? "text-2xl" : "text-xl"
              }`}
            >
              {selectedPlace.name}
            </h2>
            <p
              className={`font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FEF08A] leading-snug ${
                isXL ? "text-xl" : "text-lg"
              }`}
            >
              {selectedPlace.address}
            </p>
            <p className="text-sm text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FFFFFF] leading-relaxed">
              {selectedPlace.note}
            </p>

            <button
              type="button"
              onClick={() => {
                onActivity();
                setNavStarted(true);
              }}
              className="w-full min-h-[54px] px-4 rounded-xl bg-[#047857] hc:bg-[#4ADE80] text-white hc:text-[#000000] hc:border-2 hc:border-[#FFFFFF] font-extrabold text-base flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
            >
              <Navigation className="w-5 h-5" />
              <span>Start Directions in {displayMapsApp}</span>
            </button>

            {navStarted && (
              <p className="text-xs font-semibold text-[#047857] dark:text-[#4ADE80] hc:text-[#4ADE80] leading-relaxed">
                On an Android phone, Senior Sidekick opens {displayMapsApp}{" "}
                directly to{" "}
                <span className="font-bold">{selectedPlace.address}</span> with
                voice navigation ready.
              </p>
            )}
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] overflow-y-auto p-4 space-y-3">
      {places.map((place) => (
        <button
          key={place.id}
          type="button"
          onClick={() => {
            onActivity();
            setNavStarted(false);
            setSelectedPlace(place);
          }}
          className={`w-full min-h-[82px] p-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] flex items-center gap-3.5 text-left active:scale-[0.985] transition-all ${
            place.isHome
              ? "border-2 border-[#047857] dark:border-[#34D399] hc:border-2 hc:border-[#4ADE80]"
              : "border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] hover:border-[#047857] hc:hover:border-[#FACC15]"
          }`}
        >
          <div className="w-12 h-12 rounded-xl bg-[#047857] hc:bg-[#4ADE80] text-white hc:text-[#000000] flex items-center justify-center shrink-0">
            {place.isHome ? (
              <Home className="w-6 h-6" strokeWidth={2.4} />
            ) : (
              <MapPin className="w-6 h-6" strokeWidth={2.4} />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p
              className={`font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] truncate ${
                isXL ? "text-xl" : "text-lg"
              }`}
            >
              {place.name}
            </p>
            <p className="text-sm text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A] truncate mt-0.5">
              {place.address}
            </p>
          </div>
        </button>
      ))}
    </div>
  );
}
