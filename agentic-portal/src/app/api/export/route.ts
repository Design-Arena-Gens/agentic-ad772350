import { NextRequest, NextResponse } from "next/server";
import JSZip from "jszip";
import { z } from "zod";

const exportSchema = z.object({
  report: z.object({
    executiveSummary: z.string(),
    keyFindings: z.array(z.string()),
    recommendedActions: z.array(z.string()),
    risks: z.array(z.string()),
    nextSteps: z.array(z.string()),
  }),
  sources: z.array(
    z.object({
      title: z.string(),
      url: z.string(),
      content: z.string().optional(),
      snippet: z.string().optional(),
    }),
  ),
  metadata: z
    .object({
      generatedAt: z.string(),
      task: z.string(),
    })
    .optional(),
});

export async function POST(request: NextRequest) {
  const payload = await request.json().catch(() => null);
  const parsed = exportSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid export payload",
        issues: parsed.error.issues,
      },
      { status: 400 },
    );
  }

  const zip = new JSZip();

  const metadata = parsed.data.metadata ?? {
    generatedAt: new Date().toISOString(),
    task: "Agent export",
  };

  zip.file(
    "report.md",
    buildReportMarkdown(parsed.data.report, parsed.data.sources, metadata),
  );

  parsed.data.sources.forEach((source, index) => {
    const fileName = `${index + 1}-${slugify(source.title || source.url)}.txt`;
    const content = source.content ?? source.snippet ?? "";
    zip.file(
      `sources/${fileName}`,
      [`Title: ${source.title}`, `URL: ${source.url}`, "", content].join("\n"),
    );
  });

  const buffer = await zip.generateAsync({ type: "nodebuffer" });

  return new NextResponse(buffer as unknown as BodyInit, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename=agentic-report-${Date.now()}.zip`,
    },
  });
}

function buildReportMarkdown(
  report: {
    executiveSummary: string;
    keyFindings: string[];
    recommendedActions: string[];
    risks: string[];
    nextSteps: string[];
  },
  sources: {
    title: string;
    url: string;
    content?: string | undefined;
    snippet?: string | undefined;
  }[],
  metadata: { generatedAt: string; task: string },
): string {
  return [
    `# Agentic Intelligence Report`,
    ``,
    `**Task**: ${metadata.task}`,
    `**Generated At**: ${metadata.generatedAt}`,
    ``,
    `## Executive Summary`,
    report.executiveSummary,
    ``,
    `## Key Findings`,
    renderList(report.keyFindings),
    ``,
    `## Recommended Actions`,
    renderList(report.recommendedActions),
    ``,
    `## Risks`,
    renderList(report.risks),
    ``,
    `## Next Steps`,
    renderList(report.nextSteps),
    ``,
    `## Sources`,
    sources
      .map(
        (source, index) =>
          `${index + 1}. [${source.title || source.url}](${source.url})`,
      )
      .join("\n"),
    ``,
  ]
    .filter(Boolean)
    .join("\n");
}

function renderList(items: string[]): string {
  if (!items.length) {
    return "- _Not available_";
  }
  return items.map((item) => `- ${item}`).join("\n");
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 60);
}
