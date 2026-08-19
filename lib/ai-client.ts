export type EventDraft = {
  title: string;
  organizer: string;
  capacity: number;
  description: string;
  tags: string[];
  materials: string[];
};

export type MotivationRewrite = {
  text: string;
  advice: string;
};

export type EventMatch = {
  slug: string;
  score: number;
  reason: string;
};

export type AssistantAnswer = {
  answer: string;
  suggestions: Array<{ slug: string; name: string; reason: string }>;
};

export type SkillExtraction = {
  skills: string[];
  summary: string;
};

type AiResponse<T> = {
  success: boolean;
  data?: T;
  message?: string;
  model?: string;
};

export async function requestAi<T>(
  task:
    | "event_draft"
    | "motivation_rewrite"
    | "event_match"
    | "assistant_chat"
    | "skill_extract",
  input: Record<string, unknown>,
): Promise<T> {
  const locale = typeof document !== "undefined" && document.documentElement.lang === "en"
    ? "en"
    : "tr";
  const response = await fetch("/api/yapay-zeka", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ task, input, locale }),
  });
  const result = (await response.json()) as AiResponse<T>;
  if (!response.ok || !result.success || !result.data) {
    throw new Error(result.message || "Yapay zekâ isteği tamamlanamadı.");
  }
  return result.data;
}
