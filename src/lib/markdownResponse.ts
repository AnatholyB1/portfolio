import { estimateTokens } from "@/lib/markdownPage";

export function markdownResponse(body: string): Response {
  return new Response(body, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Vary: "Accept",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
      "x-markdown-tokens": String(estimateTokens(body)),
    },
  });
}
