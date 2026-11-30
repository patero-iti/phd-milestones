# PhD Milestones & Thesis Command Center — CodeBible

## 1. Project Overview & Vision

**PhD Milestones & Thesis Command Center** is a local-first, web-style productivity and progress tracking application built specifically to manage Dennis Collins's PhD research and thesis writing at Murdoch University.

### Core Research Focus
- **Topic**: Disability-Led Community Radio, Voice & Epistemic Sovereignty, Disability Counterpublics, and Sonic Citizenship.
- **Case Study Site**: *Radio DADAA*.
- **Target Thesis Word Count**: 90,000 words across 7 chapters.
- **Timeline**: 24-Month Completion Plan (spanning Year 2 through Year 3).

### Key Application Objectives
1. **Word Budget Engine**: Track actual written words vs. budgeted words down to the subsection level across all 7 chapters. Calculate completion percentages and visualize velocity.
2. **24-Month Roadmap & Task Manager**: Provide month-by-month focus checklists, milestone deadlines, and trackable writing goals across Year 2 and Year 3.
3. **Supervisor Meeting Hub**: Prepare agendas, log discussion points, capture supervisor action items, and maintain alignment with meeting goals.
4. **Originality & Intellectual Centrepiece Highlighting**: Specifically track the 6 core intellectual centrepieces of the thesis (Sections 2.3, 2.6, 4.6, 5.6, 6.2, 6.7).
5. **Quality & Review Checkpoints**: Ensure pre-submission criteria, annual review targets, and chapter completion quality checklists are systematically met.

---

## 2. Technology Stack Architecture

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Framework** | Next.js 15+ (App Router, React 19) | Modern, fast, unified server/client model, zero API boilerplate |
| **Language** | TypeScript (Strict mode) | End-to-end type safety across database models and UI components |
| **Styling** | Tailwind CSS + Lucide React Icons | Clean, responsive, dark/light theme ready, academic dashboard aesthetic |
| **Database** | SQLite (`prisma/thesis.db`) | Local-first, zero-config, portable file, native OneDrive sync compatibility |
| **ORM / Query** | Prisma ORM / Prisma Client | Type-safe queries, migration management, easy seed automation |
| **Charts / Viz** | Recharts / SVG Progress Visualizers | Clean word count burn-up, chapter distribution, and monthly progress charts |

---

## 3. Database Schema & Data Models

### Entity Relationship Diagram

```mermaid
erDiagram
    CHAPTER ||--o{ SECTION : contains
    SECTION ||--o{ SUBSECTION : contains
    SECTION ||--o{ WORD_LOG : logs
    SUBSECTION ||--o{ WORD_LOG : logs
    MONTH_PLAN ||--o{ TASK : has
    MONTH_PLAN ||--o{ SUPERVISOR_GOAL : has
    MONTH_PLAN ||--o{ MILESTONE : has
    MONTH_PLAN ||--o{ MEETING_NOTE : records
```

### Prisma Schema Definition (`prisma/schema.prisma`)

