export type EventDraft = {
  title: string;
  organizer: string;
  capacity: number;
  description: string;
  tags: string[];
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

type AiResponse<T> = {
  success: boolean;
  data?: T;
  message?: string;
  model?: string;
};

export async function requestAi<T>(
  task: "event_draft" | "motivation_rewrite" | "event_match",
  input: Record<string, unknown>,
): Promise<T> {
  const response = await fetch("/api/yapay-zeka", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ task, input }),
  });
  const result = (await response.json()) as AiResponse<T>;
  if (!response.ok || !result.success || !result.data) {
    throw new Error(result.message || "Yapay zekâ isteği tamamlanamadı.");
  }
  return result.data;
}
