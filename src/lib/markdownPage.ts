import { type Guide, type GuideBlock } from "@/data/guides";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sevalys.com";

// Les textes des guides utilisent déjà [ancre](chemin) et **gras** : c'est du Markdown.
// Seuls les chemins relatifs sont rendus absolus pour qu'un agent puisse les suivre.
function abs(text: string): string {
  return text.replace(/\]\((\/[^)]*)\)/g, (_m, p: string) => `](${SITE_URL}${p})`);
}

function table(b: Extract<GuideBlock, { type: "table" }>): string {
  const row = (cells: string[]) => `| ${cells.map((c) => abs(c).replace(/\|/g, "\\|")).join(" | ")} |`;
  return [
    `**${b.caption}**`,
    "",
    row(b.headers),
    row(b.headers.map(() => "---")),
    ...b.rows.map(row),
    ...(b.note ? ["", `_${abs(b.note)}_`] : []),
  ].join("\n");
}

function block(b: GuideBlock): string {
  switch (b.type) {
    case "p":
      return abs(b.text);
    case "ul":
      return b.items.map((i) => `- ${abs(i)}`).join("\n");
    case "ol":
      return b.items.map((i, n) => `${n + 1}. ${abs(i)}`).join("\n");
    case "table":
      return table(b);
    case "callout":
      return [`> **${b.title}**`, ...b.paragraphs.map((p) => `> ${abs(p)}`)].join("\n");
  }
}

export function guideToMarkdown(g: Guide): string {
  const parts: string[] = [
    `# ${g.h1}`,
    `Source : ${SITE_URL}/guides/${g.slug} · Auteur : ${g.authorName} · Mis à jour le ${g.dateModified}`,
    `> ${abs(g.answer)}`,
    ...g.intro.map(abs),
  ];
  for (const s of g.sections) {
    parts.push(`## ${s.title}`, ...s.blocks.map(block));
    for (const sub of s.subsections ?? []) {
      parts.push(`### ${sub.title}`, ...sub.blocks.map(block));
    }
  }
  if (g.faq.length) {
    parts.push("## Questions fréquentes");
    for (const f of g.faq) parts.push(`### ${f.q}`, f.a);
  }
  if (g.sources.length) {
    parts.push("## Sources", ...g.sources.map((s) => `- [${s.label}](${s.href}) (relevé ${s.retrieved})`));
  }
  return parts.join("\n\n") + "\n";
}

/** Estimation grossière (≈ 4 caractères par jeton) pour l'en-tête x-markdown-tokens. */
export function estimateTokens(markdown: string): number {
  return Math.ceil(markdown.length / 4);
}