```prisma
datasource db {
  provider = "sqlite"
  url      = "file:./thesis.db"
}

generator client {
  provider = "prisma-client-js"
}

// ----------------------------------------------------
// THESIS CHAPTERS & WORD BUDGETS
// ----------------------------------------------------

model Chapter {
  id          Int       @id @default(autoincrement())
  number      Int       @unique
  title       String
  targetWords Int
  description String?
  orderIndex  Int
  sections    Section[]
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}

model Section {
  id              Int          @id @default(autoincrement())
  chapterId       Int
  chapter         Chapter      @relation(fields: [chapterId], references: [id], onDelete: Cascade)
  sectionNumber   String       // e.g. "2.3"
  title           String       // e.g. "Disability, Power and Sovereignty"
  targetWords     Int          // e.g. 4500
  actualWords     Int          @default(0)
  isCentrepiece   Boolean      @default(false)
  notes           String?
  orderIndex      Int
  subsections     Subsection[]
  wordLogs        WordLog[]
  createdAt       DateTime     @default(now())
  updatedAt       DateTime     @updatedAt
}

model Subsection {
  id               Int       @id @default(autoincrement())
  sectionId        Int
  section          Section   @relation(fields: [sectionId], references: [id], onDelete: Cascade)
  subsectionNumber String?   // e.g. "2.3.1"
  title            String    // e.g. "Disability and Power"
  targetWords      Int       // e.g. 700
  actualWords      Int       @default(0)
  notes            String?
  orderIndex       Int
  wordLogs         WordLog[]
  createdAt        DateTime  @default(now())
  updatedAt        DateTime  @updatedAt
}

model WordLog {
  id           Int         @id @default(autoincrement())
  sectionId    Int?
  section      Section?    @relation(fields: [sectionId], references: [id], onDelete: Cascade)
  subsectionId Int?
  subsection   Subsection? @relation(fields: [subsectionId], references: [id], onDelete: Cascade)
  wordCount    Int
  notes        String?
  loggedAt     DateTime    @default(now())
}

// ----------------------------------------------------
// 24-MONTH ROADMAP & TASKS
// ----------------------------------------------------

model MonthPlan {
  id              Int              @id @default(autoincrement())
  yearNumber      Int              // Year 2 or Year 3
  monthNumber     Int              // 1 to 24
  focusTitle      String
  notes           String?
  tasks           Task[]
  supervisorGoals SupervisorGoal[]
  milestones      Milestone[]
  meetingNotes    MeetingNote[]
  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt
}

model Task {
  id          Int        @id @default(autoincrement())
  monthPlanId Int
  monthPlan   MonthPlan  @relation(fields: [monthPlanId], references: [id], onDelete: Cascade)
  title       String
  category    String     @default("writing") // "writing", "research", "admin"
  isCompleted Boolean    @default(false)
  completedAt DateTime?
  orderIndex  Int        @default(0)
}

model SupervisorGoal {
  id          Int       @id @default(autoincrement())
  monthPlanId Int
  monthPlan   MonthPlan @relation(fields: [monthPlanId], references: [id], onDelete: Cascade)
  goalText    String
  isDiscussed Boolean   @default(false)
  orderIndex  Int       @default(0)
}

model Milestone {
  id          Int       @id @default(autoincrement())
  monthPlanId Int
  monthPlan   MonthPlan @relation(fields: [monthPlanId], references: [id], onDelete: Cascade)
  title       String
  isAchieved  Boolean   @default(false)
  achievedAt  DateTime?
}

model MeetingNote {
  id          Int       @id @default(autoincrement())
  monthPlanId Int
  monthPlan   MonthPlan @relation(fields: [monthPlanId], references: [id], onDelete: Cascade)
  meetingDate DateTime?
  agenda      String?
  notes       String?
  actionItems String?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}

// ----------------------------------------------------
// MASTER CHECKLISTS (End of Year, Chapter & Pre-Submission)
// ----------------------------------------------------

model MasterChecklistGroup {
  id          Int                   @id @default(autoincrement())
  groupKey    String                // "YEAR_2_CHECKPOINT", "PRE_SUBMISSION", "CHAPTER_APPROVAL"
  title       String
  items       MasterChecklistItem[]
}

model MasterChecklistItem {
  id          Int                  @id @default(autoincrement())
  groupId     Int
  group       MasterChecklistGroup @relation(fields: [groupId], references: [id], onDelete: Cascade)
  category    String?              // "Chapters", "Research", "Conceptual Development", "Theory", etc.
  title       String
  isCompleted Boolean              @default(false)
  completedAt DateTime?
  orderIndex  Int                  @default(0)
}
```

---

## 4. PhD Milestone Reference Data

### Thesis Chapters & Word Budget Summary (90,000 Words Total)
* **Chapter 1: Introduction** — 5,000 words (5.6%) | Sections 1.1 to 1.9
* **Chapter 2: Literature Review** — 22,000 words (24.4%) | Sections 2.1 to 2.10
* **Chapter 3: Research Design and Methodology** — 12,000 words (13.3%) | Sections 3.1 to 3.11
* **Chapter 4: Creating Spaces of Voice** (Findings 1) — 14,000 words (15.6%) | Sections 4.1 to 4.7
* **Chapter 5: Building Community Through Sound** (Findings 2) — 14,000 words (15.6%) | Sections 5.1 to 5.7
* **Chapter 6: Discussion** — 18,000 words (20.0%) | Sections 6.1 to 6.8
* **Chapter 7: Conclusion** — 5,000 words (5.6%) | Sections 7.1 to 7.8

