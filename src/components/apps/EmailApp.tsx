import { useState } from "react";
import {
  ArrowLeft,
  ChevronRight,
  Mail,
  MailOpen,
  Send,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { EmailMessage } from "../../types";
import { speakText, stopSpeaking } from "../../utils/speech";

interface EmailAppProps {
  emails: EmailMessage[];
  setEmails: React.Dispatch<React.SetStateAction<EmailMessage[]>>;
  textSize: "large" | "xlarge";
  onActivity: () => void;
}

const QUICK_REPLIES = [
  "Thank you for letting me know",
  "I received this, thank you",
  "Please call me about this",
  "Sounds good, see you soon",
];

export function EmailApp({
  emails,
  setEmails,
  textSize,
  onActivity,
}: EmailAppProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);

  const isXL = textSize === "xlarge";
  const selectedEmail = emails.find((e) => e.id === selectedId) ?? null;

  const openEmail = (id: string) => {
    onActivity();
    stopSpeaking();
    setIsSpeaking(false);
    setSelectedId(id);
    setEmails((prev) =>
      prev.map((em) => (em.id === id ? { ...em, unread: false } : em))
    );
  };

  const handleBackToInbox = () => {
    onActivity();
    stopSpeaking();
    setIsSpeaking(false);
    setSelectedId(null);
    setReplyDraft("");
  };

  const handleToggleSpeak = (email: EmailMessage) => {
    onActivity();
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }
    setIsSpeaking(true);
    speakText(
      `Email from ${email.fromName}. Subject: ${email.subject}. ${email.body}`,
      () => setIsSpeaking(false)
    );
  };

  const sendReply = (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || !selectedEmail) return;

    onActivity();
    setReplyDraft("");

    const timeLabel = new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });

    const newReply = {
      id: `er-${Date.now()}`,
      text: clean,
      time: timeLabel,
    };

    setEmails((prev) =>
      prev.map((em) =>
        em.id === selectedEmail.id
          ? { ...em, unread: false, replies: [...(em.replies ?? []), newReply] }
          : em
      )
    );
  };

  // Single Email Reader View
  if (selectedEmail) {
    const replies = selectedEmail.replies ?? [];
    return (
      <div className="flex flex-col h-full bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000]">
        {/* Sub-header with Inbox Back + Read Aloud */}
        <div className="px-3.5 py-2.5 bg-[#FFFFFF] dark:bg-[#171D27] hc:bg-[#000000] border-b border-[#DEDAD1] dark:border-[#242C38] hc:border-b-2 hc:border-[#FFFFFF] flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={handleBackToInbox}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#EFECE6] dark:bg-[#232B38] hc:bg-[#FACC15] text-[#141923] dark:text-[#F3F5F8] hc:text-[#000000] font-bold text-sm flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Inbox</span>
          </button>

          <button
            type="button"
            onClick={() => handleToggleSpeak(selectedEmail)}
            className={`min-h-[44px] px-3.5 rounded-xl font-bold text-sm flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
              isSpeaking
                ? "bg-[#B91C1C] hc:bg-[#FF6B6B] text-white hc:text-[#000000]"
                : "bg-[#334155] dark:bg-[#475569] hc:bg-[#FFFFFF] text-white hc:text-[#000000]"
            }`}
          >
            {isSpeaking ? (
              <>
                <VolumeX className="w-4 h-4" />
                <span>Stop Reading</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" />
                <span>Read Aloud</span>
              </>
            )}
          </button>
        </div>

        {/* Email Body & Sent Replies */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <article className="p-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] space-y-3">
            <div className="space-y-1 border-b border-[#ECE9E2] dark:border-[#2B3442] hc:border-[#FFFFFF] pb-3">
              <h2
                className={`font-extrabold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] leading-snug ${
                  isXL ? "text-2xl" : "text-xl"
                }`}
              >
                {selectedEmail.subject}
              </h2>
              <div className="flex items-baseline justify-between gap-2 pt-0.5">
                <p className="text-sm font-bold text-[#334155] dark:text-[#CBD5E1] hc:text-[#FEF08A] truncate">
                  From: {selectedEmail.fromName}
                </p>
                <span className="text-xs font-mono-tabular font-semibold text-[#64748B] dark:text-[#94A3B8] hc:text-[#FEF08A] shrink-0">
                  {selectedEmail.time}
                </span>
              </div>
            </div>

            <p
              className={`whitespace-pre-line leading-relaxed text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] hc:font-semibold ${
                isXL ? "text-xl" : "text-lg"
              }`}
            >
              {selectedEmail.body}
            </p>
          </article>

          {replies.length > 0 && (
            <div className="space-y-2.5">
              {replies.map((reply) => (
                <div
                  key={reply.id}
                  className="ml-6 p-3.5 rounded-2xl bg-[#334155] dark:bg-[#3B4A60] hc:bg-[#FACC15] text-white hc:text-[#000000] hc:border-2 hc:border-[#FFFFFF]"
                >
                  <p
                    className={`leading-relaxed hc:font-bold ${
                      isXL ? "text-lg" : "text-base"
                    }`}
                  >
                    {reply.text}
                  </p>
                  <p className="mt-1 text-xs font-mono-tabular text-slate-200 hc:text-[#000000] hc:font-bold">
                    Your reply sent · {reply.time}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* One-Tap Quick Replies */}
        <div className="px-3 pt-2.5 pb-1.5 bg-[#FFFFFF] dark:bg-[#171D27] hc:bg-[#000000] border-t border-[#DEDAD1] dark:border-[#242C38] hc:border-t-2 hc:border-[#FFFFFF] shrink-0">
          <div className="grid grid-cols-2 gap-2">
            {QUICK_REPLIES.map((phrase) => (
              <button
                key={phrase}
                type="button"
                onClick={() => sendReply(phrase)}
                className="min-h-[44px] px-2.5 py-2 rounded-xl bg-[#F1F5F9] dark:bg-[#1E293B] hc:bg-[#000000] border border-[#CBD5E1] dark:border-[#334155] hc:border-2 hc:border-[#FFFFFF] text-[#1E293B] dark:text-[#E2E8F0] hc:text-[#FFFFFF] font-bold text-xs text-center active:scale-[0.97] transition-transform truncate"
              >
                {phrase}
              </button>
            ))}
          </div>
        </div>

        {/* Simple Reply Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendReply(replyDraft);
          }}
          className="p-3 bg-[#FFFFFF] dark:bg-[#171D27] hc:bg-[#000000] flex items-center gap-2 shrink-0"
        >
          <input
            type="text"
            value={replyDraft}
            onChange={(e) => {
              setReplyDraft(e.target.value);
              onActivity();
            }}
            placeholder="Write a short reply..."
            aria-label="Write an email reply"
            className="flex-1 min-w-0 min-h-[48px] px-4 rounded-xl bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] border border-[#CBD5E1] dark:border-[#334155] hc:border-2 hc:border-[#FFFFFF] text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] hc:placeholder:text-[#CBD5E1] text-base font-medium"
          />
          <button
            type="submit"
            disabled={!replyDraft.trim()}
            className="min-h-[48px] px-4 rounded-xl bg-[#334155] dark:bg-[#475569] hc:bg-[#FACC15] disabled:bg-[#94A3B8] hc:disabled:bg-[#262626] hc:disabled:text-[#A3A3A3] text-white hc:text-[#000000] hc:border-2 hc:border-[#FFFFFF] font-bold flex items-center gap-1.5 shrink-0 active:scale-[0.97] transition-transform whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            <span>Reply</span>
          </button>
        </form>
      </div>
    );
  }

  // Inbox List View
  return (
    <div className="flex flex-col h-full bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] overflow-y-auto p-4 space-y-3">
      {emails.length === 0 ? (
        <div className="p-6 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] text-center">
          <p className="text-lg font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF]">
            No emails right now
          </p>
        </div>
      ) : (
        emails.map((email) => (
          <button
            key={email.id}
            type="button"
            onClick={() => openEmail(email.id)}
            className={`w-full min-h-[86px] p-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] flex items-center gap-3.5 text-left active:scale-[0.985] transition-all ${
              email.unread
                ? "border-2 border-[#334155] dark:border-[#94A3B8] hc:border-2 hc:border-[#FACC15]"
                : "border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF]"
            }`}
          >
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 hc:border-2 hc:border-[#000000] ${
                email.unread
                  ? "bg-[#334155] dark:bg-[#64748B] hc:bg-[#FACC15] text-white hc:text-[#000000]"
                  : "bg-[#EFECE6] dark:bg-[#242C38] hc:bg-[#FFFFFF] text-[#4B5565] dark:text-[#CBD5E1] hc:text-[#000000]"
              }`}
            >
              {email.unread ? (
                <Mail className="w-6 h-6" strokeWidth={2.4} />
              ) : (
                <MailOpen className="w-6 h-6" strokeWidth={2.2} />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between gap-2">
                <span
                  className={`font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] truncate ${
                    isXL ? "text-xl" : "text-lg"
                  }`}
                >
                  {email.fromName}
                </span>
                <span className="text-xs font-mono-tabular text-[#64748B] dark:text-[#94A3B8] hc:text-[#FEF08A] shrink-0">
                  {email.time}
                </span>
              </div>

              <p
                className={`truncate mt-0.5 ${
                  email.unread
                    ? "font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FACC15]"
                    : "font-medium text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A]"
                } ${isXL ? "text-base" : "text-sm"}`}
              >
                {email.unread ? `New · ${email.subject}` : email.subject}
              </p>
            </div>

            <ChevronRight className="w-6 h-6 text-[#64748B] dark:text-[#94A3B8] hc:text-[#FFFFFF] shrink-0" />
          </button>
        ))
      )}
    </div>
  );
}
