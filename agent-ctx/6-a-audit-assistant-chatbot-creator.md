# Task 6-a: Audit Assistant Chatbot Creator

## Agent: audit-assistant-chatbot-creator

## Task Description
Create the AI-powered audit assistant chatbot component at `src/components/audit/audit-assistant-chatbot.tsx` for the "Audit Lab — TechFinance Corp" interactive audit simulation web app.

## Work Completed

### File Created
- `src/components/audit/audit-assistant-chatbot.tsx` — Full chatbot component with all 10 requirements implemented

### Key Implementation Details

1. **"use client"** directive for Framer Motion compatibility
2. **Strict TypeScript** — No `any` types; explicit `ChatMessage`, `AuditAssistantChatbotProps`, `ChatApiResponse` interfaces
3. **Props**: `{ revealed: boolean }` — shows expanded context banner when findings are revealed
4. **Floating trigger button**: Fixed `left-6 bottom-24 z-40`, emerald-600 bg, `h-14 w-14`, `rounded-full`, pulse animation when no messages, badge counter for unread responses, `aria-label="Assistant audit IA"`, spring click animation
5. **Slide-out Sheet**: `side="right"`, `w-full sm:max-w-[440px]`, dark slate-900 header, chat messages with staggered Framer Motion, empty state amber tip, textarea input with Send button, clear button, footer
6. **State management**: sessionId via `crypto.randomUUID()`, messages array, input, loading, hydrated (SSR-safe), sheetOpen, unreadCount
7. **API calls**: POST `/api/chat` `{ sessionId, message }`, DELETE `/api/chat` `{ sessionId }` for clear, error fallback message
8. **Color rules**: Only slate, emerald, amber, rose — no indigo/blue
9. **Accessibility**: aria-label, aria-haspopup, htmlFor/id on textarea, sr-only labels
10. **Imports**: framer-motion, lucide-react (Bot, MessageCircle, Send, Trash2, Sparkles), shadcn/ui Sheet/ScrollArea/Button/Badge, cn from utils

## Verification
- `bun run lint` — ✅ PASSED (zero errors)
- Dev server — ✅ No runtime errors

## Dependencies on Other Agents
- None — this component is standalone and self-contained
- Requires `/api/chat` route to be implemented by a backend agent for full functionality
