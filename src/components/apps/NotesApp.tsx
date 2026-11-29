import { useState } from "react";
import { ArrowLeft, Plus, Trash2, Volume2 } from "lucide-react";
import type { NoteItem } from "../../types";
import { speakText, stopSpeaking } from "../../utils/speech";

interface NotesAppProps {
  notes: NoteItem[];
  setNotes: React.Dispatch<React.SetStateAction<NoteItem[]>>;
  textSize: "large" | "xlarge";
  onActivity: () => void;
}

export function NotesApp({
  notes,
  setNotes,
  textSize,
  onActivity,
}: NotesAppProps) {
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const isXL = textSize === "xlarge";
  const selectedNote = notes.find((n) => n.id === selectedNoteId) ?? null;

  const createNewNote = () => {
    onActivity();
    const nowLabel = new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
    const newNote: NoteItem = {
      id: `note-${Date.now()}`,
      title: "",
      content: "",
      updatedAt: `Today · ${nowLabel}`,
      pinned: false,
    };
    setNotes((prev) => [newNote, ...prev]);
    setSelectedNoteId(newNote.id);
    setConfirmDeleteId(null);
  };

  const updateNote = (id: string, field: "title" | "content", value: string) => {
    onActivity();
    const nowLabel = new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
    setNotes((prev) =>
      prev.map((n) =>
        n.id === id
          ? {
              ...n,
              [field]: value,
              updatedAt: `Saved · ${nowLabel}`,
            }
          : n
      )
    );
  };

  const deleteNote = (id: string) => {
    onActivity();
    stopSpeaking();
    setNotes((prev) => prev.filter((n) => n.id !== id));
    setSelectedNoteId(null);
    setConfirmDeleteId(null);
  };

  // Note Editor View
  if (selectedNote) {
    return (
      <div className="flex flex-col h-full bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000]">
        <div className="px-3.5 py-2.5 bg-[#FFFFFF] dark:bg-[#171D27] hc:bg-[#000000] border-b border-[#DEDAD1] dark:border-[#242C38] hc:border-b-2 hc:border-[#FFFFFF] flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              onActivity();
              stopSpeaking();
              setSelectedNoteId(null);
              setConfirmDeleteId(null);
            }}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#EFECE6] dark:bg-[#232B38] hc:bg-[#FACC15] text-[#141923] dark:text-[#F3F5F8] hc:text-[#000000] font-bold text-sm flex items-center gap-1.5 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Notes</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onActivity();
                speakText(
                  `${selectedNote.title || "Note"}. ${selectedNote.content}`
                );
              }}
              className="min-h-[44px] px-3.5 rounded-xl bg-[#FEF3C7] dark:bg-[#3A2B12] hc:bg-[#FACC15] text-[#92400E] dark:text-[#FDE68A] hc:text-[#000000] font-bold text-sm flex items-center gap-1.5 whitespace-nowrap"
            >
              <Volume2 className="w-4 h-4" />
              <span>Read</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onActivity();
                setConfirmDeleteId(
                  confirmDeleteId === selectedNote.id ? null : selectedNote.id
                );
              }}
              aria-label="Delete note"
              className="min-w-[44px] min-h-[44px] rounded-xl border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FF6B6B] text-[#B91C1C] dark:text-[#FCA5A5] hc:text-[#FF6B6B] flex items-center justify-center"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        </div>

        {confirmDeleteId === selectedNote.id && (
          <div className="mx-4 mt-3 p-3.5 rounded-xl bg-[#FEF2F2] dark:bg-[#3A1919] hc:bg-[#000000] border border-[#FCA5A5] dark:border-[#7F1D1D] hc:border-2 hc:border-[#FF6B6B] flex items-center justify-between gap-3">
            <span className="text-sm font-bold text-[#991B1B] dark:text-[#FECACA] hc:text-[#FF6B6B]">
              Delete this note?
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="min-h-[40px] px-3 rounded-lg bg-white dark:bg-[#1B222D] hc:bg-[#000000] hc:border-2 hc:border-[#FFFFFF] text-[#141923] dark:text-white hc:text-[#FFFFFF] text-sm font-bold whitespace-nowrap"
              >
                Keep
              </button>
              <button
                type="button"
                onClick={() => deleteNote(selectedNote.id)}
                className="min-h-[40px] px-3 rounded-lg bg-[#B91C1C] hc:bg-[#FF6B6B] text-white hc:text-[#000000] text-sm font-bold whitespace-nowrap"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        )}

        <div className="flex-1 flex flex-col p-4 gap-3 overflow-y-auto">
          <input
            type="text"
            value={selectedNote.title}
            onChange={(e) => updateNote(selectedNote.id, "title", e.target.value)}
            placeholder="Note title..."
            aria-label="Note title"
            className={`w-full px-4 py-3 rounded-xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] placeholder:text-[#64748B] hc:placeholder:text-[#CBD5E1] ${
              isXL ? "text-2xl" : "text-xl"
            }`}
          />

          <textarea
            value={selectedNote.content}
            onChange={(e) =>
              updateNote(selectedNote.id, "content", e.target.value)
            }
            placeholder="Write anything you want to remember. Every word saves automatically..."
            aria-label="Note body"
            className={`flex-1 min-h-[240px] w-full p-4 rounded-xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] placeholder:text-[#64748B] hc:placeholder:text-[#CBD5E1] leading-relaxed resize-none ${
              isXL ? "text-xl" : "text-lg"
            }`}
          />

          <p className="text-xs font-mono-tabular font-semibold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A] text-right">
            {selectedNote.updatedAt} · Auto-saved
          </p>
        </div>
      </div>
    );
  }

  // Notes List View
  return (
    <div className="flex flex-col h-full bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000]">
      <div className="p-4 pb-2 shrink-0">
        <button
          type="button"
          onClick={createNewNote}
          className="w-full min-h-[56px] rounded-2xl bg-[#B45309] hover:bg-[#92400E] hc:bg-[#FACC15] text-white hc:text-[#000000] hc:border-2 hc:border-[#FFFFFF] font-bold text-lg flex items-center justify-center gap-2 active:scale-[0.985] transition-transform"
        >
          <Plus className="w-6 h-6" strokeWidth={2.6} />
          <span>Write a New Note</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 pt-2 space-y-3">
        {notes.length === 0 ? (
          <div className="p-6 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] text-center">
            <p className="text-lg font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF]">
              No notes saved yet
            </p>
            <p className="text-base text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A] mt-1">
              Tap the button above to write down reminders, addresses, or daily
              lists.
            </p>
          </div>
        ) : (
          notes.map((note) => (
            <button
              key={note.id}
              type="button"
              onClick={() => {
                onActivity();
                setSelectedNoteId(note.id);
              }}
              className="w-full p-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] hover:border-[#B45309] hc:hover:border-[#FACC15] text-left active:scale-[0.985] transition-all"
            >
              <p
                className={`font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] truncate ${
                  isXL ? "text-2xl" : "text-xl"
                }`}
              >
                {note.title || "Untitled Note"}
              </p>
              <p
                className={`mt-1 text-[#4B5565] dark:text-[#A3B1C6] hc:text-[#FEF08A] line-clamp-2 leading-relaxed ${
                  isXL ? "text-lg" : "text-base"
                }`}
              >
                {note.content || "Empty note — tap to write"}
              </p>
              <p className="mt-2 text-xs font-mono-tabular font-semibold text-[#64748B] dark:text-[#94A3B8] hc:text-[#FFFFFF]">
                {note.pinned ? "Important · " : ""}
                {note.updatedAt}
              </p>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
