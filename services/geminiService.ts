import { GoogleGenerativeAI } from "@google/generative-ai";
import { Tone, Language, GeneratedResponse, TextStyle, GhostingResponse, ConflictProfile, ConflictResolutionResponse } from "../types";

// ==========================================
// MODEL CONFIGURATION
// ==========================================
const GEMINI_PRIMARY = "gemini-2.0-flash";
const GEMINI_FALLBACK = "gemini-2.0-flash-lite";

// HuggingFace — uses OpenAI-compatible chat completions via the router
const HF_CHAT_ENDPOINT = "https://router.huggingface.co/v1/chat/completions";
const HF_MODEL = "Qwen/Qwen2.5-72B-Instruct";

// ==========================================
// HELPERS
// ==========================================

const cleanJsonString = (str: string): string => {
  let cleaned = str.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/, '').replace(/\s*```$/, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
  }
  return cleaned.trim();
};

const getGeminiKey = (): string | null => {
  const key = import.meta.env.VITE_GEMINI_API_KEY;
  if (!key || key.includes('YOUR_')) return null;
  return key;
};

const getHFToken = (): string | null => {
  const token = import.meta.env.VITE_HF_ACCESS_TOKEN;
  if (!token || token.includes('YOUR_')) return null;
  return token;
};

const getStyleInstructions = (style: TextStyle): string => {
  switch (style) {
    case TextStyle.SHORT:
      return "SHORT / TXT (Gen Z Casual): Strictly lowercase, no periods, use 'u', 'r', 'rn', 'bc', drop pronouns.";
    case TextStyle.CUTE:
      return "CUTE / SOFT: Softer punctuation (~, ...), elongated vowels (heyyy), warm and bubbly vibe.";
    case TextStyle.LONG:
      return "LONG / DEEP: Complete sentences, articulated thoughts, thoughtful and charming tone.";
    default:
      return "STANDARD: Normal text messaging, balanced, natural Hinglish/English.";
  }
};

// ==========================================
// HUGGING FACE — OpenAI-Compatible Chat API
// ==========================================

async function callHuggingFace(systemPrompt: string, userPrompt: string): Promise<string> {
  const token = getHFToken();
  if (!token) throw new Error("Hugging Face token not configured.");

  const response = await fetch(HF_CHAT_ENDPOINT, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: HF_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      max_tokens: 1500,
      temperature: 0.7,
      top_p: 0.9,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    console.error("HF API Error:", response.status, errorText);

    if (response.status === 503) {
      throw new Error("HF model is loading. Try again in ~30 seconds.");
    }
    if (response.status === 429) {
      throw new Error("HF rate limit reached. Please wait a minute.");
    }
    throw new Error(`HuggingFace API error (${response.status})`);
  }

  const data = await response.json();

  // OpenAI-compatible format: { choices: [{ message: { content: "..." } }] }
  if (data.choices && data.choices[0]?.message?.content) {
    return data.choices[0].message.content;
  }

  throw new Error("Unexpected HuggingFace response format.");
}

// ==========================================
// GEMINI API
// ==========================================

async function callGemini(systemPrompt: string, userPrompt: string, imageData?: string | null): Promise<string> {
  const apiKey = getGeminiKey();
  if (!apiKey) throw new Error("Gemini API Key not configured.");

  const genAI = new GoogleGenerativeAI(apiKey);

  try {
    const model = genAI.getGenerativeModel({
      model: GEMINI_PRIMARY,
      systemInstruction: systemPrompt,
    });

    let result;
    if (imageData) {
      const mimeType = imageData.substring(imageData.indexOf(':') + 1, imageData.indexOf(';'));
      const base64Data = imageData.split(',')[1];
      result = await model.generateContent([
        userPrompt,
        { inlineData: { mimeType, data: base64Data } }
      ]);
    } else {
      result = await model.generateContent(userPrompt);
    }
    return result.response.text();
  } catch (primaryError: any) {
    console.warn("Gemini primary failed, trying fallback:", primaryError?.message);
    const fallbackModel = genAI.getGenerativeModel({ model: GEMINI_FALLBACK });
    const result = await fallbackModel.generateContent(systemPrompt + "\n\n" + userPrompt);
    return result.response.text();
  }
}

// ==========================================
// UNIFIED AI CALL — Gemini first, HuggingFace fallback
// ==========================================

async function callAI(systemPrompt: string, userPrompt: string, imageData?: string | null): Promise<string> {
  const errors: string[] = [];

  // 1. Try Gemini (primary + fallback model)
  if (getGeminiKey()) {
    try {
      console.log("🤖 Trying Gemini...");
      const text = await callGemini(systemPrompt, userPrompt, imageData);
      console.log("✅ Gemini succeeded");
      return text;
    } catch (err: any) {
      console.warn("❌ Gemini failed:", err?.message);
      errors.push(`Gemini: ${err?.message}`);
    }
  }

  // 2. Fallback to HuggingFace (Qwen2.5-72B via OpenAI-compatible API)
  if (getHFToken()) {
    try {
      console.log("🤗 Trying HuggingFace (Qwen2.5-72B)...");
      const hfPrompt = imageData
        ? userPrompt + "\n\n(Note: An image was provided but cannot be processed in text mode. Generate replies based on the text context.)"
        : userPrompt;
      const text = await callHuggingFace(systemPrompt, hfPrompt);
      console.log("✅ HuggingFace succeeded");
      return text;
    } catch (err: any) {
      console.warn("❌ HuggingFace failed:", err?.message);
      errors.push(`HuggingFace: ${err?.message}`);
    }
  }

  // 3. Both failed - Fallback to a mock response so the UI doesn't crash during demo/testing
  console.warn(`All AI providers failed. ${errors.join(' | ')}. Using MOCK fallback.`);

  const isGhosting = userPrompt.includes("Ghosting Situation");
  const isConflict = userPrompt.includes("Conflict Profile");

  if (isGhosting) {
    return JSON.stringify({
      analysis: "API OFFLINE: Rate limits hit. Displaying mock data.",
      replies: [
        { id: "1", text: "Hey it's been a while, hope you're okay! (Mock)", strategy: "Casual", recoveryChance: 40, explanation: "API failed so this is mock advice." },
        { id: "2", text: "Noticed you vanished. All good? (Mock)", strategy: "Direct", recoveryChance: 20, explanation: "API offline." },
        { id: "3", text: "Guess you're busy! Catch you later. (Mock)", strategy: "Walk Away", recoveryChance: 5, explanation: "Fallback response." }
      ]
    });
  }

  if (isConflict) {
    return JSON.stringify({
      insight: "API OFFLINE: Rate limits reached.",
      guidance: "Please replace your Google Gemini and Hugging Face API keys.",
      replies: [
        { id: "1", text: "I understand why you felt that way. (Mock)", type: "Soft Repair", whyItWorks: "Validates feelings." },
        { id: "2", text: "Let's figure this out together. (Mock)", type: "Collaborative", whyItWorks: "Offline mode fallback." },
        { id: "3", text: "I need some space to think. (Mock)", type: "Boundary Setting", whyItWorks: "API is broken." }
      ],
      tips: ["Check Google Cloud billing.", "Check HuggingFace token.", "Wait 1 hour for free tier reset."]
    });
  }

  // Standard Reply Generation fallback
  return JSON.stringify({
    analysis: {
      stage: "Demo Mode Active",
      intent: "API Keys Invalid/Rate Limited",
      advice: "Your Gemini hit the rate limit (429) and your HF token was revoked (401). Using offline mock responses."
    },
    replies: [
      { id: "1", text: "Hey! (Mock safe reply)", style: "Safe" },
      { id: "2", text: "What's up? (Mock balanced reply)", style: "Balanced" },
      { id: "3", text: "Let's grab a drink. (Mock bold reply)", style: "Bold" }
    ]
  });
}

// ==========================================
// PARSE JSON — robust extraction with fallback
// ==========================================

function parseAIJson<T>(rawText: string, label: string): T {
  const cleaned = cleanJsonString(rawText);
  try {
    return JSON.parse(cleaned);
  } catch {
    // Try to extract JSON object from the text
    const jsonMatch = cleaned.match(/\{[\s\S]*"replies"[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    console.error(`Failed to parse ${label} response:`, cleaned.substring(0, 500));
    throw new Error(`AI returned an invalid response for ${label}. Please try again.`);
  }
}

// ==========================================
// EXPORTED FUNCTIONS
// ==========================================

export const generateReplies = async (
  inputText: string,
  imageData: string | null,
  tone: Tone,
  language: Language,
  useEmojis: boolean,
  textStyle: TextStyle
): Promise<GeneratedResponse> => {
  const emojiInstruction = useEmojis
    ? "Include 1-2 relevant emojis naturally."
    : "STRICTLY NO EMOJIS.";

  const styleGuide = getStyleInstructions(textStyle);

  const systemPrompt = `You are SWAY, an AI dating assistant for the Indian market.
Principles: Use Hinglish/Indian English, be witty but respectful.
Tone: ${tone}. Style: ${styleGuide}. Emojis: ${emojiInstruction}.
Generate 3 reply options (Safe, Balanced, Bold) in ${language}.
Output MUST be strict JSON. No markdown, no code blocks, just raw JSON.`;

  const userPrompt = `Input Context:
${inputText ? `Message: "${inputText}"` : 'Image: Attached screenshot.'}

Task: Analyze the vibe and generate 3 reply options.
Return this exact JSON structure:
{"analysis": {"stage": "...", "intent": "...", "advice": "..."}, "replies": [{"id": "1", "text": "...", "style": "Safe"}, {"id": "2", "text": "...", "style": "Balanced"}, {"id": "3", "text": "...", "style": "Bold"}]}`;

  const rawText = await callAI(systemPrompt, userPrompt, imageData);
  return parseAIJson<GeneratedResponse>(rawText, "reply generation");
};

export const recoverFromGhosting = async (
  partnerGender: string,
  details: string,
  language: Language,
  textStyle: TextStyle,
  useEmojis: boolean
): Promise<GhostingResponse> => {
  const systemPrompt = `You are an expert dating psychologist and ghosting recovery specialist for the Indian market.
Language: ${language}. Style: ${getStyleInstructions(textStyle)}. Emojis: ${useEmojis ? 'Include naturally' : 'STRICTLY NO EMOJIS'}.
Output MUST be strict JSON only. No markdown, no code blocks.`;

  const userPrompt = `Ghosting Situation:
- Partner Gender: ${partnerGender}
- Details: "${details}"

Return this exact JSON:
{"analysis": "Brief analysis (max 20 words)", "replies": [{"id": "1", "text": "...", "strategy": "...", "recoveryChance": 85, "explanation": "..."}, {"id": "2", "text": "...", "strategy": "...", "recoveryChance": 70, "explanation": "..."}, {"id": "3", "text": "...", "strategy": "...", "recoveryChance": 60, "explanation": "..."}]}`;

  const rawText = await callAI(systemPrompt, userPrompt);
  return parseAIJson<GhostingResponse>(rawText, "ghosting recovery");
};

export const resolveConflict = async (profile: ConflictProfile): Promise<ConflictResolutionResponse> => {
  const systemPrompt = `You are SWAY's "Talk It Out" mode — an emotionally intelligent relationship-resolution AI for Indian couples.
Principles: Indian context, neutrality, empathy, no blame. Language: ${profile.language}.
Output MUST be strict JSON only. No markdown, no code blocks.`;

  const userPrompt = `Conflict Profile:
- User: ${profile.userGender} (${profile.userFeeling})
- Partner: ${profile.partnerGender} (${profile.partnerFeeling})
- Relationship: ${profile.relationshipType}, ${profile.duration}
- Reason: ${profile.reason}
- Context: "${profile.description}"

Return this exact JSON:
{"insight": "...", "guidance": "...", "replies": [{"id": "1", "text": "...", "type": "Soft Repair", "whyItWorks": "..."}, {"id": "2", "text": "...", "type": "Balanced Honest", "whyItWorks": "..."}, {"id": "3", "text": "...", "type": "Boundary + Care", "whyItWorks": "..."}], "tips": ["...", "...", "..."]}`;

  const rawText = await callAI(systemPrompt, userPrompt);
  return parseAIJson<ConflictResolutionResponse>(rawText, "conflict resolution");
};
