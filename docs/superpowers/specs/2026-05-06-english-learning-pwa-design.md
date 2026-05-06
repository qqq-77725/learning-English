# English Learning PWA Design

## Goal

Build a mobile-first English learning PWA that gives each user a daily 20-minute lesson, AI conversation practice, pronunciation guidance, vocabulary cards, error tracking, and weekly review. The first version uses a real configurable AI API through the backend and keeps the architecture ready for cloud deployment.

## Confirmed Scope

- Platform: mobile web PWA.
- Stack: Next.js full-stack app with PostgreSQL.
- Auth: multi-user email and password login.
- AI: server-side configurable OpenAI-compatible API settings.
- Daily lesson: fixed four-part flow to start, with later adaptive weighting from error history.
- Maimemo: read-only vocabulary source in the first version.
- Deployment path: local development first, cloud-friendly project structure.

## Product Shape

The app opens to the daily lesson, not a marketing page. The primary navigation has five areas:

- Today: daily 20-minute lesson.
- Chat: real-life English conversation practice.
- Cards: generated vocabulary review cards.
- Errors: repeated mistake tracking and weekly tests.
- Settings: account, AI provider, Maimemo connection, and import options.

The interface should be quiet, practical, and mobile-first. The user should be able to start today's lesson in one tap, finish each segment quickly, and see progress without needing to understand the system internals.

## Daily Lesson

Each day has one generated lesson with four fixed segments:

- Vocabulary, about 5 minutes.
- Grammar, about 5 minutes.
- Speaking, about 5 minutes.
- Mini test, about 5 minutes.

The backend creates the lesson if none exists for the current user and date. Generation uses the user's synced words, review status, recent mistakes, and a beginner-friendly teaching style.

The first version uses this fixed structure. Later versions can adjust the time and content emphasis based on repeated errors, for example giving more grammar practice to a user who repeatedly misses tense or article usage.

## Vocabulary Segment

The vocabulary segment selects words from synced Maimemo data or a manual word list fallback. For each selected word, AI generates:

- Chinese meaning.
- Beginner-friendly English explanation.
- Example sentence.
- Common usage or collocation.
- A short practice prompt.

The system records whether the user marks the word as known, unsure, or unknown.

## Grammar Segment

The grammar segment explains one small grammar point in the simplest possible way, as if teaching a beginner. Each grammar item includes:

- A plain Chinese explanation.
- Three to five simple English examples.
- Common mistakes.
- A short exercise.

Grammar topics are chosen from user errors when enough data exists. Before that, topics follow a simple beginner sequence.

## Speaking And Chat

The speaking segment gives a real-life situation and asks the user to reply in English. The AI response should feel like a real conversation while also correcting mistakes.

Free chat is available as a separate practice mode. The AI should:

- Reply naturally in English.
- Correct the user's English.
- Explain corrections briefly in Chinese.
- Extract reusable error records.

Errors are categorized, for example tense, article, preposition, word order, word choice, spelling, plural form, or sentence completeness.

## Pronunciation Tool

Users can paste an English sentence and receive:

- Word-level phonetic forms.
- Stress guidance.
- Linking, weak form, and rhythm suggestions.
- A short natural pronunciation tip.

The first version uses AI-generated analysis. A local pronunciation dictionary is out of scope for the first version.

## Vocabulary Cards

The Cards area can generate review cards for new words, including batches of up to 50 cards. Each card contains:

- Word or phrase.
- Chinese definition.
- Example sentence.
- Usage note or collocation.
- Difficulty status.
- Review state.

The first review interaction is simple: known, unsure, or unknown. A more advanced spaced repetition algorithm can be added later.

## Errors And Weekly Test

Every correction from lessons and chat can create an error record. Each record stores:

- Original user text.
- Corrected text.
- Error type.
- Short explanation.
- Source area, such as lesson speaking or free chat.
- Timestamp.

The Errors page summarizes repeated mistakes by type and shows examples. The weekly test uses recent high-frequency errors to generate a short quiz with vocabulary, grammar correction, and sentence production questions.

## Maimemo Integration

Maimemo is treated as an optional read-only vocabulary source in the first version. Users can add connection information in Settings. The backend attempts to sync words into the local database.

If sync fails, the app should show a clear reason and let the user continue with manual import. Maimemo availability must not block daily lesson generation.

Writing words back to Maimemo is out of scope for the first version, but the integration boundary should keep that option possible later.

## AI Provider Design

All AI requests go through a server-side service. The browser never sees the API key.

Settings should support:

- API base URL.
- Model name.
- API key.
- Optional provider label.

The API should follow an OpenAI-compatible request shape where possible. Each AI feature requests structured JSON. The backend validates the result before saving it. If the AI response is invalid, the user sees a recoverable error and can retry.

## Data Model

The first version needs these conceptual entities:

- User: account identity and password credentials.
- AiProviderSetting: encrypted or server-protected AI configuration.
- MaimemoConnection: user-specific Maimemo read-only connection metadata.
- Word: imported or manually added vocabulary.
- ReviewCard: generated card content and review state.
- DailyLesson: one lesson per user per date.
- LessonSegment: vocabulary, grammar, speaking, or mini-test content and completion state.
- ChatMessage: user and assistant conversation messages.
- ErrorRecord: extracted correction data and error category.
- WeeklyTest: generated weekly quiz and score summary.

User data must be isolated by user ID.

## Error Handling

The app should handle these failures without losing user work:

- AI provider not configured.
- AI provider request fails.
- AI returns invalid JSON.
- Maimemo sync fails.
- User tries to generate a duplicate daily lesson.
- Network interruption while saving progress.

For user-facing copy, explanations should be short and practical. The interface should offer retry or manual fallback where possible.

## Testing Strategy

The first version should prioritize tests for:

- Authentication and user data isolation.
- Daily lesson creation, uniqueness by user and date, and segment progress.
- AI JSON validation and recoverable failure handling.
- Vocabulary card generation from imported words.
- Error record creation from chat or speaking correction.
- Maimemo sync failure not blocking the lesson flow.

Mobile layout should be checked manually or with browser automation before considering the MVP usable.

## Out Of Scope For Version One

- Native iOS or Android app.
- WeChat mini program packaging.
- Writing new words back to Maimemo.
- Advanced spaced repetition scheduling.
- Speech recognition or audio recording.
- Payment, quotas, and public product admin.
- Password recovery and email verification.

## Implementation Defaults

The implementation plan should use these defaults unless a later user decision changes them:

- Database access: Prisma.
- Local database: Docker Compose PostgreSQL.
- Authentication: Auth.js credentials flow or a minimal equivalent if Auth.js adds avoidable complexity.
- AI settings: one server-side global provider configuration managed through Settings in version one.
- Maimemo settings: per-user read-only connection settings.
