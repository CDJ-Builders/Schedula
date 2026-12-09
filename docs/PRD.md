# Schedula V1: Product Requirements Diagrams

**Schedula: Build Your Daily Blocks** (v1.17.0 public release)
Repository: https://github.com/CDJ-Builders/SchedulaV1

These diagrams reflect the repository README, `docs/scrum/SchedulaRequirements.md`, `docs/scrum/SchedulaSCRUM.md`, `docs/ARCHITECTURE.md`, and the code layout. Risk levels in the requirement diagrams are provisional team judgments, not measured values.

---

## 1. Product requirements overview

```mermaid
flowchart TB
  v1["Schedula V1<br/>v1.17.0 public release"]

  subgraph core["Core features (all six delivered)"]
    direction TB
    f1["1. Smart scheduling"]
    f2["2. Schedules and teams"]
    f3["3. Visualize and export"]
    f4["4. Authentication"]
    f5["5. Authorization and admin"]
    f6["6. UI/UX and compliance"]
  end

  subgraph cross["Cross-cutting requirements"]
    direction TB
    sec["Security"]
    dep["Deployment"]
    perf["Performance"]
  end

  v2["Deferred to V2<br/>Smart deadlines, streaks, Canva export, PWA"]

  v1 --> core
  v1 --> cross
  v1 -.-> v2

  f1 --- f1a["Availability detection"]
  f1 --- f1b["Preferred and avoided windows"]
  f1 --- f1c["Conflict detection (GiST ranges)"]
  f1 --- f1d["SchedulaML slot ranking"]

  f2 --- f2a["Personal and team schedules"]
  f2 --- f2b["Invites and team roles"]
  f2 --- f2c["Meeting proposals"]
  f2 --- f2d["Duplicate templates"]

  f3 --- f3a["Interactive block builder"]
  f3 --- f3b["Quick Add (English and Taglish)"]
  f3 --- f3c["Excel import and export"]
  f3 --- f3d["PNG and PDF export, palettes"]

  f4 --- f4a["Email-verified signup"]
  f4 --- f4b["JWT sessions with idle timeout"]
  f4 --- f4c["Blowfish password hashing"]
  f4 --- f4d["PIN password reset"]

  f5 --- f5a["User, developer, super admin roles"]
  f5 --- f5b["Team roles"]
  f5 --- f5c["Step-up auth"]
  f5 --- f5d["Audit and error logs, admin console"]

  f6 --- f6a["Responsive glassmorphic UI"]
  f6 --- f6b["Leave a Review (600 characters)"]
  f6 --- f6c["Age attestation"]
  f6 --- f6d["Landing-page demo"]

  sec --- sec1["Rate limiting, parameterized queries"]
  dep --- dep1["Vercel, Render, Neon"]
  perf --- perf1["ETag schedule caching"]

  classDef root fill:#F1EFE8,stroke:#5F5E5A,color:#2C2C2A
  classDef feat fill:#E1F5EE,stroke:#0F6E56,color:#04342C
  classDef xcut fill:#EEEDFE,stroke:#534AB7,color:#26215C
  classDef later fill:#F1EFE8,stroke:#888780,color:#444441,stroke-dasharray:4 4
  class v1 root
  class f1,f2,f3,f4,f5,f6 feat
  class sec,dep,perf xcut
  class v2 later
```

---

## 2. Requirements with traceability (SysML style)

Each requirement is satisfied by a code module and, where a test file exists, verified by it.

### 2.1 Scheduling, teams, and visualization

