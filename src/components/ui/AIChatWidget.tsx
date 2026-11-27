"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { X, Send, Loader2, Mic, MicOff } from "lucide-react";
import { triggerHaptic } from "@/components/providers/PWAProvider";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function AIChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Assalamu'alaikum! Saya Usth. Halwaa, asisten pribadi Kang Chamdan. Ada yang bisa saya bantu terkait karya teknologi, risalah turats, atau rencana kolaborasi sistem?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) setOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const startVoiceInput = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Browser Anda belum mendukung input suara (Web Speech API).");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = "id-ID";
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInput(transcript);
        }
      };
      recognition.onerror = () => setIsListening(false);
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, loading]);

  const handleSend = async (text?: string) => {
    const prompt = text || input;
    if (!prompt.trim() || loading) return;

    const newMsgs: Message[] = [
      ...messages,
      { role: "user", content: prompt.trim() },
    ];
    setMessages(newMsgs);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMsgs }),
      });

      const data = await res.json();
      if (data.reply) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.reply },
        ]);
      } else {
        throw new Error();
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Afwan, terjadi kendala saat menghubungi server AI. Anda dapat langsung bertanya ke Kang Chamdan via WhatsApp di pojok kanan bawah.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickQuestions = [
    "Apa saja sistem yang dibangun Kang Chamdan?",
    "Bagaimana latar belakang Ma'had Aly Lirboyo?",
    "Cara menghubungi untuk kolaborasi proyek?",
  ];

  return (
    <>
      {!open && (
        <div className="fixed bottom-6 left-6 z-40">
          <button
            type="button"
            onClick={() => {
              triggerHaptic(20);
              setOpen(true);
            }}
            className="flex items-center gap-3 pl-2 pr-4 py-2 bg-[var(--bg-card)] border-2 border-[var(--border-ink)] shadow-[4px_4px_0_var(--border-ink)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_var(--border-ink)] transition-all duration-150 group"
            aria-label="Tanya Usth. Halwaa"
          >
            <div className="relative w-10 h-10 overflow-hidden border-2 border-[var(--border-ink)] bg-[var(--bg-band)] shrink-0">
              <Image
                src="/images/halwaa.png"
                alt="Usth. Halwaa"
                fill
                sizes="40px"
                className="object-cover object-top"
                priority
              />
            </div>
            <div className="text-left">
              <div className="text-xs sm:text-sm font-serif font-bold text-[var(--ink)] leading-none mb-1">
                Usth. Halwaa
              </div>
              <div className="inline-block px-1.5 py-0.5 bg-[#F2D68F] text-[#241A15] border border-[#241A15] text-[10px] font-mono font-bold leading-none">
                ASISTEN ARSIP
              </div>
            </div>
          </button>
        </div>
      )}

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Tanya Usth. Halwaa"
          className="fixed inset-0 bg-[#241A15]/75 z-[9999] flex items-center justify-center p-3 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="w-full max-w-3xl h-[85vh] overflow-hidden flex flex-col shadow-[8px_8px_0_var(--border-ink)] bg-[var(--bg-card)] border-2 border-[var(--border-ink)] relative">
            {/* Header */}
            <div className="bg-[var(--bg-band)] border-b-2 border-[var(--border-ink)] px-5 sm:px-6 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="relative w-11 h-11 overflow-hidden border-2 border-[var(--border-ink)] bg-[var(--bg-card)] shrink-0">
                  <Image
                    src="/images/halwaa.png"
                    alt="Usth. Halwaa"
                    fill
                    sizes="44px"
                    className="object-cover object-top"
                  />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base sm:text-lg text-[var(--ink)] leading-tight">
                    Tanya Usth. Halwaa
                  </h3>
                  <p className="text-xs text-[var(--terra)] font-mono font-bold mt-0.5">
                    Asisten Pribadi Chamdan
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup dialog tanya Usth. Halwaa"
                className="p-2 retro-btn-outline"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Chat Area */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-sm bg-[var(--bg-paper)]"
            >
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex ${
                    m.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {m.role === "assistant" ? (
                    <div className="flex items-start gap-2.5 max-w-[85%] sm:max-w-[75%]">
                      <div className="relative w-8 h-8 overflow-hidden border-2 border-[var(--border-ink)] bg-[var(--bg-band)] shrink-0 mt-1">
                        <Image
                          src="/images/halwaa.png"
                          alt="Usth. Halwaa"
                          fill
                          sizes="32px"
                          className="object-cover object-top"
                        />
                      </div>
                      <div className="bg-[var(--bg-card)] text-[var(--ink)] px-4 py-3 border-2 border-[var(--border-ink)] shadow-[3px_3px_0_var(--border-ink)] leading-relaxed text-xs sm:text-sm">
                        {m.content}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-[var(--terra)] text-[#FFFDF8] px-4 py-3 border-2 border-[var(--border-ink)] shadow-[3px_3px_0_var(--border-ink)] max-w-[80%] leading-relaxed text-xs sm:text-sm">
                      {m.content}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex justify-start items-start gap-2.5">
                  <div className="relative w-8 h-8 overflow-hidden border-2 border-[var(--border-ink)] bg-[var(--bg-band)] shrink-0 mt-1">
                    <Image
                      src="/images/halwaa.png"
                      alt="Usth. Halwaa"
                      fill
                      sizes="32px"
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="bg-[var(--bg-card)] text-[var(--ink)] px-4 py-3 border-2 border-[var(--border-ink)] flex items-center gap-2 text-xs sm:text-sm font-mono">
                    <Loader2 className="w-4 h-4 animate-spin text-[var(--terra)]" aria-hidden="true" />
                    <span>Usth. Halwaa sedang menulis jawaban...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Suggestions */}
            <div className="px-4 sm:px-6 py-2.5 bg-[var(--bg-band)] border-t-2 border-[var(--border-ink)] flex items-center gap-2 overflow-x-auto shrink-0">
              {quickQuestions.map((q, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => handleSend(q)}
                  className="whitespace-nowrap px-3 py-1.5 bg-[var(--bg-card)] hover:bg-[#F2D68F] hover:text-[#241A15] text-xs font-mono font-bold text-[var(--ink)] border border-[var(--border-ink)] transition-colors shrink-0"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input Area */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-4 sm:px-6 bg-[var(--bg-card)] border-t-2 border-[var(--border-ink)] flex items-center gap-2.5 shrink-0"
            >
              <input
                type="text"
                aria-label="Tulis pertanyaan untuk Usth. Halwaa"
                placeholder={
                  isListening
                    ? "Mendengarkan suara Anda..."
                    : "Tanyakan seputar Kang Chamdan, karya, atau sanad..."
                }
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-grow retro-input px-4 py-3 text-xs sm:text-sm"
              />
              <button
                type="button"
                onClick={startVoiceInput}
                aria-label={
                  isListening
                    ? "Sedang mendengarkan suara"
                    : "Gunakan input suara mikrofon"
                }
                className={`p-3 border-2 border-[var(--border-ink)] transition-colors shrink-0 ${
                  isListening
                    ? "bg-[var(--alert)] text-[#FFFDF8]"
                    : "bg-[var(--bg-band)] text-[var(--ink)] hover:bg-[#F2D68F] hover:text-[#241A15]"
                }`}
              >
                {isListening ? (
                  <MicOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Mic className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Kirim pesan pertanyaan ke Usth. Halwaa"
                className="w-11 h-11 retro-btn-terra disabled:opacity-50 flex items-center justify-center shrink-0"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
