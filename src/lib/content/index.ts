import { GitHubContentProvider } from "./github";
import { LocalContentProvider } from "./local";
import type { ContentProvider } from "./provider";

export type { ContentProvider, StoryFilter, StorySummary } from "./provider";
export { matchesStoryFilter } from "./filter";
export { GitHubContentProvider } from "./github";
export { LocalContentProvider } from "./local";

let provider: ContentProvider | undefined;

/**
 * The site's single content entry point. Provider selection is one env var
 * (CONTENT_PROVIDER); unknown/unimplemented values fall back to local so a
 * misconfiguration can never take the live site down.
 */
export function getContentProvider(): ContentProvider {
  if (!provider) {
    const name = process.env.CONTENT_PROVIDER ?? "local";
    if (name === "github") {
      provider = new GitHubContentProvider();
    } else {
      if (name !== "local") {
        console.warn(
          `CONTENT_PROVIDER=${name} is not implemented yet; falling back to local`,
        );
      }
      provider = new LocalContentProvider();
    }
  }
  return provider;
}
