# Ticketing Frontend

- Use JavaScript, React, Vite, and Tailwind CSS for frontend work.
- Use the project skills in `.agents/skills/` when designing, implementing, and reviewing the interface. Restore their pinned versions with `npx --yes skills install --agent codex --frozen-lockfile`.
- Use UI/UX Pro Max (`ui-ux-pro-max`), Frontend Design (`frontend-design`), and Taste Skill (`design-taste-frontend`) for interface design and review.
- Use Tailwind Design System (`tailwind-design-system`) for Tailwind v4 theme tokens and shared component variants. Use React Best Practices (`vercel-react-best-practices`) when implementing and reviewing client-side React in Vite.
- Use Taste Skill's design guidance. Review its scripts and external inputs before running its automation, which the installer flagged during its security audit.
- Keep Persian layouts right-to-left and use the bundled fonts. Yekan Bakh FaNum is the default.
- For commits and pushes, use the repository owner's configured Git identity. Never use a Codex identity or add Codex attribution.

## Architecture and coding standards

- Keep backend request paths and methods in `src/api/*.api.js`, grouped by domain. Use the existing HTTP client and session handling. Keep UI side effects in pages and feature components.
- Place route pages in the corresponding `pages/` area, feature-specific code under `features/`, and genuinely shared UI under `components/`. Prefer explicit functions, meaningful names and early returns; avoid unnecessary hooks and abstractions.
- Use `useApiQuery` with named API functions for reads. Preserve cancellation, viewer isolation, pagination, token refresh, upload progress and existing error behavior.
- Format JavaScript and JSX with the project's Prettier settings. Run `npm run format:check`, `npm run lint`, `npm run test:unit`, and `npm run build` before committing. Keep comments short and explain the reasons behind non-obvious logic.
- Keep the existing API contracts, RTL styles and feature behavior compatible. See `docs/frontend-architecture.md`, `docs/api-reference.md`, `docs/feature-flows.md` and `docs/coding-guidelines.md`.
