# Growthoton — Next.js Application

A marketplace and directory connecting homeowners and project owners with verified local contractors and specialists.

## Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **UI & Styling**: React 19, Tailwind CSS, Radix UI Primitives, Lucide Icons
- **Backend / Database**: PocketBase (schema migrations included in `apps/pocketbase`)
- **Fonts**: Google Fonts Roboto & Roboto Slab via `next/font/google`

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Default settings:
```env
POCKETBASE_URL=http://127.0.0.1:8090
NEXT_PUBLIC_POCKETBASE_URL=http://127.0.0.1:8090
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

---

## Project Routes

- `/` — Homepage (Hero, How It Works, Category Services, For Professionals)
- `/contractors` — Searchable and filterable contractor directory
- `/contractors/[id]` — Contractor profile, project portfolio, direct contact
- `/quote` — Private project inquiry form (`leads`)
- `/register` — Business registration form for trades & professionals (`registrations`)
- `/marketing` — Digital marketing inquiry form (`marketing_leads`)
- `/login` — Administrator sign-in
- `/admin` — Protected admin workspace with lead management, directory management, and metrics
- `/api/health` — Health check endpoint
- `/sitemap.xml` & `/robots.txt` — Automated SEO feeds
- `/llms.txt` — LLM-friendly documentation endpoint

---

## Build for Production

```bash
npm run build
npm run start
```
