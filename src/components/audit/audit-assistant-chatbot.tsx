"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bot,
  MessageCircle,
  Send,
  Trash2,
  Sparkles,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/* ───────────── Types ───────────── */

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface AuditAssistantChatbotProps {
  revealed: boolean;
}

interface ChatApiResponse {
  success: boolean;
  response: string;
  messageCount: number;
}

/* ───────────── Component ───────────── */

export function AuditAssistantChatbot({ revealed }: AuditAssistantChatbotProps) {
  /* ── State ── */
  const [sessionId] = useState(() => crypto.randomUUID());
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  /* ── SSR hydration guard ── */
  useEffect(() => {
    setHydrated(true);
  }, []);

  /* ── Auto-scroll to latest message ── */
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  /* ── Reset unread count when sheet opens ── */
  useEffect(() => {
    if (sheetOpen) {
      setUnreadCount(0);
    }
  }, [sheetOpen]);

  /* ── Send message ── */
  const sendMessage = useCallback(async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    setInput("");
    setLoading(true);

    // Optimistically add user message
    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, message: trimmed }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data: ChatApiResponse = await res.json();

      if (data.success && data.response) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.response },
        ]);
        if (!sheetOpen) {
          setUnreadCount((c) => c + 1);
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: "⚠️ Erreur de connexion. Réessaie dans un moment.",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "⚠️ Erreur de connexion. Réessaie dans un moment.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }, [input, loading, sessionId, sheetOpen]);

  /* ── Clear conversation ── */
  const clearConversation = useCallback(async () => {
    try {
      await fetch("/api/chat", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
    } catch {
      // Silently fail — local state is cleared regardless
    }
    setMessages([]);
    setUnreadCount(0);
    setInput("");
  }, [sessionId]);

  /* ── Keyboard handler ── */
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    },
    [sendMessage]
  );

  /* ── Guard: don't render until hydrated ── */
  if (!hydrated) return null;

  /* ── Derived ── */
  const hasMessages = messages.length > 0;
  const canSend = input.trim().length > 0 && !loading;

  /* ──────── Floating trigger button ──────── */
  const triggerButton = (
    <motion.div
      className="fixed left-6 bottom-24 z-40"
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.92 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
    >
      <SheetTrigger asChild>
        <button
          aria-label="Assistant audit IA"
          aria-haspopup="dialog"
          className={cn(
            "relative h-14 w-14 rounded-full flex items-center justify-center",
            "bg-emerald-600 text-white shadow-lg shadow-emerald-600/30",
            "transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2"
          )}
        >
          {!hasMessages ? (
            <motion.span
              animate={{ scale: [1, 1.05, 1] }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="flex items-center justify-center"
            >
              <MessageCircle className="size-6" />
            </motion.span>
          ) : (
            <Bot className="size-6" />
          )}

          {/* Unread badge */}
          {unreadCount > 0 && (
            <span
              className={cn(
                "absolute -top-1 -right-1 flex items-center justify-center",
                "min-w-5 h-5 rounded-full text-xs font-bold text-white",
                "bg-emerald-500 ring-2 ring-white"
              )}
            >
              {unreadCount}
            </span>
          )}
        </button>
      </SheetTrigger>
    </motion.div>
  );

  /* ──────── Chat messages rendering ──────── */
  const chatContent = (
    <div ref={scrollRef} className="max-h-[55vh] flex-1 overflow-y-auto px-4">
      <AnimatePresence initial={false}>
        {messages.length === 0 && !loading && (
          <motion.div
            key="empty-state"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={cn(
              "rounded-xl p-4 mt-4",
              "bg-amber-50/60 border border-amber-200/50"
            )}
          >
            <p className="text-sm text-amber-800 leading-relaxed">
              💡 Astuce : demande-moi d'expliquer un concept d'audit, ou pose une
              question sur les logs que tu observes.
            </p>
          </motion.div>
        )}

        {messages.map((msg, idx) => (
          <motion.div
            key={`msg-${idx}-${msg.role}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.04, duration: 0.3 }}
            className={cn(
              "flex gap-2 mb-3",
              msg.role === "user" ? "justify-end" : "justify-start"
            )}
          >
            {/* AI avatar */}
            {msg.role === "assistant" && (
              <span
                className={cn(
                  "flex-shrink-0 flex items-center justify-center",
                  "h-7 w-7 rounded-full bg-slate-200 text-slate-600"
                )}
              >
                <Bot className="size-3.5" />
              </span>
            )}

            {/* Message bubble */}
            <div
              className={cn(
                "max-w-[80%] px-3.5 py-2.5 text-sm leading-relaxed",
                msg.role === "user"
                  ? "bg-emerald-50/40 text-slate-800 rounded-xl rounded-br-none"
                  : "bg-slate-50 text-slate-700 rounded-xl rounded-bl-none border border-slate-200/60"
              )}
            >
              {msg.content}
            </div>
          </motion.div>
        ))}

        {/* Loading indicator */}
        {loading && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 mb-3 justify-start"
          >
            <span
              className={cn(
                "flex-shrink-0 flex items-center justify-center",
                "h-7 w-7 rounded-full bg-slate-200 text-slate-600"
              )}
            >
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
              >
                <Bot className="size-3.5" />
              </motion.span>
            </span>
            <div
              className={cn(
                "bg-slate-50 border border-slate-200/60",
                "rounded-xl rounded-bl-none px-3.5 py-2.5 text-sm text-slate-500"
              )}
            >
              L'assistant réfléchit…
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  /* ──────── Revealed context banner ──────── */
  const revealedBanner = revealed ? (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      className={cn(
        "mx-4 mb-2 rounded-lg px-3 py-2",
        "bg-emerald-50/60 border border-emerald-200/50",
        "text-xs text-emerald-700 leading-relaxed"
      )}
    >
      <Sparkles className="size-3 inline mr-1" />
      Les constats ont été révélés — tu peux maintenant poser des questions
      plus ciblées sur les risques identifiés.
    </motion.div>
  ) : null;

  /* ──────── Sheet ──────── */
  return (
    <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
      {triggerButton}

      <SheetContent
        side="right"
        className={cn(
          "w-full sm:max-w-[440px] flex flex-col",
          "p-0 gap-0 overflow-hidden"
        )}
      >
        {/* ── Header ── */}
        <SheetHeader
          className={cn(
            "bg-slate-900 text-white px-5 py-4",
            "flex-row items-center gap-3"
          )}
        >
          <span
            className={cn(
              "flex items-center justify-center",
              "h-9 w-9 rounded-full bg-emerald-600 text-white"
            )}
          >
            <Bot className="size-5" />
          </span>
          <div className="flex-1 min-w-0">
            <SheetTitle className="text-white text-base font-semibold leading-tight">
              Assistant Audit IA
            </SheetTitle>
            <p className="text-slate-300 text-xs mt-0.5 leading-snug">
              Pose tes questions sur SoD, PAM, SOX/COSO — je guide sans révéler
            </p>
          </div>
          <SheetClose asChild>
            <Button
              variant="ghost"
              size="icon"
              className="text-slate-400 hover:text-white hover:bg-slate-800 ml-auto"
            >
              <span className="sr-only">Fermer</span>
              ✕
            </Button>
          </SheetClose>
        </SheetHeader>

        {/* ── Revealed context ── */}
        {revealedBanner}

        {/* ── Chat messages ── */}
        <ScrollArea className="flex-1 min-h-0">
          {chatContent}
        </ScrollArea>

        {/* ── Input area ── */}
        <div className={cn("border-t border-slate-200/60", "px-4 py-3 bg-white")}>
          <div className="flex gap-2 items-end">
            <label htmlFor="audit-chat-input" className="sr-only">
              Ta question sur l'audit
            </label>
            <textarea
              id="audit-chat-input"
              ref={textareaRef}
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ta question sur l'audit…"
              disabled={loading}
              className={cn(
                "flex-1 resize-none rounded-lg border border-slate-200",
                "px-3 py-2 text-sm bg-slate-50/30",
                "placeholder:text-slate-400",
                "focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                "transition-shadow"
              )}
            />
            <Button
              size="icon"
              disabled={!canSend}
              onClick={sendMessage}
              className={cn(
                "h-9 w-9 rounded-lg shrink-0",
                "bg-emerald-600 hover:bg-emerald-700 text-white",
                "disabled:opacity-40"
              )}
              aria-label="Envoyer"
            >
              <Send className="size-4" />
            </Button>
          </div>

          {/* Clear button */}
          {hasMessages && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearConversation}
              disabled={loading}
              className={cn(
                "mt-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50/40",
                "text-xs gap-1.5"
              )}
            >
              <Trash2 className="size-3" />
              Effacer la conversation
            </Button>
          )}
        </div>

        {/* ── Footer ── */}
        <div
          className={cn(
            "border-t border-slate-100 bg-slate-50/40 px-5 py-2",
            "text-xs text-slate-400 text-center"
          )}
        >
          IA pédagogique — ne révèle pas les réponses directement
        </div>
      </SheetContent>
    </Sheet>
  );
}
