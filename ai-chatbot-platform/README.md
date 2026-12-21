# Neural Studio — Multi-user AI chatbot platform starter

A React + TypeScript + Vite frontend with Firebase Authentication, Cloud Firestore, Firebase callable Cloud Functions, and OpenAI / Anthropic provider adapters.

## Included

- Email/password registration and login
- Google sign-in
- Authenticated dashboard
- User-owned bot creation and listing
- Provider/model selection in the bot builder
- Per-bot conversations and saved messages
- Callable Cloud Function that verifies Firebase Authentication
- Server-side provider adapters for OpenAI and Anthropic
- Firestore ownership rules
- Responsive dashboard styling

## Requirements

- Node.js 20+
- A Firebase project with Blaze billing enabled for deployed Cloud Functions
- Firebase CLI
- API credentials for whichever LLM providers you enable

## 1. Install frontend dependencies

```bash
npm install
cp .env.example .env
```

Fill `.env` with the Firebase web app configuration from Firebase Console → Project settings → Your apps.

## 2. Configure Firebase

```bash
npm install -g firebase-tools
firebase login
firebase use --add
```

In Firebase Console:
1. Create a Firestore database.
2. Enable Authentication → Email/Password.
3. Enable Authentication → Google (optional).
4. Register a web app and copy its config into `.env`.
5. Configure App Check for your web app before deploying the callable function with enforcement enabled.

## 3. Install backend dependencies

```bash
cd functions
npm install
cd ..
```

Set provider secrets:

```bash
firebase functions:secrets:set OPENAI_API_KEY
firebase functions:secrets:set ANTHROPIC_API_KEY
```

The backend model allowlist is in `functions/src/chat.ts`. Make sure each model ID is valid for your provider account and matches the model selected in the bot builder.

## 4. Run the frontend

```bash
npm run dev
```

The frontend will run locally, usually at http://localhost:5173.

## 5. Deploy

```bash
npm run build
firebase deploy --only firestore:rules,functions,hosting
```

## Important implementation notes

This is an MVP starter, not a production-ready multi-tenant SaaS. Before inviting users, add:

- Rate limiting and per-user request / token quotas.
- Atomic usage accounting and spending limits.
- App Check configuration and abuse monitoring.
- Stronger Firestore field validation and profile rules.
- Account deletion that recursively deletes user-owned subcollections.
- Chat pagination, message size limits, provider timeouts and retries.
- A provider/model catalog managed by the backend rather than trusting browser-supplied values.
- Privacy policy, terms, data retention, and user support processes.

### Security model

- The browser only calls Firebase callable functions; it never receives LLM provider secrets.
- The callable function requires a Firebase-authenticated user.
- The function derives the UID from the verified Firebase auth context and scopes bot/chat reads to that UID.
- Firestore rules prevent users from reading another user's documents.
- Admin SDK writes to messages bypass Firestore rules, so backend authorization and validation remain essential.

### Current limitations

- The Conversations and Settings pages are placeholders.
- The bot chat UI uses basic request/response rather than token streaming.
- The sample bot deletion removes the bot document but does not recursively delete its chats/messages. Add a trusted recursive-delete function before production.
- Google provider support is prepared in the frontend, but must be enabled in Firebase Authentication.
- The example model catalog is intentionally small and should be checked against the models available to your API accounts.
