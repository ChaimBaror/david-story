import { MYSTORY_STORIES } from "@/lib/data/mystory-stories";
import { ORIGINAL_STORIES } from "@/lib/data/original-stories";
import type { Story } from "@/lib/types";

/**
 * All bundled stories. Every story exists in all four languages,
 * aligned sentence by sentence.
 */
export const STORIES: Story[] = [...MYSTORY_STORIES, ...ORIGINAL_STORIES];
