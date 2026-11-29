import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Phone,
  PhoneOff,
  ShieldAlert,
  Volume2,
} from "lucide-react";
import type { Contact, EmergencyInfo } from "../../types";
import { speakText } from "../../utils/speech";

const HOLD_911_MS = 2500;

interface SOSAppProps {
  contacts: Contact[];
  emergencyInfo: EmergencyInfo;
  textSize: "large" | "xlarge";
  onActivity: () => void;
  onEmergencyActiveChange: (active: boolean) => void;
  onLogFamilyAlert: (recipientIds: string[], alertText: string) => void;
  onGoHome: () => void;
}

export function SOSApp({
  contacts,
  emergencyInfo,
  textSize,
  onActivity,
  onEmergencyActiveChange,
  onLogFamilyAlert,
  onGoHome,
}: SOSAppProps) {
  const [activeEmergency, setActiveEmergency] = useState<{
    targetLabel: string;
    targetPhone: string;
    seconds: number;
    alertedNames: string[];
  } | null>(null);

  const [holdMs, setHoldMs] = useState(0);
  const holdStartRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const triggeredRef = useRef(false);

  const isXL = textSize === "xlarge";
  const primaryContact = contacts[0] ?? null;

  useEffect(() => {
    onEmergencyActiveChange(activeEmergency !== null);
    return () => {
      onEmergencyActiveChange(false);
    };
  }, [activeEmergency !== null, onEmergencyActiveChange]);

  useEffect(() => {
    if (!activeEmergency) return;
    const interval = window.setInterval(() => {
      setActiveEmergency((prev) =>
        prev ? { ...prev, seconds: prev.seconds + 1 } : null
      );
    }, 1000);
    return () => window.clearInterval(interval);
  }, [activeEmergency !== null]);

  const cancel911Hold = () => {
    holdStartRef.current = null;
    triggeredRef.current = false;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setHoldMs(0);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const triggerEmergency = (targetLabel: string, targetPhone: string) => {
    onActivity();
    const familyTargets = contacts.slice(0, 2);
    const alertedNames = familyTargets.map((c) => c.name);
    const alertText = `SOS Alert: I tapped SOS (${targetLabel}). Home address: ${emergencyInfo.homeAddress}. Please call or check on me.`;

    if (familyTargets.length > 0) {
      onLogFamilyAlert(
        familyTargets.map((c) => c.id),
        alertText
      );
    }

    setActiveEmergency({
      targetLabel,
      targetPhone,
      seconds: 0,
      alertedNames,
    });
  };

  const begin911Hold = () => {
    onActivity();
    cancel911Hold();
    holdStartRef.current = performance.now();
    triggeredRef.current = false;

    const tick = (nowTs: number) => {
      if (holdStartRef.current === null) return;
      const elapsed = nowTs - holdStartRef.current;
      if (elapsed >= HOLD_911_MS) {
        if (!triggeredRef.current) {
          triggeredRef.current = true;
          cancel911Hold();
          triggerEmergency("911 Emergency", "911");
        }
        return;
      }
      setHoldMs(elapsed);
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  const formatDuration = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const holdPct = Math.min(100, Math.round((holdMs / HOLD_911_MS) * 100));

  // Active Emergency Screen (Auto-Return Paused)
  if (activeEmergency) {
    return (
      <div className="flex flex-col justify-between h-full p-5 bg-[#7F1D1D] hc:bg-[#000000] text-white overflow-y-auto gap-4">
        <div className="text-center space-y-2 pt-2">
          <p className="text-sm font-bold text-red-100 hc:text-[#FACC15]">
            Speakerphone Active · Auto-Return Paused
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight">
            Calling {activeEmergency.targetLabel}
          </h2>
          <p className="text-2xl font-mono-tabular font-bold">
            {activeEmergency.targetPhone} ·{" "}
            {formatDuration(activeEmergency.seconds)}
          </p>
        </div>

        {activeEmergency.alertedNames.length > 0 && (
          <div className="p-4 rounded-2xl bg-black/25 hc:bg-[#000000] border border-white/25 hc:border-2 hc:border-[#4ADE80] flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-300 hc:text-[#4ADE80] shrink-0 mt-0.5" />
            <div className="text-sm leading-relaxed">
              <p className="font-bold">Family alert text sent</p>
              <p className="text-red-100 hc:text-[#FEF08A]">
                Notified {activeEmergency.alertedNames.join(" and ")} with your
                address and location.
              </p>
            </div>
          </div>
        )}

        {/* Responder ICE Card */}
        <div className="p-4 rounded-2xl bg-white text-[#141923] hc:bg-[#000000] hc:text-[#FFFFFF] hc:border-2 hc:border-[#FFFFFF] space-y-1.5">
          <p className="text-xs font-bold text-[#B91C1C] hc:text-[#FACC15]">
            Emergency Info for Responders
          </p>
          <p className="text-xl font-extrabold">{emergencyInfo.fullName}</p>
          <p className="text-base font-semibold">{emergencyInfo.homeAddress}</p>
          <p className="text-sm text-[#334155] hc:text-[#FEF08A]">
            {emergencyInfo.medicalNotes}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setActiveEmergency(null);
            onGoHome();
          }}
          className="w-full min-h-[62px] rounded-2xl bg-white hc:bg-[#FACC15] text-[#7F1D1D] hc:text-[#000000] hc:border-2 hc:border-[#FFFFFF] font-extrabold text-lg flex items-center justify-center gap-2.5 active:scale-[0.98] transition-transform shrink-0"
        >
          <PhoneOff className="w-6 h-6" />
          <span>End Emergency &amp; Go Home</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] overflow-y-auto p-4 space-y-3.5">
      {/* Primary Caregiver Call Button */}
      {primaryContact && (
        <button
          type="button"
          onClick={() =>
            triggerEmergency(
              `${primaryContact.name} (${primaryContact.relation})`,
              primaryContact.phone
            )
          }
          className="w-full min-h-[76px] px-4 py-3.5 rounded-2xl bg-[#15803D] hover:bg-[#166534] hc:bg-[#4ADE80] text-white hc:text-[#000000] hc:border-2 hc:border-[#FFFFFF] flex items-center gap-3.5 text-left active:scale-[0.985] transition-transform"
        >
          <div className="w-12 h-12 rounded-xl bg-white/15 hc:bg-[#000000]/15 flex items-center justify-center shrink-0">
            <Phone className="w-6 h-6" strokeWidth={2.4} />
          </div>
          <div className="min-w-0">
            <p
              className={`font-extrabold leading-tight truncate ${
                isXL ? "text-2xl" : "text-xl"
              }`}
            >
              Call {primaryContact.name}
            </p>
            <p className="text-sm font-semibold text-emerald-100 hc:text-[#000000] truncate mt-0.5">
              {primaryContact.relation} · Calls on speaker &amp; sends alert
            </p>
          </div>
        </button>
      )}

      {/* Hold-for-911 Safeguarded Button */}
      <button
        type="button"
        onPointerDown={(e) => {
          if (e.button !== 0 && e.pointerType === "mouse") return;
          begin911Hold();
        }}
        onPointerUp={cancel911Hold}
        onPointerLeave={cancel911Hold}
        onPointerCancel={cancel911Hold}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !e.repeat) {
            e.preventDefault();
            begin911Hold();
          }
        }}
        onKeyUp={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            cancel911Hold();
          }
        }}
        className="relative overflow-hidden w-full min-h-[82px] px-4 py-3.5 rounded-2xl bg-[#B91C1C] hover:bg-[#991B1B] hc:bg-[#FF6B6B] text-white hc:text-[#000000] border-2 border-[#991B1B] hc:border-[#FFFFFF] flex items-center gap-3.5 text-left select-none touch-none"
      >
        {/* Hold Progress Fill */}
        {holdPct > 0 && (
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 bg-black/25 hc:bg-[#FACC15]/50 pointer-events-none"
            style={{ width: `${holdPct}%` }}
          />
        )}

        <div className="relative z-10 w-12 h-12 rounded-xl bg-white/15 hc:bg-[#000000]/15 flex items-center justify-center shrink-0">
          <ShieldAlert className="w-7 h-7" strokeWidth={2.4} />
        </div>
        <div className="relative z-10 min-w-0">
          <p
            className={`font-extrabold leading-tight truncate ${
              isXL ? "text-2xl" : "text-xl"
            }`}
          >
            {holdPct > 0 ? "Keep Holding for 911..." : "Hold for 911 Emergency"}
          </p>
          <p className="text-sm font-semibold text-red-100 hc:text-[#000000] mt-0.5">
            Press and hold 3 seconds so it is never tapped by mistake
          </p>
        </div>
      </button>

      {/* Emergency Info (ICE) Card */}
      <section className="p-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#B91C1C] dark:text-[#FCA5A5] hc:text-[#FF6B6B]">
            My Emergency Info
          </h2>
          <button
            type="button"
            onClick={() => {
              onActivity();
              speakText(
                `Emergency information for ${emergencyInfo.fullName}. Home address: ${emergencyInfo.homeAddress}. ${emergencyInfo.medicalNotes}`
              );
            }}
            className="min-h-[40px] px-3 rounded-lg bg-[#FEF2F2] dark:bg-[#3A1919] hc:bg-[#FACC15] text-[#B91C1C] dark:text-[#FCA5A5] hc:text-[#000000] text-sm font-bold flex items-center gap-1.5 whitespace-nowrap"
          >
            <Volume2 className="w-4 h-4" />
            <span>Read Aloud</span>
          </button>
        </div>

        <p
          className={`font-extrabold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] ${
            isXL ? "text-2xl" : "text-xl"
          }`}
        >
          {emergencyInfo.fullName}
        </p>

        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A]">
            Home Address
          </p>
          <p
            className={`font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] ${
              isXL ? "text-lg" : "text-base"
            }`}
          >
            {emergencyInfo.homeAddress}
          </p>
        </div>

        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A]">
            Medical Notes
          </p>
          <p
            className={`font-medium text-[#334155] dark:text-[#CBD5E1] hc:text-[#FFFFFF] leading-relaxed ${
              isXL ? "text-lg" : "text-base"
            }`}
          >
            {emergencyInfo.medicalNotes}
          </p>
        </div>

        {primaryContact && (
          <div className="pt-2 border-t border-[#ECE9E2] dark:border-[#242C38] hc:border-[#FFFFFF]">
            <p className="text-xs font-semibold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A]">
              Primary Emergency Contact
            </p>
            <p className="text-base font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] font-mono-tabular">
              {primaryContact.name} ({primaryContact.relation}) ·{" "}
              {primaryContact.phone}
            </p>
          </div>
        )}
      </section>

      {/* Big Calm Cancel Button */}
      <button
        type="button"
        onClick={onGoHome}
        className="w-full min-h-[52px] rounded-xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#CBD5E1] dark:border-[#334155] hc:border-2 hc:border-[#FFFFFF] text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] font-bold text-base active:scale-[0.985] transition-transform"
      >
        I Am Safe — Go Back Home
      </button>
    </div>
  );
}
