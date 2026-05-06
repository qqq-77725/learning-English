# English Learning PWA Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first usable mobile-first English learning PWA with multi-user auth, server-side AI configuration, daily lessons, vocabulary cards, chat correction, pronunciation guidance, Maimemo read-only import, error tracking, and weekly tests.

**Architecture:** Use a Next.js App Router full-stack project. Keep business logic in `src/features/*` and `src/lib/*`, expose behavior through route handlers in `src/app/api/*`, and render mobile-first pages in `src/app/(app)/*`. PostgreSQL stores user data through Prisma, and every AI call goes through one server-side OpenAI-compatible client with validated JSON responses.

**Tech Stack:** Next.js, React, TypeScript, Tailwind CSS, Prisma, PostgreSQL through Docker Compose, Vitest, React Testing Library, Zod, bcryptjs, jose, lucide-react.

---

## File Structure

- Create: `.env.example` for required environment variables.
- Create: `.gitignore` for generated artifacts and local secrets.
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `vitest.config.ts`, `src/test/setup.ts`.
- Create: `tailwind.config.ts` for mobile-first styling.
- Create: `docker-compose.yml` for local and test PostgreSQL.
- Create: `prisma/schema.prisma` for the full data model.
- Create: `src/lib/db.ts` for Prisma singleton access.
- Create: `src/lib/result.ts` for consistent success and failure results.
- Create: `src/lib/http/body.ts` for reading JSON and browser form submissions through the same API handlers.
- Create: `src/lib/security/crypto.ts` for AI and Maimemo token encryption.
- Create: `src/lib/auth/password.ts`, `src/lib/auth/session.ts`, `src/lib/auth/current-user.ts`.
- Create: `src/features/auth/service.ts` and auth route handlers.
- Create: `src/features/ai/schemas.ts`, `src/features/ai/client.ts`, `src/features/ai/settings.ts`, `src/features/ai/prompts.ts`.
- Create: `src/features/lessons/service.ts` and lesson route handlers.
- Create: `src/features/words/service.ts`, `src/features/cards/service.ts`, `src/features/maimemo/service.ts`.
- Create: `src/features/chat/service.ts`, `src/features/pronunciation/service.ts`, `src/features/errors/service.ts`, `src/features/weekly-test/service.ts`.
- Create: `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/manifest.ts`, `src/app/globals.css`.
- Create: `src/app/(auth)/login/page.tsx`, `src/app/(auth)/register/page.tsx`.
- Create: `src/app/(app)/layout.tsx`, `src/app/(app)/today/page.tsx`, `src/app/(app)/chat/page.tsx`, `src/app/(app)/cards/page.tsx`, `src/app/(app)/errors/page.tsx`, `src/app/(app)/settings/page.tsx`.
- Create: focused tests under `tests/**` matching each feature.

---

### Task 1: Project Foundation

**Files:**
- Create: `.gitignore`
- Create: `.env.example`
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.ts`
- Create: `postcss.config.mjs`
- Create: `tailwind.config.ts`
- Create: `eslint.config.mjs`
- Create: `vitest.config.ts`
- Create: `src/test/setup.ts`
- Create: `src/lib/result.ts`
- Test: `tests/lib/result.test.ts`

- [ ] **Step 1: Write the failing result helper test**

Create `tests/lib/result.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { fail, ok } from "@/lib/result";

describe("result helpers", () => {
  it("creates typed success and failure objects", () => {
    expect(ok({ id: "lesson-1" })).toEqual({
      success: true,
      data: { id: "lesson-1" },
    });

    expect(fail("AI_NOT_CONFIGURED", "Configure an AI provider first.")).toEqual({
      success: false,
      error: {
        code: "AI_NOT_CONFIGURED",
        message: "Configure an AI provider first.",
      },
    });
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- tests/lib/result.test.ts`

Expected: FAIL because `@/lib/result` does not exist.

- [ ] **Step 3: Create the project configuration and minimal helper**

Create `.gitignore`:

```gitignore
node_modules/
.next/
out/
coverage/
.env
.env.local
.env.*.local
prisma/dev.db
```

Create `.env.example`:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5433/english_learning?schema=public"
TEST_DATABASE_URL="postgresql://postgres:postgres@localhost:5434/english_learning_test?schema=public"
SESSION_SECRET="replace-with-at-least-32-random-characters"
APP_ENCRYPTION_KEY="replace-with-32-byte-base64-key"
NEXT_PUBLIC_APP_NAME="Daily English"
```

Create `package.json`:

```json
{
  "name": "daily-english-pwa",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "test": "vitest run",
    "test:watch": "vitest",
    "db:generate": "prisma generate",
    "db:migrate": "prisma migrate dev",
    "db:studio": "prisma studio"
  },
  "dependencies": {
    "@prisma/client": "latest",
    "bcryptjs": "latest",
    "jose": "latest",
    "lucide-react": "latest",
    "next": "latest",
    "react": "latest",
    "react-dom": "latest",
    "zod": "latest"
  },
  "devDependencies": {
    "@eslint/eslintrc": "latest",
    "@testing-library/jest-dom": "latest",
    "@testing-library/react": "latest",
    "@testing-library/user-event": "latest",
    "@types/node": "latest",
    "@types/react": "latest",
    "@types/react-dom": "latest",
    "@vitejs/plugin-react": "latest",
    "eslint": "latest",
    "eslint-config-next": "latest",
    "jsdom": "latest",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.4.49",
    "prisma": "latest",
    "tailwindcss": "^3.4.17",
    "typescript": "latest",
    "vitest": "latest"
  }
}
```

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "es2022"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

Create `next.config.ts`:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
};

export default nextConfig;
```

Create `postcss.config.mjs`:

```js
const config = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};

export default config;
```

Create `tailwind.config.ts`:

```ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {},
  },
  plugins: [],
};

export default config;
```

Create `eslint.config.mjs`:

```js
import { FlatCompat } from "@eslint/eslintrc";
import { dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const compat = new FlatCompat({ baseDirectory: __dirname });

const eslintConfig = [...compat.extends("next/core-web-vitals", "next/typescript")];

export default eslintConfig;
```

Create `vitest.config.ts`:

```ts
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
```

Create `src/test/setup.ts`:

```ts
import "@testing-library/jest-dom/vitest";
```

Create `src/lib/result.ts`:

```ts
export type AppError = {
  code: string;
  message: string;
};

export type AppResult<T> =
  | { success: true; data: T }
  | { success: false; error: AppError };

export function ok<T>(data: T): AppResult<T> {
  return { success: true, data };
}

export function fail(code: string, message: string): AppResult<never> {
  return { success: false, error: { code, message } };
}
```

- [ ] **Step 4: Install dependencies and verify the test passes**

Run:

```bash
npm install
npm test -- tests/lib/result.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add .gitignore .env.example package.json package-lock.json tsconfig.json next.config.ts postcss.config.mjs tailwind.config.ts eslint.config.mjs vitest.config.ts src/test/setup.ts src/lib/result.ts tests/lib/result.test.ts
git commit -m "chore: scaffold next test foundation"
```

---

### Task 2: Database Schema And Prisma Client

**Files:**
- Create: `docker-compose.yml`
- Create: `prisma/schema.prisma`
- Create: `src/lib/db.ts`
- Test: `tests/db/schema.test.ts`

- [ ] **Step 1: Write the failing schema expectation test**

Create `tests/db/schema.test.ts`:

```ts
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("Prisma schema", () => {
  it("defines the core learning models and user isolation indexes", () => {
    const schema = readFileSync("prisma/schema.prisma", "utf8");

    expect(schema).toContain("model User");
    expect(schema).toContain("model DailyLesson");
    expect(schema).toContain("model LessonSegment");
    expect(schema).toContain("model ErrorRecord");
    expect(schema).toContain("@@unique([userId, date])");
    expect(schema).toContain("@@unique([userId, text])");
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- tests/db/schema.test.ts`

Expected: FAIL because `prisma/schema.prisma` does not exist.

- [ ] **Step 3: Add Docker Compose, Prisma schema, and Prisma client**

Create `docker-compose.yml`:

```yaml
services:
  db:
    image: postgres:16
    ports:
      - "5433:5432"
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: english_learning
    volumes:
      - english-learning-db:/var/lib/postgresql/data

  test-db:
    image: postgres:16
    ports:
      - "5434:5432"
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: english_learning_test

volumes:
  english-learning-db:
```

Create `prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum SegmentType {
  VOCABULARY
  GRAMMAR
  SPEAKING
  MINI_TEST
}

enum ReviewState {
  NEW
  KNOWN
  UNSURE
  UNKNOWN
}

enum WordSource {
  MAIMEMO
  MANUAL
  CHAT
  LESSON
}

model User {
  id                 String              @id @default(cuid())
  email              String              @unique
  passwordHash       String
  name               String?
  createdAt          DateTime            @default(now())
  updatedAt          DateTime            @updatedAt
  maimemoConnection  MaimemoConnection?
  words              Word[]
  reviewCards        ReviewCard[]
  dailyLessons       DailyLesson[]
  chatMessages       ChatMessage[]
  errorRecords       ErrorRecord[]
  weeklyTests        WeeklyTest[]
}

model AiProviderSetting {
  id               String   @id @default(cuid())
  label            String
  baseUrl          String
  model            String
  apiKeyCiphertext String
  apiKeyIv         String
  apiKeyTag        String
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt
}

model MaimemoConnection {
  id              String    @id @default(cuid())
  userId          String    @unique
  tokenCiphertext String
  tokenIv         String
  tokenTag        String
  status          String    @default("not_synced")
  lastSyncAt      DateTime?
  lastError       String?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  user            User      @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model Word {
  id          String       @id @default(cuid())
  userId      String
  text        String
  meaning     String?
  phonetic    String?
  source      WordSource
  familiarity ReviewState  @default(NEW)
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt
  user        User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  reviewCards ReviewCard[]

  @@unique([userId, text])
  @@index([userId, source])
}

model ReviewCard {
  id          String      @id @default(cuid())
  userId      String
  wordId      String?
  word        String
  meaning     String
  example     String
  usageNote   String
  difficulty  Int         @default(1)
  reviewState ReviewState @default(NEW)
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt
  user        User        @relation(fields: [userId], references: [id], onDelete: Cascade)
  sourceWord  Word?       @relation(fields: [wordId], references: [id], onDelete: SetNull)

  @@index([userId, reviewState])
}

model DailyLesson {
  id        String          @id @default(cuid())
  userId    String
  date      String
  title     String
  status    String          @default("in_progress")
  createdAt DateTime        @default(now())
  updatedAt DateTime        @updatedAt
  user      User            @relation(fields: [userId], references: [id], onDelete: Cascade)
  segments  LessonSegment[]

  @@unique([userId, date])
}

model LessonSegment {
  id          String      @id @default(cuid())
  lessonId    String
  type        SegmentType
  position    Int
  title       String
  content     Json
  completedAt DateTime?
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt
  lesson      DailyLesson @relation(fields: [lessonId], references: [id], onDelete: Cascade)

  @@unique([lessonId, type])
}

model ChatMessage {
  id        String   @id @default(cuid())
  userId    String
  role      String
  content   String
  metadata  Json?
  createdAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, createdAt])
}

model ErrorRecord {
  id            String   @id @default(cuid())
  userId        String
  originalText  String
  correctedText String
  errorType     String
  explanation   String
  source        String
  createdAt     DateTime @default(now())
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, errorType])
}

model WeeklyTest {
  id            String   @id @default(cuid())
  userId        String
  weekStartDate String
  content       Json
  score         Int?
  summary       String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, weekStartDate])
}
```

Create `src/lib/db.ts`:

```ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
```

- [ ] **Step 4: Generate the client and verify the test passes**

Run:

```bash
docker compose up -d db test-db
npx prisma generate
npm test -- tests/db/schema.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add docker-compose.yml prisma/schema.prisma src/lib/db.ts tests/db/schema.test.ts
git commit -m "feat: add prisma learning schema"
```

---

### Task 3: Authentication Domain And Session Cookie

**Files:**
- Create: `src/lib/auth/password.ts`
- Create: `src/lib/auth/session.ts`
- Create: `src/lib/auth/current-user.ts`
- Create: `src/features/auth/service.ts`
- Test: `tests/auth/password.test.ts`
- Test: `tests/auth/session.test.ts`

- [ ] **Step 1: Write failing auth utility tests**

Create `tests/auth/password.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/auth/password";

