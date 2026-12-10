/**
 * Vitest stub for the `server-only` marker package.
 *
 * Production modules carry `import "server-only"` so a client-component import
 * fails during the Next.js build. Node-based unit tests are not a client
 * bundle, so the marker is aliased to this empty module in vitest.config.ts.
 */
export {};
