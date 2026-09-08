# LearnHub LMS — Full Production Architecture Specification & AI Agent Master Prompt

> **DOCUMENT PURPOSE:**  
> This specification document serves as the complete technical blueprint and copy-pasteable **Master Prompt** to initialize and build a standalone, production-grade active-learning platform inspired by **Brilliant.org**.  
> It integrates the **`LearnItVisualEngine`**, features a **Dual-Portal Mode** (Learner Experience + Developer/Creator Studio), a PostgreSQL database schema, Stripe subscription monetization, and a context-aware Socratic AI Tutor.

---

# PART 1: THE COPY-PASTEABLE MASTER AGENT PROMPT

*Copy the text inside the block below and paste it as the initial instruction for the AI agent in your new project repository.*

```markdown
# MISSION BRIEF: BUILD LEARNHUB — THE BRILLIANT-INSPIRED ACTIVE LEARNING PLATFORM

You are the Lead Full-Stack Architect & Senior Product Engineer tasked with building **LearnHub**, a world-class active STEM learning web application inspired by the pedagogical philosophy and aesthetic refinement of **Brilliant.org**, powered by the **LearnIt Visual Engine**.

## 1. CORE PHILOSOPHY & INVARIANTS

1. **The Learner Philosophy (Active Deduction Over Passive Consumption):**
   - No passive videos or walls of text. Learning progresses through:
     `Explore (Interactive Toy)` ➔ `Predict (Hypothesis Challenge)` ➔ `Verify (Tactile Feedback + XP)` ➔ `Intuition (Conceptual Derivation)`.
   - Never show formulas or answers before prompting the learner to predict.
   - Single-screen focus: The primary learning card (`max-width: 680px`) must fit within standard laptop viewports without scrolling.

2. **Visual-Text Connection & The "Viewer's Eye Rule":**
   - Visual simulations render 100% transparently directly inline with the text narrative.
   - Diagram typography MUST adhere to the Viewer's Eye Rule: all diagram labels, ticks, and variables must be comfortably legible at standard zoom (16–20px virtual bold, rendering at ~13–16px effective on-screen). Never microscopic specks (<16px virtual) and never clumsy/oversized (>22px virtual).
   - Text primitives must reside in dedicated positioned entities with `transform.position: [x, y]` (never overlapping at `[0, 0]`).

3. **Sliders & Axis Interactivity:**
   - Sliders attach directly to the coordinate axes with an invisible track and a precision SVG teardrop handle pointing vertically up at the axis tick. Never render a detached "Timeline Scrubber" box.

4. **Dual-Mode System:**
   - **Learner Mode:** Clean curriculum navigation, interactive single-column stage cards, segmented luminous progress bar, streak counter, XP rewards, unit answer previews, 2x2 vs. 1-column dynamic options, context-aware Socratic AI Tutor, and subscription gating.
   - **Developer / Creator Studio Mode (`/studio`):** Complete content management suite to create, edit, reorder, and delete courses, chapters, lessons, and steps. Includes split-pane live preview, Scene IR JSON editor, schema validator, and draft/published lifecycle toggles.

---

## 2. RECOMMENDED TECH STACK

- **Framework:** Next.js 15 (App Router, Server Components & Server Actions)
- **Language:** TypeScript (Strict mode)
- **Styling & UI:** Tailwind CSS + CSS Variables for Cosmic Obsidian theme (`#080c14`), Lucide Icons, Framer Motion
- **Math Rendering:** KaTeX (`katex` + `rehype-katex` / dynamic KaTeX)
- **Interactive Engine:** `@learnit/runtime` (or bundled `learnit.es.js` from `LearnIt-Visual-Engine`)
- **Database & ORM:** PostgreSQL + Prisma ORM (hosted on Supabase, Neon, or Railway)
- **Authentication:** Auth.js (NextAuth v5) with Google OAuth, GitHub OAuth, and Magic Links. Roles: `USER`, `CREATOR`, `ADMIN`
- **Payments & Monetization:** Stripe Billing (Subscriptions, 7-day trial, Webhook synchronization)
- **AI Socratic Tutor:** Google Gemini 1.5 Pro / Flash via official SDK (`@google/genai`) with streaming responses and step-aware context injection
- **State Management:** Zustand (for learner progression, active step state, studio draft state)