```mermaid
requirementDiagram

  requirement FR1_smart_scheduling {
    id: FR1
    text: "Detect availability and conflicts, honor preferred and avoided windows, and recommend ranked meeting slots."
    risk: high
    verifymethod: test
  }

  requirement FR2_schedules_and_teams {
    id: FR2
    text: "Manage personal and team schedules, invite members, propose meetings, and avoid double-booking."
    risk: medium
    verifymethod: test
  }

  requirement FR3_visualize_and_export {
    id: FR3
    text: "Build schedules on an interactive grid, add blocks with Quick Add, and import or export Excel, PNG, and PDF."
    risk: medium
    verifymethod: test
  }

  element Recommendation_Service {
    type: service
    docRef: backend/services/recommendationService.js
  }

  element SchedulaML_Service {
    type: service
    docRef: schedulaml/app/main.py
  }

  element Schedule_Service {
    type: service
    docRef: backend/services/scheduleService.js
  }

  element Teams_Service {
    type: service
    docRef: backend/services/teamsService.js
  }

  element Quick_Add_Parser {
    type: module
    docRef: frontend/scripts/quickAddParser.js
  }

  element Plotter_Page {
    type: page
    docRef: pages/plotter.html
  }

  element Schedule_Excel {
    type: module
    docRef: frontend/scripts/scheduleExcel.js
  }

  Recommendation_Service - satisfies -> FR1_smart_scheduling
  SchedulaML_Service - satisfies -> FR1_smart_scheduling
  Schedule_Service - satisfies -> FR1_smart_scheduling
  Teams_Service - satisfies -> FR2_schedules_and_teams
  Schedule_Service - satisfies -> FR2_schedules_and_teams
  Quick_Add_Parser - satisfies -> FR3_visualize_and_export
  Plotter_Page - satisfies -> FR3_visualize_and_export
  Schedule_Excel - satisfies -> FR3_visualize_and_export
```

### 2.2 Authentication, authorization, and UI/UX

```mermaid
requirementDiagram

  requirement FR4_authentication {
    id: FR4
    text: "Register with email verification, log in with JWT sessions and idle timeout, and reset passwords by PIN."
    risk: high
    verifymethod: test
  }

  requirement NFR1_password_security {
    id: NFR1
    text: "Store passwords using Blowfish hashing and apply a password policy."
    risk: high
    verifymethod: inspection
  }

  requirement FR5_authorization_admin {
    id: FR5
    text: "Enforce user, developer, and super_admin roles plus team roles, with step-up auth, audit logs, and an admin console."
    risk: high
    verifymethod: test
  }

  requirement FR6_ui_and_compliance {
    id: FR6
    text: "Provide a responsive interface, a Leave a Review form limited to 600 characters, and age attestation at signup."
    risk: medium
    verifymethod: demonstration
  }

  element Auth_Service {
    type: service
    docRef: backend/services/authService.js
  }

  element Auth_Middleware {
    type: middleware
    docRef: backend/middleware/auth.js
  }

  element Role_and_StepUp_Guards {
    type: middleware
    docRef: backend/middleware/requireRole.js
  }

  element Admin_Console {
    type: web_app
    docRef: admin/index.html
  }

  element Reviews_Route {
    type: route
    docRef: backend/routes/reviews.js
  }

  element Frontend_Pages {
    type: pages
    docRef: pages and frontend/css
  }

  Auth_Service - satisfies -> FR4_authentication
  Auth_Middleware - satisfies -> FR4_authentication
  Auth_Service - satisfies -> NFR1_password_security
  FR4_authentication - contains -> NFR1_password_security
  Role_and_StepUp_Guards - satisfies -> FR5_authorization_admin
  Admin_Console - satisfies -> FR5_authorization_admin
  Reviews_Route - satisfies -> FR6_ui_and_compliance
  Frontend_Pages - satisfies -> FR6_ui_and_compliance
```

---

## 3. System context and production topology

