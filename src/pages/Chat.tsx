import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, User, Menu, Brain } from "lucide-react";
import { DashboardLayout } from "@/components/layouts/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface PersonaProfile {
  tone_level: number;
  formality_score: number;
  risk_tolerance: number;
  positivity: number;
  writing_rhythm: string;
  decision_style: string;
  analysis_complete: boolean;
}

const Chat = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [personaProfile, setPersonaProfile] = useState<PersonaProfile | null>(null);
  const [chatId, setChatId] = useState<string | null>(null);
  const [isHoveringSend, setIsHoveringSend] = useState(false);

  const listRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  const scrollToBottom = () => {
    if (!listRef.current) return;
    listRef.current.scrollTop = listRef.current.scrollHeight;
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    if (!user) return;

    const loadData = async () => {
      const { data: persona } = await supabase
        .from("persona_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (persona) setPersonaProfile(persona);
<<<<<<< HEAD
const { data: existingChat, error } = await supabase
  .from("chats")
  .select("id")
  .eq("user_id", user.id)
  .order("created_at", { ascending: false })
  .limit(1)
  .maybeSingle();

if (error) {
  console.error("Fetch chat error:", error);
}
        
=======

      const { data: existingChat } = await supabase
        .from("chats")
        .select("id")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e

      if (existingChat) {
        setChatId(existingChat.id);

        const { data: chatMessages } = await supabase
          .from("chat_messages")
          .select("*")
          .eq("chat_id", existingChat.id)
          .order("created_at", { ascending: true });

        if (chatMessages && chatMessages.length > 0) {
          setMessages(
            chatMessages.map((m) => ({
              id: m.id,
              role: m.role as "user" | "assistant",
              content: m.content,
              timestamp: new Date(m.created_at),
            }))
          );
        } else {
          addWelcomeMessage();
        }
      } else {
        const { data: newChat } = await supabase
          .from("chats")
          .insert({ user_id: user.id, title: "New Chat" })
          .select()
<<<<<<< HEAD
.maybeSingle();
=======
          .single();
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e

        if (newChat) {
          setChatId(newChat.id);
          addWelcomeMessage();
        }
      }
    };
<<<<<<< HEAD
    
=======
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e

    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const addWelcomeMessage = () => {
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content:
          "Hey 👋 I’m your Digital Twin. Ask me to draft, decide, summarize, or help you think through anything — in your voice.",
        timestamp: new Date(),
      },
    ]);
  };

  const getPersonaDescription = () => {
    if (!personaProfile || !personaProfile.analysis_complete) return "Not configured yet";
    const tone = personaProfile.tone_level > 60 ? "Friendly" : personaProfile.tone_level > 40 ? "Balanced" : "Direct";
    const formality = personaProfile.formality_score > 60 ? "Professional" : "Casual";
    return `${tone} & ${formality}`;
  };

  const handleSend = async () => {
    if (!input.trim() || !user || !chatId || isTyping) return;

    const userInput = input.trim();
    setInput("");

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: userInput,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);

    await supabase.from("chat_messages").insert({
      chat_id: chatId,
      user_id: user.id,
      role: "user",
      content: userInput,
    });

    try {
      const apiMessages = messages
        .filter((m) => m.id !== "welcome")
        .map((m) => ({ role: m.role, content: m.content }));
      apiMessages.push({ role: "user", content: userInput });

      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: apiMessages,
          personaProfile,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to get response");
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantContent = "";

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      if (reader) {
        let textBuffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          textBuffer += decoder.decode(value, { stream: true });

          let newlineIndex: number;
          while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
            let line = textBuffer.slice(0, newlineIndex);
            textBuffer = textBuffer.slice(newlineIndex + 1);

            if (line.endsWith("\r")) line = line.slice(0, -1);
            if (line.trim() === "") continue;
            if (!line.startsWith("data: ")) continue;

            const jsonStr = line.slice(6).trim();
            if (jsonStr === "[DONE]") break;

            try {
              const parsed = JSON.parse(jsonStr);
              const content = parsed.choices?.[0]?.delta?.content;
              if (content) {
                assistantContent += content;
                setMessages((prev) =>
                  prev.map((m) => (m.id === assistantMessage.id ? { ...m, content: assistantContent } : m))
                );
              }
            } catch {
              textBuffer = line + "\n" + textBuffer;
              break;
            }
          }
        }
      }

      await supabase.from("chat_messages").insert({
        chat_id: chatId,
        user_id: user.id,
        role: "assistant",
        content: assistantContent,
      });
    } catch (error) {
      console.error("Chat error:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to get response",
        variant: "destructive",
      });
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <DashboardLayout fullBleed contentClassName="h-full">
      {/* Full-bleed workspace */}
      <div className="h-full w-full flex flex-col">
        {/* Top header (wide + clean) */}
        <div className="px-6 sm:px-10 pt-6 pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#004737] to-[#5FFFC1] flex items-center justify-center shadow-lg">
                <Brain className="h-6 w-6 text-white" />
              </div>

              <div className="min-w-0">
                <h1 className="text-2xl sm:text-3xl font-bold text-[#003e34] leading-tight truncate">
                  Digital Twin
                </h1>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/70 border border-[#003e34]/10 px-3 py-1 text-sm text-[#003e34]">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    Online
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/70 border border-[#003e34]/10 px-3 py-1 text-sm text-[#003e34]/80">
                    Persona: <span className="font-semibold text-[#003e34]">{getPersonaDescription()}</span>
                  </span>
                  <span className="text-sm text-[#003e34]/60 hidden sm:inline">
                    Draft, decide, summarize — in your voice.
                  </span>
                </div>
              </div>
            </div>

            <Button variant="ghost" size="icon" className="rounded-xl hover:bg-white/60">
              <Menu className="h-5 w-5 text-[#003e34]/70" />
            </Button>
          </div>
        </div>

        {/* Main chat surface (takes the whole page) */}
        <div className="flex-1 min-h-0 px-4 sm:px-10 pb-0">
          <div
            className="
              h-full min-h-0
              rounded-3xl
              border border-[#003e34]/10
              bg-white/70 backdrop-blur
              shadow-xl shadow-[#003e34]/5
              overflow-hidden
              flex flex-col
            "
          >
            {/* Conversation mini-bar */}
            <div className="px-6 sm:px-8 py-4 border-b border-[#003e34]/10 bg-gradient-to-r from-[#5FFFC1]/10 to-transparent">
              <div className="flex items-center justify-between">
                <div className="min-w-0">
                  <p className="font-semibold text-[#003e34]">Conversation</p>
                  <p className="text-xs text-[#003e34]/60">Enter to send • Shift+Enter new line</p>
                </div>
              </div>
            </div>

            {/* Messages area (more breathing room) */}
            <div
              ref={listRef}
              className="
                flex-1 min-h-0 overflow-y-auto
                px-6 sm:px-10
                py-8 sm:py-10
                space-y-6
              "
            >
              <AnimatePresence>
                {messages.map((m, idx) => {
                  const isUser = m.role === "user";
                  return (
                    <motion.div
                      key={m.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.22, delay: Math.min(idx * 0.02, 0.2) }}
                      className={cn("flex items-end gap-3", isUser ? "justify-end" : "justify-start")}
                    >
                      {!isUser && (
                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#004737] to-[#5FFFC1] flex items-center justify-center flex-shrink-0 shadow-sm">
                          <Brain className="h-5 w-5 text-white" />
                        </div>
                      )}

                      <div className={cn("max-w-[78%] lg:max-w-[65%]", isUser && "text-right")}>
                        <div
                          className={cn(
                            "px-5 py-3 rounded-2xl text-[15px] leading-relaxed whitespace-pre-wrap shadow-sm",
                            isUser
                              ? "bg-[#003e34] text-white rounded-br-sm"
                              : "bg-white text-[#0f2f28] border border-[#003e34]/10 rounded-bl-sm"
                          )}
                        >
                          {m.content}
                        </div>

                        <div className={cn("mt-1 text-xs text-[#003e34]/50", isUser ? "text-right" : "text-left")}>
                          {m.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </div>
                      </div>

                      {isUser && (
                        <div className="w-10 h-10 rounded-2xl bg-white border border-[#003e34]/10 flex items-center justify-center flex-shrink-0">
                          <User className="h-5 w-5 text-[#003e34]/70" />
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {isTyping && (
                <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex items-end gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#004737] to-[#5FFFC1] flex items-center justify-center flex-shrink-0">
                    <Brain className="h-5 w-5 text-white" />
                  </div>

                  <div className="bg-white border border-[#003e34]/10 rounded-2xl rounded-bl-sm px-5 py-3 shadow-sm">
                    <div className="flex gap-2">
                      {[...Array(3)].map((_, i) => (
                        <motion.span
                          key={i}
                          className="w-2.5 h-2.5 rounded-full bg-[#5FFFC1]"
                          animate={{ y: [0, -6, 0], opacity: [0.5, 1, 0.5] }}
                          transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Sticky input (closer + heavier visually) */}
            <div className="sticky bottom-0">
              <div className="bg-gradient-to-t from-white via-white/95 to-transparent px-6 sm:px-10 pt-4 pb-6 border-t border-[#003e34]/10">
                <div className="relative">
                  <motion.div
                    className="bg-white border border-[#003e34]/10 rounded-2xl shadow-lg shadow-[#003e34]/5 flex items-end gap-3 px-3 py-2"
                    animate={{
                      boxShadow: [
                        "0 6px 18px rgba(0, 62, 52, 0.06)",
                        "0 10px 22px rgba(95, 255, 193, 0.16)",
                        "0 6px 18px rgba(0, 62, 52, 0.06)",
                      ],
                    }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    <Textarea
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Ask your twin…"
                      className="min-h-[56px] max-h-40 resize-none border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-[#0f2f28] placeholder:text-[#003e34]/45 text-[15px] px-3 py-3 pr-14"
                      rows={1}
                    />

                    <motion.div
                      onHoverStart={() => setIsHoveringSend(true)}
                      onHoverEnd={() => setIsHoveringSend(false)}
                      className="absolute right-4 bottom-4"
                    >
                      <Button
                        onClick={handleSend}
                        disabled={!input.trim() || isTyping}
                        size="icon"
                        className={cn(
                          "h-11 w-11 rounded-xl shadow-md overflow-hidden relative",
                          input.trim() && !isTyping
                            ? "bg-gradient-to-br from-[#5FFFC1] to-[#32FFA2] text-[#003e34] hover:from-[#4de6ad] hover:to-[#2fe09a]"
                            : "bg-[#f1f5f4] text-[#003e34]/30 cursor-not-allowed"
                        )}
                        type="button"
                      >
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                          animate={{ x: isHoveringSend ? ["100%", "-100%"] : "100%" }}
                          transition={{ duration: 0.8 }}
                        />
                        <motion.div
                          animate={{ rotate: isHoveringSend ? [0, 360] : 0, scale: isHoveringSend ? 1.08 : 1 }}
                          transition={{ duration: 0.3 }}
                          className="relative z-10"
                        >
                          <Send className="h-5 w-5" />
                        </motion.div>
                      </Button>
                    </motion.div>
                  </motion.div>

                  <p className="text-xs text-[#003e34]/55 mt-2 px-1">
                    Your twin drafts in your tone — you stay in control.
                  </p>
                </div>
              </div>
            </div>
            {/* /sticky input */}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Chat;
