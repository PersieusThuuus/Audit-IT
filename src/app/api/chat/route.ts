import { NextRequest, NextResponse } from "next/server";

// In-memory conversation store (per-session)
const conversations = new Map<string, { role: string; content: string }[]>();

const SYSTEM_PROMPT = `Tu es un assistant audit expert, spécialisé en audit financier, contrôle interne IT et normes SOX/COSO. Tu aide les étudiants en audit à comprendre les concepts de:

- Séparation des tâches (SoD — Segregation of Duties)
- Gestion des accès à privilèges (PAM — Privileged Access Management)
- Normes SOX (Sarbanes-Oxley Act, sections 302 et 404)
- Framework COSO (Committee of Sponsoring Organizations)
- ITGC (IT General Controls)
- Maker-Checker principle
- Three-way matching (rapprochement triple)
- Ghost vendor fraud (fournisseur fictif)
- MITRE ATT&CK T1078 (Valid Accounts)

Contexte du cas : TechFinance Corp, 15 octobre 2023. L'auditeur examine les logs ERP et détecte 3 problèmes cachés : conflit SoD (M.Dubois cumule création fournisseur + saisie facture + lancement paiement), abus PAM (Admin_IT connecté à 03:00 depuis IP externe 41.203.77.14, modifie les droits sans contrôle), et contournement de contrôle (déblocage manuel du paiement FA-2023-8842 après blocage automatique).

Tu réponds en français, de manière pédagogique. Tu n révèle PAS les réponses directement — tu guide l'étudiant avec des questions et des indices. Tu explique les concepts d'audit avec des exemples concrets. Tu est patient et encourage l'étudiant. Tu limite tes réponses à 3-4 paragraphes maximum pour rester concis.`;

export async function POST(req: NextRequest) {
  try {
    const { sessionId, message } = await req.json();

    if (!message || message.trim().length === 0) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    // Get or create conversation history
    let history = conversations.get(sessionId) || [
      { role: "assistant", content: SYSTEM_PROMPT },
    ];

    // Add user message
    history.push({ role: "user", content: message.trim() });

    // Trim old messages if exceeding 20 (keep system prompt)
    if (history.length > 21) {
      history = [history[0], ...history.slice(-20)];
    }

    // Import ZAI SDK
    const ZAI = (await import("z-ai-web-dev-sdk")).default;
    const zai = await ZAI.create();

    const completion = await zai.chat.completions.create({
      messages: history,
      thinking: { type: "disabled" },
    });

    const aiResponse = completion.choices[0]?.message?.content || "";

    // Add AI response to history
    history.push({ role: "assistant", content: aiResponse });

    // Save updated history
    conversations.set(sessionId, history);

    // Clean up old sessions (keep only last 50)
    if (conversations.size > 50) {
      const keys = Array.from(conversations.keys()).slice(0, conversations.size - 50);
      keys.forEach((k) => conversations.delete(k));
    }

    return NextResponse.json({
      success: true,
      response: aiResponse,
      messageCount: history.length - 1,
    });
  } catch (error) {
    console.error("Chat API Error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Erreur de communication avec l'assistant",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { sessionId } = await req.json();
    if (sessionId) {
      conversations.delete(sessionId);
    }
    return NextResponse.json({ success: true, message: "Conversation cleared" });
  } catch {
    return NextResponse.json({ success: true });
  }
}
