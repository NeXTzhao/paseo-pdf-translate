/** Google’s public web endpoint. The caller controls when selected text is sent. */
export async function translateToChinese(text: string): Promise<string> {
  const url = new URL("https://translate.googleapis.com/translate_a/single");
  url.search = new URLSearchParams({
    client: "gtx", sl: "auto", tl: "zh-CN", dt: "t", q: text,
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
    if (!Array.isArray(body) || !Array.isArray(body[0])) {
      throw new Error("Invalid translation response");
    }
    const translation = body[0]
      .map((part: unknown) => Array.isArray(part) && typeof part[0] === "string" ? part[0] : "")
      .join("")
      .trim();
    if (!translation) throw new Error("Empty translation");
    return translation;
  } catch {
    // Fetch errors can contain the request URL, which contains selected text.
    throw new Error("Google 翻译暂时不可用，请稍后重试。");
  } finally {
    clearTimeout(timeout);
  }
}
