# File Galaxy

**Your files have relationships. Your folders don’t.**

Traditional file explorers answer:

> “Where is this file?”

File Galaxy answers:

> “What is this file about, what is it connected to, and why might I need it?”

File Galaxy reinvents the everyday file explorer around meaning. The same file can participate in several semantic contexts—project, topic, activity, or relationship—without being physically moved.

## Why it is different

- **Semantic Galaxy** — a functional spatial map where grouping, position, size, opacity, and edges communicate real file relationships.
- **Memory Search** — retrieve “the document where I compared AWS and Azure” without remembering its name or location.
- **Ask any space** — summarize a project, surface important files, or locate authentication; the answer directly highlights the interface.
- **Smart Spaces** — Current Work, Needs Attention, Screenshots, Documents, and dynamic project collections.
- **Duplicate Radar** — review exact and likely copies using filename, size, hash, and similarity signals.
- **Likely Versions** — reconstruct chains such as `resume.pdf` → `resume-final.pdf` → `resume-FINAL.pdf`.
- **Downloads Health** — explain a chaotic Downloads folder and preview safer organization suggestions.
- **Contextual Inspector** — summaries, metadata, related files, attention signals, and File DNA relationship explanations.

Nothing is silently deleted, moved, overwritten, or renamed.

## Architecture

```mermaid
flowchart LR
    A[Folder picker or demo workspace] --> B[Metadata normalization]
    B --> C[Deterministic intelligence]
    C --> C1[Search ranking]
    C --> C2[Duplicate and version heuristics]
    C --> C3[Relationship scoring]
    C --> C4[Attention detection]
    C1 & C2 & C3 & C4 --> D[Structured file graph]
    D --> E[Galaxy / List / Smart Spaces]
    E --> F[Search and scoped questions]
    F -->|highlight, regroup, focus| E
```

The intelligence is split into inspectable layers rather than hidden inside one prompt:

1. Exact and fuzzy filename matching
2. Summary, tag, path, type, and project matching
3. Natural-language intent expansion
4. Recency and importance scoring
5. Relationship and duplicate/version heuristics
6. Structured answers that return file IDs for visual emphasis

The demo works without an external AI provider. Real metadata extraction and deterministic fallbacks keep every core interaction available offline; structured model output can be added later without changing the UI contract.

## Demo workspace

The built-in 38-file workspace intentionally includes:

- an active Cursor Hackathon project
- overlapping development, design, and planning concepts
- three messy resume versions
- three duplicate groups, including one exact match
- Japan travel documents
- AWS and Azure learning material
- old, large, and unclassified Downloads

This makes the full story evaluable immediately:

**Open workspace → understand → search from memory → inspect → ask → discover relationships → review cleanup suggestions.**

## Run locally

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5173`.

For a direct demo link that skips onboarding:

```text
http://127.0.0.1:5173/?demo=1
```

## Verify

```bash
npm run lint
npm run build
npm run test:e2e
```

The browser tests cover onboarding, galaxy rendering, file inspection, semantic search, Downloads Health, Duplicate Radar, version intelligence, List view, density, and grouping controls.

## Stack

React 19 · TypeScript · Vite · Motion · Lucide · custom semantic SVG/HTML visualization · Playwright
