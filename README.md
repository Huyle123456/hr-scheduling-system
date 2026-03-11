# HR Scheduling System

An AI-powered work scheduling system for a company with 50 employees, 3 locations, and 3 daily shifts across a 2-week period.

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend                             │
│               Next.js 15 (App Router)                       │
│                                                             │
│  SchedulePage (Server Component)                            │
│    ├── GenerateButton (Client Component)  → POST /generate  │
│    ├── AddEmployeeForm (Client Component) → POST /employees  │
│    └── ScheduleTable (Server Component)  ← GET /schedule    │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTP (REST)
┌────────────────────────▼────────────────────────────────────┐
│                        Backend                              │
│                  NestJS + TypeORM                           │
│                                                             │
│  ScheduleController                                         │
│    └── ScheduleService                                      │
│          └── ScheduleGeneratorService (orchestrator)        │
│                ├── AiService ──────────────→ Groq API         │
│                │     └── buildSchedulePrompt()              │
│                └── ScheduleFallbackService (round-robin)    │
│                                                             │
│  EmployeeController → EmployeeService                       │
└────────────────────────┬────────────────────────────────────┘
                         │ TypeORM
┌────────────────────────▼────────────────────────────────────┐
│                      SQLite Database                        │
│  employees | locations | shifts | schedules                 │
└─────────────────────────────────────────────────────────────┘
```

### Design Decisions

**1. NestJS over Express**
NestJS provides module isolation, dependency injection, and decorators out of the box. Each domain (employee, location, shift, schedule, AI) is its own module with explicit imports/exports — changes in one domain don't leak into others.

**2. SQLite over PostgreSQL**
SQLite requires zero infrastructure setup (no Docker, no connection strings). For a scheduling system that generates ~700 rows at a time and has modest read traffic, SQLite's performance is more than sufficient. Switching to PostgreSQL later requires only changing the TypeORM driver.

**3. AI as an isolated service**
`AiService` is a thin wrapper: it knows nothing about schedules. Prompt engineering lives in `schedule/prompts/schedule.prompt.ts`. This separation means you can swap Groq for GPT-4, Gemini, or Claude by changing one file.

**4. Transparent fallback**
`ScheduleGeneratorService` tries AI first. If AI fails (API error, invalid JSON, wrong entry count, duplicate assignments), it catches the error, logs a warning, and silently falls back to the round-robin algorithm. The UI receives a schedule either way and shows a badge indicating the source.

**5. Server Components + Client Islands (Next.js)**
The schedule table is rendered server-side (no JS bundle cost). Only `GenerateButton` and `AddEmployeeForm` are Client Components. After generation, `router.refresh()` re-executes the Server Component's data fetch without a full page reload.

---

## AI Integration

### Provider: Groq (llama-3.3-70b-versatile)

The system uses **Groq** as the AI provider with model `llama-3.3-70b-versatile`.

**Why Groq?**
- Free tier with no daily quota limit (only per-minute rate limit: 30 RPM)
- Extremely fast inference (~500 tokens/second)
- OpenAI-compatible API format
- `llama-3.3-70b` produces high-quality structured JSON output

### How It Works

```
POST /generate-schedule { start_date }
        │
        ▼
ScheduleGeneratorService.generate()
        │
        ├─ 1. Load employees, locations, shifts from DB
        │
        ├─ 2. buildSchedulePrompt()
        │      └─ Builds prompt with employee list, location list,
        │         shift list, date range, and JSON output contract
        │
        ├─ 3. AiService.generate(prompt)
        │      └─ POST https://api.groq.com/openai/v1/chat/completions
        │           model: llama-3.3-70b-versatile
        │           max_tokens: 16000
        │           temperature: 0.2
        │
        ├─ 4. validateAiResponse()
        │      ├─ JSON.parse() — must be valid JSON array
        │      ├─ Length check — must be exactly employees × days entries
        │      └─ Duplicate check — no same (employee_id, date) twice
        │
        ├─ 5. persistEntries() → bulk insert to SQLite (chunks of 200)
        │
        └─ [If any step throws] → ScheduleFallbackService (round-robin)
```

### Prompt Engineering Strategy

The prompt uses a **JSON Contract** pattern:

```
You are an HR scheduling assistant. Generate a 14-day work schedule.

CONSTRAINTS:
1. Each employee must appear exactly ONCE per day
2. No employee may be double-booked on the same date
3. Rotate shift slots across employees and days
4. Rotate locations across the period
5. Spread employees evenly (~17 per location per day)

EMPLOYEES: [{"id":1,"name":"Alice"}, ...]
LOCATIONS: [{"id":1,"name":"Office A"}, ...]
SHIFTS:    [{"id":1,"start_time":"09:00","end_time":"12:00"}, ...]
DATE RANGE: 2026-03-11 to 2026-03-24

OUTPUT FORMAT:
Return ONLY a valid JSON array. No markdown, no explanation.
Each element: { employee_id, location_id, shift_id, date }
Array must contain exactly 700 entries (50 × 14).

