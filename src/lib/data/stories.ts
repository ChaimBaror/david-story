import { CARNEGIE_BOOKS } from "@/lib/data/carnegie-books";
import { GUEST_SERIES_BOOKS } from "@/lib/data/guest-series";
import { MYSTORY_STORIES } from "@/lib/data/mystory-stories";
import { ORIGINAL_PICTURE_BOOKS } from "@/lib/data/original-picture-books";
import { ORIGINAL_STORIES } from "@/lib/data/original-stories";
import type { StoryInput } from "@/lib/types";

/**
 * All bundled stories. Every story exists in all four languages,
 * aligned sentence by sentence.
 */
export const STORIES: StoryInput[] = [
  ...MYSTORY_STORIES,
  ...ORIGINAL_PICTURE_BOOKS,
  ...ORIGINAL_STORIES,
  ...GUEST_SERIES_BOOKS,
  ...CARNEGIE_BOOKS,
];
