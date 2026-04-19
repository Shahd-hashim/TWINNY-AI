import React, { useMemo, useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import twinnyLogo from "@/assets/chat-logo.png";

type Tab = "home" | "messages" | "help";
type Role = "user" | "assistant";


type LocalMsg = {
  id: string;
  role: Role;
  content: string;
};

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [showChat, setShowChat] = useState(false);

  const [message, setMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  // ✅ local-only conversation (no DB)
  const [messages, setMessages] = useState<LocalMsg[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Welcome to twinny 👋 Ask me anything about Digital Twins, automations, approvals, integrations, or pricing.",
    },
  ]);

  const listRef = useRef<HTMLDivElement | null>(null);

  const resetToHome = () => {
    setShowChat(false);
    setActiveTab("home");
  };

  useEffect(() => {
    if (!listRef.current) return;
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, isTyping, showChat]);

  const quickActions = useMemo(
    () => [
      {
        title: "Send us a message",
        desc: "Ask anything about twinny in seconds",
        onClick: () => setShowChat(true),
      },
      {
        title: "Automate emails & replies",
        desc: "Your Twin drafts replies in your voice (with approval)",
        onClick: () => setShowChat(true),
      },
      {
        title: "Task automation",
        desc: "Summaries, follow-ups, decisions — all controlled by you",
        onClick: () => setShowChat(true),
      },
    ],
    []
  );

  const helpTopics = useMemo(
    () => [
      { title: "What is a Digital Twin?", desc: "How it learns your style and stays consistent" },
      { title: "Approvals & safety", desc: "You stay in control before anything is sent" },
      { title: "Integrations", desc: "Email, docs, CRM… connect when you’re ready" },
      { title: "Pricing & plans", desc: "What you get and who it’s for" },
    ],
    []
  );

  const askAssistant = async (userText: string) => {
    setIsTyping(true);

    try {
      // ✅ optional: send last 8 msgs as context (still not saved)
      const context = [
        ...messages,
        { id: "u", role: "user" as const, content: userText },
      ]
        .slice(-8)
        .map((m) => ({ role: m.role, content: m.content }));

      const { data, error } = await supabase.functions.invoke("landing-chat", {
        body: {
          message: userText,
          messages: context,
          page: typeof window !== "undefined" ? window.location.pathname : "/",
        },
      });

      if (error) throw error;

      const reply =
        (data?.reply ?? data?.content ?? "").toString() ||
        "Got it. Tell me what you want to achieve with your digital twin, and I’ll guide you.";

      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: "assistant", content: reply },
      ]);
    } catch (e) {
      console.error(e);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: "Sorry—something went wrong. Try again in a moment.",
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSend = async () => {
    const text = message.trim();
    if (!text || isTyping) return;

    setMessage("");
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", content: text },
    ]);
    await askAssistant(text);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 pr-4">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="
              absolute bottom-16 sm:bottom-20 right-0
              w-[min(92vw,400px)] sm:w-[400px]
              h-[min(78vh,640px)] sm:h-[640px]
              max-h-[calc(100vh-120px)]
              rounded-3xl shadow-2xl overflow-hidden
              flex flex-col
              border border-black/10
              bg-white/40 backdrop-blur
            "
          >
            {/* ✅ Full panel gradient (exact vibe) */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute inset-0 bg-gradient-to-b from-emerald-950 via-emerald-900 via-40% to-white to-78%" />
              <div className="absolute -top-24 -left-20 h-80 w-80 rounded-full bg-emerald-300/18 blur-3xl" />
              <div className="absolute -top-20 -right-24 h-96 w-96 rounded-full bg-teal-300/14 blur-3xl" />
              <div className="absolute bottom-24 left-10 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
            </div>

            <div className="relative z-10 flex flex-col h-full">
              {/* HEADER */}
              <div className="px-4 sm:px-5 pt-4 pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="grid grid-cols-3 gap-0.5 flex-shrink-0">
                      <div className="w-2.5 h-2.5 bg-emerald-300 rounded-[2px]" />
                      <div className="w-2.5 h-2.5 bg-emerald-300 rounded-[2px]" />
                      <div className="w-2.5 h-2.5 bg-emerald-300 rounded-[2px]" />
                      <div className="w-2.5 h-2.5 bg-transparent rounded-[2px]" />
                      <div className="w-2.5 h-2.5 bg-emerald-300 rounded-[2px]" />
                      <div className="w-2.5 h-2.5 bg-transparent rounded-[2px]" />
                    </div>

                    <div className="min-w-0">
                      <p className="text-white font-semibold leading-tight truncate">
                        twinny
                      </p>
                      <p className="text-emerald-100/80 text-xs leading-tight truncate">
                        AI persona • Automations • You stay in control
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <div className="w-9 h-9 rounded-full bg-white/10 border border-white/10 flex items-center justify-center text-white font-semibold text-sm">
                      T
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsOpen(false)}
                      className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 flex items-center justify-center text-white/80 hover:text-white transition"
                      aria-label="Close"
                    >
                      <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>

                {!showChat && (
                  <div className="mt-5">
                    <p className="text-white text-[28px] sm:text-[30px] font-bold leading-tight">
                      Hi there <span className="align-middle">👋</span>
                    </p>
                    <p className="text-emerald-200 text-[22px] sm:text-[24px] font-semibold leading-tight mt-1">
                      What can we help with?
                    </p>
                  </div>
                )}
              </div>

              {/* CONTENT */}
              <div className="flex-1 overflow-hidden px-3 sm:px-4 pb-3">
                <AnimatePresence mode="wait">
                  {showChat ? (
                    <motion.div
                      key="chat"
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      className="h-full flex flex-col"
                    >
                      {/* chat top bar */}
                      <div className="flex items-center justify-between px-1 pb-3">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            resetToHome();
                          }}
                          className="w-10 h-10 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 text-white/90 flex items-center justify-center transition"
                          aria-label="Back"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                          </svg>
                        </button>

                        <div className="text-center">
                          <p className="text-white font-semibold text-sm leading-tight">
                            twinny Assistant
                          </p>
                          <p className="text-emerald-100/80 text-xs leading-tight">
                            Landing helper
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setIsOpen(false)}
                          className="w-10 h-10 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 text-white/90 flex items-center justify-center transition"
                          aria-label="Close"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>

                      {/* chat card (white body) */}
                      <div className="flex-1 min-h-0 rounded-3xl bg-white shadow-xl border border-black/5 overflow-hidden">
                        {/* messages */}
                        <div
                          ref={listRef}
                          className="h-full flex flex-col gap-3 p-4 overflow-y-auto"
                        >
                          {messages.map((m) => (
                            <div
                              key={m.id}
                              className={m.role === "user" ? "flex justify-end" : "flex justify-start"}
                            >
                              <div
                                className={
                                  m.role === "user"
                                    ? "max-w-[85%] bg-emerald-950 text-white rounded-2xl rounded-tr-md px-4 py-2.5 text-sm shadow-sm"
                                    : "max-w-[85%] bg-gray-50 text-gray-800 rounded-2xl rounded-tl-md px-4 py-2.5 text-sm shadow-sm border border-gray-100"
                                }
                              >
                                <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                              </div>
                            </div>
                          ))}

                          {isTyping && (
                            <div className="flex justify-start">
                              <div className="bg-gray-50 text-gray-800 rounded-2xl rounded-tl-md px-4 py-2.5 text-sm shadow-sm border border-gray-100">
                                <div className="flex items-center gap-2">
                                  <span className="text-gray-500">Thinking</span>
                                  <span className="flex gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce [animation-delay:-0.2s]" />
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce [animation-delay:-0.1s]" />
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce" />
                                  </span>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* input */}
                      <div className="mt-3 rounded-3xl bg-white shadow-xl border border-black/5 overflow-hidden">
                        <div className="flex items-center gap-2 p-2">
                          <input
                            type="text"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            onKeyDown={onKeyDown}
                            placeholder="Ask about twinny…"
                            className="w-full px-3 py-3 text-sm focus:outline-none"
                          />

                          <button
                            type="button"
                            onClick={handleSend}
                            disabled={!message.trim() || isTyping}
                            className={`h-11 w-11 rounded-2xl flex items-center justify-center transition ${
                              message.trim() && !isTyping
                                ? "bg-emerald-950 text-white hover:bg-emerald-900"
                                : "bg-gray-100 text-gray-300 cursor-not-allowed"
                            }`}
                            aria-label="Send"
                          >
                            <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h12m0 0l-5-5m5 5l-5 5" />
                            </svg>
                          </button>
                        </div>

                        <div className="px-4 pb-3 text-[11px] text-gray-500">
                          Tip: ask “How does twinny stay in my voice?” or “Do I approve emails before sending?”
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="tabs"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      className="h-full flex flex-col"
                    >
                      {/* body card */}
                      <div className="flex-1 min-h-0 rounded-3xl bg-white shadow-xl border border-black/5 overflow-hidden">
                        <div className="h-full overflow-y-auto p-4">
                          {activeTab === "home" && (
                            <div className="space-y-3">
                              {quickActions.map((a, idx) => (
                                <motion.button
                                  key={a.title}
                                  onClick={a.onClick}
                                  initial={{ opacity: 0, y: 8 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ duration: 0.18, delay: 0.04 * idx }}
                                  whileHover={{ y: -1 }}
                                  className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-4 text-left shadow-sm hover:shadow-md transition"
                                  type="button"
                                >
                                  <div className="flex items-start justify-between gap-3">
                                    <div>
                                      <p className="font-semibold text-gray-900">{a.title}</p>
                                      <p className="text-sm text-gray-500 mt-1">{a.desc}</p>
                                    </div>
<div
  className="
    flex-shrink-0
    w-10 h-10 rounded-2xl
    bg-emerald-50/80
    border border-emerald-100
    text-emerald-900
    flex items-center justify-center
    transition
    group-hover:bg-emerald-100
  "
  aria-hidden
>
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.8}
      d="M13 7l5 5-5 5M6 12h12"
    />
  </svg>
</div>

                                  </div>
                                </motion.button>
                              ))}

                              <div className="mt-2 rounded-2xl border border-gray-200 bg-gray-50 p-4">
                                <p className="font-semibold text-gray-900">Quick questions</p>
                                <div className="mt-3 flex flex-wrap gap-2">
                                  {["Pricing?", "Integrations?", "Approvals?", "How it learns my voice?"].map((q) => (
                                    <button
                                      key={q}
                                      type="button"
                                      onClick={() => {
                                        setShowChat(true);
                                        setTimeout(() => {
                                          setMessage(q);
                                        }, 0);
                                      }}
                                      className="px-3 py-2 rounded-2xl bg-white border border-gray-200 text-sm text-gray-700 hover:bg-gray-50 transition"
                                    >
                                      {q}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}

                          {activeTab === "messages" && (
                            <div className="h-full flex flex-col items-center justify-center text-center px-4">
                              <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
                                <svg className="w-6 h-6 text-gray-700" fill="currentColor" viewBox="0 0 24 24">
                                  <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z" />
                                </svg>
                              </div>
                              <p className="font-semibold text-gray-900 mb-1">No saved messages</p>
                              <p className="text-sm text-gray-500">
                                This landing chat doesn’t store conversations.
                              </p>

                              <button
                                type="button"
                                onClick={() => setShowChat(true)}
                                className="mt-6 w-full bg-emerald-950 text-white rounded-2xl py-3 px-6 hover:bg-emerald-900 transition font-semibold"
                              >
                                Start a chat
                              </button>
                            </div>
                          )}

                          {activeTab === "help" && (
                            <div className="space-y-3">
                              <div className="rounded-2xl border border-gray-200 bg-white p-4">
                                <p className="font-semibold text-gray-900">Popular topics</p>
                                <div className="mt-3 space-y-2">
                                  {helpTopics.map((t) => (
                                    <button
                                      key={t.title}
                                      type="button"
                                      onClick={() => {
                                        setShowChat(true);
                                        askAssistant(t.title);
                                      }}
                                      className="w-full text-left rounded-2xl border border-gray-200 bg-gray-50 hover:bg-gray-100 transition p-4"
                                    >
                                      <p className="font-semibold text-gray-900">{t.title}</p>
                                      <p className="text-sm text-gray-600 mt-1">{t.desc}</p>
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => setShowChat(true)}
                                className="w-full rounded-2xl bg-emerald-950 text-white px-4 py-4 text-left shadow-sm hover:bg-emerald-900 transition"
                              >
                                <p className="font-semibold">Still stuck?</p>
                                <p className="text-sm text-white/80 mt-1">
                                  Start a chat and we’ll help you out.
                                </p>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* bottom nav */}
                      <div className="mt-3 rounded-3xl bg-white shadow-xl border border-black/5 overflow-hidden">
                        <div className="px-2 py-2">
                          <div className="flex justify-between">
                            <TabButton
                              label="Home"
                              active={activeTab === "home"}
                              onClick={() => setActiveTab("home")}
                              icon={<HomeIcon />}
                            />
                            <TabButton
                              label="Messages"
                              active={activeTab === "messages"}
                              onClick={() => setActiveTab("messages")}
                              icon={<MsgIcon />}
                            />
                            <TabButton
                              label="Help"
                              active={activeTab === "help"}
                              onClick={() => setActiveTab("help")}
                              icon={<HelpIcon />}
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB */}
      <motion.button
        onClick={() => setIsOpen((v) => !v)}
        whileTap={{ scale: 0.94 }}
        whileHover={{ scale: 1.06 }}
        className="group w-14 h-14 rounded-full bg-emerald-950 flex items-center justify-center shadow-xl border border-white/10"
        aria-label="Open chat widget"
        type="button"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.svg
              key="chev"
              initial={{ opacity: 0, rotate: -20, scale: 0.9 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 20, scale: 0.9 }}
              transition={{ duration: 0.18 }}
              className="w-6 h-6 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </motion.svg>
          ) : (
            <motion.svg
              key="chat"
              initial={{ opacity: 0, y: 6, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.9 }}
              transition={{ duration: 0.18 }}
              className="w-7 h-7 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </motion.svg>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}

function TabButton({
  label,
  active,
  onClick,
  icon,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-2xl transition ${
        active ? "text-emerald-950 bg-emerald-50" : "text-gray-400 hover:bg-gray-50"
      }`}
    >
      {icon}
      <span className="text-[11px] font-semibold">{label}</span>
    </button>
  );
}

function HomeIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  );
}
function MsgIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>
  );
}
function HelpIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
