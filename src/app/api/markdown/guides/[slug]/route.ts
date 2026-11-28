import { getGuideBySlug } from "@/data/guides";
import { guideToMarkdown } from "@/lib/markdownPage";
import { markdownResponse } from "@/lib/markdownResponse";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const guide = getGuideBySlug((await params).slug);
  if (!guide) return new Response("Not found", { status: 404 });
  return markdownResponse(guideToMarkdown(guide));
}
