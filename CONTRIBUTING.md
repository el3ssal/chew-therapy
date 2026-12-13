# Contributing

- Branch + PR; CI must be green.
- **Never add sounds/images/video without documented source + license** in
  `THIRD_PARTY_NOTICES.md`. Synthesized/original assets preferred.
- Keep the site dependency-free, bilingual (AR RTL + EN), keyboard accessible.
- Run tests: `node tests/smoke.test.js`.

## Formatting

JavaScript/CSS are formatted with Prettier, pinned so every machine
produces identical output. The site itself stays dependency-free —
Prettier is a dev-only tool fetched on demand, never shipped:

```bash
npx --yes prettier@3.10.2 --write "**/*.{js,mjs,css}"
npx --yes prettier@3.10.2 --check "**/*.{js,mjs,css}"   # what CI runs
```

Scope is code only: hand-maintained bilingual HTML/Markdown/YAML and
generated/data JSON are excluded via `.prettierignore` (reformatting
them would churn RTL content and data without changing behavior).
Config lives in `.prettierrc.json` and matches `.editorconfig`.
