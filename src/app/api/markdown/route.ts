// Négociation de contenu pour les agents IA : `Accept: text/markdown` sur « / » et sur
// « /guides/<slug> » est réécrit vers ces routes par next.config (rewrites). Le HTML reste
// la réponse par défaut pour les navigateurs.
import { type NextRequest } from "next/server";
import { markdownResponse } from "@/lib/markdownResponse";

// Accueil : llms.txt est déjà le résumé Markdown de l'offre.
export async function GET(request: NextRequest) {
  const res = await fetch(new URL("/llms.txt", request.url));
  if (!res.ok) return new Response("Not found", { status: 404 });
  return markdownResponse(await res.text());
}
