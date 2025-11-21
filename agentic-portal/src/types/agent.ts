export type AgentRole = "user" | "assistant" | "system";

export interface AgentMessage {
  id: string;
  role: AgentRole;
  content: string;
  createdAt: string;
}

export interface ResearchResult {
  id: string;
  title: string;
  url: string;
  snippet: string;
  content?: string;
  contentLength?: number;
  wordCount?: number;
  score?: number;
}

export interface TimelineEvent {
  id: string;
  label: string;
  status: "pending" | "running" | "done" | "error";
  detail?: string;
  durationMs?: number;
}

export interface AgentReport {
  executiveSummary: string;
  keyFindings: string[];
  recommendedActions: string[];
  risks: string[];
  nextSteps: string[];
}

export interface AgentResponsePayload {
  report: AgentReport;
  sources: ResearchResult[];
  timeline: TimelineEvent[];
  rawAnalysis: string;
  generatedAt: string;
}
