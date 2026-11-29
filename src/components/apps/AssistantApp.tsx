import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Send, Trash2, Volume2, VolumeX } from "lucide-react";
import type {
  AssistantMessage,
  CalendarEvent,
  Contact,
  NoteItem,
} from "../../types";
import {
  isVoiceInputSupported,
  speakText,
  startVoiceDictation,
  stopSpeaking,
} from "../../utils/speech";

interface AssistantAppProps {
  messages: AssistantMessage[];
  setMessages: React.Dispatch<React.SetStateAction<AssistantMessage[]>>;
  notes: NoteItem[];
  events: CalendarEvent[];
  contacts: Contact[];
  textSize: "large" | "xlarge";
  autoSpeak: boolean;
  onActivity: () => void;
}

const STARTER_PROMPTS = [
  "What day and time is it right now?",
  "What is on my calendar today?",
  "Where did I say I keep my keys and glasses?",
  "Who can I call if I need help?",
];

export function AssistantApp({
  messages,
  setMessages,
  notes,
  events,
  contacts,
  textSize,
  autoSpeak,
  onActivity,
}: AssistantAppProps) {
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const stopVoiceRef = useRef<(() => void) | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const voiceSupported = isVoiceInputSupported();
  const isXL = textSize === "xlarge";

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  useEffect(() => {
    return () => {
      stopVoiceRef.current?.();
      stopSpeaking();
    };
  }, []);

  const sendQuestion = async (rawQuestion: string) => {
    const question = rawQuestion.trim();
    if (!question || isLoading) return;

    onActivity();
    setError(null);
    setInput("");

    const timeStr = new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });

    const userMsg: AssistantMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: question,
      time: timeStr,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setIsLoading(true);

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: question,
          history: messages.slice(-8).map((m) => ({
            role: m.role,
            text: m.text,
          })),
          context: {
            currentDateTime: new Date().toLocaleString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "numeric",
              minute: "2-digit",
            }),
            notes: notes.map((n) => ({ title: n.title, content: n.content })),
            events: events.map((e) => ({
              title: e.title,
              date: e.date,
              time: e.time,
              location: e.location,
            })),
            contacts: contacts.map((c) => ({
              name: c.name,
              relation: c.relation,
              phone: c.phone,
            })),
          },
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };

      if (!response.ok || !data.reply) {
        setError(
          data.error ||
            "Could not reach the assistant right now. Please try again."
        );
        return;
      }

      const replyMsg: AssistantMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        text: data.reply,
        time: new Date().toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        }),
      };

      setMessages((prev) => [...prev, replyMsg]);
      onActivity();

      if (autoSpeak) {
        speakText(data.reply);
      }
    } catch {
      setError(
        "Unable to connect right now. Please check your connection and try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleVoice = () => {
    onActivity();
    if (isListening) {
      stopVoiceRef.current?.();
      stopVoiceRef.current = null;
      setIsListening(false);
      return;
    }

    setIsListening(true);
    stopVoiceRef.current = startVoiceDictation(
      (transcript) => {
        setIsListening(false);
        void sendQuestion(transcript);
      },
      () => {
        setIsListening(false);
      }
    );
  };

  const handleReadMessage = (msg: AssistantMessage) => {
    onActivity();
    if (speakingId === msg.id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(msg.id);
    speakText(msg.text);
  };

  return (
    <div className="flex flex-col h-full bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000]">
      {/* Conversation Feed */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5">
        {messages.length === 0 ? (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF]">
              <p
                className={`font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] ${
                  isXL ? "text-2xl" : "text-xl"
                }`}
              >
                How can I help today?
              </p>
              <p
                className={`mt-1.5 text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A] leading-relaxed ${
                  isXL ? "text-lg" : "text-base"
                }`}
              >
                Tap a question below, or type or speak anything you would like to
                know. I can also check your saved notes and today&apos;s calendar.
              </p>
            </div>

            <div className="space-y-2.5">
              <p className="text-sm font-semibold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A] px-1">
                Quick Questions
              </p>
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendQuestion(prompt)}
                  className={`w-full min-h-[56px] px-4 py-3 rounded-xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] hover:border-[#1D4ED8] dark:hover:border-[#60A5FA] hc:hover:border-[#FACC15] text-left font-semibold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] active:scale-[0.985] transition-all ${
                    isXL ? "text-lg" : "text-base"
                  }`}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between px-1">
              <span className="text-sm font-semibold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A]">
                Conversation
              </span>
              <button
                type="button"
                onClick={() => {
                  onActivity();
                  stopSpeaking();
                  setMessages([]);
                  setError(null);
                }}
                className="min-h-[40px] px-3 rounded-lg text-sm font-semibold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FACC15] hover:text-[#141923] dark:hover:text-white flex items-center gap-1.5 whitespace-nowrap"
              >
                <Trash2 className="w-4 h-4" />
                <span>Start Over</span>
              </button>
            </div>

            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    isUser ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[92%] rounded-2xl px-4 py-3.5 ${
                      isUser
                        ? "bg-[#1D4ED8] hc:bg-[#38BDF8] text-white hc:text-[#000000] hc:border-2 hc:border-[#FFFFFF]"
                        : "bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF]"
                    }`}
                  >
                    <p
                      className={`leading-relaxed whitespace-pre-wrap hc:font-semibold ${
                        isXL ? "text-xl" : "text-lg"
                      }`}
                    >
                      {msg.text}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between gap-4">
                      <span
                        className={`text-xs font-mono-tabular ${
                          isUser
                            ? "text-blue-100 hc:text-[#000000] hc:font-bold"
                            : "text-[#64748B] dark:text-[#94A3B8] hc:text-[#FEF08A]"
                        }`}
                      >
                        {isUser ? "You" : "Sidekick"} · {msg.time}
                      </span>

                      {!isUser && (
                        <button
                          type="button"
                          onClick={() => handleReadMessage(msg)}
                          className="min-h-[38px] px-3 rounded-lg bg-[#EFF4FF] dark:bg-[#23324D] hc:bg-[#FACC15] text-[#1D4ED8] dark:text-[#93C5FD] hc:text-[#000000] text-sm font-bold flex items-center gap-1.5 whitespace-nowrap active:scale-[0.97] transition-transform"
                        >
                          {speakingId === msg.id ? (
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
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="p-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FACC15] text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FACC15] font-semibold text-base">
                Sidekick is thinking...
              </div>
            )}
          </>
        )}

        {error && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-[#FEF2F2] dark:bg-[#3A1919] hc:bg-[#000000] border border-[#FCA5A5] dark:border-[#7F1D1D] hc:border-2 hc:border-[#FF6B6B] text-[#991B1B] dark:text-[#FECACA] hc:text-[#FF6B6B] text-base font-semibold"
          >
            {error}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Bottom Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendQuestion(input);
        }}
        className="p-3 bg-[#FFFFFF] dark:bg-[#171D27] hc:bg-[#000000] border-t border-[#DEDAD1] dark:border-[#242C38] hc:border-t-2 hc:border-[#FFFFFF] flex items-center gap-2 shrink-0"
      >
        {voiceSupported && (
          <button
            type="button"
            onClick={handleToggleVoice}
            aria-label={isListening ? "Stop listening" : "Speak your question"}
            className={`min-w-[52px] min-h-[52px] rounded-xl font-bold flex items-center justify-center shrink-0 transition-colors hc:border-2 hc:border-[#FFFFFF] ${
              isListening
                ? "bg-[#B91C1C] hc:bg-[#FF6B6B] text-white hc:text-[#000000]"
                : "bg-[#EFF4FF] dark:bg-[#23324D] hc:bg-[#000000] text-[#1D4ED8] dark:text-[#93C5FD] hc:text-[#FACC15]"
            }`}
          >
            {isListening ? (
              <MicOff className="w-6 h-6" />
            ) : (
              <Mic className="w-6 h-6" />
            )}
          </button>
        )}

        <input
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            onActivity();
          }}
          placeholder={isListening ? "Listening now..." : "Ask a question..."}
          aria-label="Ask Sidekick Assistant"
          className="flex-1 min-w-0 min-h-[52px] px-4 rounded-xl bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] border border-[#CBD5E1] dark:border-[#334155] hc:border-2 hc:border-[#FFFFFF] text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] placeholder:text-[#64748B] hc:placeholder:text-[#CBD5E1] text-base font-medium"
        />

        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="min-w-[52px] min-h-[52px] px-4 rounded-xl bg-[#1D4ED8] hc:bg-[#38BDF8] disabled:bg-[#94A3B8] hc:disabled:bg-[#262626] hc:disabled:text-[#A3A3A3] text-white hc:text-[#000000] hc:border-2 hc:border-[#FFFFFF] font-bold flex items-center justify-center gap-1.5 shrink-0 active:scale-[0.97] transition-transform"
        >
          <Send className="w-5 h-5" />
          <span className="whitespace-nowrap">Ask</span>
        </button>
      </form>
    </div>
  );
}
