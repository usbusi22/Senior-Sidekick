import { useEffect, useState } from "react";
import { Delete, Mic, MicOff, Phone, PhoneOff, Volume2 } from "lucide-react";
import type { Contact } from "../../types";

interface PhoneAppProps {
  contacts: Contact[];
  textSize: "large" | "xlarge";
  onActivity: () => void;
  onCallStateChange: (inCall: boolean) => void;
}

const DIAL_KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];

export function PhoneApp({
  contacts,
  textSize,
  onActivity,
  onCallStateChange,
}: PhoneAppProps) {
  const [tab, setTab] = useState<"contacts" | "dialpad">("contacts");
  const [dialedNumber, setDialedNumber] = useState("");
  const [activeCall, setActiveCall] = useState<{
    name: string;
    subtitle: string;
    seconds: number;
    muted: boolean;
    speaker: boolean;
  } | null>(null);

  const isXL = textSize === "xlarge";

  useEffect(() => {
    onCallStateChange(activeCall !== null);
    return () => {
      onCallStateChange(false);
    };
  }, [activeCall !== null, onCallStateChange]);

  useEffect(() => {
    if (!activeCall) return;
    const interval = window.setInterval(() => {
      setActiveCall((prev) =>
        prev ? { ...prev, seconds: prev.seconds + 1 } : null
      );
    }, 1000);
    return () => window.clearInterval(interval);
  }, [activeCall !== null]);

  const startCall = (name: string, subtitle: string) => {
    onActivity();
    setActiveCall({
      name,
      subtitle,
      seconds: 0,
      muted: false,
      speaker: true,
    });
  };

  const endCall = () => {
    onActivity();
    setActiveCall(null);
  };

  const formatDuration = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  // Dedicated high-clarity Active Call Screen
  if (activeCall) {
    return (
      <div className="flex flex-col items-center justify-between h-full px-6 py-8 bg-[#12261C] hc:bg-[#000000] text-white">
        <div className="text-center space-y-2 mt-4">
          <p className="text-base font-semibold text-emerald-200 hc:text-[#4ADE80]">
            {activeCall.seconds < 2 ? "Calling..." : "Connected"}
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight">
            {activeCall.name}
          </h2>
          <p className="text-lg font-mono-tabular text-emerald-100/90 hc:text-[#FEF08A]">
            {activeCall.subtitle}
          </p>
          <p className="text-2xl font-mono-tabular font-bold pt-2">
            {formatDuration(activeCall.seconds)}
          </p>
        </div>

        <div className="w-full space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() =>
                setActiveCall((prev) =>
                  prev ? { ...prev, speaker: !prev.speaker } : null
                )
              }
              className={`min-h-[68px] rounded-2xl font-bold text-base flex flex-col items-center justify-center gap-1 border hc:border-2 transition-colors ${
                activeCall.speaker
                  ? "bg-white hc:bg-[#FACC15] text-[#12261C] hc:text-[#000000] border-white"
                  : "bg-white/10 hc:bg-[#000000] text-white border-white/20 hc:border-white"
              }`}
            >
              <Volume2 className="w-6 h-6" />
              <span>Speaker {activeCall.speaker ? "On" : "Off"}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setActiveCall((prev) =>
                  prev ? { ...prev, muted: !prev.muted } : null
                )
              }
              className={`min-h-[68px] rounded-2xl font-bold text-base flex flex-col items-center justify-center gap-1 border hc:border-2 transition-colors ${
                activeCall.muted
                  ? "bg-white hc:bg-[#FACC15] text-[#12261C] hc:text-[#000000] border-white"
                  : "bg-white/10 hc:bg-[#000000] text-white border-white/20 hc:border-white"
              }`}
            >
              {activeCall.muted ? (
                <MicOff className="w-6 h-6" />
              ) : (
                <Mic className="w-6 h-6" />
              )}
              <span>{activeCall.muted ? "Muted" : "Mute"}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={endCall}
            className="w-full min-h-[68px] rounded-2xl bg-[#DC2626] hover:bg-[#B91C1C] hc:bg-[#FF6B6B] text-white hc:text-[#000000] hc:border-2 hc:border-[#FFFFFF] font-extrabold text-xl flex items-center justify-center gap-3 active:scale-[0.98] transition-transform"
          >
            <PhoneOff className="w-7 h-7" />
            <span>End Call</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000]">
      {/* Simple 2-Tab Switch */}
      <div className="p-3 bg-[#FFFFFF] dark:bg-[#171D27] hc:bg-[#000000] border-b border-[#DEDAD1] dark:border-[#242C38] hc:border-b-2 hc:border-[#FFFFFF] shrink-0">
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#EFECE6] dark:bg-[#11151C] hc:bg-[#000000] hc:border-2 hc:border-[#FFFFFF]">
          <button
            type="button"
            onClick={() => {
              onActivity();
              setTab("contacts");
            }}
            className={`min-h-[46px] rounded-lg font-bold text-base transition-colors whitespace-nowrap ${
              tab === "contacts"
                ? "bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#FACC15] text-[#141923] dark:text-white hc:text-[#000000] shadow-sm hc:shadow-none"
                : "text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FFFFFF]"
            }`}
          >
            Family &amp; Care
          </button>
          <button
            type="button"
            onClick={() => {
              onActivity();
              setTab("dialpad");
            }}
            className={`min-h-[46px] rounded-lg font-bold text-base transition-colors whitespace-nowrap ${
              tab === "dialpad"
                ? "bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#FACC15] text-[#141923] dark:text-white hc:text-[#000000] shadow-sm hc:shadow-none"
                : "text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FFFFFF]"
            }`}
          >
            Dial Number
          </button>
        </div>
      </div>

      {tab === "contacts" ? (
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {contacts.map((contact) => (
            <div
              key={contact.id}
              className="p-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className="w-14 h-14 rounded-xl text-white font-extrabold text-xl flex items-center justify-center shrink-0 hc:border-2 hc:border-[#FFFFFF]"
                  style={{ backgroundColor: contact.accentColor }}
                >
                  {contact.initials}
                </div>
                <div className="min-w-0">
                  <p
                    className={`font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] truncate ${
                      isXL ? "text-2xl" : "text-xl"
                    }`}
                  >
                    {contact.name}
                  </p>
                  <p className="text-sm font-semibold text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A] truncate">
                    {contact.relation}
                  </p>
                  <p className="text-sm font-mono-tabular text-[#64748B] dark:text-[#94A3B8] hc:text-[#FFFFFF] truncate">
                    {contact.phone}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => startCall(contact.name, contact.phone)}
                className="min-h-[54px] px-5 rounded-xl bg-[#15803D] hover:bg-[#166534] hc:bg-[#4ADE80] text-white hc:text-[#000000] hc:border-2 hc:border-[#FFFFFF] font-bold text-lg flex items-center gap-2 shrink-0 active:scale-[0.97] transition-transform whitespace-nowrap"
              >
                <Phone className="w-5 h-5" />
                <span>Call</span>
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-between p-4 gap-3 overflow-y-auto">
          {/* Number Readout */}
          <div className="min-h-[68px] px-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] flex items-center justify-between gap-2">
            <span className="font-mono-tabular text-2xl font-bold tracking-wider text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] truncate">
              {dialedNumber || "Enter number"}
            </span>
            {dialedNumber && (
              <button
                type="button"
                onClick={() => {
                  onActivity();
                  setDialedNumber((prev) => prev.slice(0, -1));
                }}
                aria-label="Delete last digit"
                className="min-w-[46px] min-h-[46px] rounded-xl bg-[#F1F5F9] dark:bg-[#253041] hc:bg-[#FACC15] text-[#334155] dark:text-[#CBD5E1] hc:text-[#000000] flex items-center justify-center shrink-0"
              >
                <Delete className="w-6 h-6" />
              </button>
            )}
          </div>

          {/* Oversized Keypad */}
          <div className="grid grid-cols-3 gap-2.5">
            {DIAL_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  onActivity();
                  setDialedNumber((prev) =>
                    prev.length < 15 ? prev + key : prev
                  );
                }}
                className="min-h-[62px] rounded-xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] hc:hover:border-[#FACC15] text-2xl font-mono-tabular font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] active:scale-[0.96] transition-transform"
              >
                {key}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={!dialedNumber}
            onClick={() => startCall(dialedNumber, "Direct Dial")}
            className="w-full min-h-[60px] rounded-2xl bg-[#15803D] hc:bg-[#4ADE80] disabled:bg-[#94A3B8] hc:disabled:bg-[#262626] hc:disabled:text-[#A3A3A3] text-white hc:text-[#000000] hc:border-2 hc:border-[#FFFFFF] font-extrabold text-xl flex items-center justify-center gap-2.5 active:scale-[0.98] transition-transform"
          >
            <Phone className="w-6 h-6" />
            <span>Call Number</span>
          </button>
        </div>
      )}
    </div>
  );
}
