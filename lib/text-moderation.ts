export const INAPPROPRIATE_LANGUAGE_MESSAGE =
  "Lütfen küfür veya hakaret içermeyen bir ifade kullanın.";

// Match whole words and clear inflections. Broad substrings would reject ordinary
// Turkish words such as "sıkıntı" and "götürmek".
const blockedWord = /^(?:amk|aq|orospu[a-z]*|amcik[a-z]*|yarrak[a-z]*|yarak[a-z]*|pezevenk[a-z]*|kahpe[a-z]*|kaltak[a-z]*|yavsak[a-z]*|ibne[a-z]*|serefsiz[a-z]*|gerizekali[a-z]*|salak[a-z]*|aptal[a-z]*|haysiyetsiz[a-z]*|sik(?:tir|ik|is|im|ici|iyor|eyim|erim|me|sen)[a-z]*|pic(?:$|in|i|e|ler|lik)[a-z]*|got(?:$|um|un|u(?!r)|une|unden|ten|te|e|ler|luk|veren)[a-z]*|bok(?:$|um|un|u|tan|lu|luk|lar)[a-z]*|fuck[a-z]*|shit[a-z]*|bitch[a-z]*)$/;

// Also catch deliberate punctuation or spacing between letters of longer terms.
const splitWord = /^(?:siktir|orospu|amcik|yarrak|pezevenk|serefsiz|gerizekali|yavsak|gotveren|aminakoy|aminakod|amk)[a-z]*$/;

function normalize(text: string) {
  return text
    .normalize("NFKD")
    .toLocaleLowerCase("tr-TR")
    .replace(/\p{M}/gu, "")
    .replace(/ı/g, "i")
    .replace(/[@4]/g, "a")
    .replace(/[!1]/g, "i")
    .replace(/[3]/g, "e")
    .replace(/[$5]/g, "s")
    .replace(/[0]/g, "o")
    .replace(/[7]/g, "t")
    .replace(/([a-z])\1{2,}/g, "$1");
}

export function hasInappropriateLanguage(text: string): boolean {
  if (!text) return false;
  const words = normalize(text).match(/[a-z]+/g) ?? [];
  if (words.some((word) => blockedWord.test(word))) return true;
  for (let start = 0; start < words.length; start += 1) {
    let joined = words[start];
    for (let end = start + 1; end < Math.min(words.length, start + 12); end += 1) {
      joined += words[end];
      if (splitWord.test(joined)) return true;
      if (joined.length > 24) break;
    }
  }
  return false;
}
