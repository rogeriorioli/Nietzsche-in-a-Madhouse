"use client";

import { useState, useRef, useEffect, useCallback } from "react";

interface Message {
  id: string;
  role: "user" | "ai";
  text: string;
}

const SUGGESTIONS = [
  "Should I brush my teeth?",
  "I'm going to drink some water.",
  "Should I sleep earlier?",
  "I'll exercise today.",
  "Should I eat a salad?",
  "Should I go to the doctor?",
  "I'm going to save money.",
  "I want to be a better person.",
];

/* ───── Nietzsche SVG Illustration ───── */
function NietzscheIllustration() {
  return (
    <svg
      width="320"
      height="160"
      viewBox="0 0 220 110"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Nietzsche sitting dramatically"
      role="img"
    >
      {/* ── Chair ── */}
      <rect x="62" y="78" width="96" height="6" rx="3" fill="#c9b99a" />
      <rect x="66" y="84" width="6" height="22" rx="3" fill="#b8a48a" />
      <rect x="148" y="84" width="6" height="22" rx="3" fill="#b8a48a" />
      {/* Chair back */}
      <rect x="136" y="42" width="6" height="36" rx="3" fill="#b8a48a" />

      {/* ── Body (coat) ── */}
      <ellipse cx="108" cy="68" rx="30" ry="22" fill="#2d2820" />
      {/* Lapels */}
      <path d="M95 52 L103 68 L108 60 L113 68 L121 52 Q108 46 95 52Z" fill="#1a1512" />
      {/* White shirt / cravat */}
      <path d="M104 60 L108 72 L112 60 L110 54 L108 58 L106 54Z" fill="#f0ebe0" />

      {/* ── Legs / trousers ── */}
      <rect x="84" y="78" width="18" height="20" rx="4" fill="#1a1512" />
      <rect x="112" y="78" width="18" height="20" rx="4" fill="#1a1512" />
      {/* Shoes */}
      <ellipse cx="93" cy="100" rx="12" ry="5" fill="#0d0b09" />
      <ellipse cx="121" cy="100" rx="12" ry="5" fill="#0d0b09" />

      {/* ── Arms ── */}
      {/* Left arm - crossed */}
      <path d="M78 58 Q72 65 80 75 Q88 72 90 68 Q86 60 78 58Z" fill="#2d2820" />
      {/* Right arm - crossed over */}
      <path d="M138 58 Q144 63 134 72 Q126 70 124 66 Q128 58 138 58Z" fill="#2d2820" />

      {/* ── Neck ── */}
      <rect x="102" y="40" width="12" height="14" rx="4" fill="#d4a882" />

      {/* ── Head ── */}
      <ellipse cx="108" cy="30" rx="18" ry="20" fill="#d4a882" />

      {/* ── Hair (receding, dramatic) ── */}
      <path d="M90 22 Q92 10 108 10 Q124 10 126 22 Q120 14 108 14 Q96 14 90 22Z" fill="#2a1a0a" />
      {/* Side hair */}
      <path d="M90 22 Q86 28 88 36" stroke="#2a1a0a" strokeWidth="3" strokeLinecap="round" />
      <path d="M126 22 Q130 28 128 36" stroke="#2a1a0a" strokeWidth="3" strokeLinecap="round" />

      {/* ── Eyebrows (very dramatic, furrowed) ── */}
      <path d="M96 22 Q100 18 104 22" stroke="#1a0e04" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M112 22 Q116 18 120 22" stroke="#1a0e04" strokeWidth="2.5" strokeLinecap="round" fill="none" />

      {/* ── Eyes (intense glare) ── */}
      <ellipse cx="100" cy="26" rx="4" ry="3.5" fill="#fff" />
      <ellipse cx="116" cy="26" rx="4" ry="3.5" fill="#fff" />
      <circle cx="101" cy="27" r="2.5" fill="#1a0e04" />
      <circle cx="117" cy="27" r="2.5" fill="#1a0e04" />
      {/* Eye glints */}
      <circle cx="102" cy="26" r="0.8" fill="#fff" />
      <circle cx="118" cy="26" r="0.8" fill="#fff" />

      {/* ── THE MUSTACHE (iconic, massive) ── */}
      <path
        d="M92 36 Q96 32 100 35 Q104 38 108 36 Q112 34 116 37 Q120 40 124 36"
        stroke="#1a0e04"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Mustache volume */}
      <path
        d="M91 37 Q97 34 100 37 Q104 40 108 37 Q112 34 116 38 Q120 42 125 38"
        stroke="#2a1a0a"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />

      {/* ── Speech bubble ── */}
      <rect x="0" y="0" width="82" height="30" rx="8" fill="#fff4f2" stroke="#f0c8c0" strokeWidth="1" />
      <path d="M22 30 L16 38 L28 30Z" fill="#fff4f2" stroke="#f0c8c0" strokeWidth="1" />
      <text x="10" y="12" fontSize="8" fill="#c0392b" fontFamily="Georgia, serif" fontStyle="italic">
        Gott ist tot...
      </text>
      <text x="10" y="22" fontSize="7.5" fill="#7a5040" fontFamily="Georgia, serif" fontStyle="italic">
        ...also argue me.
      </text>
    </svg>
  );
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const feedEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const resize = () => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 130) + "px";
  };

  const send = useCallback(
    async (text: string) => {
      const q = text.trim();
      if (!q || isLoading) return;

      const userMsg: Message = { id: `u-${Date.now()}`, role: "user", text: q };
      setMessages((p) => [...p, userMsg]);
      setInput("");
      setIsLoading(true);
      setError(null);
      if (inputRef.current) inputRef.current.style.height = "auto";

      const history = messages.map((m) => ({ role: m.role, text: m.text }));

      try {
        const res = await fetch("/api/argue", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: q, history }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setMessages((p) => [
          ...p,
          { id: `a-${Date.now()}`, role: "ai", text: data.response },
        ]);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Nietzsche in a Madhouse is temporarily confined to solitary. Try again."
        );
      } finally {
        setIsLoading(false);
        setTimeout(() => inputRef.current?.focus(), 80);
      }
    },
    [isLoading, messages]
  );

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  };

  return (
    <div id="shell">

{/* ── Feed ── */}
      <main className="feed" role="log" aria-live="polite">
        {messages.length > 0 && (
          <button
            className="back-btn"
            onClick={() => { setMessages([]); setError(null); }}
            aria-label="Back to start"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
            Back
          </button>
        )}
        {messages.length === 0 && !isLoading && (
          <div className="welcome">
            <p className="app-name">Nietzsche in a Madhouse</p>
            <h2>What would you like<br />me to argue against?</h2>
            <p className="welcome-sub">
              Present any obvious, healthy, or sensible decision — and I,
              armed with the full arsenal of Western philosophy, shall dismantle it.
            </p>
            <div className="divider" />
            <span className="pills-label">Try one of these…</span>
            <div className="pills">
              {SUGGESTIONS.map((s) => (
                <button key={s} className="pill" onClick={() => send(s)}>{s}</button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => (
          <div key={m.id} className={`msg ${m.role === "user" ? "user" : "ai"}`}>
            <div className={`avatar ${m.role === "user" ? "usr" : "ai"}`} aria-hidden="true">
              {m.role === "user" ? "🧑" : "🧐"}
            </div>
            <div className={`bubble ${m.role === "user" ? "user" : "ai"}`}>
              {m.role === "ai" && (
                <div className="bubble-label">Nietzsche in a Madhouse</div>
              )}
              {m.text}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="typing">
            <div className="avatar ai" aria-hidden="true">🧐</div>
            <div className="tdots" aria-label="Thinking...">
              <div className="tdot" /><div className="tdot" /><div className="tdot" />
            </div>
          </div>
        )}

        {error && <div className="error" role="alert">⚠️ {error}</div>}
        <div ref={feedEndRef} />
      </main>

      {/* ── Input Zone ── */}
      <footer className="input-zone">
        <div className="nietzsche-wrap" aria-hidden="true">
          <NietzscheIllustration />
        </div>
        <div className="input-row">
          <textarea
            ref={inputRef}
            id="question-input"
            className="input-ta"
            value={input}
            onChange={(e) => { setInput(e.target.value); resize(); }}
            onKeyDown={onKey}
            placeholder="Describe your sinfully obvious decision…"
            rows={1}
            disabled={isLoading}
            aria-label="Question input"
          />
          <button
            className="send-btn"
            onClick={() => send(input)}
            disabled={isLoading || !input.trim()}
            aria-label="Send"
          >
            {isLoading ? (
              <span style={{ fontSize: 14 }}>🔥</span>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
              </svg>
            )}
          </button>
        </div>
        <p className="input-hint">↵ Send · Shift+↵ New line · Powered by Gemini</p>
      </footer>
    </div>
  );
}
