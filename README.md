# DatePe Profile Photo Analyzer — Frontend

Next.js (App Router, React, TypeScript), Tailwind CSS, and `shadcn/ui` frontend for the **DatePe Profile Photo Analyzer**.

## Features

- **Single photo mode (`POST /analyze`)**: Drag-and-drop or file picker upload (JPEG, PNG, WebP up to 8 MB; HEIC rejected cleanly), live dimensions preview, step-by-step analysis loader, `/10` score + verdict badge, 9-factor rubric breakdown with exact `9 -> 7` weight mapping, raw `sharp` metrics, Strengths / Weaknesses / How to Improve cards, fairness note, and printable HTML (`Save as PDF`) report.
- **Compare 3 photos mode (`POST /analyze/compare`)**: Upload 3 photos of the same person across 3 preview slots, rank `#1` to `#3` from most to least likeable, see why each photo placed where it did (including exact tie-breaker notes when `/10` scores match), expand any card to inspect full `ScoreHero` / `FactorBreakdown` / `GuidanceCards` details, and export a 3-photo printable comparison report.

## Setup & Running Both Apps

Always use `pnpm` (do not use `npm` or `yarn`).

### 1. Start the Backend API (`http://localhost:4000`)

```bash
cd ../datepe-photo-analyzer-backend
cp .env.example .env
# Add your GEMINI_API_KEY in .env (optional: without it, the backend still returns labeled code-only partial scores)
pnpm install
pnpm dev
```

### 2. Start the Frontend (`http://localhost:3000`)

```bash
cd ../datepe-photo-analyzer-frontend
cp .env.example .env.local
pnpm install
pnpm dev
```

Open `http://localhost:3000` in your browser.

## Environment Variables

See `.env.example`:

- `NEXT_PUBLIC_API_URL` — Base URL of the Fastify backend (`http://localhost:4000` by default).

## Scripts

- `pnpm dev` — Start the Next.js development server
- `pnpm build` — Build the production bundle
- `pnpm start` — Run the production build
- `pnpm lint` — Run ESLint checks
