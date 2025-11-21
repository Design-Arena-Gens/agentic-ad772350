"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Download,
  FileText,
  Loader2,
  RefreshCcw,
  Sparkles,
} from "lucide-react";
import type {
  AgentResponsePayload,
  ResearchResult,
  TimelineEvent,
} from "@/types/agent";

interface AgentResponse extends AgentResponsePayload {
  id: string;
}

export default function Dashboard() {
  const [prompt, setPrompt] = useState("");
  const [context, setContext] = useState("");
  const [result, setResult] = useState<AgentResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const disableRun = isLoading || prompt.trim().length < 10;

  async function runAgent() {
    if (disableRun) return;
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/agent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          context: context.trim() || undefined,
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.error ?? "Agent failed to respond");
      }

      const data = (await response.json()) as AgentResponse;
      setResult(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  }

  async function exportBundle() {
    if (!result) return;
    try {
      const response = await fetch("/api/export", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          report: result.report,
          sources: result.sources.map((source) => ({
            title: source.title,
            url: source.url,
            content: source.content,
            snippet: source.snippet,
          })),
          metadata: {
            generatedAt: result.generatedAt,
            task: prompt,
          },
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to assemble download bundle");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `agentic-report-${Date.now()}.zip`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function resetWorkspace() {
    setPrompt("");
    setContext("");
    setResult(null);
    setError(null);
  }

  const shareableSummary = useMemo(() => {
    if (!result) return "";
    const { executiveSummary, keyFindings, recommendedActions } = result.report;
    return [
      "# Manus-Class Report",
      "",
      `**Generated**: ${new Date(result.generatedAt).toLocaleString()}`,
      "",
      "## Executive Summary",
      executiveSummary,
      "",
      "## Key Findings",
      renderList(keyFindings),
      "",
      "## Recommended Actions",
      renderList(recommendedActions),
      "",
      "## Sources",
      result.sources
        .map(
          (source, index) =>
            `${index + 1}. [${source.title || source.url}](${source.url})`,
        )
        .join("\n"),
    ]
      .filter(Boolean)
      .join("\n");
  }, [result]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-50">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-6 py-10 lg:flex-row lg:gap-6 lg:py-16">
        <section className="w-full space-y-6 lg:max-w-[420px]">
          <header className="rounded-3xl border border-white/10 bg-white/[0.06] p-8 shadow-2xl backdrop-blur">
            <div className="flex items-center gap-3 text-slate-200">
              <Sparkles className="h-5 w-5 text-emerald-400" />
              <span className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-300/80">
                Agent Console
              </span>
            </div>
            <h1 className="mt-4 text-3xl font-semibold leading-tight text-white">
              Autonomous intelligence for executive-grade research
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300/90">
              Supply any strategic problem, due diligence request, or research
              question. The agent scouts across the open web, captures source
              material, and drafts a Manus-style briefing.
            </p>
          </header>

          <div className="rounded-3xl border border-white/10 bg-white/[0.05] p-6 shadow-2xl backdrop-blur">
            <label className="text-xs font-semibold uppercase tracking-[0.4em] text-slate-300/70">
              Core Prompt
            </label>
            <textarea
              className="mt-3 h-36 w-full resize-none rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm text-slate-100 outline-none transition focus:border-emerald-400/60 focus:bg-white/[0.08]"
              placeholder="Example: Draft a market landscape briefing for European AI compliance platforms..."
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
            />

            <label className="mt-5 block text-xs font-semibold uppercase tracking-[0.4em] text-slate-300/70">
              Optional Context
            </label>
            <textarea
              className="mt-3 h-28 w-full resize-none rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm text-slate-100 outline-none transition focus:border-emerald-400/60 focus:bg-white/[0.08]"
              placeholder="Constraints, client background, key assets, timeline..."
              value={context}
              onChange={(event) => setContext(event.target.value)}
            />

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={runAgent}
                disabled={disableRun}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-400 px-5 py-3 text-sm font-semibold text-emerald-950 shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:bg-emerald-600/50 disabled:text-emerald-100"
              >
                {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Running
                    </>
                ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Launch Agent
                    </>
                )}
              </button>
              <button
                type="button"
                onClick={resetWorkspace}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-white/40 hover:bg-white/[0.08]"
              >
                <RefreshCcw className="h-4 w-4" />
                Reset
              </button>
            </div>

            <p className="mt-4 text-xs text-slate-400">
              Tip: configure an `OPENAI_API_KEY` environment variable to unlock
              full Manus reasoning with GPT-4o-class models.
            </p>
          </div>
        </section>

        <section className="flex w-full flex-1 flex-col gap-6 pb-16 lg:pb-0">
          {error ? (
            <div className="rounded-3xl border border-rose-500/40 bg-rose-500/20 p-6 text-sm text-rose-100 shadow-xl backdrop-blur">
              <p className="font-semibold uppercase tracking-[0.35em]">
                Alert
              </p>
              <p className="mt-2">{error}</p>
            </div>
          ) : null}

          {result ? (
            <>
              <AnalysisCard result={result} />
              <TimelineCard timeline={result.timeline} />
              <SourcesCard
                sources={result.sources}
                onExport={exportBundle}
                onDownloadSource={downloadSourceDocument}
              />
              <RawInsightsCard content={result.rawAnalysis} />
              <ShareCard content={shareableSummary} />
            </>
          ) : (
            <IdleState />
          )}
        </section>
      </div>
    </div>
  );

  function downloadSourceDocument(source: ResearchResult) {
    const payload = [
      `Title: ${source.title}`,
      `URL: ${source.url}`,
      source.snippet ? `Snippet: ${source.snippet}` : "",
      "",
      source.content ?? "",
    ]
      .filter(Boolean)
      .join("\n");

    const blob = new Blob([payload], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${slugify(source.title || "source")}.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  }
}

function IdleState() {
  return (
    <div className="flex h-full flex-1 flex-col justify-center rounded-3xl border border-white/5 bg-white/[0.03] p-10 text-sm text-slate-200 shadow-xl backdrop-blur">
      <p className="text-xs font-semibold uppercase tracking-[0.35em] text-slate-400">
        Ready State
      </p>
      <h2 className="mt-4 text-2xl font-semibold tracking-tight text-white">
        Drop a prompt to start a Manus-class reconnaissance mission
      </h2>
      <ul className="mt-6 space-y-3 text-sm leading-relaxed text-slate-300/90">
        <li>
          - Competitive analyses, policy briefings, board-ready updates, and
          diligence memos
        </li>
        <li>
          - Agent scouts the open web, ingests content, and assembles structured
          deliverables
        </li>
        <li>
          - Export the full dossier -- raw articles plus synthesized report -- in
          one click
        </li>
      </ul>
    </div>
  );
}

function AnalysisCard({ result }: { result: AgentResponse }) {
  const { report } = result;
  return (
    <article className="rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.02] p-6 shadow-2xl backdrop-blur">
      <div className="flex items-center justify-between text-slate-200">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-emerald-300/80">
            Executive Summary
          </p>
          <h2 className="mt-1 text-xl font-semibold text-white">
            {new Date(result.generatedAt).toLocaleString()}
          </h2>
        </div>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-slate-100/90">
        {report.executiveSummary || "No summary available."}
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <InsightPanel title="Key Findings" items={report.keyFindings} />
        <InsightPanel
          title="Recommended Actions"
          items={report.recommendedActions}
        />
        <InsightPanel title="Risks" items={report.risks} />
        <InsightPanel title="Next Steps" items={report.nextSteps} />
      </div>
    </article>
  );
}

function InsightPanel({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <h3 className="text-sm font-semibold text-slate-100">{title}</h3>
      <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-300/90">
        {items.length ? (
          items.map((item, index) => (
            <li key={index} className="rounded-xl bg-white/[0.04] p-3">
              {item}
            </li>
          ))
        ) : (
          <li className="rounded-xl bg-white/[0.04] p-3 text-slate-400">
            None recorded.
          </li>
        )}
      </ul>
    </section>
  );
}

function TimelineCard({ timeline }: { timeline: TimelineEvent[] }) {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-sky-300/80">
            Process Trace
          </p>
          <h2 className="mt-1 text-lg font-semibold text-white">
            Automation timeline
          </h2>
        </div>
      </div>
      <div className="mt-6 space-y-4">
        {timeline.map((event) => (
          <div
            key={event.id}
            className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4"
          >
            <StatusBadge status={event.status} />
            <div>
              <p className="font-medium text-slate-100">{event.label}</p>
              <p className="text-xs text-slate-300/80">{event.detail}</p>
              {event.durationMs ? (
                <p className="mt-1 text-[11px] uppercase tracking-[0.35em] text-slate-400">
                  {(event.durationMs / 1000).toFixed(2)}s
                </p>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function StatusBadge({ status }: { status: TimelineEvent["status"] }) {
  const map = {
    pending: "bg-slate-500/50 text-slate-100",
    running: "bg-sky-500/40 text-sky-50",
    done: "bg-emerald-500/40 text-emerald-900",
    error: "bg-rose-500/40 text-rose-50",
  } as const;
  const label = {
    pending: "Queued",
    running: "Active",
    done: "Done",
    error: "Error",
  } as const;
  return (
    <span
      className={`inline-flex h-8 min-w-[70px] items-center justify-center rounded-full px-3 text-xs font-semibold ${map[status]}`}
    >
      {label[status]}
    </span>
  );
}

function SourcesCard({
  sources,
  onExport,
  onDownloadSource,
}: {
  sources: ResearchResult[];
  onExport: () => void;
  onDownloadSource: (source: ResearchResult) => void;
}) {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-amber-300/80">
            Source Vault
          </p>
          <h2 className="mt-1 text-lg font-semibold text-white">
            Evidence ledger ({sources.length})
          </h2>
        </div>

        <button
          onClick={onExport}
          className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-xs font-semibold text-slate-900 transition hover:bg-white"
        >
          <Download className="h-4 w-4" />
          Export dossier
        </button>
      </div>

      <div className="mt-6 space-y-3 text-sm text-slate-200">
        {sources.map((source) => (
          <article
            key={source.id}
            className="rounded-2xl border border-white/10 bg-white/[0.02] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex-1">
                <a
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-300 transition hover:text-emerald-200"
                >
                  {source.title || source.url}
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <p className="mt-2 text-xs text-slate-300/80">
                  {source.snippet || "No preview available."}
                </p>
              </div>

              <button
                onClick={() => onDownloadSource(source)}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-white/30 hover:bg-white/[0.08]"
              >
                <FileText className="h-4 w-4" />
                Download
              </button>
            </div>

            <p className="mt-2 text-[11px] uppercase tracking-[0.35em] text-slate-400">
              {source.wordCount ?? 0} words captured
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

function RawInsightsCard({ content }: { content: string }) {
  if (!content) return null;
  return (
    <section className="rounded-3xl border border-white/10 bg-black/40 p-6 shadow-2xl">
      <p className="text-xs font-semibold uppercase tracking-[0.35em] text-fuchsia-300/80">
        Analyst Scratchpad
      </p>
      <pre className="mt-3 max-h-72 overflow-y-auto whitespace-pre-wrap rounded-2xl bg-black/40 p-4 text-xs leading-relaxed text-slate-200">
        {content}
      </pre>
    </section>
  );
}

function ShareCard({ content }: { content: string }) {
  if (!content) return null;
  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(content);
    } catch (error) {
      console.error("Failed to copy report", error);
    }
  };
  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-slate-300/80">
            Shareable Output
          </p>
          <h2 className="mt-1 text-lg font-semibold text-white">
            Markdown briefing
          </h2>
        </div>
        <button
          onClick={copyToClipboard}
          className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-slate-100 transition hover:border-white/40 hover:bg-white/[0.08]"
        >
          <Sparkles className="h-4 w-4" />
          Copy Markdown
        </button>
      </div>

      <pre className="mt-4 max-h-64 overflow-y-auto whitespace-pre-wrap rounded-2xl bg-black/40 p-4 text-xs leading-relaxed text-slate-200">
        {content}
      </pre>
    </section>
  );
}

function renderList(items: string[]): string {
  if (!items.length) {
    return "- None documented.";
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