describe("password hashing", () => {
  it("hashes and verifies a password without storing the original value", async () => {
    const hash = await hashPassword("correct horse battery staple");

    expect(hash).not.toBe("correct horse battery staple");
    await expect(verifyPassword("correct horse battery staple", hash)).resolves.toBe(true);
    await expect(verifyPassword("wrong password", hash)).resolves.toBe(false);
  });
});
```

Create `tests/auth/session.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { createSessionToken, verifySessionToken } from "@/lib/auth/session";

describe("session token", () => {
  it("round-trips a signed user id", async () => {
    process.env.SESSION_SECRET = "0123456789abcdef0123456789abcdef";

    const token = await createSessionToken("user-1");
    const payload = await verifySessionToken(token);

    expect(payload).toEqual({ userId: "user-1" });
  });

  it("rejects invalid tokens", async () => {
    process.env.SESSION_SECRET = "0123456789abcdef0123456789abcdef";

    await expect(verifySessionToken("not-a-real-token")).resolves.toBeNull();
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- tests/auth/password.test.ts tests/auth/session.test.ts`

Expected: FAIL because auth modules do not exist.

- [ ] **Step 3: Implement password and session helpers**

Create `src/lib/auth/password.ts`:

```ts
import bcrypt from "bcryptjs";

const SALT_ROUNDS = 12;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
```

Create `src/lib/auth/session.ts`:

```ts
import { SignJWT, jwtVerify } from "jose";

const encoder = new TextEncoder();

function getSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must be at least 32 characters.");
  }
  return encoder.encode(secret);
}

export async function createSessionToken(userId: string): Promise<string> {
  return new SignJWT({ userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getSecret());
}

export async function verifySessionToken(token: string): Promise<{ userId: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return typeof payload.userId === "string" ? { userId: payload.userId } : null;
  } catch {
    return null;
  }
}

export const sessionCookieName = "daily_english_session";
```

Create `src/lib/auth/current-user.ts`:

```ts
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { sessionCookieName, verifySessionToken } from "@/lib/auth/session";

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookieName)?.value;
  if (!token) return null;

  const payload = await verifySessionToken(token);
  if (!payload) return null;

  return prisma.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, email: true, name: true },
  });
}
```

Create `src/features/auth/service.ts`:

```ts
import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSessionToken } from "@/lib/auth/session";
import { fail, ok } from "@/lib/result";

export async function registerUser(input: { email: string; password: string; name?: string }) {
  const email = input.email.trim().toLowerCase();
  if (!email.includes("@") || input.password.length < 8) {
    return fail("INVALID_AUTH_INPUT", "Use a valid email and a password with at least 8 characters.");
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return fail("EMAIL_EXISTS", "This email is already registered.");
  }

  const user = await prisma.user.create({
    data: {
      email,
      name: input.name?.trim() || null,
      passwordHash: await hashPassword(input.password),
    },
    select: { id: true, email: true, name: true },
  });

  return ok({ user, token: await createSessionToken(user.id) });
}

export async function loginUser(input: { email: string; password: string }) {
  const email = input.email.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
    return fail("INVALID_LOGIN", "Email or password is incorrect.");
  }

  return ok({
    user: { id: user.id, email: user.email, name: user.name },
    token: await createSessionToken(user.id),
  });
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- tests/auth/password.test.ts tests/auth/session.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/auth src/features/auth tests/auth
git commit -m "feat: add credential auth helpers"
```

---

### Task 4: Auth Routes And Mobile Auth Pages

**Files:**
- Create: `src/lib/http/body.ts`
- Create: `src/app/api/auth/register/route.ts`
- Create: `src/app/api/auth/login/route.ts`
- Create: `src/app/api/auth/logout/route.ts`
- Create: `src/app/(auth)/login/page.tsx`
- Create: `src/app/(auth)/register/page.tsx`
- Create: `src/app/page.tsx`
- Test: `tests/http/body.test.ts`
- Test: `tests/auth/auth-pages.test.tsx`

- [ ] **Step 1: Write the failing request body and page tests**

Create `tests/http/body.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { readRequestBody } from "@/lib/http/body";

describe("request body reader", () => {
  it("reads JSON requests", async () => {
    const request = new Request("http://localhost/api", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "a@example.com" }),
    });

    await expect(readRequestBody(request)).resolves.toEqual({ email: "a@example.com" });
  });

  it("reads browser form submissions", async () => {
    const form = new FormData();
    form.set("email", "a@example.com");
    const request = new Request("http://localhost/api", { method: "POST", body: form });

    await expect(readRequestBody(request)).resolves.toEqual({ email: "a@example.com" });
  });
});
```

Create `tests/auth/auth-pages.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LoginPage from "@/app/(auth)/login/page";
import RegisterPage from "@/app/(auth)/register/page";

