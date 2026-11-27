export const difficultyRates = { easy: 100, medium: 150, hard: 200 } as const;
export type Difficulty = keyof typeof difficultyRates;
export const difficultyLabels = { easy: "Kolay", medium: "Orta", hard: "Zor" };
export function calculatePoints(minutes: number, difficulty: Difficulty) {
  if (!Number.isInteger(minutes) || minutes < 30 || minutes > 960 || !(difficulty in difficultyRates)) throw new Error("Geçersiz süre veya zorluk.");
  return Math.round(minutes * difficultyRates[difficulty] / 60);
}
export const eventDifficulty: Record<string, Difficulty> = {
  "yapay-zeka-ile-iyilik-hackathonu": "hard",
  "kiyi-temizligi-dayanisma-gunu": "medium",
  "cocuklar-icin-kodlama-atolyesi": "hard",
};
export const testProjects = [
  { id: "orientation", name: "Test: Kampüs karşılama desteği", minutes: 480, difficulty: "easy" },
  { id: "environment", name: "Test: Çevre gönüllülüğü", minutes: 480, difficulty: "medium" },
  { id: "mentoring", name: "Test: Teknik eğitim projesi", minutes: 480, difficulty: "hard" },
] as const;
