import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Parallel Cloudflare trial without R2 (R2 needs payment method even on
// free tier): read-only static-assets incremental cache. ISR revalidation
// won't persist, so partner data may be fetched more often; fine for trial.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
});
