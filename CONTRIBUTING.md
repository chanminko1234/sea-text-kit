# Contributing to @chanminko/sea-text-kit

Thank you for your interest in contributing! This library aims to remain small, zero-dependency, well-tested, and grounded in real-world Myanmar and Thai text edge cases.

## Prerequisites

- Node.js 20+
- `pnpm`, `yarn`, or `npm`

## Setup & Verification

```bash
pnpm install
pnpm run typecheck
pnpm run build
pnpm test
```

All changes must pass `typecheck`, `build`, and `test` before opening a pull request.

## Guidelines

1. **Zero runtime dependencies**: Do not add entries to `dependencies` in `package.json`.
2. **Strict TypeScript & ESM**: Keep `tsconfig.json` strict settings intact and use `.js` extensions on relative imports for NodeNext ESM compatibility.
3. **Test fixtures first**: When fixing a Myanmar or Thai normalization/segmentation edge case, add a regression fixture to `test/fixtures/{myanmar,thai,search}.json` and cover it in the test suite.
4. **No silent data loss**: Prefer emitting non-fatal `warnings` on ambiguous or mixed-encoding inputs rather than silently dropping characters.
5. **Keep boundaries clean**: Do not add proprietary parsers, OCR logic, or app-specific business rules.

## Reporting Issues

Please include:
- The exact input string (including Unicode code points if invisible characters or combining marks are involved).
- Expected output vs. actual output.
- Node.js or runtime version.
