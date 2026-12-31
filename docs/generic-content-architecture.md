# ארכיטקטורת תוכן גנרית — אחסון הסיפורים מחוץ לפרויקט

> תוכנית מסודרת, 2026-12-31. בלי מימוש עדיין — רק תכנון.
> מטרה: הסיפורים יגורו מחוץ לריפו הקוד, אבל האתר לא יהיה תלוי באף ספק מסוים.
> אפשר יהיה להחליף ספק (GitHub / Supabase / MongoDB) בלי לגעת בממשק המשתמש.

---

## 1. למה בכלל

היום כל סיפור הוא קוד: קבצי TypeScript ב־`src/lib/data/` (כ־312KB טקסט)
ותמונות+הקראות ב־`public/stories/` (כ־48MB). כל סיפור חדש = העלאה לריפו +
build + פריסה מחדש, והריפו גדל עם כל סיפור.

מה שנרצה להשיג:

1. **פרסום סיפור בלי פריסת קוד** — מוסיפים סיפור במקור התוכן, האתר מציג אותו.
2. **ריפו קוד קל** — הקוד נשאר קוד, התוכן והמדיה בחוץ.
3. **אי־תלות בספק** — לא ננעלים על Supabase / Mongo / GitHub. מחליפים מתאם, לא אתר.
4. **אדמין אמיתי** — אישור/הסתרה/מחיקה חלים על כל המבקרים (היום: רק במכשיר של האדמין, localStorage).
5. **בלי לשבור את האתר החי** — מעבר הדרגתי, בכל שלב האתר עובד.

עקרון מנחה: **הסיפור הוא מסמך אחד קנוני**. כל ספק רק מאחסן אותו ומחזיר אותו
באותה צורה. האתר מדבר עם ממשק אחד בלבד.

---

## 2. המצב היום (נקודת הפתיחה)

כבר יש לנו חצי מהדרך:

| חלק | היום | הערה |
|---|---|---|
| ממשק אחסון | `StoryRepository` ב־`src/lib/repo/index.ts` (סינכרוני: `list/getBySlug/featured/topics/values`) | הבסיס ל־ContentProvider, צריך להפוך לאסינכרוני |
| סכמת סיפור | `StorySchema` (zod) ב־`src/lib/types.ts` | הבסיס לסכמה הקנונית |
| תוכן | קבצי TS: `mystory-stories`, `original-picture-books`, `original-stories`, `guest-series`, `carnegie-books` | ייוצאו ל־JSON קנוני |
| הקראה + תזמוני מילים | `src/lib/data/narration.ts` (מפה slug→שפה→עמודים) | ייכנס לתוך מסמך הסיפור |
| מצב מעורב | `src/lib/mixed/content.json` (דמויות, מושגים, שורות) | ייכנס לתוך מסמך הסיפור + מילון מושגים משותף |
| מדיה | `public/stories/<slug>/…` איורים SVG, הקראות `.mp3.b64` | תהפוך ל־URL חיצוני; `.mp3.b64` חוזר ל־MP3 רגיל |
| מודרציה | `src/lib/moderation.ts` — ליבה טהורה + localStorage | אותה צורה תישמר בבסיס נתונים |
| סיפורי שותף | כבר חיצוניים: API של my1story.top + cache של 6 שעות, בלי העתקה לריפו | הוכחה שהדפוס עובד; יישארו ספק נפרד |

כלומר: לא בונים מאפס — מרחיבים את שכבת ה־Repository הקיימת לממשק גנרי.

---

## 3. שכבת ההפשטה: ContentProvider

ממשק אחד, אסינכרוני, שכל ספק מממש. האתר (דפים, קורא, חיפוש, אדמין)
מכיר רק אותו.

```ts
interface ContentProvider {
  // קריאה
  listStories(filter?: StoryFilter): Promise<StorySummary[]>;
  getStory(slug: string): Promise<Story | null>;
  listSlugs(): Promise<string[]>;              // ל־generateStaticParams / sitemap
  topics(): Promise<string[]>;
  values(): Promise<string[]>;

  // מדיה: מפתח לוגי -> כתובת ציבורית (CDN של הספק)
  mediaUrl(key: string): string;

  // מודרציה (אדמין) — ספק שלא תומך מחזיר capabilities.moderation = false
  getModeration(): Promise<ModerationState>;
  setModeration(key: string, status: ModerationStatus): Promise<void>;

  capabilities: {
    moderation: boolean;   // אישור/הסתרה נשמרים אצל הספק
    write: boolean;        // אפשר לפרסם/לערוך סיפור דרך האתר
    realtime: boolean;     // עדכון מיידי בלי cache
  };
}
```

