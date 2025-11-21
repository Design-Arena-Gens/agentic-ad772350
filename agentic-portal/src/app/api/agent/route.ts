import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { nanoid } from "@/lib/nanoid";
import { runAgent } from "@/lib/agent";

const inputSchema = z.object({
  prompt: z.string().min(8, "Prompt is too short"),
  context: z.string().optional(),
});

export async function POST(request: NextRequest) {
  const data = await request.json().catch(() => null);

  const parsed = inputSchema.safeParse(data);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid input provided",
        issues: parsed.error.issues,
      },
      { status: 400 },
    );
  }

  const { prompt, context } = parsed.data;
  const combinedPrompt = context
    ? `${prompt}\n\nUser-provided context:\n${context}`
    : prompt;

  try {
    const payload = await runAgent(combinedPrompt);
    return NextResponse.json({
      id: nanoid(),
      ...payload,
    });
  } catch (error) {
    console.error("Agent execution failed", error);
    return NextResponse.json(
      {
        error: "Agent execution failed",
        detail: (error as Error).message,
      },
      { status: 500 },
    );
  }
}
