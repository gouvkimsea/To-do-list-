# Interactive Weekly To-Do Dashboard

A production-ready, interactive, and self-saving Weekly, Monthly, and Yearly To-Do List web application with 4 customizable color themes, real-time progress analytics, Pomodoro focus timer, drag-and-drop task reordering, and CSV/HTML export capabilities.

![Interactive Weekly To-Do Dashboard](public/favicon.svg)

---

## ✨ Features

- **Multi-Horizon Task Management**: Weekly daily columns (Monday through Sunday), monthly goal planning, and yearly milestone tracking.
- **Visual Analytics**: Interactive daily completion rings, weekly progress percentage bars, and 4-week historical trend charts (powered by Recharts).
- **Themes & Dark Mode**:
  - Centralized semantic token architecture (`--color-bg-*`, `--color-text-*`, `--color-border-*`, `--color-btn-*`, `--color-status-*`) in CSS variables.
  - **Light Mode**: Soft linen and warm ivory backgrounds (`#FAF6F0`, `#FDFBF7`, `#FAF7F2`) with dark espresso typography (`#2D2A26`) and balanced contrast that eliminates eye strain.
  - **Dark Mode**: Layered warm espresso and obsidian surfaces (`#141210`, `#1F1C18`, `#26221E`, `#2B2622`) with soft ivory text (`#F4EFE8`, `#D9D0C5`), subtle borders (`#342E29`), and cohesive terracotta accents (`#E28E64`).
  - 4 aesthetic color themes (*Terracotta*, *Candy Pastel*, *Lavender Mist*, *Soft Neutral*) with automatic dark/light mode detection, instant DOM flash prevention, and persistent localStorage sync.
  - Custom scrollbars, styled date picker controls, and smooth 200ms theme transitions.
- **Focus & Productivity**:
  - Integrated Pomodoro focus timer (25 min focus, 5 min short break) with sound cues.
  - Multi-level undo/redo history (`Ctrl+Z` / `Ctrl+Y`).
  - Native drag-and-drop task reordering between days using `@dnd-kit`.
  - Smart Quick-Add with inline syntax shortcuts:
    - Priority shortcuts: `!high`, `!med`, `!low`, `!urgent`, `!important`, `!p1`, `!p2`, `!p3`, `priority:high`
    - Recurrence shortcuts: `@daily`, `@weekly`, `#monthly`, `repeat:weekly`
    - Category tag shortcuts: `#work`, `#personal`, `#health`, `#finance`, `#home`, `#growth`
  - Recurrence engine that auto-regenerates completed recurring tasks across days with Sunday-to-Monday week wrap.
  - Interactive quick-add row with one-click Category, Priority, and Recurrence cycling buttons.
  - One-click **Carry Over Unfinished Tasks** bulk action to roll pending items from earlier days into Today.
  - One-click **Sort by Priority** bulk action to float High-priority unfinished tasks to the top of each day.
  - Optional Web Audio completion bell with mute toggle.
- **Offline & Self-Saving**: Instant `localStorage` auto-persistence with graceful corrupted-data recovery and built-in ErrorBoundary.
- **Export & Backup**: One-click Markdown Daily Agenda checklist (`.md` download & copy to clipboard), plain-text Standup summary, iCalendar sync (`.ics`), CSV spreadsheet export (`.csv`), full JSON state backup/restore (`.json`), Print-Friendly Weekly Sheet / PDF (`@media print`), and standalone self-saving offline HTML export (`my-tasks.html`).
- **PWA & Production Ready**: Web app manifest, offline service worker (`/sw.js`) with asset precaching, SEO Open Graph / Twitter meta tags, responsive typography, and cross-platform SPA routing support.

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: v20 or higher (v22+ recommended)
- **npm**: v10 or higher

### Installation

```bash
# Clone the repository
git clone https://github.com/gouvkimsea/To-do-list-.git
cd To-do-list-

# Install dependencies
npm install
```

### Development

```bash
npm run dev
```

Starts the local development server at `http://localhost:3000`.

### Running Tests

```bash
npm test
```

Runs the test suite (141 unit tests) covering state management, audio synthesis, fullscreen APIs, Pomodoro logic, recurring tasks, task rollover, priority sorting & filtering, Hide Done focus filter, goal quick-add, clearing & deletion, single-task duplication & deletion, full-day toggles, category, priority & top-day analytics, archive filtering & exports, undo/redo, centralized theme tokens, print styles, PWA caching, inline priority shortcuts, modal and page dark surfaces, Markdown, Standup, ICS calendar & CSV exports.

### Typecheck & Linting

```bash
npm run lint
```

### Production Build

```bash
npm run build
```

Performs TypeScript validation (`tsc --noEmit`) and compiles optimized static assets into the `dist/` directory with code splitting (`vendor-react`, `vendor-charts`, `vendor-dnd`).

### Preview Production Build

```bash
npm run preview
```

Serves the built `dist/` bundle locally for verification.

---

## 🛠️ Tech Stack

- **Framework**: [React 19](https://react.dev/)
- **Build Tool**: [Vite 8](https://vitejs.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Type System**: [TypeScript](https://www.typescriptlang.org/)
- **Drag & Drop**: [@dnd-kit](https://dndkit.com/)
- **Charts**: [Recharts](https://recharts.org/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Animations**: [Motion](https://motion.dev/) & [canvas-confetti](https://www.npmjs.com/package/canvas-confetti)

---

## 🚢 Production Deployment

### 1. Vercel
The repository includes a preconfigured [`vercel.json`](file:///d:/learn/To%20do%20list/vercel.json) with client-side rewrites, security headers, and asset caching rules:
```bash
npx vercel deploy
```

### 2. Netlify / Cloudflare Pages
The repository includes [`public/_redirects`](file:///d:/learn/To%20do%20list/public/_redirects) for instant client-side route fallback:
- **Build command**: `npm run build`
- **Publish directory**: `dist`

### 3. Docker
A multi-stage [`Dockerfile`](file:///d:/learn/To%20do%20list/Dockerfile) and [`nginx.conf`](file:///d:/learn/To%20do%20list/nginx.conf) are provided:
```bash
# Build Docker image
docker build -t interactive-todo:latest .

# Run container (unprivileged user on port 8080)
docker run -p 8080:8080 interactive-todo:latest
```

---

## 📁 Project Structure

```
├── .github/workflows/       # GitHub Actions CI workflow
├── public/
│   ├── favicon.svg          # Vector favicon & application icon
│   ├── manifest.webmanifest # PWA Web App Manifest
│   ├── robots.txt           # Search crawler directives
│   ├── sitemap.xml          # XML sitemap for SEO
│   └── _redirects           # Netlify SPA redirect rules
├── src/
│   ├── components/          # Reusable UI components (Dashboard, Pomodoro, Modals, etc.)
│   ├── hooks/               # Custom hooks (useUndoRedo)
│   ├── pages/               # Section views & marketing pages
│   ├── utils/               # Pure business logic, unit tests & audio helpers
│   ├── App.tsx              # Root state provider and route coordinator
│   ├── main.tsx             # DOM mount & ErrorBoundary wrapper
│   └── index.css            # Tailwind theme tokens & custom utilities
├── Dockerfile               # Production multi-stage Docker build
├── nginx.conf               # Nginx server configuration with gzip & headers
├── package.json             # NPM package scripts and dependencies
├── tsconfig.json            # Strict TypeScript configuration
├── vercel.json              # Vercel deployment configuration
└── vite.config.ts           # Vite bundler configuration & manual chunks
```

---

## 📄 License

Apache-2.0