BEGIN JSON ARRAY:
```

Key decisions:
- **Numbered constraints** → reduces hallucination
- **`BEGIN JSON ARRAY:`** at the end → forces model to start outputting JSON immediately
- **`temperature: 0.2`** → low randomness for deterministic structured output
- **Strip markdown fences** → the model sometimes wraps output in \`\`\`json despite instructions; the code strips this automatically

### Token Budget

| Factor | Value |
|--------|-------|
| Employees | 50 |
| Days | 14 |
| Total entries | 700 |
| Tokens per entry | ~15 |
| Estimated output tokens | ~10,500 |
| `max_tokens` configured | 16,000 |

### Configuration

```bash
# backend/.env
GROQ_API_KEY=gsk_...   # Get free key at console.groq.com
```

### Relevant Files

| File | Role |
|------|------|
| `backend/src/modules/ai/ai.service.ts` | Groq SDK wrapper — sends prompt, returns raw text |
| `backend/src/modules/ai/prompts/schedule.prompt.ts` | Builds the structured prompt |
| `backend/src/modules/schedule/schedule-generator.service.ts` | Orchestrates AI → validate → fallback flow |
| `backend/src/modules/schedule/schedule-fallback.service.ts` | Round-robin fallback algorithm |

---

## Scheduling Logic

### AI Path
Groq (`llama-3.3-70b-versatile`) generates a balanced schedule following the constraints in the prompt: one shift per employee per day, rotation across locations and shift slots.

### Fallback Path (Round-Robin)
For each day `d` and employee index `i`:
```
dayOffset   = (dayIndex × 17) % employeeCount
rotatedIdx  = (empIndex + dayOffset) % employeeCount
shift       = shifts[rotatedIdx % 3]
location    = locations[rotatedIdx % 3]
```

The `× 17` multiplier (a prime-like step relative to 50) ensures that daily rotations produce a different distribution pattern each day, preventing employees from being locked to the same shift for multiple consecutive days.

### Database Constraint
A `UNIQUE(employee_id, date)` constraint at the DB level is the last line of defense — it rejects any double-booking that slips through validation.

---

## Project Structure

```
hr-scheduling-system/
├── backend/                    # NestJS API
│   └── src/
│       ├── config/             # Typed env config
│       ├── database/           # TypeORM SQLite setup
│       ├── filters/            # Global exception handler
│       ├── scripts/            # Employee seed script
│       └── modules/
│           ├── ai/             # Groq SDK wrapper + prompt builder
│           ├── employee/       # Employee CRUD
│           ├── location/       # Location seed + query
│           ├── shift/          # Shift seed + query
│           └── schedule/       # Generation orchestrator + CRUD
│               ├── schedule-generator.service.ts  # AI + fallback flow
│               └── schedule-fallback.service.ts   # Round-robin algorithm
│
└── frontend/                   # Next.js App
    └── src/
        ├── app/schedule/       # Main schedule page (Server Component)
        ├── components/         # ScheduleTable, GenerateButton, AddEmployeeForm
        ├── lib/api.ts          # Typed fetch helpers
        └── types/              # Shared TypeScript interfaces
```

---

## How to Run

### Prerequisites
- Node.js 18+
- A Groq API key (free at console.groq.com — no credit card required)

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edit .env and set your GROQ_API_KEY

npm install
npm run start:dev
# Backend running at http://localhost:3001
```

### 2. Seed 50 Employees

```bash
# In a new terminal, while backend is running:
cd backend
npx ts-node src/scripts/seed-employees.ts
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
# Frontend at http://localhost:3000 → auto-redirects to /schedule
```

### 4. Generate a Schedule

- Open `http://localhost:3000/schedule`
- Click **Generate Schedule**
- The table populates with 700 assignments (50 employees × 14 days)
- A badge shows whether the schedule was AI-generated or fallback

### API Quick Test (curl)

```bash
# Add an employee
curl -X POST http://localhost:3001/employees \
  -H "Content-Type: application/json" \
  -d '{"name": "Test User"}'

# Generate schedule
curl -X POST http://localhost:3001/generate-schedule \
  -H "Content-Type: application/json" \
  -d '{"start_date": "2026-03-11"}'

# Fetch schedule
curl http://localhost:3001/schedule
```

---

## Future Improvements

| Area | Improvement |
|------|-------------|
| **AI** | Use Groq's JSON mode (`response_format: { type: "json_object" }`) to guarantee valid JSON without regex cleanup |
| **AI** | Multi-turn conversation: let HR managers refine the schedule with follow-up prompts ("move Alice off Mondays") |
| **AI** | Support swapping providers (OpenAI, Gemini, Claude) via a provider config flag |
| **Scheduling** | Support employee time-off requests and constraints |
| **Scheduling** | Add minimum/maximum shifts-per-week rules |
| **Scheduling** | Multi-department support with role-based assignments |
| **Database** | Migrate to PostgreSQL for production multi-user access |
| **Database** | Add proper migrations (TypeORM CLI) instead of `synchronize: true` |
| **Auth** | Add JWT authentication for HR manager roles |
| **Frontend** | Export schedule to PDF or Excel |
| **Frontend** | Drag-and-drop manual overrides |
| **Ops** | Docker Compose to run backend + frontend as containers |
| **Testing** | Unit tests for `ScheduleGeneratorService` (mock AiService) and fallback algorithm |