כללים:

- **בחירת ספק במשתנה סביבה אחד**: `CONTENT_PROVIDER=local|github|supabase|mongo`.
  החלפת ספק = שינוי משתנה + פריסה, בלי שינוי קוד באתר.
- **כל ספק מחזיר את אותו `Story` קנוני** ומאמת אותו מול אותה סכמת zod.
  סיפור שלא עובר ולידציה לא מוצג (ונרשם בלוג), לא מפיל את האתר.
- **סינון וחיפוש נשארים באתר** (הלוגיקה הקיימת ב־`matchesStoryFilter`,
  דירוג העדפות, צ'יפים) — הספק רק מחזיר נתונים. ככה ההתנהגות זהה בכל ספק.
- **סיפורי השותף** נשארים ספק נפרד (`PartnerProvider`) באותה רוח — תוכן של
  דב בר לא מועתק לאף אחסון שלנו, רק נשלף מהמקור עם cache, כמו היום.
- **fallback**: אם הספק החיצוני לא זמין, האתר נופל לעותק האחרון שב־cache
  (ואם אין — ל־Local המובנה). האתר החי לא תלוי בזמינות ספק חיצוני.

### המימושים

| מימוש | איך מאחסן | מודרציה | מתאים ל־ |
|---|---|---|---|
| **Local** (היום) | קבצי TS/JSON בתוך הריפו | localStorage | פיתוח, fallback, גיבוי |
| **GitHub content repo** | ריפו נפרד `david-story-content`: JSON + מדיה, נקרא דרך CDN (jsDelivr/raw) | קובץ `moderation.json` בריפו | הכי פשוט, בלי חשבון חדש |
| **Supabase** | Postgres + Storage + Auth | טבלה אמיתית, חל על כולם | הכי מקצועי: אדמין + משתמשים בעתיד |
| **MongoDB + אחסון קבצים** | Atlas (מסמכים) + R2/S3 למדיה | קולקשן מודרציה | מי שמעדיף מסמכי JSON; שני שירותים |

---

## 4. מודל הנתונים — איך מחזיקים את הדאטה

זה הלב של התוכנית. קודם מגדירים **סכמה קנונית אחת** שלא תלויה בספק,
ואז כל ספק רק ממפה אותה לאחסון שלו.

### 4.1 עקרונות המודל

1. **סיפור = מסמך אחד שלם** (aggregate): מטא־דאטה, עמודים בכל השפות,
   הקראות, שאלות, מצב מעורב — הכול בתוך מסמך אחד עם `slug` כמפתח.
   קריאת סיפור היא פעולה אחת, בלי join־ים ובלי שאילתות מרובות.
2. **שפות כמפה, לא כעמודות**: `titles: { he, en, es, fr }`. הוספת שפה
   (ערבית כבר קיימת במצב מעורב) לא דורשת שינוי סכמה.
3. **מדיה היא הפניה, לא תוכן**: בתוך המסמך שומרים רק מפתח לוגי + מטא־דאטה
   (`media: { key, mime, width, height, durationSec }`). הכתובת בפועל
   נבנית על ידי `mediaUrl(key)` של הספק. ככה מעבר ספק לא משנה את המסמכים.
4. **סטטוס וגרסאות בתוך המסמך**: `status`, `schemaVersion`, `contentVersion`,
   `updatedAt` — כדי לדעת מה פורסם, מה ממתין, ומה השתנה.
5. **ולידציה אחת לכולם**: סכמת zod הקיימת, מורחבת. כל ספק מאמת בכניסה וביציאה.

### 4.2 הסכמה הקנונית

```jsonc
{
  "schemaVersion": 1,
  "contentVersion": 3,              // עולה בכל עריכת תוכן
  "id": "davids-ears",              // מזהה יציב, לא משתנה לעולם
  "slug": "davids-ears",            // מפתח URL ציבורי, ייחודי
  "status": "approved",             // draft | pending | approved | hidden | deleted
  "publishedAt": "2026-12-30",
  "updatedAt": "2026-12-31T10:00:00Z",
  "featured": false,

  // מטא־דאטה
  "level": "A1",                    // A1..C1
  "audience": "kids",               // kids | adults | both
  "ageGroup": "3-5",                // 0-2 | 3-5 | 6-10 | 11-17 | 18+
  "minutes": 3,
  "topics": ["values", "listening"],
  "values": ["listening"],
  "tags": ["carnegie"],
  "series": { "id": "carnegie", "episode": 1 },   // אופציונלי
  "titles":    { "he": "האוזניים של דוד", "en": "David's Ears", "es": "…", "fr": "…" },
  "summaries": { "he": "…", "en": "…", "es": "…", "fr": "…" },
  "credits":   { "author": "…", "illustrator": "…", "license": "…", "source": "…" },

  "cover": { "key": "davids-ears/cover.svg", "mime": "image/svg+xml" },

  // עמודים — אותו עמוד בכל השפות
  "pages": [
    {
      "id": "p1",
      "image": { "key": "davids-ears/page-01.svg", "mime": "image/svg+xml" },
      "text":      { "he": "…", "en": "…", "es": "…", "fr": "…" },
      "textNikud": "…",                       // עברית מנוקדת, אופציונלי
      "narration": {                          // הקראה לכל שפה + תזמוני מילים
        "he": { "audio": { "key": "davids-ears/audio/he/page-01.mp3",
                           "mime": "audio/mpeg", "durationSec": 6.2 },
                "wordStarts": [0.12, 0.87, 1.46] },
        "en": { "audio": { "key": "davids-ears/audio/en/page-01.mp3" },
                "wordStarts": [0.1, 0.6] }
      }
    }
  ],

  // סיפורי טקסט בלי איורים (כמו האופה של הלילה) — במקום pages
  "sentences": [ { "id": "s1", "text": { "he": "…", "en": "…" } } ],

  // שאלות סיום
  "questions": [
    { "id": "q1",
      "prompt":  { "he": "…", "en": "…", "es": "…", "fr": "…" },
      "options": { "he": ["…","…"], "en": ["…","…"], "es": ["…"], "fr": ["…"] },
      "correctIndex": 0 }
  ],

  // מצב מעורב (אופציונלי) — שורות ודוברים
  "mixed": {
    "characters": ["david", "yael"],          // מפתחות למילון הדמויות המשותף
    "concepts": ["hello", "thanks"],          // מושגים שהסיפור מלמד
    "lines": [
      { "id": "l1", "pageId": "p1", "speaker": "narrator",   // narrator|character|echo
        "character": null, "dosage": 1,                      // מאיזו מנה השורה נכנסת
        "text": { "he": "…", "en": "…", "es": "…", "fr": "…", "ar": "…" },
        "audio": { "he": { "key": "…/mixed/he/l1.mp3" },
                   "ar": { "key": "…/mixed/ar/l1.mp3" } } }
    ]
  }
}
```

הערות למודל:

- **דוברים וקולות**: הדמות (`character`) מפנה למילון דמויות משותף אחד
  (שמות בכל שפה + צורת פנייה + קול קבוע לפי `docs/voices.md`).
  המילון הוא מסמך נפרד אחד (`characters.json` / טבלה / קולקשן), לא משוכפל בכל סיפור.
- **מושגים** (מילים נלמדות במצב מעורב) — גם מילון משותף אחד, הסיפור רק מפנה ל־id־ים.
- **תזמוני מילים** (`wordStarts`) נשמרים לצד ההקראה של אותו עמוד ושפה —
  בדיוק כמו היום ב־`narration.ts`, אבל בתוך המסמך במקום מפה נפרדת.
- **סטטוס אישור** בתוך המסמך (`status`) מחליף את שכבת ה־overlay של היום:
  `draft` (לא פורסם) → `pending` (ממתין לאישור) → `approved` / `hidden` / `deleted`.
  לסיפורי שותף, שאין לנו מסמך שלהם, נשמרת טבלת מודרציה קטנה נפרדת
  (`partner:<slug>` → סטטוס), באותה צורה כמו `ModerationState` היום.
- **גרסאות**: `schemaVersion` = גרסת מבנה המסמך (למיגרציות עתידיות),
  `contentVersion` + `updatedAt` = גרסת התוכן (ל־cache invalidation ולבדיקת שינוי).
  אופציונלי: `checksum` של המסמך לזיהוי שינוי מהיר.

### 4.3 איך זה נראה בכל ספק

אותו מסמך, ארבעה אחסונים:

**א. Supabase / Postgres** — מסמך ב־JSONB + טבלת אינדקס דקה:

```sql
create table stories (
  slug            text primary key,
  status          text not null default 'pending',
  published_at    date,
  updated_at      timestamptz not null default now(),
  content_version int  not null default 1,
  featured        boolean not null default false,
  level           text, audience text, age_group text, minutes int,
  topics          text[] not null default '{}',
  document        jsonb not null        -- המסמך הקנוני השלם
);
create index on stories (status, published_at desc);
create index on stories using gin (topics);

create table moderation (               -- רק לסיפורי שותף
  key text primary key,                 -- partner:<slug>
  status text not null, updated_at timestamptz default now()
);
-- מדיה: Supabase Storage bucket "story-media", מפתח = media.key
-- הרשאות (RLS): ציבור קורא רק status='approved'; כתיבה רק לאדמין (Auth)
```

למה JSONB ולא טבלאות מנורמלות (pages/lines/translations)? כי הסיפור נקרא
תמיד בשלמותו, המבנה רב־לשוני ומקונן, ואין שאילתות חוצות־עמודים.
העמודות הדקות שלמעלה מספיקות לסינון/מיון/חיפוש ברשימה.
אם בעתיד נרצה חיפוש טקסט מלא — אינדקס GIN על `document` או tsvector, בלי שינוי מודל.

**ב. MongoDB** — המסמך כמו שהוא:

```js
// collection: stories  (מסמך אחד = סיפור אחד, בדיוק הסכמה הקנונית)
db.stories.createIndex({ slug: 1 }, { unique: true })
db.stories.createIndex({ status: 1, publishedAt: -1 })
db.stories.createIndex({ topics: 1 })
// collection: moderation  { _id: "partner:<slug>", status, updatedAt }
// מדיה: לא ב-Mongo — אחסון קבצים נפרד (Cloudflare R2 / S3), מפתח = media.key
```

הכי טבעי לצורת המסמך, אבל מדיה וכניסת משתמשים הם שירותים נוספים.

**ג. ריפו GitHub לתוכן** — קבצים:

```
david-story-content/
  index.json                  ← רשימת סיפורים (slug, סטטוס, מטא לסינון, גרסה)
  characters.json             ← מילון דמויות משותף
  concepts.json               ← מילון מושגים משותף
  moderation.json             ← סטטוסי סיפורי שותף
  stories/<slug>/story.json   ← המסמך הקנוני
  stories/<slug>/cover.svg
  stories/<slug>/page-01.svg
  stories/<slug>/audio/he/page-01.mp3
```

נקרא דרך CDN חינמי (jsDelivr) עם cache. פרסום = commit. אין אדמין חי —
שינוי סטטוס הוא עריכת קובץ (אפשר דרך ממשק GitHub מהטלפון, אבל זה ידני).

**ד. Local (היום)** — אותם מסמכי JSON בתוך הריפו, מיובאים בזמן build.
נשאר כ־fallback וכסביבת פיתוח גם אחרי המעבר.

### 4.4 מפתחות ואינדקסים

- מפתח ראשי בכל ספק: `slug` (ייחודי, לא משתנה אחרי פרסום — כתובות וקישורים תלויים בו).
- אינדקס רשימה: `(status, publishedAt desc)` — דף הבית והספרייה.
- אינדקס סינון: `topics` / `ageGroup` / `level` (ב־Postgres עמודות+אינדקס, ב־Mongo אינדקס, בריפו — בתוך `index.json`).
- מפתח מדיה: `<slug>/<נתיב>` — יציב, בלי תלות בספק; מעבר ספק = העתקת קבצים באותם מפתחות.

---

## 5. מדיה כ־URL בלבד

- במסמך שומרים `key` לוגי; ה־provider מתרגם לכתובת:
  Local → `/stories/<slug>/…`, GitHub → `cdn.jsdelivr.net/gh/…`,
  Supabase → Storage public URL, Mongo+R2 → כתובת R2/CDN.
- איורים: SVG כמו היום (כולל webp מוטמע). הקראות: **MP3 רגיל** —
  ה־`.mp3.b64` היה אילוץ העלאה לריפו; באחסון חיצוני הוא מיותר,
  והקורא מפסיק לפענח base64.
- כותרות cache ארוכות למדיה (`immutable`) — קובץ שמשתנה מקבל מפתח חדש
  או `?v=<contentVersion>`.
- תמונות שותף נשארות hotlink מהמקור עם cache ריצה, כמו היום — לא נכנסות לאחסון שלנו.

---

## 6. Cache ו־ISR

האתר לא שואל את הספק בכל בקשה:

- **רשימת סיפורים**: cache שרת של שעה (כמו סיפורי השותף היום, 6 שעות שם),
  עם `stale-while-revalidate` — מבקר לא מחכה לספק.
- **עמוד סיפור**: ISR — נבנה פעם אחת, מתרענן ברקע כל שעה או כש־`contentVersion` משתנה.
- **פרסום מיידי** (אופציונלי, Supabase): webhook / revalidate לפי slug כשמאשרים סיפור באדמין.
- **נפילת ספק**: מגישים את ה־cache האחרון; אם אין — Local המובנה. האתר לא נופל.
- Vercel ו־Cloudflare שניהם תומכים בדפוס הזה (Next fetch cache / ISR);
  צריך לאמת התנהגות זהה בשניהם לפני מעבר.

---

## 7. מעבר הדרגתי — בלי לשבור אתר חי

כל שלב עצמאי, אפשר לעצור בכל נקודה, והאתר החי ממשיך לעבוד:

1. **הפשטה בלי שינוי התנהגות**: `StoryRepository` הופך ל־`ContentProvider`
   אסינכרוני עם מימוש Local בלבד. טסטים ירוקים, האתר זהה.
2. **ייצוא קנוני**: סקריפט מייצא את כל הסיפורים הקיימים למסמכי JSON לפי
   הסכמה שלמעלה (כולל הקראות, תזמונים, מצב מעורב) + רשימת מדיה.
   ולידציה מלאה מול zod. זה גם גיבוי תוכן עצמאי.
3. **ספק חיצוני ראשון במקביל**: מעלים את הייצוא לספק הנבחר, האתר קורא ממנו
   רק ב־preview (משתנה סביבה), משווים מול החי: רשימה, סיפור, הקראה, מודרציה.
4. **מעבר בייצור עם fallback**: `CONTENT_PROVIDER` בייצור עובר לספק החיצוני,
   Local נשאר fallback אוטומטי. עוקבים כמה ימים.
5. **ניקוי**: מסירים מדיה וטקסט מהריפו (או משאירים עותק Local רזה כגיבוי),
   `.mp3.b64` מתבטל, פרסום סיפור חדש כבר לא דורש build.
6. **אדמין אמיתי** (אם הספק תומך): מודרציה עוברת מה־localStorage לספק,
   אישור/מחיקה חלים על כולם.

סיכונים ומענה: ספק נופל → cache+fallback; מסמך פגום → ולידציה ודילוג;
שינוי סכמה בעתיד → `schemaVersion` ומיגרציית מסמכים בסקריפט;
עלויות → כל האפשרויות חינמיות בקנה המידה הנוכחי.

---

## 8. המלצה

**להתחיל בשלבים 1–2 מיד** (הפשטה + ייצוא קנוני) — בלי חשבון חדש, בלי סיכון,
והם נדרשים בכל בחירת ספק. **הספק החיצוני הראשון: Supabase** — הוא היחיד
שנותן בסיס נתונים + אחסון מדיה + כניסת אדמין במקום אחד, פותר את המודרציה
האמיתית, ומוכן למשתמשים וסנכרון העדפות בהמשך. זה גם מה שהאתר המקורי בנוי עליו.

אם רוצים את הצעד הכי קטן קודם: ריפו תוכן ב־GitHub כשלב ביניים (שלב 3 מהיר),
ואז Supabase — ההפשטה מבטיחה שהמעבר ביניהם לא ייגע באתר.

מה שלא עושים: לא מנרמלים לטבלאות עמודים/שורות, לא שומרים מדיה בתוך
בסיס הנתונים, ולא קושרים את המסמכים לכתובות של ספק מסוים.

---

## 9. החלטות פתוחות לחיים

1. ספק ראשון: Supabase ישירות, או ריפו תוכן כצעד ביניים?
2. להשאיר עותק Local מלא כגיבוי בריפו, או להסיר אחרי המעבר?
3. פרסום סיפורים בעתיד: דרך אדמין באתר (דורש Supabase+Auth) או דרך Muse/קבצים?
