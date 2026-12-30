import type { Lang } from "@/lib/types";

/**
 * Pre-recorded narration per story/language/page with estimated word
 * start times (seconds) for bold word highlighting.
 * Hebrew picture-book audio: original mystory recordings (owner permission).
 * Other languages: generated TTS (warm narrator voice per language, speed 90),
 * re-encoded 64kbps mono. Word timings are estimated from audio duration,
 * distributed by word length with punctuation pauses — close, not exact.
 *
 * Temporary delivery: `audio` points at a base64-encoded MP3
 * (`*.mp3.b64` text file) because binary files cannot currently be
 * uploaded to GitHub through the text-only route available to us.
 * The reader fetches and decodes it to a Blob URL. See
 * scripts/encode-audio.mjs for regeneration and the migration back
 * to plain .mp3 once normal git push access exists.
 */
export interface NarrationUnit {
  audio: string;
  starts: number[];
}

export const NARRATION: Record<string, Partial<Record<Lang, NarrationUnit[]>>> = {
 "little-star-goes-to-sleep": {
  "he": [
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/he/page-01.mp3.b64",
    "starts": [
     0.12,
     0.87,
     1.46,
     2.33,
     2.92,
     3.52
    ]
   },
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/he/page-02.mp3.b64",
    "starts": [
     0.12,
     0.77,
     1.4,
     1.89
    ]
   },
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/he/page-03.mp3.b64",
    "starts": [
     0.12,
     0.69,
     1.25,
     1.68
    ]
   },
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/he/page-04.mp3.b64",
    "starts": [
     0.12,
     0.81,
     1.47,
     2.33
    ]
   },
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/he/page-05.mp3.b64",
    "starts": [
     0.12,
     0.78,
     1.41,
     1.74
    ]
   },
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/he/page-06.mp3.b64",
    "starts": [
     0.12,
     0.62,
     1.11,
     1.49,
     1.87,
     2.12,
     2.62
    ]
   },
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/he/page-07.mp3.b64",
    "starts": [
     0.12,
     0.88,
     1.48,
     2.51,
     3.23,
     3.84
    ]
   }
  ],
  "en": [
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/en/page-01.mp3.b64",
    "starts": [
     0.12,
     0.42,
     1.03,
     1.43,
     2.11,
     2.31,
     2.51,
     2.92,
     3.12
    ]
   },
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/en/page-02.mp3.b64",
    "starts": [
     0.12,
     0.53,
     1.14,
     1.55
    ]
   },
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/en/page-03.mp3.b64",
    "starts": [
     0.12,
     0.49,
     1.03,
     1.49
    ]
   },
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/en/page-04.mp3.b64",
    "starts": [
     0.12,
     0.5,
     1.05,
     1.53
    ]
   },
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/en/page-05.mp3.b64",
    "starts": [
     0.12,
     0.47,
     0.99,
     1.42
    ]
   },
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/en/page-06.mp3.b64",
    "starts": [
     0.12,
     0.43,
     0.88,
     1.35,
     1.73,
     2.04,
     2.12,
     2.35
    ]
   },
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/en/page-07.mp3.b64",
    "starts": [
     0.12,
     0.44,
     0.87,
     1.52,
     1.84,
     2.46,
     3.09,
     3.52
    ]
   }
  ],
  "es": [
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/es/page-01.mp3.b64",
    "starts": [
     0.12,
     0.3,
     1.18,
     1.96,
     2.14,
     2.49,
     2.67
    ]
   },
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/es/page-02.mp3.b64",
    "starts": [
     0.12,
     0.71,
     1.4,
     1.79
    ]
   },
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/es/page-03.mp3.b64",
    "starts": [
     0.12,
     0.65,
     1.25,
     1.6
    ]
   },
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/es/page-04.mp3.b64",
    "starts": [
     0.12,
     0.7,
     1.36,
     1.74
    ]
   },
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/es/page-05.mp3.b64",
    "starts": [
     0.12,
     0.63,
     1.21,
     1.46
    ]
   },
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/es/page-06.mp3.b64",
    "starts": [
     0.12,
     0.61,
     1.18,
     1.67,
     1.92,
     2.16,
     2.74
    ]
   },
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/es/page-07.mp3.b64",
    "starts": [
     0.12,
     0.31,
     1.08,
     1.65,
     1.94,
     2.5,
     3.06,
     3.63
    ]
   }
  ],
  "fr": [
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/fr/page-01.mp3.b64",
    "starts": [
     0.12,
     0.27,
     0.73,
     1.19,
     1.79,
     1.95,
     2.18,
     2.56,
     2.71
    ]
   },
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/fr/page-02.mp3.b64",
    "starts": [
     0.12,
     0.45,
     0.77,
     1.11
    ]
   },
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/fr/page-03.mp3.b64",
    "starts": [
     0.12,
     0.47,
     0.82,
     1.1
    ]
   },
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/fr/page-04.mp3.b64",
    "starts": [
     0.12,
     0.47,
     0.82,
     1.18
    ]
   },
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/fr/page-05.mp3.b64",
    "starts": [
     0.12,
     0.54,
     0.94,
     1.19
    ]
   },
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/fr/page-06.mp3.b64",
    "starts": [
     0.12,
     0.47,
     0.8,
     1.22,
     1.63,
     1.7,
     1.84,
     2.32
    ]
   },
   {
    "audio": "/stories/little-star-goes-to-sleep/audio/fr/page-07.mp3.b64",
    "starts": [
     0.12,
     0.71,
     1.13,
     1.38,
     1.87,
     2.36,
     2.78
    ]
   }
  ]
 },
 "the-snail-who-was-late": {
  "he": [
   {
    "audio": "/stories/the-snail-who-was-late/audio/he/page-01.mp3.b64",
    "starts": [
     0.12,
     0.59,
     0.88,
     1.25,
     1.82,
     2.29,
     2.48,
     2.85,
     3.32,
     3.6,
     4.07,
     5.0,
     5.46,
     5.74,
     6.41
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/he/page-02.mp3.b64",
    "starts": [
     0.12,
     0.65,
     1.36,
     1.89,
     2.76,
     3.11,
     3.64,
     4.17,
     5.06,
     5.59,
     5.94,
     6.65,
     7.36,
     7.71,
     8.25,
     9.31
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/he/page-03.mp3.b64",
    "starts": [
     0.12,
     0.78,
     1.27,
     2.23,
     2.72,
     3.38,
     4.21,
     4.7,
     5.19,
     6.18,
     7.01,
     7.96,
     8.6,
     9.1,
     9.92,
     10.41,
     11.22,
     11.88,
     12.37,
     13.03,
     13.36
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/he/page-04.mp3.b64",
    "starts": [
     0.12,
     0.45,
     0.67,
     1.23,
     1.67,
     2.2,
     2.65,
     3.09,
     3.42,
     3.65,
     4.4,
     4.83,
     5.39,
     5.72,
     6.61,
     6.94,
     7.27,
     7.91,
     8.14,
     8.58,
     8.91,
     9.13,
     9.69
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/he/page-05.mp3.b64",
    "starts": [
     0.12,
     0.59,
     0.94,
     1.62,
     2.09,
     2.45,
     3.13,
     3.58,
     3.93,
     4.29,
     4.98,
     5.33,
     6.36,
     6.82,
     7.52,
     7.88,
     8.58
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/he/page-06.mp3.b64",
    "starts": [
     0.12,
     0.8,
     1.59,
     2.36,
     2.7,
     3.04,
     3.69,
     4.48,
     4.82,
     5.04,
     5.7,
     6.37,
     7.14,
     7.59,
     8.15,
     8.38
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/he/page-07.mp3.b64",
    "starts": [
     0.12,
     0.51,
     0.91,
     1.87,
     2.36,
     2.96,
     3.45,
     3.74,
     4.04,
     4.71,
     5.2,
     5.4,
     5.59,
     6.18,
     6.48
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/he/page-08.mp3.b64",
    "starts": [
     0.12,
     0.97,
     1.54,
     2.02,
     2.57,
     3.05,
     3.43,
     3.88,
     4.17,
     4.64,
     5.21,
     5.78,
     5.97,
     6.35,
     6.72,
     7.19,
     7.57,
     7.95,
     8.42
    ]
   }
  ],
  "en": [
   {
    "audio": "/stories/the-snail-who-was-late/audio/en/page-01.mp3.b64",
    "starts": [
     0.12,
     0.29,
     0.55,
     1.23,
     1.67,
     1.92,
     2.36,
     2.79,
     2.96,
     3.83,
     4.0,
     4.09,
     4.51,
     4.59,
     5.29,
     5.72,
     5.98,
     6.24,
     6.91,
     7.42,
     7.59,
     7.85,
     8.11
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/en/page-02.mp3.b64",
    "starts": [
     0.12,
     0.21,
     0.4,
     0.87,
     1.25,
     1.8,
     1.99,
     2.09,
     2.47,
     2.94,
     3.42,
     3.87,
     4.06,
     4.34,
     4.44,
     4.91,
     5.58,
     5.77,
     6.05,
     6.43,
     6.72,
     7.19,
     7.38
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/en/page-03.mp3.b64",
    "starts": [
     0.12,
     0.3,
     0.58,
     0.85,
     1.04,
     1.31,
     1.49,
     1.93,
     2.21,
     2.48,
     3.13,
     3.22,
     3.58,
     4.04,
     4.32,
     4.78,
     5.05,
     5.42,
     5.77,
     6.21,
     6.31,
     6.67,
     7.12,
     7.49,
     8.03,
     8.3,
     8.48,
     9.03,
     9.4,
     9.68,
     9.95,
     10.23,
     10.5,
     10.68,
     10.96
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/en/page-04.mp3.b64",
    "starts": [
     0.12,
     0.51,
     0.9,
     1.38,
     1.57,
     2.14,
     2.23,
     2.52,
     3.4,
     4.17,
     4.37,
     4.46,
     5.03,
     5.5,
     5.89,
     6.27,
     6.47,
     6.66,
     7.23,
     7.62,
     8.28,
     8.67,
     9.25,
     10.02,
     10.51,
     10.8,
     11.19
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/en/page-05.mp3.b64",
    "starts": [
     0.12,
     0.39,
     0.66,
     0.94,
     1.57,
     1.93,
     2.46,
     2.91,
     3.54,
     3.82,
     4.61,
     5.15,
     5.68,
     5.86,
     6.22,
     6.4,
     7.12,
     7.39,
     7.66,
     8.18,
     8.63,
     8.72,
     9.17,
     9.44,
     9.62,
     9.99,
     10.17
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/en/page-06.mp3.b64",
    "starts": [
     0.12,
     0.44,
     0.59,
     1.14,
     1.38,
     1.62,
     2.32,
     2.48,
     2.71,
     3.26,
     3.72,
     3.96,
     4.59,
     5.06,
     5.22,
     5.46,
     5.99,
     6.23,
     6.62,
     6.86,
     7.32,
     7.71,
     8.26,
     8.5
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/en/page-07.mp3.b64",
    "starts": [
     0.12,
     0.64,
     1.11,
     1.34,
     1.94,
     2.17,
     2.4,
     2.64,
     2.87,
     3.56,
     3.87,
     4.02,
     4.26,
     4.49,
     4.8,
     5.24,
     5.4,
     5.78,
     6.02,
     6.25,
     6.79
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/en/page-08.mp3.b64",
    "starts": [
     0.12,
     0.36,
     1.08,
     1.32,
     1.72,
     2.27,
     2.51,
     3.15,
     3.63,
     4.17,
     4.33,
     4.57,
     4.81,
     5.29,
     5.69,
     5.85,
     6.17,
     6.48,
     6.72,
     7.12,
     7.68,
     8.24,
     8.4
    ]
   }
  ],
  "es": [
   {
    "audio": "/stories/the-snail-who-was-late/audio/es/page-01.mp3.b64",
    "starts": [
     0.12,
     0.37,
     0.54,
     1.13,
     1.55,
     1.72,
     2.32,
     3.0,
     3.25,
     4.1,
     4.27,
     4.52,
     4.94,
     5.19,
     5.7,
     5.87,
     6.72,
     7.06,
     7.23,
     8.15,
     8.48,
     8.9,
     9.07,
     9.49
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/es/page-02.mp3.b64",
    "starts": [
     0.12,
     0.38,
     0.88,
     1.22,
     1.73,
     1.98,
     2.24,
     2.75,
     3.18,
     3.76,
     4.11,
     4.28,
     4.79,
     5.39,
     5.56,
     5.73,
     6.33,
     6.42,
     6.93,
     7.02
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/es/page-03.mp3.b64",
    "starts": [
     0.12,
     0.31,
     0.49,
     1.05,
     1.24,
     1.99,
     2.27,
     2.55,
     3.37,
     4.3,
     4.58,
     4.95,
     5.51,
     5.61,
     5.79,
     6.26,
     7.08,
     7.72,
     7.91,
     8.1,
     8.65,
     9.02,
     9.57,
     9.66,
     10.22,
     10.5,
     10.87,
     11.34,
     11.53
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/es/page-04.mp3.b64",
    "starts": [
     0.12,
     0.72,
     1.23,
     1.32,
     1.99,
     2.24,
     2.93,
     3.44,
     4.13,
     4.3,
     4.47,
     5.05,
     5.39,
     6.16,
     6.59,
     6.67,
     6.84,
     7.69,
     8.03,
     8.61,
     9.39,
     9.9,
     10.33,
     10.58,
     11.18,
     11.36
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/es/page-05.mp3.b64",
    "starts": [
     0.12,
     0.3,
     0.57,
     0.76,
     0.94,
     1.39,
     2.1,
     2.56,
     2.74,
     3.47,
     3.56,
     3.74,
     4.63,
     5.26,
     5.88,
     6.06,
     6.51,
     6.87,
     7.14,
     7.94,
     8.57,
     8.75,
     9.39,
     9.57,
     10.02
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/es/page-06.mp3.b64",
    "starts": [
     0.12,
     0.6,
     1.0,
     1.16,
     1.56,
     2.11,
     2.27,
     2.51,
     2.67,
     3.22,
     3.46,
     3.94,
     4.82,
     4.98,
     5.14,
     5.77,
     5.93,
     6.41,
     6.81,
     7.67,
     8.07,
     8.39,
     8.55
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/es/page-07.mp3.b64",
    "starts": [
     0.12,
     0.62,
     1.04,
     1.21,
     2.13,
     2.3,
     2.89,
     2.98,
     3.15,
     3.82,
     4.08,
     4.76,
     5.01,
     5.27,
     5.95,
     6.52,
     6.69,
     7.46,
     7.62,
     8.22,
     8.47
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/es/page-08.mp3.b64",
    "starts": [
     0.12,
     0.39,
     1.38,
     2.37,
     3.18,
     3.27,
     3.72,
     4.44,
     4.8,
     5.24,
     5.51,
     5.69,
     6.32,
     6.86,
     7.04,
     7.31,
     7.66,
     7.75,
     8.2,
     8.65,
     9.1,
     9.19
    ]
   }
  ],
  "fr": [
   {
    "audio": "/stories/the-snail-who-was-late/audio/fr/page-01.mp3.b64",
    "starts": [
     0.12,
     0.27,
     0.72,
     1.11,
     1.79,
     1.87,
     2.33,
     2.56,
     3.32,
     3.55,
     3.78,
     4.32,
     4.46,
     4.54,
     4.77,
     5.07,
     6.07,
     6.37,
     6.53,
     7.29,
     7.5,
     8.34,
     8.64,
     8.8,
     9.18,
     10.08
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/fr/page-02.mp3.b64",
    "starts": [
     0.12,
     0.2,
     0.36,
     0.67,
     1.05,
     1.29,
     1.75,
     2.14,
     2.3,
     2.61,
     2.93,
     3.08,
     3.62,
     3.69,
     3.85,
     3.93,
     4.17,
     4.32,
     4.72,
     5.19,
     5.42,
     5.66,
     5.89,
     6.05,
     6.13,
     6.76,
     6.83
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/fr/page-03.mp3.b64",
    "starts": [
     0.12,
     0.27,
     0.79,
     0.94,
     1.02,
     1.7,
     1.93,
     2.52,
     2.82,
     3.28,
     3.51,
     3.96,
     4.42,
     4.57,
     5.25,
     5.48,
     5.55,
     5.7,
     6.45,
     6.52,
     7.12,
     7.27,
     7.57,
     8.03,
     8.17,
     8.4,
     8.84,
     9.0,
     9.15,
     9.22,
     9.68,
     9.98,
     10.28,
     10.82
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/fr/page-04.mp3.b64",
    "starts": [
     0.12,
     0.42,
     0.57,
     0.95,
     1.02,
     1.62,
     1.7,
     2.28,
     2.43,
     3.03,
     3.56,
     4.24,
     4.46,
     4.69,
     5.12,
     5.2,
     5.64,
     6.24,
     6.54,
     6.69,
     6.84,
     7.44,
     7.58,
     7.81,
     8.32,
     8.54,
     8.77,
     9.3,
     9.9,
     10.35,
     10.5,
     10.72,
     10.87,
     11.02
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/fr/page-05.mp3.b64",
    "starts": [
     0.12,
     0.28,
     0.76,
     1.24,
     1.56,
     2.18,
     2.58,
     2.66,
     3.05,
     3.21,
     3.76,
     3.84,
     4.23,
     4.54,
     4.69,
     4.85,
     5.32,
     5.64,
     5.88,
     6.5,
     7.13,
     7.29,
     7.93,
     8.09,
     8.33,
     8.49,
     8.97,
     9.13,
     9.44
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/fr/page-06.mp3.b64",
    "starts": [
     0.12,
     0.47,
     0.62,
     0.83,
     1.25,
     1.39,
     1.75,
     2.52,
     2.66,
     3.16,
     3.44,
     3.85,
     4.06,
     4.56,
     5.26,
     5.48,
     6.03,
     6.17,
     6.45,
     6.81,
     7.29,
     7.64,
     7.71,
     8.14,
     8.28
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/fr/page-07.mp3.b64",
    "starts": [
     0.12,
     0.19,
     0.54,
     0.73,
     0.8,
     0.87,
     1.15,
     1.29,
     2.11,
     2.18,
     2.32,
     2.74,
     2.88,
     3.02,
     3.58,
     3.85,
     4.06,
     4.27,
     4.83,
     4.97,
     5.32,
     5.46,
     6.0,
     6.28,
     6.7,
     7.04,
     7.18,
     7.46,
     7.88,
     8.16,
     8.35
    ]
   },
   {
    "audio": "/stories/the-snail-who-was-late/audio/fr/page-08.mp3.b64",
    "starts": [
     0.12,
     0.33,
     0.91,
     1.12,
     1.55,
     1.7,
     2.2,
     2.83,
     2.98,
     3.26,
     3.41,
     3.76,
     3.84,
     4.19,
     4.34,
     4.97,
     5.4,
     5.54,
     6.11,
     6.4,
     6.54,
     6.69,
     7.25,
     7.39,
     7.75,
     7.97,
     8.4,
     8.75,
     8.83
    ]
   }
  ]
 },
 "tamars-yellow-boots": {
  "he": [
   {
    "audio": "/stories/tamars-yellow-boots/audio/he/page-01.mp3.b64",
    "starts": [
     0.12,
     0.41,
     0.91,
     1.5,
     2.08,
     2.75,
     2.95,
     3.54,
     3.83,
     4.13
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/he/page-02.mp3.b64",
    "starts": [
     0.12,
     0.46,
     0.8,
     1.15,
     1.6,
     1.94,
     2.17,
     2.83,
     3.17,
     3.86,
     4.2,
     4.98,
     5.89,
     6.35,
     6.69
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/he/page-03.mp3.b64",
    "starts": [
     0.12,
     0.55,
     0.99,
     1.86,
     2.98,
     3.56,
     4.14,
     4.43,
     5.42,
     5.99,
     6.83,
     7.27,
     7.85,
     8.28,
     8.86,
     9.15
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/he/page-04.mp3.b64",
    "starts": [
     0.12,
     0.59,
     1.22,
     1.7,
     2.61,
     3.37,
     3.84,
     4.47,
     4.78,
     5.41,
     6.64,
     7.12,
     7.43,
     8.22
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/he/page-05.mp3.b64",
    "starts": [
     0.12,
     0.56,
     1.43,
     2.28,
     2.87,
     3.3,
     3.6,
     4.03,
     4.73,
     5.47,
     6.05,
     6.76,
     7.2,
     7.78,
     8.08,
     8.66,
     9.39,
     10.24,
     10.82
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/he/page-06.mp3.b64",
    "starts": [
     0.12,
     0.8,
     1.35,
     2.18,
     2.75,
     3.32,
     3.74,
     4.45,
     5.27,
     5.7,
     6.12,
     6.55,
     7.1,
     7.52,
     7.95
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/he/page-07.mp3.b64",
    "starts": [
     0.12,
     0.46,
     0.91,
     1.13,
     1.92,
     2.71,
     3.27,
     3.93,
     4.6,
     5.38,
     6.14,
     6.82,
     7.48,
     8.04,
     8.49,
     8.83
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/he/page-08.mp3.b64",
    "starts": [
     0.12,
     0.65,
     1.18,
     1.69,
     2.22,
     2.98,
     3.38,
     3.91,
     4.17,
     4.7,
     5.73,
     6.37,
     7.01,
     7.4,
     7.92,
     8.18,
     9.11
    ]
   }
  ],
  "en": [
   {
    "audio": "/stories/tamars-yellow-boots/audio/en/page-01.mp3.b64",
    "starts": [
     0.12,
     0.57,
     0.84,
     1.1,
     1.64,
     2.25,
     2.61,
     3.05,
     3.41,
     3.68
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/en/page-02.mp3.b64",
    "starts": [
     0.12,
     0.45,
     0.79,
     0.95,
     1.44,
     1.85,
     2.27,
     2.68,
     3.42,
     3.67,
     3.92,
     4.16,
     4.41,
     4.82,
     5.07,
     5.32,
     5.74,
     6.24,
     6.4,
     6.65
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/en/page-03.mp3.b64",
    "starts": [
     0.12,
     0.41,
     0.7,
     0.99,
     1.28,
     1.86,
     2.42,
     2.52,
     2.9,
     3.48,
     3.68,
     3.97,
     4.72,
     5.01,
     5.69,
     6.25,
     6.81,
     7.49,
     8.06,
     8.35,
     8.64,
     8.93,
     9.12,
     9.41
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/en/page-04.mp3.b64",
    "starts": [
     0.12,
     0.46,
     0.55,
     0.8,
     1.74,
     2.49,
     2.99,
     3.41,
     3.92,
     4.35,
     4.61,
     5.36,
     5.44,
     5.61,
     5.87,
     6.29,
     6.62,
     6.88
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/en/page-05.mp3.b64",
    "starts": [
     0.12,
     0.4,
     0.67,
     1.22,
     1.66,
     2.31,
     2.49,
     2.86,
     2.95,
     3.49,
     3.67,
     4.21,
     4.57,
     4.67,
     5.03,
     5.3,
     5.39,
     5.85,
     6.03,
     6.49,
     6.77,
     7.41,
     8.13,
     8.31,
     8.59,
     8.95,
     9.14
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/en/page-06.mp3.b64",
    "starts": [
     0.12,
     0.69,
     1.08,
     1.46,
     2.04,
     2.54,
     3.23,
     3.53,
     4.32,
     5.09,
     5.39,
     5.89,
     6.38,
     6.78,
     7.26,
     7.56,
     7.66,
     8.25
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/en/page-07.mp3.b64",
    "starts": [
     0.12,
     0.39,
     0.67,
     0.85,
     1.13,
     1.67,
     2.13,
     2.41,
     2.77,
     3.05,
     3.23,
     3.5,
     4.03,
     4.49,
     5.12,
     5.83,
     6.38,
     7.01,
     7.2,
     7.56,
     8.11
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/en/page-08.mp3.b64",
    "starts": [
     0.12,
     0.4,
     1.06,
     1.71,
     2.26,
     2.63,
     2.91,
     3.45,
     3.92,
     4.58,
     4.76,
     5.23,
     5.51,
     6.24,
     6.52,
     6.8,
     7.26,
     8.09,
     8.18,
     8.37,
     8.82,
     9.2,
     9.39
    ]
   }
  ],
  "es": [
   {
    "audio": "/stories/tamars-yellow-boots/audio/es/page-01.mp3.b64",
    "starts": [
     0.12,
     0.53,
     1.1,
     1.42,
     1.83,
     2.57,
     3.2,
     3.94,
     4.26,
     4.51
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/es/page-02.mp3.b64",
    "starts": [
     0.12,
     0.63,
     1.3,
     2.15,
     2.58,
     2.92,
     3.58,
     3.92,
     4.09,
     4.52,
     5.03,
     5.37,
     5.45,
     5.71,
     6.14,
     6.9,
     7.33,
     7.41,
     7.58
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/es/page-03.mp3.b64",
    "starts": [
     0.12,
     0.31,
     0.58,
     0.77,
     1.23,
     1.42,
     1.98,
     2.52,
     2.79,
     3.17,
     3.54,
     3.72,
     3.91,
     4.73,
     4.82,
     5.19,
     5.73,
     6.37,
     6.83,
     7.38,
     7.47,
     8.03,
     8.49,
     8.77
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/es/page-04.mp3.b64",
    "starts": [
     0.12,
     0.86,
     1.23,
     1.42,
     1.97,
     2.69,
     3.14,
     3.6,
     4.06,
     4.62,
     4.81,
     4.99,
     5.62,
     5.8,
     6.08,
     6.18,
     6.72
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/es/page-05.mp3.b64",
    "starts": [
     0.12,
     0.45,
     0.61,
     1.02,
     1.1,
     1.26,
     1.74,
     1.9,
     2.39,
     2.55,
     2.88,
     3.04,
     3.6,
     4.07,
     4.56,
     4.73,
     5.37,
     5.86,
     6.27,
     6.59,
     6.68,
     7.25,
     8.05,
     8.62
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/es/page-06.mp3.b64",
    "starts": [
     0.12,
     0.58,
     0.96,
     1.33,
     1.8,
     2.28,
     2.76,
     2.86,
     3.53,
     4.48,
     4.67,
     5.34,
     6.02,
     6.5,
     7.16,
     7.55,
     7.74,
     8.12
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/es/page-07.mp3.b64",
    "starts": [
     0.12,
     0.31,
     0.69,
     0.98,
     1.46,
     2.32,
     2.42,
     2.9,
     3.09,
     3.74,
     4.31,
     4.97,
     5.72,
     6.39,
     7.05,
     7.24,
     7.81,
     8.1,
     8.39
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/es/page-08.mp3.b64",
    "starts": [
     0.12,
     0.31,
     0.89,
     1.27,
     1.65,
     2.02,
     2.31,
     2.96,
     3.44,
     3.92,
     4.4,
     4.78,
     4.87,
     5.62,
     6.66,
     7.41,
     7.89,
     8.35,
     8.64,
     8.93
    ]
   }
  ],
  "fr": [
   {
    "audio": "/stories/tamars-yellow-boots/audio/fr/page-01.mp3.b64",
    "starts": [
     0.12,
     0.48,
     0.55,
     0.84,
     0.99,
     1.64,
     2.07,
     2.63,
     2.99,
     3.72,
     4.08,
     4.37
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/fr/page-02.mp3.b64",
    "starts": [
     0.12,
     0.19,
     0.55,
     1.25,
     1.45,
     1.52,
     2.16,
     2.52,
     2.94,
     3.43,
     3.71,
     3.85,
     4.13,
     4.49,
     4.84,
     4.98,
     5.19,
     5.62,
     6.4,
     6.68,
     6.82,
     6.96
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/fr/page-03.mp3.b64",
    "starts": [
     0.12,
     0.27,
     0.64,
     0.79,
     1.1,
     1.32,
     1.78,
     2.22,
     2.45,
     2.9,
     3.13,
     3.59,
     3.81,
     3.97,
     4.63,
     4.79,
     5.01,
     5.39,
     5.98,
     6.06,
     6.21,
     6.36,
     6.74,
     6.96,
     7.03,
     7.11,
     7.41,
     7.86,
     8.01,
     8.31,
     8.39,
     8.77,
     9.07,
     9.3
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/fr/page-04.mp3.b64",
    "starts": [
     0.12,
     0.46,
     0.62,
     1.04,
     1.38,
     1.54,
     2.22,
     2.3,
     3.04,
     3.37,
     3.61,
     4.03,
     4.11,
     4.53,
     4.86,
     5.03,
     6.02,
     6.1,
     6.27,
     6.44,
     6.77,
     7.03,
     7.18,
     7.69
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/fr/page-05.mp3.b64",
    "starts": [
     0.12,
     0.42,
     0.73,
     1.11,
     1.41,
     1.93,
     2.01,
     2.16,
     2.77,
     3.07,
     3.38,
     3.82,
     4.34,
     4.72,
     4.87,
     5.55,
     5.7,
     6.16,
     6.61,
     6.99,
     7.14,
     7.3,
     7.83,
     8.88,
     9.03,
     9.34,
     9.87,
     10.08
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/fr/page-06.mp3.b64",
    "starts": [
     0.12,
     0.46,
     0.7,
     0.79,
     1.04,
     1.45,
     1.88,
     2.04,
     2.13,
     2.65,
     3.07,
     3.25,
     4.02,
     5.2,
     5.46,
     5.8,
     6.4,
     6.92,
     7.33,
     7.68,
     7.85,
     8.11
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/fr/page-07.mp3.b64",
    "starts": [
     0.12,
     0.41,
     0.48,
     0.7,
     0.91,
     1.35,
     1.78,
     1.92,
     2.14,
     2.57,
     2.86,
     3.01,
     3.42,
     4.0,
     4.43,
     4.57,
     4.93,
     5.13,
     5.71,
     6.14,
     6.28,
     6.42,
     6.78,
     7.22,
     7.51,
     7.87
    ]
   },
   {
    "audio": "/stories/tamars-yellow-boots/audio/fr/page-08.mp3.b64",
    "starts": [
     0.12,
     0.27,
     0.85,
     0.93,
     1.44,
     1.58,
     2.16,
     2.45,
     2.88,
     3.25,
     3.32,
     3.76,
     4.2,
     4.56,
     4.71,
     4.78,
     5.28,
     5.35,
     5.5,
     5.65,
     6.23,
     6.81,
     7.02,
     7.16,
     7.46,
     7.67,
     7.96,
     8.18,
     8.75
    ]
   }
  ]
 },
 "the-night-baker": {
  "he": [
   {
    "audio": "/stories/the-night-baker/audio/he/sentence-01.mp3.b64",
    "starts": [
     0.12,
     0.86,
     1.45,
     2.07,
     2.56,
     2.8,
     3.66,
     4.28,
     4.65
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/he/sentence-02.mp3.b64",
    "starts": [
     0.12,
     0.53,
     1.22,
     1.75,
     2.16,
     2.71,
     3.25,
     4.08,
     4.76,
     5.45
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/he/sentence-03.mp3.b64",
    "starts": [
     0.12,
     0.58,
     1.16,
     1.74,
     2.2,
     2.66,
     3.24,
     3.82,
     4.28
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/he/sentence-04.mp3.b64",
    "starts": [
     0.12,
     0.49,
     1.12,
     1.85,
     2.23,
     2.84,
     3.59,
     4.09,
     4.34
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/he/sentence-05.mp3.b64",
    "starts": [
     0.12,
     0.7,
     1.28,
     1.98,
     2.21,
     2.79,
     3.02,
     3.72,
     3.95,
     4.42
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/he/sentence-06.mp3.b64",
    "starts": [
     0.12,
     0.5,
     1.02,
     1.52,
     1.9,
     2.64,
     2.9,
     3.41,
     3.93,
     4.7
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/he/sentence-07.mp3.b64",
    "starts": [
     0.12,
     0.59,
     1.41,
     2.23,
     3.18,
     3.89,
     4.6,
     5.19,
     5.66
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/he/sentence-08.mp3.b64",
    "starts": [
     0.12,
     0.82,
     1.38,
     1.8,
     2.76,
     3.18,
     3.88,
     4.44,
     5.14,
     5.7
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/he/sentence-09.mp3.b64",
    "starts": [
     0.12,
     0.58,
     0.92,
     1.26,
     1.6,
     2.18,
     2.41,
     2.98,
     3.21,
     3.67,
     4.24,
     4.59,
     5.16,
     5.74
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/he/sentence-10.mp3.b64",
    "starts": [
     0.12,
     0.67,
     0.89,
     1.11,
     1.76,
     2.09,
     2.73,
     3.28,
     3.83,
     4.49,
     5.03
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/he/sentence-11.mp3.b64",
    "starts": [
     0.12,
     0.7,
     1.27,
     1.62,
     2.09,
     3.02,
     3.37,
     3.95,
     4.41
    ]
   }
  ],
  "en": [
   {
    "audio": "/stories/the-night-baker/audio/en/sentence-01.mp3.b64",
    "starts": [
     0.12,
     0.42,
     0.65,
     0.96,
     1.48,
     1.94,
     2.32,
     2.55,
     2.93,
     3.39,
     3.69,
     3.92
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/en/sentence-02.mp3.b64",
    "starts": [
     0.12,
     0.3,
     0.75,
     1.28,
     1.81,
     2.09,
     2.45,
     2.9,
     3.17,
     3.62,
     4.07,
     4.34
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/en/sentence-03.mp3.b64",
    "starts": [
     0.12,
     0.2,
     0.63,
     1.05,
     1.47,
     1.64,
     1.89,
     2.23,
     2.65,
     2.73,
     3.07,
     3.49,
     3.66,
     3.91
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/en/sentence-04.mp3.b64",
    "starts": [
     0.12,
     0.35,
     0.96,
     1.27,
     1.5,
     2.02,
     2.25,
     2.64,
     3.16,
     3.62,
     3.85,
     4.24,
     4.39,
     4.62
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/en/sentence-05.mp3.b64",
    "starts": [
     0.12,
     0.61,
     1.18,
     1.91,
     2.16,
     2.65,
     2.89,
     3.38,
     3.54,
     3.62,
     4.03
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/en/sentence-06.mp3.b64",
    "starts": [
     0.12,
     0.58,
     1.04,
     1.49,
     1.68,
     2.21,
     2.49,
     3.05,
     3.51,
     3.6,
     3.97
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/en/sentence-07.mp3.b64",
    "starts": [
     0.12,
     0.61,
     1.25,
     1.5,
     1.9,
     2.64,
     3.13,
     3.37,
     3.62,
     4.11,
     4.51,
     4.84,
     4.92,
     5.25
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/en/sentence-08.mp3.b64",
    "starts": [
     0.12,
     0.36,
     0.77,
     1.1,
     1.34,
     1.9,
     2.14,
     2.39,
     2.96,
     3.2,
     3.44,
     3.69,
     3.77,
     4.42,
     4.66,
     5.07
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/en/sentence-09.mp3.b64",
    "starts": [
     0.12,
     0.2,
     0.51,
     0.96,
     1.2,
     1.74,
     2.05,
     2.13,
     2.9,
     3.06,
     3.29,
     3.76,
     4.3,
     4.45,
     4.69,
     5.23
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/en/sentence-10.mp3.b64",
    "starts": [
     0.12,
     0.56,
     0.85,
     1.07,
     1.8,
     2.09,
     2.31,
     2.67,
     3.03,
     3.62,
     3.84,
     4.06
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/en/sentence-11.mp3.b64",
    "starts": [
     0.12,
     0.42,
     0.87,
     1.02,
     1.85,
     2.15,
     2.38,
     2.84,
     3.21,
     3.52,
     3.82
    ]
   }
  ],
  "es": [
   {
    "audio": "/stories/the-night-baker/audio/es/sentence-01.mp3.b64",
    "starts": [
     0.12,
     0.58,
     0.73,
     1.19,
     1.71,
     2.17,
     2.48,
     2.63,
     3.16,
     3.85,
     4.23,
     4.46
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/es/sentence-02.mp3.b64",
    "starts": [
     0.12,
     0.66,
     1.29,
     1.65,
     1.74,
     2.02,
     2.74,
     2.92,
     3.38,
     3.74,
     4.56
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/es/sentence-03.mp3.b64",
    "starts": [
     0.12,
     0.36,
     1.08,
     1.48,
     1.64,
     2.21,
     2.37,
     2.53,
     3.01,
     3.57,
     3.73,
     3.89,
     4.29,
     4.69,
     4.85,
     5.01
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/es/sentence-04.mp3.b64",
    "starts": [
     0.12,
     0.7,
     0.95,
     1.12,
     1.61,
     1.86,
     2.19,
     2.36,
     2.52,
     3.43,
     4.01,
     4.18,
     4.43,
     4.6,
     4.76
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/es/sentence-05.mp3.b64",
    "starts": [
     0.12,
     0.65,
     1.27,
     1.53,
     2.24,
     2.33,
     2.95,
     3.12,
     3.65,
     3.83,
     4.09,
     4.54,
     4.71
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/es/sentence-06.mp3.b64",
    "starts": [
     0.12,
     0.29,
     0.54,
     1.22,
     1.73,
     2.22,
     2.39,
     2.56,
     2.99,
     3.75,
     3.92,
     4.26
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/es/sentence-07.mp3.b64",
    "starts": [
     0.12,
     0.54,
     0.8,
     1.55,
     2.06,
     2.32,
     3.0,
     3.68,
     3.76,
     3.93,
     4.35,
     4.52,
     4.95,
     5.12,
     5.29,
     5.63
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/es/sentence-08.mp3.b64",
    "starts": [
     0.12,
     0.29,
     1.07,
     1.59,
     1.85,
     2.36,
     2.62,
     2.97,
     3.31,
     3.4,
     3.75,
     4.09,
     4.35,
     4.87,
     5.13,
     5.48
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/es/sentence-09.mp3.b64",
    "starts": [
     0.12,
     0.37,
     0.88,
     1.54,
     2.05,
     2.3,
     2.55,
     2.89,
     3.06,
     3.22,
     3.64,
     4.4,
     4.57,
     4.74,
     5.07,
     5.24,
     5.41
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/es/sentence-10.mp3.b64",
    "starts": [
     0.12,
     0.63,
     0.97,
     1.14,
     1.48,
     1.91,
     2.16,
     2.66,
     3.09,
     3.51,
     4.02
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/es/sentence-11.mp3.b64",
    "starts": [
     0.12,
     0.38,
     0.88,
     1.65,
     1.91,
     2.08,
     2.85,
     3.28,
     3.53,
     3.79
    ]
   }
  ],
  "fr": [
   {
    "audio": "/stories/the-night-baker/audio/fr/sentence-01.mp3.b64",
    "starts": [
     0.12,
     0.47,
     0.61,
     0.95,
     1.29,
     1.71,
     2.06,
     2.2,
     2.61,
     3.38,
     3.65,
     3.79
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/fr/sentence-02.mp3.b64",
    "starts": [
     0.12,
     0.27,
     0.8,
     0.95,
     1.46,
     1.76,
     1.91,
     2.06,
     2.29,
     2.81,
     3.04,
     3.19,
     3.57,
     4.09,
     4.24,
     4.84
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/fr/sentence-03.mp3.b64",
    "starts": [
     0.12,
     0.34,
     0.7,
     1.43,
     1.94,
     2.01,
     2.16,
     2.52,
     2.89,
     3.1,
     3.54,
     3.9,
     3.98
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/fr/sentence-04.mp3.b64",
    "starts": [
     0.12,
     0.41,
     0.99,
     1.21,
     1.43,
     1.79,
     2.01,
     2.23,
     2.3,
     3.02,
     3.6,
     3.75,
     4.04,
     4.19,
     4.4
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/fr/sentence-05.mp3.b64",
    "starts": [
     0.12,
     0.6,
     1.08,
     2.12,
     2.28,
     2.68,
     2.84,
     3.4,
     3.64,
     3.8,
     4.04,
     4.2
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/fr/sentence-06.mp3.b64",
    "starts": [
     0.12,
     0.19,
     0.34,
     0.63,
     0.71,
     1.15,
     1.29,
     1.73,
     2.22,
     2.37,
     2.52,
     2.81,
     3.03,
     3.55,
     3.69,
     3.99,
     4.71
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/fr/sentence-07.mp3.b64",
    "starts": [
     0.12,
     0.52,
     0.67,
     1.07,
     1.23,
     1.77,
     2.01,
     2.64,
     3.2,
     3.83,
     3.99,
     4.15,
     4.38,
     4.54,
     5.09,
     5.41,
     5.81
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/fr/sentence-08.mp3.b64",
    "starts": [
     0.12,
     0.99,
     1.46,
     1.78,
     2.17,
     2.32,
     2.48,
     2.79,
     3.11,
     3.26,
     3.42,
     3.74,
     3.97,
     4.53,
     4.76,
     5.0
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/fr/sentence-09.mp3.b64",
    "starts": [
     0.12,
     0.34,
     0.86,
     1.16,
     1.52,
     1.82,
     2.34,
     2.64,
     2.86,
     3.23,
     3.38,
     3.6,
     3.9,
     4.12,
     4.57,
     4.64,
     4.79,
     5.16,
     5.31,
     5.46
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/fr/sentence-10.mp3.b64",
    "starts": [
     0.12,
     0.6,
     0.85,
     1.01,
     1.41,
     1.73,
     1.9,
     2.29,
     2.45,
     2.77,
     2.93,
     3.34,
     3.66,
     3.82
    ]
   },
   {
    "audio": "/stories/the-night-baker/audio/fr/sentence-11.mp3.b64",
    "starts": [
     0.12,
     0.26,
     0.74,
     0.88,
     1.43,
     1.64,
     1.78,
     2.54,
     2.82,
     3.1,
     3.3,
     3.44
    ]
   }
  ]
 },
 "noas-red-ball": {
  "he": [
   {
    "audio": "/stories/noas-red-ball/audio/he/page-01.mp3.b64",
    "starts": [
     0.12,
     0.67,
     1.43,
     2.2,
     2.97,
     3.73,
     4.83
    ]
   },
   {
    "audio": "/stories/noas-red-ball/audio/he/page-02.mp3.b64",
    "starts": [
     0.12,
     0.83,
     1.64,
     2.05,
     2.97,
     3.68,
     4.49
    ]
   },
   {
    "audio": "/stories/noas-red-ball/audio/he/page-03.mp3.b64",
    "starts": [
     0.12,
     0.73,
     1.44,
     1.79,
     2.49,
     3.01,
     3.72,
     4.07
    ]
   },
   {
    "audio": "/stories/noas-red-ball/audio/he/page-04.mp3.b64",
    "starts": [
     0.12,
     0.8,
     1.59,
     1.98,
     2.86,
     3.54,
     4.33,
     4.72
    ]
   },
   {
    "audio": "/stories/noas-red-ball/audio/he/page-05.mp3.b64",
    "starts": [
     0.12,
     0.85,
     1.68,
     2.1,
     2.93,
     3.55,
     4.49,
     4.9
    ]
   },
   {
    "audio": "/stories/noas-red-ball/audio/he/page-06.mp3.b64",
    "starts": [
     0.12,
     0.88,
     1.75,
     2.51,
     2.94
    ]
   },
   {
    "audio": "/stories/noas-red-ball/audio/he/page-07.mp3.b64",
    "starts": [
     0.12,
     0.5,
     1.02,
     1.33,
     2,
     2.38,
     2.76
    ]
   }
  ],
  "en": [
   {
    "audio": "/stories/noas-red-ball/audio/en/page-01.mp3.b64",
    "starts": [
     0.12,
     0.45,
     0.9,
     1.29,
     1.49,
     1.81,
     2.33,
     2.66,
     3.05,
     3.5,
     3.83
    ]
   },
   {
    "audio": "/stories/noas-red-ball/audio/en/page-02.mp3.b64",
    "starts": [
     0.12,
     0.4,
     0.74,
     1.14,
     1.37,
     1.65,
     2.05,
     2.33,
     2.62,
     3.07
    ]
   },
   {
    "audio": "/stories/noas-red-ball/audio/en/page-03.mp3.b64",
    "starts": [
     0.12,
     0.41,
     0.76,
     1.17,
     1.4,
     1.7,
     2.1,
     2.4,
     2.69,
     3.15,
     3.5
    ]
   },
   {
    "audio": "/stories/noas-red-ball/audio/en/page-04.mp3.b64",
    "starts": [
     0.12,
     0.41,
     0.76,
     1.17,
     1.4,
     1.69,
     2.16,
     2.45,
     2.8,
     3.26,
     3.67
    ]
   },
   {
    "audio": "/stories/noas-red-ball/audio/en/page-05.mp3.b64",
    "starts": [
     0.12,
     0.37,
     0.68,
     1.03,
     1.23,
     1.79,
     2.25,
     2.75,
     2.96
    ]
   },
   {
    "audio": "/stories/noas-red-ball/audio/en/page-06.mp3.b64",
    "starts": [
     0.12,
     0.44,
     0.83,
     1.28,
     1.66,
     1.92
    ]
   },
   {
    "audio": "/stories/noas-red-ball/audio/en/page-07.mp3.b64",
    "starts": [
     0.12,
     0.46,
     0.87,
     1.21,
     1.76,
     2.24,
     2.58
    ]
   }
  ],
  "es": [
   {
    "audio": "/stories/noas-red-ball/audio/es/page-01.mp3.b64",
    "starts": [
     0.12,
     0.49,
     1.01,
     1.39,
     1.76,
     2.35,
     2.95,
     3.25,
     3.84,
     4.37,
     4.59
    ]
   },
   {
    "audio": "/stories/noas-red-ball/audio/es/page-02.mp3.b64",
    "starts": [
     0.12,
     0.38,
     0.91,
     1.37,
     1.83,
     2.09,
     2.62,
     2.88,
     3.27,
     3.8
    ]
   },
   {
    "audio": "/stories/noas-red-ball/audio/es/page-03.mp3.b64",
    "starts": [
     0.12,
     0.37,
     0.87,
     1.31,
     1.75,
     2,
     2.57,
     2.82,
     3.26,
     3.76,
     4.13
    ]
   },
   {
    "audio": "/stories/noas-red-ball/audio/es/page-04.mp3.b64",
    "starts": [
     0.12,
     0.38,
     0.91,
     1.37,
     1.83,
     2.09,
     2.62,
     2.88,
     3.28,
     3.8,
     4.13
    ]
   },
   {
    "audio": "/stories/noas-red-ball/audio/es/page-05.mp3.b64",
    "starts": [
     0.12,
     0.39,
     0.93,
     1.4,
     1.87,
     2.14,
     2.81,
     3.08,
     3.62,
     3.89,
     4.36,
     4.63
    ]
   },
   {
    "audio": "/stories/noas-red-ball/audio/es/page-06.mp3.b64",
    "starts": [
     0.12,
     0.4,
     0.97,
     1.54,
     2.18,
     2.67
    ]
   },
   {
    "audio": "/stories/noas-red-ball/audio/es/page-07.mp3.b64",
    "starts": [
     0.12,
     0.47,
     1.03,
     1.31,
     2.01,
     2.43,
     2.92
    ]
   }
  ],
  "fr": [
   {
    "audio": "/stories/noas-red-ball/audio/fr/page-01.mp3.b64",
    "starts": [
     0.12,
     0.47,
     0.89,
     1.3,
     1.58,
     2.14,
     2.76,
     3.04,
     3.6,
     4.09,
     4.37
    ]
   },
   {
    "audio": "/stories/noas-red-ball/audio/fr/page-02.mp3.b64",
    "starts": [
     0.12,
     0.37,
     0.88,
     1.33,
     1.9,
     2.41,
     2.67,
     3.05,
     3.37,
     3.62,
     4.07
    ]
   },
   {
    "audio": "/stories/noas-red-ball/audio/fr/page-03.mp3.b64",
    "starts": [
     0.12,
     0.35,
     0.81,
     1.21,
     1.73,
     2.25,
     2.48,
     2.89,
     3.17,
     3.4,
     3.75,
     4.1
    ]
   },
   {
    "audio": "/stories/noas-red-ball/audio/fr/page-04.mp3.b64",
    "starts": [
     0.12,
     0.35,
     0.81,
     1.21,
     1.72,
     2.3,
     2.52,
     2.98,
     3.27,
     3.5,
     3.84,
     4.19
    ]
   },
   {
    "audio": "/stories/noas-red-ball/audio/fr/page-05.mp3.b64",
    "starts": [
     0.12,
     0.37,
     0.86,
     1.29,
     1.78,
     2.34,
     2.77,
     3.07,
     3.32,
     3.57,
     3.81
    ]
   },
   {
    "audio": "/stories/noas-red-ball/audio/fr/page-06.mp3.b64",
    "starts": [
     0.12,
     0.37,
     0.88,
     1.45,
     1.7,
     2.27,
     2.77
    ]
   },
   {
    "audio": "/stories/noas-red-ball/audio/fr/page-07.mp3.b64",
    "starts": [
     0.12,
     0.37,
     0.72,
     0.92,
     1.32,
     1.62,
     1.87,
     2.27,
     2.37,
     2.77,
     2.97,
     3.07
    ]
   }
  ]
 },
 "pip-learns-to-fly": {
  "he": [
   {
    "audio": "/stories/pip-learns-to-fly/audio/he/page-01.mp3.b64",
    "starts": [
     0.12,
     0.49,
     0.96,
     1.43,
     1.8,
     2.36,
     2.83,
     3.29,
     3.94,
     4.41,
     4.88,
     5.62,
     6.09,
     6.56
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/he/page-02.mp3.b64",
    "starts": [
     0.12,
     0.59,
     1.07,
     1.54,
     2.11,
     2.87,
     3.43,
     4.19,
     4.66,
     5.14,
     5.8,
     6.37
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/he/page-03.mp3.b64",
    "starts": [
     0.12,
     0.9,
     1.39,
     1.88,
     2.37,
     2.86,
     3.74,
     4.23,
     4.81,
     5.21,
     5.99,
     6.48,
     7.06,
     7.45
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/he/page-04.mp3.b64",
    "starts": [
     0.12,
     0.66,
     1.2,
     1.73,
     2.38,
     3.24,
     4,
     4.86,
     5.39
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/he/page-05.mp3.b64",
    "starts": [
     0.12,
     0.62,
     1.12,
     1.51,
     2.31,
     3.31
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/he/page-06.mp3.b64",
    "starts": [
     0.12,
     0.88,
     1.36,
     1.84,
     2.51,
     2.99,
     3.37,
     4.13,
     4.71,
     5.09,
     5.85,
     6.33
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/he/page-07.mp3.b64",
    "starts": [
     0.12,
     0.57,
     0.93,
     1.38,
     2.28,
     2.74,
     3.46,
     4,
     4.45
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/he/page-08.mp3.b64",
    "starts": [
     0.12,
     0.75,
     1.28,
     1.8,
     2.23,
     2.96,
     3.49,
     4.12,
     4.75,
     5.38,
     5.91
    ]
   }
  ],
  "en": [
   {
    "audio": "/stories/pip-learns-to-fly/audio/en/page-01.mp3.b64",
    "starts": [
     0.12,
     0.37,
     0.56,
     0.93,
     1.43,
     1.86,
     2.05,
     2.54,
     2.98,
     3.41,
     3.85,
     4.16,
     4.6,
     4.84,
     5.34,
     5.65,
     5.9,
     6.21,
     6.71,
     6.96
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/en/page-02.mp3.b64",
    "starts": [
     0.12,
     0.56,
     1.26,
     1.76,
     2.14,
     2.65,
     3.09,
     3.4,
     3.78,
     4.23,
     4.54,
     4.86,
     5.36,
     5.74,
     6.06
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/en/page-03.mp3.b64",
    "starts": [
     0.12,
     0.4,
     0.9,
     1.4,
     1.74,
     2.07,
     2.35,
     2.85,
     3.18,
     3.52,
     3.74,
     4.07,
     4.63,
     4.91,
     5.36,
     5.58,
     5.86
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/en/page-04.mp3.b64",
    "starts": [
     0.12,
     0.41,
     0.7,
     0.88,
     1.35,
     1.7,
     2.16,
     2.45,
     2.75,
     3.21,
     3.68,
     4.03,
     4.38,
     4.61
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/en/page-05.mp3.b64",
    "starts": [
     0.12,
     0.45,
     0.97,
     1.3,
     1.82,
     2.41,
     2.74
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/en/page-06.mp3.b64",
    "starts": [
     0.12,
     0.36,
     0.78,
     1.02,
     1.38,
     1.74,
     2.22,
     2.52,
     2.88,
     3.18,
     3.6,
     4.08,
     4.38,
     4.86,
     5.16,
     5.46
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/en/page-07.mp3.b64",
    "starts": [
     0.12,
     0.36,
     0.72,
     1.08,
     1.38,
     2.04,
     2.4,
     2.7,
     3.24,
     3.54,
     4.08,
     4.44
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/en/page-08.mp3.b64",
    "starts": [
     0.12,
     0.36,
     0.66,
     1.31,
     1.61,
     2.21,
     2.45,
     2.75,
     3.23,
     3.82,
     4,
     4.36,
     4.66,
     5.2,
     5.44,
     5.92,
     6.21,
     6.57
    ]
   }
  ],
  "es": [
   {
    "audio": "/stories/pip-learns-to-fly/audio/es/page-01.mp3.b64",
    "starts": [
     0.12,
     0.42,
     0.8,
     1.25,
     1.7,
     2.22,
     2.52,
     3.28,
     3.95,
     4.48,
     4.7,
     5.08,
     5.38,
     6.21,
     6.96,
     7.41,
     7.93,
     8.46,
     8.76
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/es/page-02.mp3.b64",
    "starts": [
     0.12,
     0.56,
     1.3,
     1.74,
     2.33,
     2.99,
     3.36,
     3.65,
     4.68,
     5.19,
     5.56,
     6.15,
     6.66,
     7.18,
     7.4
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/es/page-03.mp3.b64",
    "starts": [
     0.12,
     0.44,
     0.96,
     1.22,
     1.8,
     2.25,
     2.57,
     3.28,
     3.6,
     3.92,
     4.69,
     5.47,
     5.79,
     6.05,
     6.63,
     6.89,
     7.14
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/es/page-04.mp3.b64",
    "starts": [
     0.12,
     0.39,
     0.73,
     1.21,
     1.48,
     2.02,
     2.57,
     2.77,
     3.04,
     3.45,
     3.72,
     4.4,
     4.68,
     4.95,
     5.36,
     5.56
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/es/page-05.mp3.b64",
    "starts": [
     0.12,
     0.48,
     0.99,
     1.35,
     2.08,
     2.66,
     2.87
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/es/page-06.mp3.b64",
    "starts": [
     0.12,
     0.39,
     1.15,
     1.56,
     2.25,
     2.66,
     3.14,
     3.48,
     3.89,
     4.65,
     4.92,
     5.61,
     5.95
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/es/page-07.mp3.b64",
    "starts": [
     0.12,
     0.53,
     1,
     1.34,
     2.01,
     2.49,
     2.76,
     3.3,
     3.5,
     3.77,
     4.11,
     4.38
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/es/page-08.mp3.b64",
    "starts": [
     0.12,
     0.4,
     1.3,
     1.65,
     2.21,
     2.48,
     3.04,
     3.6,
     4.15,
     4.5,
     4.99,
     5.54,
     5.75,
     6.03
    ]
   }
  ],
  "fr": [
   {
    "audio": "/stories/pip-learns-to-fly/audio/fr/page-01.mp3.b64",
    "starts": [
     0.12,
     0.46,
     0.8,
     1.42,
     1.89,
     2.44,
     2.71,
     3.19,
     3.87,
     4.35,
     4.83,
     5.17,
     5.78,
     6.54,
     6.94,
     7.22,
     7.7,
     8.11,
     8.38
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/fr/page-02.mp3.b64",
    "starts": [
     0.12,
     0.59,
     1.13,
     1.54,
     2.02,
     2.49,
     2.73,
     2.85,
     3.67,
     3.91,
     4.68,
     5.1,
     5.22,
     5.51,
     6.16,
     6.4,
     6.7,
     6.93
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/fr/page-03.mp3.b64",
    "starts": [
     0.12,
     0.37,
     0.68,
     1.18,
     1.48,
     1.99,
     2.24,
     2.7,
     2.8,
     3.15,
     3.45,
     3.76,
     3.96,
     4.06,
     4.92,
     5.17,
     5.63,
     5.88,
     6.08
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/fr/page-04.mp3.b64",
    "starts": [
     0.12,
     0.38,
     0.9,
     1.16,
     1.56,
     1.95,
     2.53,
     2.8,
     3.06,
     3.64,
     3.91,
     4.49,
     4.82,
     5.21,
     5.41
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/fr/page-05.mp3.b64",
    "starts": [
     0.12,
     0.41,
     0.89,
     1.18,
     1.71,
     2.24,
     2.48,
     2.89
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/fr/page-06.mp3.b64",
    "starts": [
     0.12,
     0.75,
     1,
     1.68,
     2.19,
     2.56,
     3.12,
     3.44,
     3.87,
     4.69,
     4.94,
     5.44,
     5.75,
     6.25
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/fr/page-07.mp3.b64",
    "starts": [
     0.12,
     0.35,
     0.69,
     1.26,
     1.54,
     2.11,
     2.68,
     2.91,
     3.14,
     3.71,
     3.94,
     4.22,
     4.45
    ]
   },
   {
    "audio": "/stories/pip-learns-to-fly/audio/fr/page-08.mp3.b64",
    "starts": [
     0.12,
     0.39,
     0.94,
     1.28,
     1.82,
     2.09,
     2.57,
     2.7,
     3.38,
     3.65,
     4.27,
     4.67,
     5.08,
     5.35,
     5.97,
     6.24,
     6.51
    ]
   }
  ]
 }
};
