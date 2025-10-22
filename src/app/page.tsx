"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { generateResponse } from "./actions";
import ReactMarkdown from "react-markdown";

type Role = "user" | "assistant" | "system";


type Message = {
  id: string;
  role: Role;
  content: string;
  createdAt: number;
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [aiTyping, setAiTyping] = useState(false);
  const [userTyping, setUserTyping] = useState(false);
  const [flightKey, setFlightKey] = useState(0);
  const [scareKey, setScareKey] = useState(0);

  const listRef = useRef<HTMLDivElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    // İlk odak
    textareaRef.current?.focus();
  }, []);

  useEffect(() => {
    // Mesaj geldiğinde alta kaydır
    const el = listRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, aiTyping]);

  const canSend = useMemo(() => input.trim().length > 0 && !aiTyping, [input, aiTyping]);

  async function generateQuestion() {


    const prompt = "Kullanıcıdan gelmiş gibi rastgele, gündelik bir sohbet başlatma mesajı üret. Bir cümlelik mesaj olmalı."


    const generateResponseForQuestion = generateResponse.bind(null, [], prompt)
    const response = await generateResponseForQuestion()
    const newMessages = [...messages, {
      id: crypto.randomUUID(),
      role: "user",
      content: response,
      createdAt: Date.now(),
    }]
    setMessages(newMessages as Message[])
    return newMessages
  }

  async function addMessage(role: Role, content: string) {
    const newMessages = [...messages, {
      id: crypto.randomUUID(),
      role,
      content,
      createdAt: Date.now(),
    },]
    setMessages(newMessages);
    await generateAiAnswer(newMessages);
  }

  async function generateAiAnswer(newMessages: Message[]) {

    const generateResponseForQuestion = generateResponse.bind(null, newMessages)
    const response = await generateResponseForQuestion()
    newMessages.push({
      id: crypto.randomUUID(),
      role: "assistant",
      content: response,
      createdAt: Date.now(),
    })
    setMessages(newMessages);
    // Uçuş animasyonunu tetikle
    setFlightKey(k => k + 1);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const text = input.trim();
    if (!text || aiTyping) return;

    setInput("");
    setAiTyping(true);
    await addMessage("user", text);
    // Burada AI cevabını üretin veya isteyin
    try {

    } finally {
      setAiTyping(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      formRef.current?.requestSubmit();
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 saksa-bg">
      <div className="w-full max-w-2xl flex flex-col gap-3">
        <header className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <img src="/saksagan.svg" alt="Saksağan" className="h-6 w-6" />
            <h1 className="text-lg font-medium tracking-tight">Saksağan Chat</h1>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-100 border border-gray-200 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-600 transition"
            onClick={() => { setMessages([]); setScareKey(k => k + 1); }}
            aria-label="Sohbeti Temizle"
            title="Sohbeti Temizle"
          >
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
              <path d="M7 9V15M10 9V15M13 9V15M4 5H16M15 5V17C15 17.55 14.55 18 14 18H6C5.45 18 5 17.55 5 17V5M7 5V3.5C7 2.67 7.67 2 8.5 2H11.5C12.33 2 13 2.67 13 3.5V5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
            Temizle
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1 px-3 py-1.5 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium rounded-md bg-green-100 dark:bg-green-700 text-green-700 dark:text-green-100 border border-green-200 dark:border-green-600 hover:bg-green-200 dark:hover:bg-green-600 transition"
            onClick={async () => {
              setInput("")
              setUserTyping(true);
              const newMessages = await generateQuestion()
              setUserTyping(false);
              setAiTyping(true);
              await addMessage("user", newMessages[0].content);
              setAiTyping(false);
            }}
            disabled={userTyping}
            aria-label="Rastgele Mesaj"
            title="Rastgele Mesaj Üret"
          >
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
              <path d="M10 2v4M10 18v-4M4.93 4.93l2.83 2.83M16.97 16.97l-2.83-2.83M2 10h4M18 10h-4M4.93 15.07l2.83-2.83M16.97 3.03l-2.83 2.83" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
            Rastgele Mesaj
          </button>
        </header>

        <div className="relative h-[72vh] sm:h-[70vh] rounded-2xl border border-black/5 dark:border-white/10 bg-white/60 dark:bg-black/30 backdrop-blur-md shadow-sm overflow-hidden">
          <div ref={listRef} className="h-full w-full overflow-y-auto p-4 pr-3 space-y-3 scroll-smooth">
            {messages.length === 0 && !userTyping && !aiTyping ? (
              <div className="h-full w-full flex items-center justify-center text-sm text-black/60 dark:text-white/60">
                Konuşmayı başlatın.
              </div>
            ) : (
              messages.map(m => (
                <MessageBubble key={m.id} role={m.role} content={m.content} />
              ))
            )}

            {aiTyping && (
              <div className="animate-in-up">
                <TypingBubble />
              </div>
            )}
            {userTyping && (
              <div className="animate-in-up">
                <UserBubble />
              </div>
            )}
          </div>

          <div className="absolute inset-x-0 bottom-0 pointer-events-none h-20 bg-linear-to-t from-sky-500/20 to-transparent" />
        </div>

        <form ref={formRef} onSubmit={handleSubmit} className="flex items-end gap-2">
          <div className="flex-1 rounded-xl border border-black/5 dark:border-white/10 bg-white/70 dark:bg-black/30 backdrop-blur-md shadow-sm px-3 py-2">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Mesajınızı yazın..."
              rows={1}
              className="block w-full resize-none bg-transparent outline-none text-sm leading-6 max-h-36 overflow-y-auto placeholder:text-black/40 dark:placeholder:text-white/40"
            />
          </div>
          <button
            type="submit"
            disabled={!canSend}
            className="inline-flex items-center justify-center h-10 w-10 rounded-xl bg-sky-600 text-white disabled:opacity-40 disabled:cursor-not-allowed shadow hover:brightness-110 active:scale-95 transition"
            aria-label="Gönder"
            title="Gönder (Enter)"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 12L21 3L14 21L11 13L3 12Z" fill="currentColor" />
            </svg>
          </button>
        </form>
      </div>
      {/* Uçan Saksağan Overlay */}
      <div className="pointer-events-none fixed inset-0 z-50">
        <div key={flightKey} className="magpie-flight absolute top-0 left-0">
          <img
            src="/saksagan.svg"
            alt="Uçan Saksağan"
            className="magpie-flap h-32 w-32 sm:h-40 sm:w-40"
          />
        </div>
      </div>
      {/* Jump Scare Saksağan */}
      <div className="pointer-events-none fixed inset-0 z-60 w-screen h-screen">
        <img
          key={scareKey}
          src="/saksagan.svg"
          alt="Saksağan Jump Scare"
          className="magpie-scare absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: "50%", top: "40%" }}
        />
      </div>
    </div>
  );
}

function MessageBubble({ role, content }: { role: Role; content: string }) {
  const isUser = role === "user";
  return (
    <div className={`flex items-end gap-2 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <Avatar label="AI" />
      )}
      <div
        className={`animate-in-up max-w-[75%] rounded-2xl px-3.5 py-2.5 text-sm leading-6 shadow-sm ${isUser
          ? "bg-sky-600 text-white"
          : "bg-black/4 dark:bg-white/6 text-foreground"
          }`}
      >
        <ReactMarkdown>{content}</ReactMarkdown>
      </div>
      {isUser && (
        <Avatar label="Siz" tone="emerald" />
      )}
    </div>
  );
}

function UserBubble() {
  return (
    <div className="flex items-end gap-2 justify-end ">
      <Avatar label="Siz" />
      <div className="max-w-[75%] rounded-2xl px-3.5 py-2.5 text-sm leading-6 shadow-sm bg-black/4 dark:bg-white/6 text-foreground">
        <div className="flex items-center gap-1 h-4">
          <span className="typing-dot inline-block h-1.5 w-1.5 rounded-full bg-foreground/60" />
          <span className="typing-dot inline-block h-1.5 w-1.5 rounded-full bg-foreground/60" />
          <span className="typing-dot inline-block h-1.5 w-1.5 rounded-full bg-foreground/60" />
        </div>
      </div>
    </div>
  );
}


function TypingBubble() {
  return (
    <div className="flex items-end gap-2 justify-start">
      <Avatar label="AI" />
      <div className="max-w-[75%] rounded-2xl px-3.5 py-2.5 text-sm leading-6 shadow-sm bg-black/4 dark:bg-white/6 text-foreground">
        <div className="flex items-center gap-1 h-4">
          <span className="typing-dot inline-block h-1.5 w-1.5 rounded-full bg-foreground/60" />
          <span className="typing-dot inline-block h-1.5 w-1.5 rounded-full bg-foreground/60" />
          <span className="typing-dot inline-block h-1.5 w-1.5 rounded-full bg-foreground/60" />
        </div>
      </div>
    </div>
  );
}

function Avatar({ label, tone = "zinc" }: { label: string; tone?: "zinc" | "emerald" }) {
  const color = tone === "emerald" ? "bg-sky-600 text-white" : "bg-black/10 dark:bg-white/10 text-foreground";
  return (
    <div className={`shrink-0 h-7 w-7 rounded-full grid place-items-center text-[10px] font-medium ${color}`}>
      {label}
    </div>
  );
}
