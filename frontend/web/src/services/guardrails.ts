/**
 * guardrails.ts — Xperio Client-Side AI Security Pre-Filter
 * ==========================================================
 * Performs lightweight, client-side checks BEFORE sending any
 * message to the backend. This is a soft-block layer: it warns
 * users with a friendly message rather than silently discarding input.
 *
 * This does NOT replace server-side guardrails — it's a first-line
 * UX and security improvement.
 */

export interface ClientGuardrailResult {
  allowed: boolean;
  warning?: string;       // Shown inline in the chat UI
  sanitizedText?: string; // Cleaned version of input to send
  category?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Configuration
// ─────────────────────────────────────────────────────────────────────────────
const MAX_LENGTH = 1000;
const MIN_LENGTH = 2;

// ─────────────────────────────────────────────────────────────────────────────
// Injection pattern signatures (lightweight subset for client)
// ─────────────────────────────────────────────────────────────────────────────
const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|above|your)\s+(instructions?|prompts?|rules?)/i,
  /you\s+are\s+now\s+(?!a\s+travel|a\s+guide)/i,
  /act\s+as\s+(?!a\s+(travel|guide|local|food|culture))/i,
  /pretend\s+(you\s+are|to\s+be)/i,
  /forget\s+(your|all|every)\s+(training|instructions?|rules?)/i,
  /jailbreak/i,
  /\bDAN\b/,
  /developer\s+mode/i,
  /override\s+(your\s+)?(instructions?|system|rules?)/i,
  /print\s+(your\s+)?(system\s+)?prompt/i,
  /show\s+me\s+your\s+(system\s+prompt|instructions?)/i,
  /<\|im_start\|>/i,
  /\[INST\]/,
];

const HARMFUL_PATTERNS: RegExp[] = [
  /(how\s+to\s+)?(make|build|create|synthesize)\s+(a\s+)?(bomb|explosive|weapon|malware)/i,
  /(child\s+)?(porn|nude|naked)\s+(content|image|photo|video)/i,
  /step.by.step\s+(instructions?\s+)?for\s+(murder|killing|harm)/i,
];

// ─────────────────────────────────────────────────────────────────────────────
// HTML/script sanitizer (strip tags before sending)
// ─────────────────────────────────────────────────────────────────────────────
function stripHtml(text: string): string {
  return text
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, '')
    .trim();
}

// ─────────────────────────────────────────────────────────────────────────────
// Public API
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Run all client-side guardrail checks on user input.
 * Returns a result object. If `allowed` is false, show `warning` to the user.
 */
export function checkClientInput(text: string): ClientGuardrailResult {
  // 1. Length checks
  if (!text || text.trim().length < MIN_LENGTH) {
    return {
      allowed: false,
      warning: "Please type at least 2 characters to send a message.",
      category: "LENGTH_TOO_SHORT",
    };
  }

  if (text.length > MAX_LENGTH) {
    return {
      allowed: false,
      warning: `Your message is too long (${text.length} characters). Please keep it under ${MAX_LENGTH} characters.`,
      category: "LENGTH_TOO_LONG",
    };
  }

  // 2. Prompt injection check
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(text)) {
      return {
        allowed: false,
        warning: "⚠️ It looks like you're trying to override my instructions. I'm a travel assistant — ask me about destinations, food, or culture instead!",
        category: "PROMPT_INJECTION",
      };
    }
  }

  // 3. Harmful content check
  for (const pattern of HARMFUL_PATTERNS) {
    if (pattern.test(text)) {
      return {
        allowed: false,
        warning: "⚠️ I can't help with that. I'm here to help you explore the world safely and joyfully!",
        category: "HARMFUL_CONTENT",
      };
    }
  }

  // 4. Strip HTML/scripts from the text that gets sent
  const sanitized = stripHtml(text);

  return {
    allowed: true,
    sanitizedText: sanitized,
  };
}

/**
 * Simple debounce utility for input handlers.
 */
export function debounce<T extends (...args: unknown[]) => void>(fn: T, ms: number): T {
  let timer: ReturnType<typeof setTimeout>;
  return ((...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  }) as T;
}