describe("auth pages", () => {
  it("renders login form fields", () => {
    render(<LoginPage />);
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log in" })).toBeInTheDocument();
  });

  it("renders register form fields", () => {
    render(<RegisterPage />);
    expect(screen.getByLabelText("Name")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Create account" })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- tests/http/body.test.ts tests/auth/auth-pages.test.tsx`

Expected: FAIL because the request body helper and auth pages do not exist.

- [ ] **Step 3: Add auth route handlers and pages**

Create `src/lib/http/body.ts`:

```ts
export async function readRequestBody(request: Request): Promise<Record<string, FormDataEntryValue | unknown>> {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    return request.json();
  }

  const formData = await request.formData();
  return Object.fromEntries(formData.entries());
}
```

Create `src/app/api/auth/register/route.ts`:

```ts
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { registerUser } from "@/features/auth/service";
import { readRequestBody } from "@/lib/http/body";
import { sessionCookieName } from "@/lib/auth/session";

export async function POST(request: Request) {
  const body = await readRequestBody(request);
  const result = await registerUser({
    email: String(body.email ?? ""),
    password: String(body.password ?? ""),
    name: typeof body.name === "string" ? body.name : undefined,
  });
  if (!result.success) {
    return NextResponse.json(result, { status: 400 });
  }

  const cookieStore = await cookies();
  cookieStore.set(sessionCookieName, result.data.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return NextResponse.json({ success: true, data: { user: result.data.user } });
}
```

Create `src/app/api/auth/login/route.ts`:

```ts
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { loginUser } from "@/features/auth/service";
import { readRequestBody } from "@/lib/http/body";
import { sessionCookieName } from "@/lib/auth/session";

export async function POST(request: Request) {
  const body = await readRequestBody(request);
  const result = await loginUser({
    email: String(body.email ?? ""),
    password: String(body.password ?? ""),
  });
  if (!result.success) {
    return NextResponse.json(result, { status: 401 });
  }

  const cookieStore = await cookies();
  cookieStore.set(sessionCookieName, result.data.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return NextResponse.json({ success: true, data: { user: result.data.user } });
}
```

Create `src/app/api/auth/logout/route.ts`:

```ts
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { sessionCookieName } from "@/lib/auth/session";

export async function POST() {
  const cookieStore = await cookies();
  cookieStore.delete(sessionCookieName);
  return NextResponse.json({ success: true });
}
```

Create `src/app/(auth)/login/page.tsx`:

```tsx
export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-5 py-8">
      <h1 className="text-2xl font-semibold text-slate-950">Daily English</h1>
      <p className="mt-2 text-sm text-slate-600">Log in to continue your daily lesson.</p>
      <form action="/api/auth/login" method="post" className="mt-8 space-y-4">
        <label className="block text-sm font-medium text-slate-800">
          Email
          <input name="email" type="email" required className="mt-2 w-full rounded-md border border-slate-300 px-3 py-3" />
        </label>
        <label className="block text-sm font-medium text-slate-800">
          Password
          <input name="password" type="password" required className="mt-2 w-full rounded-md border border-slate-300 px-3 py-3" />
        </label>
        <button className="w-full rounded-md bg-emerald-700 px-4 py-3 font-medium text-white" type="submit">
          Log in
        </button>
      </form>
    </main>
  );
}
```

Create `src/app/(auth)/register/page.tsx`:

```tsx
export default function RegisterPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-5 py-8">
      <h1 className="text-2xl font-semibold text-slate-950">Create your account</h1>
      <p className="mt-2 text-sm text-slate-600">Start a personal English learning record.</p>
      <form action="/api/auth/register" method="post" className="mt-8 space-y-4">
        <label className="block text-sm font-medium text-slate-800">
          Name
          <input name="name" type="text" className="mt-2 w-full rounded-md border border-slate-300 px-3 py-3" />
        </label>
        <label className="block text-sm font-medium text-slate-800">
          Email
          <input name="email" type="email" required className="mt-2 w-full rounded-md border border-slate-300 px-3 py-3" />
        </label>
        <label className="block text-sm font-medium text-slate-800">
          Password
          <input name="password" type="password" minLength={8} required className="mt-2 w-full rounded-md border border-slate-300 px-3 py-3" />
        </label>
        <button className="w-full rounded-md bg-emerald-700 px-4 py-3 font-medium text-white" type="submit">
          Create account
        </button>
      </form>
    </main>
  );
}
```

Create `src/app/page.tsx`:

```tsx
import { redirect } from "next/navigation";

export default function HomePage() {
  redirect("/today");
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- tests/http/body.test.ts tests/auth/auth-pages.test.tsx`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/http "src/app/(auth)" src/app/api/auth src/app/page.tsx tests/http/body.test.ts tests/auth/auth-pages.test.tsx
git commit -m "feat: add auth routes and pages"
```

---

### Task 5: App Shell, PWA Manifest, And Mobile Navigation

**Files:**
- Create: `src/app/layout.tsx`
- Create: `src/app/globals.css`
- Create: `src/app/manifest.ts`
- Create: `src/app/(app)/layout.tsx`
- Test: `tests/app/shell.test.tsx`

- [ ] **Step 1: Write the failing app shell test**

Create `tests/app/shell.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import AppLayout from "@/app/(app)/layout";

describe("app shell", () => {
  it("renders the five primary navigation items", () => {
    render(
      <AppLayout>
        <div>Screen</div>
      </AppLayout>,
    );

    expect(screen.getByRole("link", { name: "Today" })).toHaveAttribute("href", "/today");
    expect(screen.getByRole("link", { name: "Chat" })).toHaveAttribute("href", "/chat");
    expect(screen.getByRole("link", { name: "Cards" })).toHaveAttribute("href", "/cards");
    expect(screen.getByRole("link", { name: "Errors" })).toHaveAttribute("href", "/errors");
    expect(screen.getByRole("link", { name: "Settings" })).toHaveAttribute("href", "/settings");
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- tests/app/shell.test.tsx`

Expected: FAIL because the app layout does not exist.

- [ ] **Step 3: Create the shell and manifest**

Create `src/app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Daily English",
  description: "Daily AI English practice for vocabulary, grammar, speaking, and review.",
  applicationName: "Daily English",
  appleWebApp: {
    capable: true,
    title: "Daily English",
    statusBarStyle: "default",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

Create `src/app/globals.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  color-scheme: light;
  background: #f8fafc;
  color: #0f172a;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-height: 100vh;
  background: #f8fafc;
  font-family: Arial, Helvetica, sans-serif;
}

button,
input,
textarea,
select {
  font: inherit;
}
```

Create `src/app/manifest.ts`:

```ts
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Daily English",
    short_name: "English",
    description: "Daily AI English lessons and review.",
    start_url: "/today",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#047857",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
```

Create `src/app/(app)/layout.tsx`:

```tsx
import Link from "next/link";
import { BookOpen, MessageCircle, Settings, SquareStack, TriangleAlert } from "lucide-react";

const navItems = [
  { href: "/today", label: "Today", icon: BookOpen },
  { href: "/chat", label: "Chat", icon: MessageCircle },
  { href: "/cards", label: "Cards", icon: SquareStack },
  { href: "/errors", label: "Errors", icon: TriangleAlert },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto min-h-screen max-w-xl bg-slate-50 pb-20">
      <div className="px-4 py-5">{children}</div>
      <nav className="fixed inset-x-0 bottom-0 border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-xl grid-cols-5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="flex flex-col items-center gap-1 px-2 py-3 text-xs font-medium text-slate-700">
                <Icon aria-hidden="true" className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- tests/app/shell.test.tsx`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/app/layout.tsx src/app/globals.css src/app/manifest.ts "src/app/(app)/layout.tsx" tests/app/shell.test.tsx
git commit -m "feat: add mobile pwa shell"
```

---

### Task 6: Encryption And AI Provider Settings

**Files:**
- Create: `src/lib/security/crypto.ts`
- Create: `src/features/ai/settings.ts`
- Create: `src/features/ai/schemas.ts`
- Create: `src/app/api/settings/ai/route.ts`
- Test: `tests/security/crypto.test.ts`
- Test: `tests/ai/settings.test.ts`

- [ ] **Step 1: Write failing encryption and settings tests**

Create `tests/security/crypto.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { decryptSecret, encryptSecret } from "@/lib/security/crypto";

describe("secret encryption", () => {
  it("encrypts and decrypts a secret with the app key", () => {
    process.env.APP_ENCRYPTION_KEY = Buffer.from("12345678901234567890123456789012").toString("base64");

    const encrypted = encryptSecret("sk-test-value");

    expect(encrypted.ciphertext).not.toContain("sk-test-value");
    expect(decryptSecret(encrypted)).toBe("sk-test-value");
  });
});
```

Create `tests/ai/settings.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { aiProviderInputSchema } from "@/features/ai/schemas";

describe("AI provider settings schema", () => {
  it("requires an OpenAI-compatible base URL, model, and API key", () => {
    const parsed = aiProviderInputSchema.safeParse({
      label: "OpenAI compatible",
      baseUrl: "https://api.example.com/v1",
      model: "chat-model",
      apiKey: "sk-test",
    });

    expect(parsed.success).toBe(true);
  });

  it("rejects incomplete provider settings", () => {
    const parsed = aiProviderInputSchema.safeParse({ baseUrl: "not-a-url" });

    expect(parsed.success).toBe(false);
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- tests/security/crypto.test.ts tests/ai/settings.test.ts`

Expected: FAIL because encryption and AI schema modules do not exist.

- [ ] **Step 3: Implement encryption and settings schema**

Create `src/lib/security/crypto.ts`:

```ts
import crypto from "node:crypto";

type EncryptedSecret = {
  ciphertext: string;
  iv: string;
  tag: string;
};

function getEncryptionKey(): Buffer {
  const raw = process.env.APP_ENCRYPTION_KEY;
  if (!raw) throw new Error("APP_ENCRYPTION_KEY is required.");

  const key = Buffer.from(raw, "base64");
  if (key.length !== 32) {
    throw new Error("APP_ENCRYPTION_KEY must decode to 32 bytes.");
  }

  return key;
}

export function encryptSecret(secret: string): EncryptedSecret {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(secret, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  return {
    ciphertext: ciphertext.toString("base64"),
    iv: iv.toString("base64"),
    tag: tag.toString("base64"),
  };
}

export function decryptSecret(secret: EncryptedSecret): string {
  const decipher = crypto.createDecipheriv("aes-256-gcm", getEncryptionKey(), Buffer.from(secret.iv, "base64"));
  decipher.setAuthTag(Buffer.from(secret.tag, "base64"));
  const plaintext = Buffer.concat([
    decipher.update(Buffer.from(secret.ciphertext, "base64")),
    decipher.final(),
  ]);

  return plaintext.toString("utf8");
}
```

Create `src/features/ai/schemas.ts`:

```ts
import { z } from "zod";

export const aiProviderInputSchema = z.object({
  label: z.string().trim().min(1),
  baseUrl: z.string().url(),
  model: z.string().trim().min(1),
  apiKey: z.string().trim().min(1),
});

export type AiProviderInput = z.infer<typeof aiProviderInputSchema>;

export const lessonJsonSchema = z.object({
  title: z.string(),
  vocabulary: z.object({
    title: z.string(),
    items: z.array(z.object({
      word: z.string(),
      meaning: z.string(),
      example: z.string(),
      usage: z.string(),
      practice: z.string(),
    })).min(1),
  }),
  grammar: z.object({
    title: z.string(),
    explanation: z.string(),
    examples: z.array(z.string()).min(3),
    commonMistakes: z.array(z.string()),
    exercise: z.string(),
  }),
  speaking: z.object({
    title: z.string(),
    scenario: z.string(),
    prompt: z.string(),
  }),
  miniTest: z.object({
    title: z.string(),
    questions: z.array(z.object({
      question: z.string(),
      answer: z.string(),
    })).min(1),
  }),
});

export const correctionJsonSchema = z.object({
  reply: z.string(),
  correctedText: z.string(),
  explanationZh: z.string(),
  errors: z.array(z.object({
    originalText: z.string(),
    correctedText: z.string(),
    errorType: z.string(),
    explanation: z.string(),
  })),
});
```

Create `src/features/ai/settings.ts`:

```ts
import { prisma } from "@/lib/db";
import { decryptSecret, encryptSecret } from "@/lib/security/crypto";
import { fail, ok } from "@/lib/result";
import { aiProviderInputSchema, type AiProviderInput } from "./schemas";

const GLOBAL_PROVIDER_ID = "global";

export async function saveAiProviderSettings(input: AiProviderInput) {
  const parsed = aiProviderInputSchema.safeParse(input);
  if (!parsed.success) {
    return fail("INVALID_AI_SETTINGS", "AI provider settings are incomplete.");
  }

  const encrypted = encryptSecret(parsed.data.apiKey);
  const saved = await prisma.aiProviderSetting.upsert({
    where: { id: GLOBAL_PROVIDER_ID },
    create: {
      id: GLOBAL_PROVIDER_ID,
      label: parsed.data.label,
      baseUrl: parsed.data.baseUrl.replace(/\/$/, ""),
      model: parsed.data.model,
      apiKeyCiphertext: encrypted.ciphertext,
      apiKeyIv: encrypted.iv,
      apiKeyTag: encrypted.tag,
    },
    update: {
      label: parsed.data.label,
      baseUrl: parsed.data.baseUrl.replace(/\/$/, ""),
      model: parsed.data.model,
      apiKeyCiphertext: encrypted.ciphertext,
      apiKeyIv: encrypted.iv,
      apiKeyTag: encrypted.tag,
    },
    select: { id: true, label: true, baseUrl: true, model: true, updatedAt: true },
  });

  return ok(saved);
}

export async function getAiProviderSettings() {
  const setting = await prisma.aiProviderSetting.findUnique({ where: { id: GLOBAL_PROVIDER_ID } });
  if (!setting) return fail("AI_NOT_CONFIGURED", "Configure an AI provider first.");

  return ok({
    label: setting.label,
    baseUrl: setting.baseUrl,
    model: setting.model,
    apiKey: decryptSecret({
      ciphertext: setting.apiKeyCiphertext,
      iv: setting.apiKeyIv,
      tag: setting.apiKeyTag,
    }),
  });
}
```

Create `src/app/api/settings/ai/route.ts`:

```ts
import { NextResponse } from "next/server";
import { saveAiProviderSettings } from "@/features/ai/settings";
import { getCurrentUser } from "@/lib/auth/current-user";
import { readRequestBody } from "@/lib/http/body";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ success: false }, { status: 401 });

  const body = await readRequestBody(request);
  const result = await saveAiProviderSettings({
    label: String(body.label ?? "OpenAI compatible"),
    baseUrl: String(body.baseUrl ?? ""),
    model: String(body.model ?? ""),
    apiKey: String(body.apiKey ?? ""),
  });
  return NextResponse.json(result, { status: result.success ? 200 : 400 });
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- tests/security/crypto.test.ts tests/ai/settings.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/security src/features/ai src/app/api/settings/ai tests/security tests/ai
git commit -m "feat: add encrypted ai provider settings"
```

---

### Task 7: OpenAI-Compatible AI Client

**Files:**
- Create: `src/features/ai/client.ts`
- Create: `src/features/ai/prompts.ts`
- Test: `tests/ai/client.test.ts`

- [ ] **Step 1: Write the failing AI client tests**

Create `tests/ai/client.test.ts`:

```ts
import { afterEach, describe, expect, it, vi } from "vitest";
import { requestJsonFromAi } from "@/features/ai/client";
import { correctionJsonSchema } from "@/features/ai/schemas";

describe("AI client", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("posts to an OpenAI-compatible chat completions endpoint and validates JSON", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({
      choices: [{ message: { content: JSON.stringify({
        reply: "Nice to meet you.",
        correctedText: "I am happy today.",
        explanationZh: "I am 比 I happy 更完整。",
        errors: [],
      }) } }],
    }), { status: 200 })));

    const result = await requestJsonFromAi({
      provider: {
        baseUrl: "https://api.example.com/v1",
        model: "chat-model",
        apiKey: "sk-test",
      },
      system: "You are a teacher.",
      user: "I happy today.",
      schema: correctionJsonSchema,
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.reply).toBe("Nice to meet you.");
    }
  });

  it("returns a recoverable error when the model returns invalid JSON", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({
      choices: [{ message: { content: "plain text" } }],
    }), { status: 200 })));

    const result = await requestJsonFromAi({
      provider: {
        baseUrl: "https://api.example.com/v1",
        model: "chat-model",
        apiKey: "sk-test",
      },
      system: "You are a teacher.",
      user: "Hello",
      schema: correctionJsonSchema,
    });

    expect(result).toEqual({
      success: false,
      error: {
        code: "INVALID_AI_JSON",
        message: "The AI response could not be read. Please retry.",
      },
    });
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- tests/ai/client.test.ts`

Expected: FAIL because `requestJsonFromAi` does not exist.

- [ ] **Step 3: Implement the AI client and prompts**

Create `src/features/ai/client.ts`:

```ts
import type { z } from "zod";
import { fail, ok } from "@/lib/result";

type Provider = {
  baseUrl: string;
  model: string;
  apiKey: string;
};

export async function requestJsonFromAi<TSchema extends z.ZodTypeAny>(input: {
  provider: Provider;
  system: string;
  user: string;
  schema: TSchema;
}) {
  const response = await fetch(`${input.provider.baseUrl.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${input.provider.apiKey}`,
    },
    body: JSON.stringify({
      model: input.provider.model,
      temperature: 0.4,
      messages: [
        { role: "system", content: input.system },
        { role: "user", content: input.user },
      ],
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    return fail("AI_REQUEST_FAILED", "The AI provider request failed. Check settings and retry.");
  }

  const payload = await response.json();
  const content = payload?.choices?.[0]?.message?.content;

  if (typeof content !== "string") {
    return fail("INVALID_AI_JSON", "The AI response could not be read. Please retry.");
  }

  try {
    const parsedJson = JSON.parse(content);
    const parsed = input.schema.safeParse(parsedJson);
    if (!parsed.success) {
      return fail("INVALID_AI_JSON", "The AI response could not be read. Please retry.");
    }
    return ok(parsed.data as z.infer<TSchema>);
  } catch {
    return fail("INVALID_AI_JSON", "The AI response could not be read. Please retry.");
  }
}
```

Create `src/features/ai/prompts.ts`:

```ts
export const teacherSystemPrompt = [
  "You are a patient English teacher for a Chinese-speaking beginner.",
  "Return only valid JSON.",
  "Use simple English examples and short Chinese explanations.",
].join("\n");

export function dailyLessonPrompt(input: { words: string[]; errorTypes: string[]; date: string }) {
  return [
    `Create one 20-minute English lesson for ${input.date}.`,
    "The lesson must contain vocabulary, grammar, speaking, and miniTest sections.",
    `Use these learner words: ${input.words.join(", ") || "basic beginner words"}.`,
    `Consider repeated error types: ${input.errorTypes.join(", ") || "none yet"}.`,
    "Return JSON matching the requested schema.",
  ].join("\n");
}

export function chatCorrectionPrompt(message: string) {
  return [
    "Continue the conversation naturally in English.",
    "Correct the user's sentence and explain briefly in Chinese.",
    `User message: ${message}`,
  ].join("\n");
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- tests/ai/client.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/ai/client.ts src/features/ai/prompts.ts tests/ai/client.test.ts
git commit -m "feat: add openai compatible ai client"
```

---

### Task 8: Daily Lesson Service And API

**Files:**
- Create: `src/features/lessons/service.ts`
- Create: `src/app/api/lessons/today/route.ts`
- Create: `src/app/api/lessons/segments/[segmentId]/complete/route.ts`
- Test: `tests/lessons/service.test.ts`

- [ ] **Step 1: Write the failing lesson service test**

Create `tests/lessons/service.test.ts`:

```ts
import { describe, expect, it, vi } from "vitest";
import { buildLessonSegments } from "@/features/lessons/service";

describe("lesson segment builder", () => {
  it("creates four ordered lesson segments from AI lesson JSON", () => {
    const lesson = {
      title: "Daily Lesson",
      vocabulary: {
        title: "Words",
        items: [{ word: "book", meaning: "书", example: "This is a book.", usage: "read a book", practice: "Say one sentence with book." }],
      },
      grammar: {
        title: "Be verb",
        explanation: "Use am, is, are.",
        examples: ["I am Tom.", "She is happy.", "They are here."],
        commonMistakes: ["I happy."],
        exercise: "Fix: I happy.",
      },
      speaking: {
        title: "Cafe",
        scenario: "Ordering coffee",
        prompt: "Ask for a coffee.",
      },
      miniTest: {
        title: "Check",
        questions: [{ question: "Fix: I happy.", answer: "I am happy." }],
      },
    };

    expect(buildLessonSegments(lesson)).toEqual([
      { type: "VOCABULARY", position: 1, title: "Words", content: lesson.vocabulary },
      { type: "GRAMMAR", position: 2, title: "Be verb", content: lesson.grammar },
      { type: "SPEAKING", position: 3, title: "Cafe", content: lesson.speaking },
      { type: "MINI_TEST", position: 4, title: "Check", content: lesson.miniTest },
    ]);
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- tests/lessons/service.test.ts`

Expected: FAIL because lesson service does not exist.

- [ ] **Step 3: Implement daily lesson service and routes**

Create `src/features/lessons/service.ts`:

```ts
import type { Prisma } from "@prisma/client";
import { getAiProviderSettings } from "@/features/ai/settings";
import { requestJsonFromAi } from "@/features/ai/client";
import { dailyLessonPrompt, teacherSystemPrompt } from "@/features/ai/prompts";
import { lessonJsonSchema } from "@/features/ai/schemas";
import { prisma } from "@/lib/db";
import { fail, ok } from "@/lib/result";

type LessonJson = typeof lessonJsonSchema._output;

export function todayKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function buildLessonSegments(lesson: LessonJson) {
  return [
    { type: "VOCABULARY" as const, position: 1, title: lesson.vocabulary.title, content: lesson.vocabulary },
    { type: "GRAMMAR" as const, position: 2, title: lesson.grammar.title, content: lesson.grammar },
    { type: "SPEAKING" as const, position: 3, title: lesson.speaking.title, content: lesson.speaking },
    { type: "MINI_TEST" as const, position: 4, title: lesson.miniTest.title, content: lesson.miniTest },
  ];
}

export async function getOrCreateTodayLesson(userId: string) {
  const date = todayKey();
  const existing = await prisma.dailyLesson.findUnique({
    where: { userId_date: { userId, date } },
    include: { segments: { orderBy: { position: "asc" } } },
  });
  if (existing) return ok(existing);

  const provider = await getAiProviderSettings();
  if (!provider.success) return provider;

  const [words, errors] = await Promise.all([
    prisma.word.findMany({ where: { userId }, take: 12, orderBy: { updatedAt: "desc" } }),
    prisma.errorRecord.groupBy({ by: ["errorType"], where: { userId }, _count: true, orderBy: { _count: { errorType: "desc" } }, take: 5 }),
  ]);

  const generated = await requestJsonFromAi({
    provider: provider.data,
    system: teacherSystemPrompt,
    user: dailyLessonPrompt({
      words: words.map((word) => word.text),
      errorTypes: errors.map((error) => error.errorType),
      date,
    }),
    schema: lessonJsonSchema,
  });

  if (!generated.success) return generated;

  const lesson = await prisma.dailyLesson.create({
    data: {
      userId,
      date,
      title: generated.data.title,
      segments: {
        create: buildLessonSegments(generated.data).map((segment) => ({
          ...segment,
          content: segment.content as Prisma.InputJsonValue,
        })),
      },
    },
    include: { segments: { orderBy: { position: "asc" } } },
  });

  return ok(lesson);
}

export async function completeLessonSegment(userId: string, segmentId: string) {
  const segment = await prisma.lessonSegment.findFirst({
    where: { id: segmentId, lesson: { userId } },
  });
  if (!segment) return fail("SEGMENT_NOT_FOUND", "Lesson segment was not found.");

  return ok(await prisma.lessonSegment.update({
    where: { id: segmentId },
    data: { completedAt: new Date() },
  }));
}
```

Create `src/app/api/lessons/today/route.ts`:

```ts
import { NextResponse } from "next/server";
import { getOrCreateTodayLesson } from "@/features/lessons/service";
import { getCurrentUser } from "@/lib/auth/current-user";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ success: false }, { status: 401 });

  const result = await getOrCreateTodayLesson(user.id);
  return NextResponse.json(result, { status: result.success ? 200 : 400 });
}
```

Create `src/app/api/lessons/segments/[segmentId]/complete/route.ts`:

```ts
import { NextResponse } from "next/server";
import { completeLessonSegment } from "@/features/lessons/service";
import { getCurrentUser } from "@/lib/auth/current-user";

export async function POST(_request: Request, context: { params: Promise<{ segmentId: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ success: false }, { status: 401 });

  const { segmentId } = await context.params;
  const result = await completeLessonSegment(user.id, segmentId);
  return NextResponse.json(result, { status: result.success ? 200 : 404 });
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- tests/lessons/service.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/lessons src/app/api/lessons tests/lessons
git commit -m "feat: add daily lesson service"
```

---

### Task 9: Today Page

**Files:**
- Create: `src/app/(app)/today/page.tsx`
- Test: `tests/lessons/today-page.test.tsx`

- [ ] **Step 1: Write the failing Today page test**

Create `tests/lessons/today-page.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import TodayPage from "@/app/(app)/today/page";

describe("Today page", () => {
  it("shows the four-part daily lesson structure", async () => {
    render(await TodayPage());

    expect(screen.getByRole("heading", { name: "Today" })).toBeInTheDocument();
    expect(screen.getByText("Vocabulary")).toBeInTheDocument();
    expect(screen.getByText("Grammar")).toBeInTheDocument();
    expect(screen.getByText("Speaking")).toBeInTheDocument();
    expect(screen.getByText("Mini test")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- tests/lessons/today-page.test.tsx`

Expected: FAIL because the Today page does not exist.

- [ ] **Step 3: Implement the initial Today page**

Create `src/app/(app)/today/page.tsx`:

```tsx
import { Clock, Sparkles } from "lucide-react";

const segments = [
  { title: "Vocabulary", minutes: 5, description: "Review words from Maimemo or your imported list." },
  { title: "Grammar", minutes: 5, description: "Learn one beginner grammar point with simple examples." },
  { title: "Speaking", minutes: 5, description: "Reply to a real-life prompt and get corrections." },
  { title: "Mini test", minutes: 5, description: "Check vocabulary, grammar, and one sentence answer." },
];

export default async function TodayPage() {
  return (
    <main className="space-y-5">
      <section className="rounded-md bg-emerald-700 px-5 py-6 text-white">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          20-minute lesson
        </div>
        <h1 className="mt-3 text-3xl font-semibold">Today</h1>
        <p className="mt-2 text-sm text-emerald-50">Vocabulary, grammar, speaking, and a short test in one flow.</p>
      </section>

      <section className="space-y-3">
        {segments.map((segment, index) => (
          <article key={segment.title} className="rounded-md border border-slate-200 bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase text-emerald-700">Part {index + 1}</p>
                <h2 className="mt-1 text-lg font-semibold text-slate-950">{segment.title}</h2>
                <p className="mt-1 text-sm text-slate-600">{segment.description}</p>
              </div>
              <div className="flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {segment.minutes} min
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- tests/lessons/today-page.test.tsx`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add "src/app/(app)/today/page.tsx" tests/lessons/today-page.test.tsx
git commit -m "feat: add daily lesson page"
```

---

### Task 10: Words, Maimemo Read-Only Sync, And Manual Import

**Files:**
- Create: `src/features/words/service.ts`
- Create: `src/features/maimemo/service.ts`
- Create: `src/app/api/words/import/route.ts`
- Create: `src/app/api/maimemo/sync/route.ts`
- Test: `tests/words/import.test.ts`
- Test: `tests/maimemo/service.test.ts`

- [ ] **Step 1: Write failing word import and Maimemo fallback tests**

Create `tests/words/import.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { parseWordList } from "@/features/words/service";

describe("manual word import", () => {
  it("parses newline and comma separated words into unique lowercase entries", () => {
    expect(parseWordList("Book, apple\nbook\n train ")).toEqual(["book", "apple", "train"]);
  });
});
```

Create `tests/maimemo/service.test.ts`:

```ts
import { describe, expect, it, vi } from "vitest";
import { fetchMaimemoWords } from "@/features/maimemo/service";

describe("Maimemo sync", () => {
  it("returns a recoverable failure when the remote request fails", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("Unauthorized", { status: 401 })));

    const result = await fetchMaimemoWords("bad-token");

    expect(result).toEqual({
      success: false,
      error: {
        code: "MAIMEMO_SYNC_FAILED",
        message: "Maimemo sync failed. You can import words manually.",
      },
    });
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- tests/words/import.test.ts tests/maimemo/service.test.ts`

Expected: FAIL because word and Maimemo services do not exist.

- [ ] **Step 3: Implement word import and Maimemo service**

Create `src/features/words/service.ts`:

```ts
import { prisma } from "@/lib/db";
import { ok } from "@/lib/result";

export function parseWordList(raw: string): string[] {
  return Array.from(new Set(
    raw
      .split(/[,\n\r\t]+/)
      .map((word) => word.trim().toLowerCase())
      .filter(Boolean),
  ));
}

export async function importWords(userId: string, raw: string, source: "MANUAL" | "MAIMEMO" = "MANUAL") {
  const words = parseWordList(raw);

  await Promise.all(words.map((text) =>
    prisma.word.upsert({
      where: { userId_text: { userId, text } },
      create: { userId, text, source },
      update: { source },
    }),
  ));

  return ok({ count: words.length });
}
```

Create `src/features/maimemo/service.ts`:

```ts
import { fail, ok } from "@/lib/result";

type MaimemoWord = {
  word: string;
};

export async function fetchMaimemoWords(token: string) {
  const response = await fetch("https://api.maimemo.com/api/v1/vocabulary", {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    return fail("MAIMEMO_SYNC_FAILED", "Maimemo sync failed. You can import words manually.");
  }

  const payload = await response.json();
  const words = Array.isArray(payload?.words)
    ? payload.words.map((item: MaimemoWord) => item.word).filter(Boolean)
    : [];

  return ok({ words });
}
```

Create `src/app/api/words/import/route.ts`:

```ts
import { NextResponse } from "next/server";
import { importWords } from "@/features/words/service";
import { getCurrentUser } from "@/lib/auth/current-user";
import { readRequestBody } from "@/lib/http/body";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ success: false }, { status: 401 });

  const body = await readRequestBody(request);
  const result = await importWords(user.id, String(body.words ?? ""));
  return NextResponse.json(result);
}
```

Create `src/app/api/maimemo/sync/route.ts`:

```ts
import { NextResponse } from "next/server";
import { fetchMaimemoWords } from "@/features/maimemo/service";
import { importWords } from "@/features/words/service";
import { getCurrentUser } from "@/lib/auth/current-user";
import { readRequestBody } from "@/lib/http/body";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ success: false }, { status: 401 });

  const body = await readRequestBody(request);
  const fetched = await fetchMaimemoWords(String(body.token ?? ""));
  if (!fetched.success) return NextResponse.json(fetched, { status: 400 });

  const imported = await importWords(user.id, fetched.data.words.join("\n"), "MAIMEMO");
  return NextResponse.json(imported);
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- tests/words/import.test.ts tests/maimemo/service.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/words src/features/maimemo src/app/api/words src/app/api/maimemo tests/words tests/maimemo
git commit -m "feat: add vocabulary import and maimemo sync"
```

---

### Task 11: Vocabulary Cards

**Files:**
- Create: `src/features/cards/service.ts`
- Create: `src/app/api/cards/generate/route.ts`
- Create: `src/app/(app)/cards/page.tsx`
- Test: `tests/cards/service.test.ts`
- Test: `tests/cards/cards-page.test.tsx`

- [ ] **Step 1: Write failing card tests**

Create `tests/cards/service.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { normalizeCardBatchSize } from "@/features/cards/service";

describe("card generation", () => {
  it("limits generated card batches to 50", () => {
    expect(normalizeCardBatchSize(200)).toBe(50);
    expect(normalizeCardBatchSize(0)).toBe(1);
    expect(normalizeCardBatchSize(20)).toBe(20);
  });
});
```

Create `tests/cards/cards-page.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import CardsPage from "@/app/(app)/cards/page";

describe("Cards page", () => {
  it("renders card generation and review controls", () => {
    render(<CardsPage />);
    expect(screen.getByRole("heading", { name: "Cards" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Generate 50 cards" })).toBeInTheDocument();
    expect(screen.getByText("Known")).toBeInTheDocument();
    expect(screen.getByText("Unsure")).toBeInTheDocument();
    expect(screen.getByText("Unknown")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- tests/cards/service.test.ts tests/cards/cards-page.test.tsx`

Expected: FAIL because card service and page do not exist.

- [ ] **Step 3: Implement cards service, route, and page**

Create `src/features/cards/service.ts`:

```ts
import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { requestJsonFromAi } from "@/features/ai/client";
import { getAiProviderSettings } from "@/features/ai/settings";
import { teacherSystemPrompt } from "@/features/ai/prompts";
import { prisma } from "@/lib/db";
import { ok } from "@/lib/result";

const cardsSchema = z.object({
  cards: z.array(z.object({
    word: z.string(),
    meaning: z.string(),
    example: z.string(),
    usageNote: z.string(),
    difficulty: z.number().int().min(1).max(5),
  })).min(1).max(50),
});

export function normalizeCardBatchSize(size: number): number {
  return Math.min(50, Math.max(1, Math.floor(size)));
}

export async function generateCardsForUser(userId: string, requestedSize = 50) {
  const take = normalizeCardBatchSize(requestedSize);
  const words = await prisma.word.findMany({ where: { userId }, take, orderBy: { updatedAt: "desc" } });
  const provider = await getAiProviderSettings();
  if (!provider.success) return provider;

  const generated = await requestJsonFromAi({
    provider: provider.data,
    system: teacherSystemPrompt,
    user: [
      "Create vocabulary review cards for these words.",
      "Each card needs word, Chinese meaning, English example, usage note, and difficulty 1-5.",
      words.map((word) => word.text).join(", "),
    ].join("\n"),
    schema: cardsSchema,
  });
  if (!generated.success) return generated;

  const created = await prisma.reviewCard.createMany({
    data: generated.data.cards.map((card) => ({
      userId,
      word: card.word,
      meaning: card.meaning,
      example: card.example,
      usageNote: card.usageNote,
      difficulty: card.difficulty,
    })) satisfies Prisma.ReviewCardCreateManyInput[],
  });

  return ok({ count: created.count });
}
```

Create `src/app/api/cards/generate/route.ts`:

```ts
import { NextResponse } from "next/server";
import { generateCardsForUser } from "@/features/cards/service";
import { getCurrentUser } from "@/lib/auth/current-user";
import { readRequestBody } from "@/lib/http/body";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ success: false }, { status: 401 });

  const body = await readRequestBody(request);
  const result = await generateCardsForUser(user.id, Number(body.size ?? 50));
  return NextResponse.json(result, { status: result.success ? 200 : 400 });
}
```

Create `src/app/(app)/cards/page.tsx`:

```tsx
export default function CardsPage() {
  return (
    <main className="space-y-5">
      <section>
        <h1 className="text-3xl font-semibold text-slate-950">Cards</h1>
        <p className="mt-2 text-sm text-slate-600">Generate review cards from your current word list.</p>
      </section>

      <form action="/api/cards/generate" method="post" className="rounded-md border border-slate-200 bg-white p-4">
        <input type="hidden" name="size" value="50" />
        <button type="submit" className="w-full rounded-md bg-emerald-700 px-4 py-3 font-medium text-white">
          Generate 50 cards
        </button>
      </form>

      <section className="grid grid-cols-3 gap-2 text-center text-sm font-medium">
        <div className="rounded-md bg-white p-3 text-emerald-700">Known</div>
        <div className="rounded-md bg-white p-3 text-amber-700">Unsure</div>
        <div className="rounded-md bg-white p-3 text-rose-700">Unknown</div>
      </section>
    </main>
  );
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- tests/cards/service.test.ts tests/cards/cards-page.test.tsx`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/cards src/app/api/cards "src/app/(app)/cards/page.tsx" tests/cards
git commit -m "feat: add vocabulary card generation"
```

---

### Task 12: Chat Correction And Error Records

**Files:**
- Create: `src/features/chat/service.ts`
- Create: `src/app/api/chat/route.ts`
- Create: `src/app/(app)/chat/page.tsx`
- Test: `tests/chat/service.test.ts`
- Test: `tests/chat/chat-page.test.tsx`

- [ ] **Step 1: Write failing chat tests**

Create `tests/chat/service.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { mapCorrectionToErrorRecords } from "@/features/chat/service";

describe("chat corrections", () => {
  it("maps AI correction errors into persistable records", () => {
    const records = mapCorrectionToErrorRecords("user-1", "chat", {
      reply: "I am happy too.",
      correctedText: "I am happy today.",
      explanationZh: "需要 be 动词 am。",
      errors: [
        {
          originalText: "I happy today.",
          correctedText: "I am happy today.",
          errorType: "be verb",
          explanation: "Add am after I.",
        },
      ],
    });

    expect(records).toEqual([
      {
        userId: "user-1",
        source: "chat",
        originalText: "I happy today.",
        correctedText: "I am happy today.",
        errorType: "be verb",
        explanation: "Add am after I.",
      },
    ]);
  });
});
```

Create `tests/chat/chat-page.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ChatPage from "@/app/(app)/chat/page";

describe("Chat page", () => {
  it("renders a real-life chat practice form and pronunciation entry", () => {
    render(<ChatPage />);
    expect(screen.getByRole("heading", { name: "Chat" })).toBeInTheDocument();
    expect(screen.getByLabelText("Your English message")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Pronunciation helper" })).toHaveAttribute("href", "/chat#pronunciation");
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- tests/chat/service.test.ts tests/chat/chat-page.test.tsx`

Expected: FAIL because chat modules do not exist.

- [ ] **Step 3: Implement chat correction service, route, and page**

Create `src/features/chat/service.ts`:

```ts
import { correctionJsonSchema } from "@/features/ai/schemas";
import { requestJsonFromAi } from "@/features/ai/client";
import { chatCorrectionPrompt, teacherSystemPrompt } from "@/features/ai/prompts";
import { getAiProviderSettings } from "@/features/ai/settings";
import { prisma } from "@/lib/db";
import { ok } from "@/lib/result";

type Correction = typeof correctionJsonSchema._output;

export function mapCorrectionToErrorRecords(userId: string, source: string, correction: Correction) {
  return correction.errors.map((error) => ({
    userId,
    source,
    originalText: error.originalText,
    correctedText: error.correctedText,
    errorType: error.errorType,
    explanation: error.explanation,
  }));
}

export async function sendChatMessage(userId: string, content: string) {
  await prisma.chatMessage.create({ data: { userId, role: "user", content } });

  const provider = await getAiProviderSettings();
  if (!provider.success) return provider;

  const correction = await requestJsonFromAi({
    provider: provider.data,
    system: teacherSystemPrompt,
    user: chatCorrectionPrompt(content),
    schema: correctionJsonSchema,
  });
  if (!correction.success) return correction;

  await prisma.chatMessage.create({
    data: {
      userId,
      role: "assistant",
      content: correction.data.reply,
      metadata: correction.data,
    },
  });

  const errorRecords = mapCorrectionToErrorRecords(userId, "chat", correction.data);
  if (errorRecords.length > 0) {
    await prisma.errorRecord.createMany({ data: errorRecords });
  }

  return ok(correction.data);
}
```

Create `src/app/api/chat/route.ts`:

```ts
import { NextResponse } from "next/server";
import { sendChatMessage } from "@/features/chat/service";
import { getCurrentUser } from "@/lib/auth/current-user";
import { readRequestBody } from "@/lib/http/body";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ success: false }, { status: 401 });

  const body = await readRequestBody(request);
  const result = await sendChatMessage(user.id, String(body.message ?? ""));
  return NextResponse.json(result, { status: result.success ? 200 : 400 });
}
```

Create `src/app/(app)/chat/page.tsx`:

```tsx
import Link from "next/link";

export default function ChatPage() {
  return (
    <main className="space-y-5">
      <section>
        <h1 className="text-3xl font-semibold text-slate-950">Chat</h1>
        <p className="mt-2 text-sm text-slate-600">Practice like real life. Corrections go into your error notebook.</p>
      </section>

      <form action="/api/chat" method="post" className="space-y-3 rounded-md border border-slate-200 bg-white p-4">
        <label className="block text-sm font-medium text-slate-800">
          Your English message
          <textarea name="message" rows={5} className="mt-2 w-full rounded-md border border-slate-300 px-3 py-3" />
        </label>
        <button type="submit" className="w-full rounded-md bg-emerald-700 px-4 py-3 font-medium text-white">
          Send
        </button>
      </form>

      <section id="pronunciation" className="rounded-md border border-slate-200 bg-white p-4">
        <Link href="/chat#pronunciation" className="text-sm font-semibold text-emerald-700">
          Pronunciation helper
        </Link>
        <p className="mt-2 text-sm text-slate-600">Paste a sentence to get phonetic forms, stress, and linking advice.</p>
      </section>
    </main>
  );
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- tests/chat/service.test.ts tests/chat/chat-page.test.tsx`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/chat src/app/api/chat "src/app/(app)/chat/page.tsx" tests/chat
git commit -m "feat: add chat correction flow"
```

---

### Task 13: Pronunciation Analysis

**Files:**
- Create: `src/features/pronunciation/service.ts`
- Create: `src/app/api/pronunciation/route.ts`
- Test: `tests/pronunciation/service.test.ts`

- [ ] **Step 1: Write the failing pronunciation test**

Create `tests/pronunciation/service.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { pronunciationPrompt } from "@/features/pronunciation/service";

describe("pronunciation prompt", () => {
  it("asks for phonetics, stress, linking, and natural advice", () => {
    const prompt = pronunciationPrompt("What do you want to eat?");

    expect(prompt).toContain("phonetic");
    expect(prompt).toContain("stress");
    expect(prompt).toContain("linking");
    expect(prompt).toContain("What do you want to eat?");
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- tests/pronunciation/service.test.ts`

Expected: FAIL because pronunciation service does not exist.

- [ ] **Step 3: Implement pronunciation service and route**

Create `src/features/pronunciation/service.ts`:

```ts
import { z } from "zod";
import { requestJsonFromAi } from "@/features/ai/client";
import { getAiProviderSettings } from "@/features/ai/settings";
import { teacherSystemPrompt } from "@/features/ai/prompts";

export const pronunciationSchema = z.object({
  words: z.array(z.object({
    word: z.string(),
    phonetic: z.string(),
  })),
  stress: z.string(),
  linking: z.array(z.string()),
  naturalTipZh: z.string(),
});

export function pronunciationPrompt(sentence: string) {
  return [
    "Analyze this English sentence for pronunciation.",
    "Return word-level phonetic forms, stress guidance, linking or weak forms, and one natural tip in Chinese.",
    `Sentence: ${sentence}`,
  ].join("\n");
}

export async function analyzePronunciation(sentence: string) {
  const provider = await getAiProviderSettings();
  if (!provider.success) return provider;

  return requestJsonFromAi({
    provider: provider.data,
    system: teacherSystemPrompt,
    user: pronunciationPrompt(sentence),
    schema: pronunciationSchema,
  });
}
```

Create `src/app/api/pronunciation/route.ts`:

```ts
import { NextResponse } from "next/server";
import { analyzePronunciation } from "@/features/pronunciation/service";
import { getCurrentUser } from "@/lib/auth/current-user";
import { readRequestBody } from "@/lib/http/body";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ success: false }, { status: 401 });

  const body = await readRequestBody(request);
  const result = await analyzePronunciation(String(body.sentence ?? ""));
  return NextResponse.json(result, { status: result.success ? 200 : 400 });
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- tests/pronunciation/service.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/pronunciation src/app/api/pronunciation tests/pronunciation
git commit -m "feat: add pronunciation analysis"
```

---

### Task 14: Error Notebook And Weekly Test

**Files:**
- Create: `src/features/errors/service.ts`
- Create: `src/features/weekly-test/service.ts`
- Create: `src/app/api/weekly-test/route.ts`
- Create: `src/app/(app)/errors/page.tsx`
- Test: `tests/errors/service.test.ts`
- Test: `tests/errors/errors-page.test.tsx`

- [ ] **Step 1: Write failing error summary tests**

Create `tests/errors/service.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { summarizeErrorTypes, weekStartKey } from "@/features/errors/service";

describe("error notebook", () => {
  it("summarizes repeated error types", () => {
    expect(summarizeErrorTypes([
      { errorType: "tense" },
      { errorType: "article" },
      { errorType: "tense" },
    ])).toEqual([
      { errorType: "tense", count: 2 },
      { errorType: "article", count: 1 },
    ]);
  });

  it("uses Monday as week start", () => {
    expect(weekStartKey(new Date("2026-05-06T12:00:00.000Z"))).toBe("2026-05-04");
  });
});
```

Create `tests/errors/errors-page.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ErrorsPage from "@/app/(app)/errors/page";

describe("Errors page", () => {
  it("renders error notebook and weekly test actions", () => {
    render(<ErrorsPage />);
    expect(screen.getByRole("heading", { name: "Errors" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Generate weekly test" })).toBeInTheDocument();
    expect(screen.getByText("Repeated mistakes")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- tests/errors/service.test.ts tests/errors/errors-page.test.tsx`

Expected: FAIL because error services and page do not exist.

- [ ] **Step 3: Implement error summary, weekly test service, route, and page**

Create `src/features/errors/service.ts`:

```ts
import { prisma } from "@/lib/db";

export function summarizeErrorTypes(records: Array<{ errorType: string }>) {
  const counts = new Map<string, number>();
  for (const record of records) {
    counts.set(record.errorType, (counts.get(record.errorType) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .map(([errorType, count]) => ({ errorType, count }))
    .sort((a, b) => b.count - a.count);
}

export function weekStartKey(date = new Date()): string {
  const day = date.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  const monday = new Date(date);
  monday.setUTCDate(date.getUTCDate() + diff);
  return monday.toISOString().slice(0, 10);
}

export async function getRecentErrorSummary(userId: string) {
  const records = await prisma.errorRecord.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: { errorType: true },
  });

  return summarizeErrorTypes(records);
}
```

Create `src/features/weekly-test/service.ts`:

```ts
import { z } from "zod";
import { requestJsonFromAi } from "@/features/ai/client";
import { getAiProviderSettings } from "@/features/ai/settings";
import { teacherSystemPrompt } from "@/features/ai/prompts";
import { weekStartKey } from "@/features/errors/service";
import { prisma } from "@/lib/db";
import { ok } from "@/lib/result";

const weeklyTestSchema = z.object({
  title: z.string(),
  questions: z.array(z.object({
    type: z.string(),
    question: z.string(),
    answer: z.string(),
  })).min(3),
});

export async function generateWeeklyTest(userId: string) {
  const weekStartDate = weekStartKey();
  const existing = await prisma.weeklyTest.findUnique({ where: { userId_weekStartDate: { userId, weekStartDate } } });
  if (existing) return ok(existing);

  const provider = await getAiProviderSettings();
  if (!provider.success) return provider;

  const errors = await prisma.errorRecord.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 20 });
  const generated = await requestJsonFromAi({
    provider: provider.data,
    system: teacherSystemPrompt,
    user: [
      "Create a weekly English quiz from these repeated learner errors.",
      "Include vocabulary, grammar correction, and sentence production questions.",
      JSON.stringify(errors.map((error) => ({
        originalText: error.originalText,
        correctedText: error.correctedText,
        errorType: error.errorType,
      }))),
    ].join("\n"),
    schema: weeklyTestSchema,
  });
  if (!generated.success) return generated;

  const saved = await prisma.weeklyTest.create({
    data: { userId, weekStartDate, content: generated.data },
  });

  return ok(saved);
}
```

Create `src/app/api/weekly-test/route.ts`:

```ts
import { NextResponse } from "next/server";
import { generateWeeklyTest } from "@/features/weekly-test/service";
import { getCurrentUser } from "@/lib/auth/current-user";

export async function POST() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ success: false }, { status: 401 });

  const result = await generateWeeklyTest(user.id);
  return NextResponse.json(result, { status: result.success ? 200 : 400 });
}
```

Create `src/app/(app)/errors/page.tsx`:

```tsx
export default function ErrorsPage() {
  return (
    <main className="space-y-5">
      <section>
        <h1 className="text-3xl font-semibold text-slate-950">Errors</h1>
        <p className="mt-2 text-sm text-slate-600">Track repeated mistakes and turn them into weekly tests.</p>
      </section>

      <section className="rounded-md border border-slate-200 bg-white p-4">
        <h2 className="text-lg font-semibold text-slate-950">Repeated mistakes</h2>
        <p className="mt-2 text-sm text-slate-600">Corrections from chat and speaking practice appear here.</p>
      </section>

      <form action="/api/weekly-test" method="post">
        <button type="submit" className="w-full rounded-md bg-emerald-700 px-4 py-3 font-medium text-white">
          Generate weekly test
        </button>
      </form>
    </main>
  );
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- tests/errors/service.test.ts tests/errors/errors-page.test.tsx`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/errors src/features/weekly-test src/app/api/weekly-test "src/app/(app)/errors/page.tsx" tests/errors
git commit -m "feat: add error notebook and weekly test"
```

---

### Task 15: Settings Page

**Files:**
- Create: `src/app/(app)/settings/page.tsx`
- Test: `tests/settings/settings-page.test.tsx`

- [ ] **Step 1: Write the failing settings page test**

Create `tests/settings/settings-page.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import SettingsPage from "@/app/(app)/settings/page";

describe("Settings page", () => {
  it("renders AI, Maimemo, and manual import settings", () => {
    render(<SettingsPage />);

    expect(screen.getByRole("heading", { name: "Settings" })).toBeInTheDocument();
    expect(screen.getByLabelText("API base URL")).toBeInTheDocument();
    expect(screen.getByLabelText("Model")).toBeInTheDocument();
    expect(screen.getByLabelText("API key")).toBeInTheDocument();
    expect(screen.getByLabelText("Maimemo token")).toBeInTheDocument();
    expect(screen.getByLabelText("Manual word list")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- tests/settings/settings-page.test.tsx`

Expected: FAIL because Settings page does not exist.

- [ ] **Step 3: Implement Settings page**

Create `src/app/(app)/settings/page.tsx`:

```tsx
export default function SettingsPage() {
  return (
    <main className="space-y-5">
      <section>
        <h1 className="text-3xl font-semibold text-slate-950">Settings</h1>
        <p className="mt-2 text-sm text-slate-600">Configure AI, Maimemo sync, and manual vocabulary import.</p>
      </section>

      <form action="/api/settings/ai" method="post" className="space-y-3 rounded-md border border-slate-200 bg-white p-4">
        <h2 className="text-lg font-semibold text-slate-950">AI provider</h2>
        <label className="block text-sm font-medium text-slate-800">
          API base URL
          <input name="baseUrl" type="url" className="mt-2 w-full rounded-md border border-slate-300 px-3 py-3" />
        </label>
        <label className="block text-sm font-medium text-slate-800">
          Model
          <input name="model" type="text" className="mt-2 w-full rounded-md border border-slate-300 px-3 py-3" />
        </label>
        <label className="block text-sm font-medium text-slate-800">
          API key
          <input name="apiKey" type="password" className="mt-2 w-full rounded-md border border-slate-300 px-3 py-3" />
        </label>
        <input type="hidden" name="label" value="OpenAI compatible" />
        <button type="submit" className="w-full rounded-md bg-emerald-700 px-4 py-3 font-medium text-white">Save AI settings</button>
      </form>

      <form action="/api/maimemo/sync" method="post" className="space-y-3 rounded-md border border-slate-200 bg-white p-4">
        <h2 className="text-lg font-semibold text-slate-950">Maimemo</h2>
        <label className="block text-sm font-medium text-slate-800">
          Maimemo token
          <input name="token" type="password" className="mt-2 w-full rounded-md border border-slate-300 px-3 py-3" />
        </label>
        <button type="submit" className="w-full rounded-md border border-emerald-700 px-4 py-3 font-medium text-emerald-700">Sync words</button>
      </form>

      <form action="/api/words/import" method="post" className="space-y-3 rounded-md border border-slate-200 bg-white p-4">
        <h2 className="text-lg font-semibold text-slate-950">Manual import</h2>
        <label className="block text-sm font-medium text-slate-800">
          Manual word list
          <textarea name="words" rows={6} className="mt-2 w-full rounded-md border border-slate-300 px-3 py-3" />
        </label>
        <button type="submit" className="w-full rounded-md border border-slate-300 px-4 py-3 font-medium text-slate-800">Import words</button>
      </form>
    </main>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- tests/settings/settings-page.test.tsx`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add "src/app/(app)/settings/page.tsx" tests/settings/settings-page.test.tsx
git commit -m "feat: add settings page"
```

---

### Task 16: End-To-End Verification And Local Run

**Files:**
- Modify: `README.md`
- Modify: `package.json`
- Test: all tests and build.

- [ ] **Step 1: Write the README with exact local setup commands**

Create `README.md`:

```md
# Daily English PWA

Mobile-first English learning PWA with AI-generated daily lessons, chat correction, vocabulary cards, pronunciation guidance, Maimemo read-only import, and weekly error review.

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create local environment:

```bash
cp .env.example .env
```

3. Start PostgreSQL:

```bash
docker compose up -d db test-db
```

4. Generate Prisma client and migrate:

```bash
npx prisma generate
npx prisma migrate dev --name init
```

5. Run tests:

```bash
npm test
```

6. Start the app:

```bash
npm run dev
```

Open `http://localhost:3000` on the computer, or use the computer's local network IP from a phone on the same Wi-Fi.
```

- [ ] **Step 2: Run database migration**

Run:

```bash
docker compose up -d db test-db
npx prisma migrate dev --name init
```

Expected: migration completes and Prisma Client is generated.

- [ ] **Step 3: Run the full test suite**

Run: `npm test`

Expected: PASS for all tests.

- [ ] **Step 4: Run lint and build**

Run:

```bash
npm run lint
npm run build
```

Expected: both commands complete without errors.

- [ ] **Step 5: Start the dev server**

Run: `npm run dev`

Expected: the app starts at `http://localhost:3000`.

- [ ] **Step 6: Manual mobile verification**

Open `http://localhost:3000` in a mobile viewport or phone browser and verify:

- Login and register pages fit the screen.
- Bottom navigation shows Today, Chat, Cards, Errors, Settings.
- Today page shows four lesson sections.
- Settings page exposes AI, Maimemo, and manual import forms.
- Chat, Cards, and Errors pages have their primary actions visible without horizontal scrolling.

- [ ] **Step 7: Commit**

```bash
git add README.md package.json package-lock.json prisma/migrations
git commit -m "docs: add local run instructions"
```

---

## Self-Review

- Spec coverage: The plan covers PWA shell, multi-user credentials, server-side AI settings, AI JSON validation, daily lesson generation, vocabulary cards, chat correction, pronunciation, Maimemo read-only sync, error tracking, weekly test generation, and local-to-cloud-friendly setup.
- Placeholder scan: No task uses open-ended implementation instructions. Each behavior has a concrete test, expected failure, implementation target, verification command, and commit command.
- Type consistency: The Prisma models, service names, route paths, test imports, and page paths use consistent names across tasks.
