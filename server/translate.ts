import type { TranslationTarget } from "../shared/rpc";

/** Google’s public web endpoint. The caller controls when text is sent. */
export async function translate(text: string, target: TranslationTarget): Promise<string> {
  const url = new URL("https://translate.google.com.hk/translate_a/t");
  url.search = new URLSearchParams({
    client: "dict-chrome-ex",
    sl: "auto",
    tl: target,
    q: text,
  }).toString();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8_000);
  try {
    const response = await fetch(url.toString(), {
      signal: controller.signal as unknown as NonNullable<RequestInit["signal"]>,
      redirect: "error",
    });
    if (!response.ok) throw new Error("Translation service returned an error");
    const body: unknown = await response.json();
    const result: unknown = Array.isArray(body) ? body[0] : undefined;
    const translatedText: unknown = Array.isArray(result) ? result[0] : undefined;
    const translation = typeof translatedText === "string" ? translatedText.trim() : "";
    if (!translation) throw new Error("Empty translation");
    return translation;
  } catch {
    // Fetch errors can contain the request URL, which contains selected text.
    throw new Error("Google 翻译暂时不可用，请稍后重试。");
  } finally {
    clearTimeout(timeout);
  }
}