---

## 3. PRISMA DATABASE SCHEMA SPECIFICATION

Create `prisma/schema.prisma` with the following optimized schema:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum Role {
  USER
  CREATOR
  ADMIN
}

enum PlanTier {
  FREE
  PRO_MONTHLY
  PRO_ANNUAL
}

enum ContentStatus {
  DRAFT
  IN_REVIEW
  PUBLISHED
  ARCHIVED
}

enum StepType {
  EXPLORE
  PREDICT
  DERIVE
  COURSE_EMBED
}

model User {
  id            String          @id @default(cuid())
  name          String?
  email         String?         @unique
  emailVerified DateTime?
  image         String?
  role          Role            @default(USER)
  createdAt     DateTime        @default(now())
  updatedAt     DateTime        @updatedAt

  accounts      Account[]
  sessions      Session[]
  subscription  Subscription?
  progress      UserProgress[]
  stepLogs      StepCompletion[]
  streak        UserStreak?
  aiSessions    AiChatSession[]

  @@index([email])
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  @@unique([provider, providerAccountId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model Subscription {
  id                   String    @id @default(cuid())
  userId               String    @unique
  stripeCustomerId     String?   @unique
  stripeSubscriptionId String?   @unique
  stripePriceId        String?
  plan                 PlanTier  @default(FREE)
  status               String    @default("active") // active, trialing, past_due, canceled
  trialEndsAt          DateTime?
  currentPeriodEnd     DateTime?
  createdAt            DateTime  @default(now())
  updatedAt            DateTime  @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model UserStreak {
  id           String    @id @default(cuid())
  userId       String    @unique
  currentCount Int       @default(0)
  longestCount Int       @default(0)
  lastActiveAt DateTime  @default(now())
  totalXp      Int       @default(0)

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model Course {
  id          String        @id @default(cuid())
  slug        String        @unique
  title       String
  description String        @db.Text
  instructor  String
  icon        String?       // Lucide icon name
  thumbnail   String?
  status      ContentStatus @default(DRAFT)
  isProOnly   Boolean       @default(false)
  order       Int           @default(0)
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt

  chapters    Chapter[]
  progress    UserProgress[]

  @@index([slug, status])
}

model Chapter {
  id          String        @id @default(cuid())
  courseId    String
  title       String
  description String        @db.Text
  order       Int           @default(0)
  status      ContentStatus @default(DRAFT)

  course      Course        @relation(fields: [courseId], references: [id], onDelete: Cascade)
  lessons     Lesson[]

  @@index([courseId, order])
}

model Lesson {
  id          String        @id @default(cuid())
  chapterId   String
  title       String
  duration    String        @default("10 min")
  order       Int           @default(0)
  status      ContentStatus @default(DRAFT)

  chapter     Chapter       @relation(fields: [chapterId], references: [id], onDelete: Cascade)
  steps       Step[]

  @@index([chapterId, order])
}

model Step {
  id                String          @id @default(cuid())
  lessonId          String
  title             String
  stepType          StepType        @default(EXPLORE)
  order             Int             @default(0)
  sceneUrl          String?
  sceneData         Json?           // Embedded SceneIR JSON
  initialState      String?         @default("default")
  narrative         String          @db.Text
  guidance          String?         @db.Text
  caption           String?
  hasTeardropSlider Boolean         @default(false)
  chips             Json?           // [{ label: string, color: string, state: string }]
  checkpoint        Json?           // { id, title, prompt, unit, isGrid2x2, options, explanation }

  lesson            Lesson          @relation(fields: [lessonId], references: [id], onDelete: Cascade)
  completions       StepCompletion[]

  @@index([lessonId, order])
}

model UserProgress {
  id          String   @id @default(cuid())
  userId      String
  courseId    String
  completedAt DateTime?
  updatedAt   DateTime @updatedAt

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  course      Course   @relation(fields: [courseId], references: [id], onDelete: Cascade)

  @@unique([userId, courseId])
}

model StepCompletion {
  id          String   @id @default(cuid())
  userId      String
  stepId      String
  completedAt DateTime @default(now())
  xpAwarded   Int      @default(10)

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  step        Step     @relation(fields: [stepId], references: [id], onDelete: Cascade)

  @@unique([userId, stepId])
}

model AiChatSession {
  id        String          @id @default(cuid())
  userId    String
  stepId    String
  createdAt DateTime        @default(now())
  messages  AiChatMessage[]

  user      User            @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, stepId])
}

model AiChatMessage {
  id        String        @id @default(cuid())
  sessionId String
  role      String        // "user" | "assistant"
  content   String        @db.Text
  createdAt DateTime      @default(now())

  session   AiChatSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)
}
```

---

## 4. DUAL-PORTAL ARCHITECTURE & USER FLOWS

### PORTAL A: LEARNER INTERFACE (`/learn/[courseSlug]/[lessonId]`)

1. **Top Navigation Bar:**
   - Left: Brand icon + Topics Drawer toggle (`[ ☰ Topics ]`).
   - Center: Current Lesson Title + **Luminous Segmented Progress Bar** (one pill segment per step; active segment glows with cyan-to-blue gradient).
   - Right: Streak Flame counter (`🔥 7 Days`), Student XP (`⚡ 140 XP`), and Dev Mode switcher (`[ 🛠 Studio ]` for authenticated creators).

2. **The Learning Stage Card (`max-width: 680px`, Centered):**
   - Cosmic Obsidian glassmorphism: `background: rgba(15, 20, 32, 0.92)`, `backdrop-filter: blur(16px)`, `border: 1px solid rgba(255, 255, 255, 0.08)`.
   - Card Header: Step counter badge (`Step 2 of 3`) + Step category badge (`Predict & Deduce`).
   - Narrative area: Markdown rendered with KaTeX math equations (`$$...$$` block, `$...$` inline).
   - Visual simulation mount: 100% transparent canvas inline with text.
   - Coordinate axis with precision SVG teardrop handle (`pointerdown`, `pointermove`, `pointerup` + invisible `<input type="range">`).

3. **Dynamic Options Layout:**
   - **Pattern A (Short Numbers / Formulas):** 2x2 grid (`.learnhub-2x2-grid`) with shortcut badges (`[1]`, `[2]`, `[3]`, `[4]`). Centered tactile answer slot `[   ]` with unit label.
   - **Pattern B (Full Sentences):** 1-column stacked card list (`.learnhub-2x2-grid.single-col`).
   - Verification State: Selected correct card glows with emerald border (`#10b981`) and top-right checkmark `✓`. Incorrect option shakes with red border (`#ef4444`).

4. **Action Bar & Intuition Controls:**
   - Unchecked: Centered primary pill `Check Answer` (disabled until an option is picked).
   - Verified: Smoothly transforms into two side-by-side centered pills:
     - `[ 💡 View Intuition ]`: Secondary ghost pill revealing conceptual deduction panel.
     - `[ Next Step → ]`: Primary gradient pill advancing to the next step.

5. **Contextual Socratic AI Tutor (`[ 🤖 Ask Tutor ]` Drawer):**
   - Available on any step. Opens a sliding right drawer.
   - System Prompt Injection:
     - Feeds the current step narrative, formulas, active visual scene IR, student's selected option, and correct answer.
     - **STRICT SOCRATIC INSTRUCTION:** "You are the LearnHub Socratic AI Tutor. Never give the direct answer or calculate formulas for the student. Ask one targeted intuitive question guiding them to discover the answer themselves."

---

### PORTAL B: DEVELOPER & CREATOR STUDIO (`/studio`)

1. **Curriculum Manager Dashboard (`/studio/courses`):**
   - View all courses with status badges (`DRAFT`, `PUBLISHED`).
   - Create new courses, reorder chapters, drag-and-drop lessons.
   - Pro tier toggles (`isProOnly: boolean`).

2. **Step Studio & Visual Scene Editor (`/studio/editor/[stepId]`):**
   - **Split Pane Interface:**
     - **Left Pane (Content & Logic):**
       - Step title, Step Type selector (`EXPLORE`, `PREDICT`, `DERIVE`).
       - Markdown + LaTeX editor with live formatting.
       - Checkpoint Builder: Prompt, unit, 2x2 vs 1-col toggle, option cards editor, and Intuition explanation text.
       - Interactive Chips & State Builder.
     - **Right Pane (Live Scene IR Visualizer):**
       - Monaco or JSON code editor loaded with the step's `SceneIR`.
       - Live Canvas Preview with hot-reloading.
       - **Automated Scene Linter Button:** Checks that all text entities have dedicated transforms (no `[0, 0]` origin overlap) and that font sizes conform to the Viewer's Eye Rule ($16\text{px} \le \text{fontSize} \le 22\text{px}$).

3. **Studio Quick Templates:**
   - One-click buttons to populate a step from:
     - `templates/course_template.json`
     - `templates/scene_template.json`
     - Physics Collision / Optics / Calculus presets.

---

## 5. MONETIZATION & STRIPE INTEGRATION

1. **Tiers:**
   - **Free Tier:** Chapter 0 and Chapter 1 in all courses are free for all registered users.
   - **Pro Tier ($19/month or $149/year):** Unlocks Chapters 2+, unlimited Socratic AI Tutor questions, and certificate of completion.
2. **Paywall Experience:**
   - When a free user reaches a Pro step, render a sleek glassmorphic modal:
     - Headline: "Unlock Complete STEM Mastery"
     - Feature highlights: Interactive simulations, full physics & calculus tracks, unlimited AI tutor.
     - CTA button: `Start 7-Day Free Trial →` triggering Stripe Checkout Session.
   - Webhook Handler (`/api/webhooks/stripe`):
     - Synchronizes `checkout.session.completed`, `customer.subscription.updated`, and `customer.subscription.deleted`.

---

## 6. STEP-BY-STEP IMPLEMENTATION ROADMAP

Execute this build in 6 structured milestones:

- **Milestone 1: Project Scaffolding & Database Setup**
  - Initialize Next.js 15, Tailwind CSS, Prisma ORM, and PostgreSQL connection.
  - Run `prisma db push` with the provided schema.
  - Configure Auth.js (NextAuth) with Google & GitHub providers.

- **Milestone 2: Cosmic Obsidian Design System & Stage Card**
  - Implement base styles, fonts, KaTeX stylesheet, and colors.
  - Build the centered glassmorphic Stage Card (`max-width: 680px`), luminous stepper, and topbar.
  - Integrate `@learnit/runtime` (embed canvas with transparent background and DPR-aware scaling).

- **Milestone 3: Active Prediction Engine & Option Grids**
  - Implement tactile option grids: 2x2 grid for short numbers/units vs. single-column for sentences.
  - Implement precision SVG teardrop slider directly overlaid on graph axes.
  - Build answer verification, XP animation (+10 XP), streak updating, and `[ 💡 View Intuition ]` drawer.

- **Milestone 4: Socratic AI Tutor Drawer**
  - Integrate `@google/genai` (Gemini 1.5 Flash).
  - Create streaming API route `/api/ai/tutor` with real-time markdown streaming.
  - Inject the active step narrative, current scene IR, and user's answer into the tutor context.

- **Milestone 5: Developer & Creator Studio (`/studio`)**
  - Build the `/studio` dashboard protected by `role === 'CREATOR' || role === 'ADMIN'`.
  - Implement Curriculum Manager (Courses $\to$ Chapters $\to$ Lessons $\to$ Steps).
  - Build Split-Pane Step Editor with live Scene IR canvas preview and Scene Linter.

- **Milestone 6: Stripe Subscriptions & Automated Verification**
  - Setup Stripe Checkout, Customer Portal, and Webhook listener.
  - Write Playwright / Vitest end-to-end tests for:
    - Explore $\to$ Predict $\to$ Verify cycle.
    - Studio step CRUD.
    - Socratic AI streaming response.
```

---

# PART 2: ARCHITECTURAL DESIGN & SCHEMAS CHEAT SHEET

### 1. Unified Color Tokens (Cosmic Obsidian)

```css
:root {
  --bg-cosmic: #080c14;
  --bg-card: rgba(15, 20, 32, 0.92);
  --border-card: rgba(255, 255, 255, 0.08);
  --border-subtle: rgba(255, 255, 255, 0.05);

  --accent-cyan: #38bdf8;
  --accent-cyan-glow: rgba(56, 189, 248, 0.25);
  --accent-blue: #2563eb;
  --accent-indigo: #6366f1;

  --accent-emerald: #10b981;
  --accent-emerald-glow: rgba(16, 185, 129, 0.25);
  --accent-amber: #fbbf24;
  --accent-red: #ef4444;

  --text-primary: #f8fafc;
  --text-secondary: #94a3b8;
  --text-dim: #64748b;
}
```

### 2. Diagram Typography Standards (Viewer's Eye Rule)

When authoring or generating Scene IRs, enforce these virtual dimensions and font bounds:

| Element Role | Virtual Font Size | Weight | Color Token | Screen Size |
| :--- | :--- | :--- | :--- | :--- |
| **System Header / Title** | `20px` | `700` | `#38bdf8` (Cyan) | $\approx 15.6\text{px}$ |
| **Active Object (Input)** | `18px – 20px` | `700` | `#4ade80` (Emerald) | $\approx 14 - 15.6\text{px}$ |
| **Transformed Image (Output)** | `18px – 20px` | `700` | `#f87171` (Rose Coral) | $\approx 14 - 15.6\text{px}$ |
| **Focal Points / Milestones** | `16px – 17px` | `700` | `#fbbf24` (Amber Gold) | $\approx 12.5 - 13.5\text{px}$ |
| **Ticks / Axis Distances** | `16px – 17px` | `700` | `#cbd5e1` (Bright Silver) | $\approx 12.5 - 13.5\text{px}$ |

### 3. Precision Teardrop Axis Slider SVG

```svg
<svg viewBox="0 0 28 34" width="28" height="34" class="axis-teardrop-pointer">
  <path d="M14 0 C15 4, 26 14, 26 21 A12 12 0 1 1 2 21 C2 14, 13 4, 14 0 Z" fill="#ffffff" />
  <circle cx="14" cy="21" r="5.5" fill="#2563eb" />
</svg>
```

---

# PART 3: REPOSITORY SETUP GUIDE FOR THE NEW PROJECT

When you open your new project folder and launch your AI agent, follow these 3 steps:

1. **Create the New Project:**
   ```bash
   npx create-next-app@latest learnhub-lms --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
   cd learnhub-lms
   ```

2. **Copy the Engine Package:**
   Copy `dist/learnit.es.js` and `dist/learnit.umd.cjs` from `LearnIt-Visual-Engine` into `src/lib/engine/`, or link it via `npm install /path/to/LearnIt-Visual-Engine`.

3. **Paste the Master Prompt:**
   Paste **Part 1** of this document into the AI agent's chat or save it as `PROJECT_BRIEF.md` in the root of the new project.
