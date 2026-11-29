import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ChevronRight, Send } from "lucide-react";
import type { Contact, TextThread } from "../../types";

interface TextAppProps {
  contacts: Contact[];
  threads: TextThread[];
  setThreads: React.Dispatch<React.SetStateAction<TextThread[]>>;
  textSize: "large" | "xlarge";
  onActivity: () => void;
}

const QUICK_REPLIES = [
  "I am doing well",
  "Please call me",
  "Yes, thank you",
  "See you soon",
];

export function TextApp({
  contacts,
  threads,
  setThreads,
  textSize,
  onActivity,
}: TextAppProps) {
  const [selectedContactId, setSelectedContactId] = useState<string | null>(
    null
  );
  const [draft, setDraft] = useState("");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const isXL = textSize === "xlarge";

  const selectedContact = contacts.find((c) => c.id === selectedContactId);
  const selectedThread = threads.find((t) => t.contactId === selectedContactId);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [selectedThread?.messages.length, selectedContactId]);

  const openThread = (contactId: string) => {
    onActivity();
    setSelectedContactId(contactId);
    setThreads((prev) =>
      prev.map((t) =>
        t.contactId === contactId ? { ...t, unread: false } : t
      )
    );
  };

  const sendMessage = (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || !selectedContactId) return;

    onActivity();
    setDraft("");

    const timeLabel = new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });

    const newMsg = {
      id: `tm-${Date.now()}`,
      sender: "me" as const,
      text: clean,
      time: timeLabel,
    };

    setThreads((prev) => {
      const exists = prev.some((t) => t.contactId === selectedContactId);
      if (exists) {
        return prev.map((t) =>
          t.contactId === selectedContactId
            ? { ...t, unread: false, messages: [...t.messages, newMsg] }
            : t
        );
      }
      return [
        { contactId: selectedContactId, unread: false, messages: [newMsg] },
        ...prev,
      ];
    });
  };

  // Single Thread View
  if (selectedContact) {
    const messages = selectedThread?.messages ?? [];
    return (
      <div className="flex flex-col h-full bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000]">
        {/* Clear Contact Sub-Header */}
        <div className="px-3.5 py-2.5 bg-[#FFFFFF] dark:bg-[#171D27] hc:bg-[#000000] border-b border-[#DEDAD1] dark:border-[#242C38] hc:border-b-2 hc:border-[#FFFFFF] flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              onActivity();
              setSelectedContactId(null);
            }}
            className="min-h-[44px] px-3 rounded-xl bg-[#EFECE6] dark:bg-[#232B38] hc:bg-[#FACC15] text-[#141923] dark:text-[#F3F5F8] hc:text-[#000000] font-bold text-sm flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>People</span>
          </button>
          <div className="min-w-0">
            <p className="font-bold text-lg text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] truncate leading-tight">
              {selectedContact.name}
            </p>
            <p className="text-xs font-semibold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A] truncate">
              {selectedContact.relation}
            </p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 ? (
            <p className="text-base text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A] text-center py-8">
              No messages with {selectedContact.name} yet. Tap a quick reply below
              to say hello.
            </p>
          ) : (
            messages.map((msg) => {
              const isMe = msg.sender === "me";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-4 py-3 ${
                      isMe
                        ? "bg-[#0F766E] hc:bg-[#2DD4BF] text-white hc:text-[#000000] hc:border-2 hc:border-[#FFFFFF]"
                        : "bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF]"
                    }`}
                  >
                    <p
                      className={`leading-relaxed hc:font-semibold ${
                        isXL ? "text-xl" : "text-lg"
                      }`}
                    >
                      {msg.text}
                    </p>
                    <p
                      className={`mt-1.5 text-xs font-mono-tabular ${
                        isMe
                          ? "text-teal-100 hc:text-[#000000] hc:font-bold"
                          : "text-[#64748B] dark:text-[#94A3B8] hc:text-[#FEF08A]"
                      }`}
                    >
                      {isMe ? "You" : selectedContact.name} · {msg.time}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* One-Tap Quick Replies */}
        <div className="px-3 pt-2.5 pb-1.5 bg-[#FFFFFF] dark:bg-[#171D27] hc:bg-[#000000] border-t border-[#DEDAD1] dark:border-[#242C38] hc:border-t-2 hc:border-[#FFFFFF] shrink-0">
          <div className="grid grid-cols-2 gap-2">
            {QUICK_REPLIES.map((phrase) => (
              <button
                key={phrase}
                type="button"
                onClick={() => sendMessage(phrase)}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-[#F0FDFA] dark:bg-[#132E2C] hc:bg-[#000000] border border-[#99F6E4] dark:border-[#1F4E4A] hc:border-2 hc:border-[#2DD4BF] text-[#0F766E] dark:text-[#5EEAD4] hc:text-[#2DD4BF] font-bold text-sm text-center active:scale-[0.97] transition-transform truncate"
              >
                {phrase}
              </button>
            ))}
          </div>
        </div>

        {/* Compose Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(draft);
          }}
          className="p-3 bg-[#FFFFFF] dark:bg-[#171D27] hc:bg-[#000000] flex items-center gap-2 shrink-0"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              onActivity();
            }}
            placeholder="Write a message..."
            aria-label="Write a text message"
            className="flex-1 min-w-0 min-h-[50px] px-4 rounded-xl bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] border border-[#CBD5E1] dark:border-[#334155] hc:border-2 hc:border-[#FFFFFF] text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] hc:placeholder:text-[#CBD5E1] text-base font-medium"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="min-h-[50px] px-4 rounded-xl bg-[#0F766E] hc:bg-[#2DD4BF] disabled:bg-[#94A3B8] hc:disabled:bg-[#262626] hc:disabled:text-[#A3A3A3] text-white hc:text-[#000000] hc:border-2 hc:border-[#FFFFFF] font-bold flex items-center gap-1.5 shrink-0 active:scale-[0.97] transition-transform whitespace-nowrap"
          >
            <Send className="w-5 h-5" />
            <span>Send</span>
          </button>
        </form>
      </div>
    );
  }

  // Contact Conversations List
  return (
    <div className="flex flex-col h-full bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] overflow-y-auto p-4 space-y-3">
      {contacts.map((contact) => {
        const thread = threads.find((t) => t.contactId === contact.id);
        const latest = thread?.messages[thread.messages.length - 1];
        return (
          <button
            key={contact.id}
            type="button"
            onClick={() => openThread(contact.id)}
            className="w-full min-h-[84px] p-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] hover:border-[#0F766E] hc:hover:border-[#FACC15] flex items-center gap-3.5 text-left active:scale-[0.985] transition-all"
          >
            <div
              className="w-13 h-13 rounded-xl text-white font-extrabold text-lg flex items-center justify-center shrink-0 hc:border-2 hc:border-[#FFFFFF]"
              style={{ backgroundColor: contact.accentColor }}
            >
              {contact.initials}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between gap-2">
                <span
                  className={`font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] truncate ${
                    isXL ? "text-2xl" : "text-xl"
                  }`}
                >
                  {contact.name}
                </span>
                {latest && (
                  <span className="text-xs font-mono-tabular text-[#64748B] dark:text-[#94A3B8] hc:text-[#FEF08A] shrink-0">
                    {latest.time}
                  </span>
                )}
              </div>

              {thread?.unread ? (
                <p className="text-sm font-bold text-[#0F766E] dark:text-[#5EEAD4] hc:text-[#2DD4BF] mt-0.5">
                  New message · Tap to read
                </p>
              ) : (
                <p className="text-sm font-medium text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A] truncate mt-0.5">
                  {latest ? latest.text : `Start a message with ${contact.name}`}
                </p>
              )}
            </div>

            <ChevronRight className="w-6 h-6 text-[#64748B] dark:text-[#94A3B8] hc:text-[#FFFFFF] shrink-0" />
          </button>
        );
      })}
    </div>
  );
}
