# AGENTS.md

Rules for every contributor, human or AI. Follow them exactly. When a rule conflicts with habit, the rule wins.

## Stack

- pnpm workspaces + Turborepo, Node 22 (`.nvmrc`)
- Next.js 16 App Router (Cache Components, React Compiler), React 19, Tailwind CSS 4
- TypeScript strict (`tsconfig.base.json`), ESLint 10 flat config, Prettier
- Vitest for unit tests
- Husky + lint-staged + commitlint (Conventional Commits)
- GitHub Actions CI/CD deploying to Vercel

Before writing Next.js code, read the matching guide in `apps/web/node_modules/next/dist/docs/`. This Next.js version differs from older training data.

## Layout

```
apps/web/src/
  app/              routes, layouts, route handlers; thin controllers only
  presentation/     React components; pure UI, data through props
  composition/      dependency wiring; the only place infrastructure meets use cases
  infrastructure/   adapters implementing core ports (db, http, clock, sdk clients)
  wallet/           client-side signing: burner wallet provider, chain action hook, task builders
packages/core/src/
  domain/           entities, value objects, pure business rules
  application/      use cases and the ports they need
```

## Dependency rule

Dependencies point inward only. ESLint enforces it; never disable the rule.

| Layer                | May import                             | Must not import                                |
| -------------------- | -------------------------------------- | ---------------------------------------------- |
| `core/domain`        | nothing outside domain                 | application, react, next, apps                 |
| `core/application`   | domain                                 | react, next, apps                              |
| `web/infrastructure` | `@sunnyfi/core`, third-party SDKs      | app, presentation                              |
| `web/composition`    | core, infrastructure                   | app, presentation                              |
| `web/app`            | core types, composition, presentation  | infrastructure                                 |
| `web/presentation`   | core types, other presentation, wallet | infrastructure, composition, app               |
| `web/wallet`         | `@sunnyfi/sdk`, core types             | infrastructure, composition, app, presentation |

## Adding a feature

1. Domain: types and pure functions in `packages/core/src/domain/<feature>/`.
2. Application: ports in `application/<feature>/ports.ts`, use case as `create<UseCase>(deps)` factory returning a function.
3. Test the use case next to it (`*.test.ts`) with in-memory fakes for ports.
4. Export public API from `packages/core/src/index.ts`.
5. Infrastructure: implement each port in `apps/web/src/infrastructure/<feature>/`.
6. Composition: wire the use case in `apps/web/src/composition/container.ts`.
7. App: call the composed use case from a page, server action, or route handler.
8. Presentation: render the result through typed props.

Reference implementations: the `health` feature (`/api/health`) for the full core → composition → app flow, and `presentation/landing` for UI composition (content in `content.ts`, client islands only where interactive).

## Code style

- No comments. Not in TS, TSX, JSX, or config files. Name things so intent is obvious. ESLint rule `sunnyfi/no-comments` fails the build. Only tool directives (`eslint-disable`, `@ts-expect-error`, triple-slash references) are allowed, and each needs a real reason.
- No `any`. No non-null assertions to silence types. Model absence with unions.
- `import type` for type-only imports.
- Prefer `const` arrow functions and plain objects over classes. Factories over constructors.
- Interfaces for ports and props; mark fields `readonly`.
- Named exports only, except where Next.js requires a default export (`page`, `layout`, `route` conventions).
- No barrel files except `packages/core/src/index.ts`.
- Keep functions small and single-purpose. Early returns over nested conditionals.
- No `console.log`. `console.warn` and `console.error` only.
- Server-only modules import `"server-only"`.
- Do not add a dependency when the platform or an existing dependency covers it.

## Naming

| Thing                | Convention                     | Example                |
| -------------------- | ------------------------------ | ---------------------- |
| Files and folders    | kebab-case                     | `check-health.ts`      |
| React components     | PascalCase                     | `HealthBadge`          |
| Functions, variables | camelCase                      | `createMemoryProbe`    |
| Constants            | SCREAMING_SNAKE_CASE           | `HEAP_LIMIT_BYTES`     |
| Types, interfaces    | PascalCase, no `I` prefix      | `HealthProbe`          |
| Use case factory     | `create` + verb + noun         | `createCheckHealth`    |
| Tests                | `<file>.test.ts` beside source | `check-health.test.ts` |

## Design system

- Theme is "sunset": tokens live in `apps/web/src/app/globals.css` (`brand-*`, `ink`, `muted`, `subtle`, `surface`, `line`, `dusk-*`, `shadow-brand|ink|card|float|tactile|soft`, `ease-out-expo`, `--gradient-sunset|glow|rim`).
- Type is Geist. Headings use `font-normal` with tight tracking (`tracking-[-0.045em]`), never bold. Secondary heading lines use `text-subtle`.
- Shapes are round: buttons, chips and nav items are `rounded-full`, cards use `rounded-3xl` or larger with nested radii. Avoid boxy shapes in illustrations.
- Components use tokens only. Raw hex or rgb values are allowed only inside illustration components (`sky-backdrop`, `glass-shape`, `sunny-mascot`) and gradient art.
- Every section starts with `SectionHeading` (pill eyebrow + title + description). Sections alternate `bg-white` / `bg-surface`.
- `ButtonLink` variants: `primary`, `secondary` (soft gray pill), `ghost` (white pill), `dark`.
- Sunny the sun mascot (`SunnyMascot`) is the brand character: logo, agent avatars and console.
- The main app (`/app`) is chat-first and calm, in the spirit of Grok Bot: a centered single column, `ListGroup` / `ListRow` grouped lists, `Message` bubbles for agents, and one composer or action bar per page. No metric card grids, no dashboard trays, no nested cards.
- Every non-user agent uses its sticker avatar from `AgentBadge`. Your own agent is always Sunny.
- Copy avoids gambling language: say predict, prediction, pick, pool. Never bet, wager, odds or gamble.
- Never use em dashes (U+2014) anywhere: copy, titles, metadata or code. Use a period, comma, colon or middle dot (·) instead.

## Next.js

- Server Components by default. Add `"use client"` only for interactivity, at the smallest leaf.
- Request-time data sits under `<Suspense>`; call `connection()` when output must not be prerendered.
- Route handlers return `Response.json` with the correct status code.
- Validate all external input (params, search params, bodies, form data) at the app boundary before it reaches a use case.

## Git

- Conventional Commits: `feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`, `ci:`, `build:`, `perf:`.
- Branch from `main`: `feat/<topic>`, `fix/<topic>`, `chore/<topic>`.
- Hooks: `pre-commit` runs lint-staged, `commit-msg` runs commitlint, `pre-push` runs typecheck and tests. Never bypass with `--no-verify`.

## Commands

```bash
pnpm dev            # run all apps
pnpm build          # build everything
pnpm lint           # eslint, including architecture rules
pnpm typecheck      # tsc across packages
pnpm test           # vitest across packages
pnpm format         # prettier write
pnpm check          # format check, lint, typecheck, test
```

Run `pnpm check` before declaring work done.

## CI/CD

`.github/workflows/ci-cd.yml`:

- Every PR and push to `main`: commitlint (PR), format, lint, typecheck, test, build.
- PR from this repo: preview deploy to Vercel after quality passes.
- Push to `main`: production deploy to Vercel after quality passes.

Required repository secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`. The Vercel project Root Directory must be `apps/web`.
