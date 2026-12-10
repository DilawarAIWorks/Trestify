import { defineCloudflareConfig } from "@opennextjs/cloudflare";

/**
 * Minimal OpenNext configuration.
 *
 * Next.js ISR pages use the default in-worker cache. The public site segment is
 * rendered dynamically, so catalogue and settings reads hit D1 on each request
 * rather than freezing build-time output. Enable the R2 incremental cache only
 * if you later introduce statically rendered or ISR routes.
 */
export default defineCloudflareConfig({});
