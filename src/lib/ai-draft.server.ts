// Server-only: calls Lovable AI Gateway (Responses API, streamed) and returns final text.
const MODEL = "openai/gpt-6-astra";

export class GatewayError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function fetchPageText(url: string): Promise<string> {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    throw new GatewayError(400, "That event link is not a valid web address.");
  }
  if (u.protocol !== "https:" || /^(localhost|127\.|10\.|192\.168\.|169\.254\.)/.test(u.hostname))
    throw new GatewayError(400, "Use a public https:// event link.");
  const res = await fetch(u.toString(), {
    headers: { "User-Agent": "ACADEAR-ListingHelper/1.0", Accept: "text/html" },
    redirect: "follow",
  });
  if (!res.ok) throw new GatewayError(400, `Couldn't open that event page (status ${res.status}).`);
  const html = (await res.text()).slice(0, 400_000);
  return html
    .replace(
      /<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>/gi,
      " ",
    )
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 12_000);
}

export async function draftWithGateway(
  instructions: string,
  input: string,
  format?: Record<string, unknown>,
): Promise<string> {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) throw new GatewayError(500, "AI writing isn't configured yet.");
  const res = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Lovable-API-Key": apiKey,
      "X-Lovable-AIG-SDK": "fetch",
    },
    body: JSON.stringify({
      model: MODEL,
      instructions,
      input,
      stream: true,
      store: false,
      reasoning: { effort: "low", summary: "auto" },
      include: ["reasoning.encrypted_content"],
      ...(format ? { text: { format } } : {}),
    }),
  });
  if (!res.ok || !res.body) {
    let msg = "The AI writer couldn't finish right now.";
    try {
      const j = (await res.json()) as { error?: { message?: string }; message?: string };
      msg = j.error?.message || j.message || msg;
    } catch {
      /* ignore */
    }
    if (res.status === 402) msg = "AI credits have run out for this workspace. " + msg;
    if (res.status === 429) msg = "Too many AI requests right now — try again in a minute.";
    throw new GatewayError(res.status, msg);
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    const lines = buf.split("\n");
    buf = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (!data || data === "[DONE]") continue;
      try {
        const ev = JSON.parse(data) as {
          type?: string;
          delta?: string;
          error?: { message?: string };
        };
        if (ev.type === "response.output_text.delta" && ev.delta) text += ev.delta;
        if (ev.type === "response.failed" || ev.type === "error")
          throw new GatewayError(502, ev.error?.message || "The AI writer stopped unexpectedly.");
      } catch (e) {
        if (e instanceof GatewayError) throw e;
      }
    }
  }
  if (!text.trim())
    throw new GatewayError(502, "The AI writer returned nothing. Add more details and try again.");
  return text.trim();
}
