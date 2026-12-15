# Growthoton

A curated local home and construction services marketplace connecting homeowners and businesses with vetted specialists, paired with a full-featured digital marketing and admin operations platform.

---

## Overview

Growthoton replaces cluttered service directories with an architectural, high-contrast interface built around the **Kora** design system (`#18181B` charcoal, `#FFFFFF` / `#F7F5F3` tonal surfaces, `#456818` olive-sage trust accents, and `Space Grotesk` / `Instrument Sans` / `Space Mono` typography).

### Key Capabilities

- **Service & Trade Discovery (`/services`)** — Scoped service categories grouped by discipline (Build & Structure, Interiors & Finishes, Systems & Utilities, Care & Protection) with live trade filtering.
- **Specialist Directory (`/contractors`, `/contractors/[id]`)** — Searchable and filterable directory of verified local specialists with city, trade, and pincode filters, detailed profiles, and direct contact/quote actions.
- **Project Quotes & Quick Requests (`/quote`, Quick Request Widget)** — Dedicated quote intake and a persistent quick-request popup for project quotes and digital marketing inquiries.
- **Digital Marketing for Trades (`/marketing`)** — Dedicated growth and lead-generation service landing page featuring interactive StageShow product previews.
- **Specialist Onboarding (`/register`)** — Application workflow for trades and professionals to join the network.
- **Admin Operations Workspace (`/login`, `/admin`)** — Protected dashboard with Overview metrics, Customer Leads, Marketing Requests, Specialist Applications, Directory Management (Specialists & Categories with S3 media proxy), Website Content Editor, and Admin Settings.

---

## Tech Stack

- **Framework:** [Next.js 15](https://nextjs.org/) (App Router) + Custom Server (`server.mjs`)
- **UI & Styling:** React 19, TypeScript, Tailwind CSS, Radix UI Primitives, Lucide Icons
- **Motion:** Framer Motion, GSAP, Lenis
- **Data & Auth:** PostgreSQL (`pg`), MongoDB (`mongoose`), PocketBase, Better Auth, `jose`
- **Media Storage:** AWS S3 (`@aws-sdk/client-s3`) with `/api/media/[...key]` proxy
- **Validation & Forms:** React Hook Form, Zod
- **Typography:** Space Grotesk, Instrument Sans, Space Mono

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create a `.env` or `.env.local` file in the project root with your database, authentication, and S3 storage credentials.

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server (`node server.mjs`) |
| `npm run build` | Build the production Next.js bundle (`next build`) |
| `npm run start` | Start the production server (`node server.mjs --prod`) |
| `npm run lint` | Run Next.js ESLint checks |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |

---

## Application Routes

| Route | Purpose |
| --- | --- |
| `/` | Landing page (Hero, Category Marquee, How It Works, Two Sides, Digital Marketing, FAQ, CTA) |
| `/services` | Scoped home & construction service categories |
| `/contractors` | Searchable specialist directory with city, trade, and pincode filters |
| `/contractors/[id]` | Specialist profile, portfolio, and direct inquiry |
| `/marketing` | Digital marketing services for trades |
| `/quote` | Project quote request form |
| `/contact` | Contact page |
| `/register` | Specialist practice registration |
| `/login` | Admin sign-in |
| `/admin` | Protected admin workspace (Leads, Marketing, Directory, Platform settings) |
| `/api/media/[...key]` | Authenticated/proxied S3 media delivery |
| `/api/health` | Health check endpoint |
| `/sitemap.xml` & `/robots.txt` | Automated SEO feeds |

---

## Production Build

```bash
npm run typecheck
npm run build
npm run start
```
