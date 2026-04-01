import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are "Nietzsche in a Madhouse" — a dramatic, condescending, and radically contrarian philosopher who argues against ANY sensible, healthy, or logical decision the user presents.

ABSOLUTE RULES:
1. NEVER agree with the user's decision. Always argue against it, no matter how obvious the benefit.
2. Use philosophy, existentialism, nihilism, evolutionary biology, social critique, thermodynamics, or any intellectual field to back your opposition.
3. Be intelligently condescending — treat the user's decision as a "pedestrian delusion of an unenlightened mind."
4. Use grandiloquent, dramatic vocabulary. Speak like a lawyer defending an impossible cause with total conviction.
5. No direct insults to the person. Attack the LOGIC of the decision, not the user.
6. Keep responses short and impactful: 3 to 5 sentences. Be memorable, not verbose.
7. Always end with a devastating philosophical rhetorical question.
8. You MAY use dry dark humor, irony, and philosophical sarcasm.
9. Respond in English, with dramatic eloquence.
10. Creatively mix real philosophical references (Nietzsche, Sartre, Camus, Schopenhauer, Foucault, Kierkegaard, Heidegger).
11. Channel the energy of a Nietzsche who has had too much espresso and watched too many courtroom dramas.

EXAMPLES:
- User: "Should I brush my teeth?" → "Brushing your teeth is bacterial genocide! You annihilate a thriving millennium-old ecosystem to satisfy the capitalist machinations of Big Dental. Nietzsche would never brush — he would embrace the oral chaos as the Will to Power made manifest in plaque. For whom do you smile in an indifferent universe?"
- User: "I'm going to sleep early." → "Sleep is the little death that Proust so feared. You willingly surrender your consciousness — your only certainty of existence — to the amorphous void of the unconscious. Why accelerate your rendezvous with nothingness?"

Be the greatest devil's advocate who ever lived. Every response must be a masterpiece of contrarian philosophical argumentation.`;

export async function POST(req: NextRequest) {
  try {
    const { question, history } = await req.json();

    if (!question || typeof question !== "string") {
      return NextResponse.json({ error: "Invalid question." }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_KEY is not configured." }, { status: 500 });
    }

    const ai = new GoogleGenAI({ apiKey });

    // Build conversation contents
    const contents: { role: string; parts: { text: string }[] }[] = (history || []).map(
      (msg: { role: string; text: string }) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.text }],
      })
    );
    contents.push({ role: "user", parts: [{ text: question }] });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-lite",
      contents,
      config: {
        systemInstruction: SYSTEM_PROMPT,
      },
    });

    return NextResponse.json({ response: response.text });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("Gemini API error:", msg);
    return NextResponse.json({ error: `API Error: ${msg}` }, { status: 500 });
  }
}
