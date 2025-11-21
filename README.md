# Agentic Research Console

Autonomous web reconnaissance and reporting environment inspired by Manus AI. The application captures a user brief, canvasses the open web for supporting material, downloads primary documents, and assembles an executive-ready report.

## Feature Highlights

- **Agentic workflow** - search, harvest, and synthesis steps tracked with a live timeline.
- **Web intelligence** - server-side crawling via DuckDuckGo, article extraction, and full-text preservation.
- **Executive reports** - structured briefings with findings, actions, risks, and next steps. Uses OpenAI models when `OPENAI_API_KEY` is available and gracefully degrades to heuristic summaries otherwise.
- **Evidence vault** - download individual source files or export the entire dossier (report + raw articles) as a `.zip`.
- **Ready for deployment** - built with Next.js 16 App Router, Tailwind CSS, and fully compatible with Vercel.

## Getting Started

```bash
cd agentic-portal
npm install
npm run dev
```

Visit `http://localhost:3000` to open the console.

### Environment Variables

| Variable | Description |
| --- | --- |
| `OPENAI_API_KEY` | Enables GPT-4o-class reasoning for Manus-style reports. Without it the agent falls back to deterministic summarisation. |
| `OPENAI_AGENT_MODEL` | Optional override for the OpenAI model name (defaults to `gpt-4o-mini`). |

Create a `.env.local` file in `agentic-portal/` if you want to set the key locally.

## Architecture Overview

| Path | Purpose |
| --- | --- |
| `src/app/page.tsx` | React dashboard with prompt capture, results pane, downloads, and shareable Markdown. |
| `src/app/api/agent/route.ts` | Primary agent endpoint orchestrating search, scraping, and synthesis. |
| `src/app/api/export/route.ts` | Generates zipped dossiers for offline review. |
| `src/lib/search.ts` | DuckDuckGo HTML scraping and result normalisation. |
| `src/lib/scraper.ts` | Article extraction with Mozilla Readability. |
| `src/lib/agent.ts` | Agent state machine, timelines, and OpenAI integration. |
| `src/types/agent.ts` | Shared TypeScript contracts for agent responses. |

## Deployment

```bash
npm run build
npm start
```

Deploy to Vercel with:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-ad772350
```

After deployment, verify:

```bash
curl https://agentic-ad772350.vercel.app
```

## Windows Packaging

The project ships as a standard Next.js web application. To install on Windows 11:

1. Install [Node.js 18+](https://nodejs.org/).
2. Clone the repository and run the setup commands above.
3. Use `npm run build && npm start` for a production-grade local service.
4. Optionally leverage tools like [nexe](https://github.com/nexe/nexe) or [Electron](https://www.electronjs.org/) if you want a native shell around the web UI.

## Notes

- The agent currently targets openly accessible HTML content. Extend `src/lib/search.ts` and `src/lib/scraper.ts` if you need authenticated crawling or enterprise data sources.
- Configure OpenAI API usage responsibly and observe rate limits when running high-volume automation.
