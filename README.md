# zapi-app

React frontend for beginner programming learning app (Polycode).

The app talks to the [code-learner](https://github.com/Kowereku/code-learner) backend, which provides accounts, courses, progress, AI answer checking and emails. Run the backend first, then this app.

## Setup

Requires Node.js 20.19+ or 22.12+ (needed by Vite 8).

Settings come from environment variables, loaded from the `.env` file. The only one is `VITE_API_URL`, the address of the code-learner API. Create the file once:

```bash
cp .env.example .env
```

Vite reads `.env` when it starts, so restart the dev server after changing it. The value is built into the bundle, so a production build needs it set at build time.

Install the dependencies (this also installs the commit hooks):

```bash
npm install
```

## Running with code-learner

Clone both repositories next to each other:

```bash
git clone https://github.com/Kowereku/code-learner.git
git clone https://github.com/Kowereku/zapi-app.git
```

### Start the backend

In `code-learner`, create its `.env`, then build, migrate and seed the database and start the services (API, Postgres, Mailpit and Ollama):

```bash
cp .env.example .env
make up
```

The API is exposed on `localhost:8000`, with interactive docs at http://localhost:8000/docs. See the [code-learner README](https://github.com/Kowereku/code-learner#readme) for local development without Docker and Alembic operations.

### Download the AI models

Checking code written in the editor and the quiz chat with Ducky need AI models. Pull them into Ollama once (several GB):

```bash
make ai-pull
```

The rest of the app works without them. To use a hosted, OpenAI-compatible API instead of local Ollama, set the `AI_*` variables described in code-learner's `.env.example`.

### Start the frontend

Run the dev server with hot reload:

```bash
npm run dev
```

Open http://localhost:5173 and create an account.

### Read sent emails

Password reset emails are caught by Mailpit; open its inbox at http://localhost:8025 to follow the reset link.

### Stop the stack

Stop the dev server with `Ctrl+C`, then stop the backend containers in `code-learner`:

```bash
make down
```

## Production Build

### Build the app

Type-check and build the bundle into `dist/`:

```bash
npm run build
```

### Preview the build

Serve the built `dist/` locally:

```bash
npm run preview -- --port 3000
```

The backend only accepts browser requests from `localhost:5173`, `127.0.0.1:5173` and `localhost:3000` (CORS). The default preview port, 4173, is not on that list, so the port is set to 3000.

## Code Quality

### Lint

Run ESLint:

```bash
npm run lint
```

### Format

Format `src/` with Prettier:

```bash
npm run format
```

Check formatting without changing files:

```bash
npm run format:check
```

## Project Structure

The `@/` import alias points to `src/`.

```text
src/
├── main.tsx          entry point: loads styles and i18n, renders App
├── App.tsx           React Query provider and the router
├── router.tsx        all routes; the lesson page loads lazily
├── pages/            one component per route
├── components/       exercises, forms, layout and shared pieces
│   └── ui/           basic building blocks (Button, Card, TextField, …)
├── hooks/            data hooks over the API (useCourses, useLesson, useLogin, …)
├── services/api.ts   API client and response types
├── lib/              session, theme, storage, badges, levels
├── locale/           i18next setup and translations (en.json, pl.json)
├── utils/            small helpers
└── assets/mascot/    Ducky illustrations
```

## Commit Hooks

This repository includes a commit-msg hook (Husky) that enforces conventional commit messages and requires a JIRA ticket key in the scope. It is installed by `npm install`; to install it manually:

```bash
npm run prepare
```

The expected format is:

```text
type(ABC-123): short summary
```

Examples:

```text
feat(ABC-123): add course lookup
fix(PLAT-42): reject expired tokens
```

See [COMMIT_HOOKS_GUIDE.md](COMMIT_HOOKS_GUIDE.md) for the full rules.

## Branch Naming Convention

Branches must follow the format: `<type>/<TICKET>-<short-summary>`

Valid types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`, `ci`, `revert`

Examples:

```text
feat/ABC-123-add-course-lookup
fix/PLAT-42-reject-expired-tokens
docs/ABC-100-update-api-docs
```

The branch name is validated by a GitHub Action on every pull request.