### The 6 Intellectual Centrepieces
1. **Section 2.3**: Disability, Power and Sovereignty (4,500 words)
2. **Section 2.6**: Sonic Citizenship and Disability-Led Radio (3,000 words)
3. **Section 4.6**: Voice Sovereignty in Practice (3,500 words)
4. **Section 5.6**: Sonic Citizenship and Collective Identity (2,500 words)
5. **Section 6.2**: Disability Sovereignty and Media Participation (3,500 words)
6. **Section 6.7**: Towards a Framework of Disability Sonic Citizenship (3,500 words)

### 24-Month Completion Plan Summary
* **Year 2 (Months 1–12)**: Literature review integration, core theoretical frameworks (Disability Sovereignty, Voice Sovereignty, Sonic Citizenship), case study context (*Radio DADAA*), methodology design, and ethics clearance.
* **Year 3 (Months 13–24)**: Participant recruitment, 2 rounds of semi-structured interviews, reflexive thematic analysis, drafting Findings chapters (Ch 4 & 5), Discussion (Ch 6), Conclusion (Ch 7), supervisor sign-off, and submission for examination.

---

## 5. Development Phases

```mermaid
flowchart TD
    Phase1["Phase 1: Project Setup, Prisma Schema & Seed Engine"] --> Phase2["Phase 2: Master Dashboard & Word Budget Engine"]
    Phase2 --> Phase3["Phase 3: 24-Month Roadmap & Interactive Task Board"]
    Phase3 --> Phase4["Phase 4: Supervisor Meeting Hub & Action Tracker"]
    Phase4 --> Phase5["Phase 5: Analytics, Burn-Up Charts & Report Generator"]
```

- **Phase 1 (Completed)**: Setup Next.js, Tailwind, Prisma with SQLite, complete schema, and seeded 100% of the Word Counts (90k words) and 24-Month Plan.
- **Phase 2 (Completed)**: Interactive dashboard showing global word count progress, chapter/section tree, centrepiece badges, Quick Log Session modal (+delta / exact total), real-time search & filters, delta remaining indicators, writing session history drawer, visual chapter distribution bar, and CSV/Markdown export.
- **Phase 3 (Completed)**: Enhanced 24-Month Roadmap: Active Current Month spotlight on Dashboard, Milestone Pipeline tab (25 deliverables), inline custom task creation, task deletion, month progress bar, task status filters (All, Pending, Completed), and direct Supervisor Sheet linking (`?month=X`).
- **Phase 4 (Completed)**: Supervisor Meeting Hub: Smart Agenda auto-populator, meeting date picker, structured action items relational model with checkboxes, previous month follow-up actions integration, one-click email brief generator, note search/filter, and institutional printable meeting record.
- **Phase 5 (Completed)**: Velocity Analytics & Burn-Up Engine: 24-month burn-up trajectory SVG visualizer, recommended daily pace forecast (words/day), rolling velocity metrics, Annual Progress Review report generator, and categorized submission readiness scoring.

---

## 6. Directory Structure

```
PhD Milestones/lib/
├── CodeBible.md                       # This master specification
├── PhD Milstones Completion Plan.docx # Original source doc
├── Word Counts.docx                   # Original source doc
├── prisma/
│   ├── schema.prisma                  # SQLite schema definition
│   ├── seed.ts                        # Pre-populates all PhD data
│   └── thesis.db                      # Local SQLite database file
├── src/
│   ├── app/
│   │   ├── layout.tsx                 # App layout with navigation & sidebar
│   │   ├── page.tsx                   # Main Dashboard (Summary & Centrepieces)
│   │   ├── word-budget/page.tsx       # Detailed Word Budget & Chapter tree
│   │   ├── roadmap/page.tsx           # 24-Month Plan & Task Manager
│   │   ├── supervisor/page.tsx        # Supervisor Meetings & Agendas
│   │   ├── checklists/page.tsx        # Annual Reviews & Pre-submission lists
│   │   └── api/                       # API routes for CRUD operations
│   ├── components/                    # Reusable UI components
│   └── lib/
│       └── prisma.ts                  # Shared Prisma client instance
├── package.json
├── tsconfig.json
└── tailwind.config.ts
```