```mermaid
flowchart LR
  user["Students and professionals<br/>(end users)"]
  admin["Developers<br/>(admins)"]

  subgraph prod["Production stack"]
    browser["Browser<br/>HTML, CSS, vanilla JS"]
    vercel["Vercel<br/>static pages, /api rewrite"]
    api["Express API<br/>Render service"]
    ml["SchedulaML<br/>FastAPI, /rank"]
    db[("Neon PostgreSQL")]
  end

  user --> browser
  admin --> browser
  browser -->|HTTPS| vercel
  vercel -->|/api/*| api
  api -->|SQL| db
  api -.->|private /rank| ml

  classDef actor fill:#F1EFE8,stroke:#5F5E5A,color:#2C2C2A
  classDef svc fill:#E1F5EE,stroke:#0F6E56,color:#04342C
  classDef store fill:#EEEDFE,stroke:#534AB7,color:#26215C
  class user,admin actor
  class browser,vercel,api,ml svc
  class db store
```

---

## 4. Smart Schedule request flow (FR1)

```mermaid
sequenceDiagram
  autonumber
  actor U as User
  participant B as Browser
  participant A as Express API
  participant R as recommendationService
  participant M as SchedulaML (FastAPI)

  U->>B: Click Smart Schedule
  B->>A: Authenticated recommendation request
  A->>R: Validate request
  R->>R: Load weekly schedule and preferences
  R->>M: POST /rank (context, API key, timeout)
  M->>M: Validate, adapt features, score candidates
  M-->>R: Ranked slots
  R->>R: Validate response
  R-->>A: Recommendations
  A-->>B: Ranked meeting slots
  B-->>U: Show suggested times
```

---

## 5. Role and access model (FR5)

```mermaid
flowchart TB
  subgraph platform["Platform roles"]
    user["user<br/>own schedules, preferences, teams"]
    dev["developer<br/>diagnostics and health"]
    sa["super_admin<br/>maintenance, requires step-up auth"]
  end

  subgraph team["Team roles"]
    owner["Owner<br/>full team control"]
    tadmin["Admin<br/>events and membership"]
    member["Member<br/>shares schedule, confirmed blocks"]
    viewer["Viewer<br/>read-only"]
  end

  user --> dev --> sa
  owner --> tadmin --> member --> viewer

  classDef p fill:#E1F5EE,stroke:#0F6E56,color:#04342C
  classDef t fill:#EEEDFE,stroke:#534AB7,color:#26215C
  class user,dev,sa p
  class owner,tadmin,member,viewer t
```

---

## 6. Feature status: V1 delivered and V2 backlog

```mermaid
flowchart LR
  subgraph v1["Version 1 (Done)"]
    direction TB
    a1["Smart scheduling"]
    a2["Multi-schedule and teams"]
    a3["Visualization and export"]
    a4["Authentication"]
    a5["Authorization and admin console"]
    a6["Enhanced UI/UX"]
  end

  subgraph v2["Version 2 (Planned)"]
    direction TB
    b1["SchedulaML: optimized model,<br/>learn from user decisions"]
    b2["Smart deadlines and reminders"]
    b3["Streak system and leaderboards"]
    b4["Schedule templates, image import,<br/>user ID in Teams"]
    b5["Share links, wallpaper export,<br/>Canva API export"]
    b6["Improved icons, Figma MCP,<br/>React + Vite migration"]
    b7["Rust backend"]
    b8["Progressive web app"]
  end

  v1 ==> v2

  classDef done fill:#E1F5EE,stroke:#0F6E56,color:#04342C
  classDef plan fill:#F1EFE8,stroke:#888780,color:#444441,stroke-dasharray:4 4
  class a1,a2,a3,a4,a5,a6 done
  class b1,b2,b3,b4,b5,b6,b7,b8 plan
```

---

## 7. Stakeholders

| Stakeholder | Role | Need |
| --- | --- | --- |
| Students | End user | Find optimal time slots for group projects |
| Professionals | End user | Find meeting times that fit everyone's schedule |
| Developers | System maintainer | Manage and maintain the system |
| Future researchers and developers | Beneficiary | Reference the system for similar work |

## 8. Open items

- The Chat Scheduling Assistant group in the original brainstorm does not appear in V1 or the V2 backlog; it is omitted here.
- Production launch follow-ups from `docs/TODO.md` remain: create the production super admin, finish Render and Vercel configuration, and run live smoke checks.
