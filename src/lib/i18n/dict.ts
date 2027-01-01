import type { AgeGroup, Audience, Lang } from "@/lib/types";

/**
 * UI chrome strings, in every interface language. Story content itself
 * lives in the story data; this dictionary is only the interface around it.
 * `Record<Lang, Dict>` makes TypeScript enforce that every locale is
 * complete. Templates use {placeholders}, filled by `fill()`.
 */
export interface Dict {
  siteName: string;
  tagline: string;
  metaDescription: string;
  uiLanguage: string;
  privacy: string;
  dismiss: string;
  welcome: string;
  heroText: string;
  nativeLanguage: string;
  learning: string;
  level: string;
  allLevels: string;
  audience: string;
  everyone: string;
  age: string;
  allAges: string;
  readingTime: string;
  anyTime: string;
  upToMinutes: string;
  searchStories: string;
  clearFilters: string;
  featuredStory: string;
  byAge: string;
  howMuchTime: string;
  topicsAndTalk: string;
  library: string;
  storiesCount: string;
  noStories: string;
  readBadge: string;
  levelBadge: string;
  minutes: string;
  talkAfter: string;
  audienceLabels: Record<Audience, string>;
  ageGroups: Record<AgeGroup, string>;
  backToLibrary: string;
  learningMeta: string;
  switchHint: string;
  creditsAuthor: string;
  creditsIllustrator: string;
  creditsTranslator: string;
  creditsSource: string;
  storyLanguage: string;
  questions: string;
  correct: string;
  notQuite: string;
  finishedScore: string;
  markRead: string;
  readUndo: string;
  listen: string;
  pause: string;
  stopNarration: string;
  restartNarration: string;
  narrationSpeed: string;
  loading: string;
  listenSentence: string;
  listenPage: string;
  storyAria: string;
  pictureBookAria: string;
  coverAlt: string;
  pageAlt: string;
  byAuthor: string;
  illustratorInline: string;
  prev: string;
  next: string;
  startReading: string;
  cover: string;
  pageOf: string;
  pageNav: string;
  mixedMode: string;
  mixedModeShort: string;
  mixedExit: string;
  mixedHint: string;
  iKnow: string;
  imLearning: string;
  howMuchTarget: string;
  dosageLabels: [string, string, string, string];
  transliteration: string;
  wordsLearned: string;
  tapWordHint: string;
  narrator: string;
  settings: string;
  close: string;
  generalSettings: string;
  thisStorySettings: string;
  autoAdvance: string;
  autoAdvanceHint: string;
  bookView: string;
  bookViewHint: string;
  pagesOf: string;
  navHome: string;
  navLibrary: string;
  continueReading: string;
  seriesTitle: string;
  seriesHint: string;
  episodeLabel: string;
  comingSoon: string;
  sourceTitle: string;
  sourceHint: string;
  sourceRead: string;
  sourceCredit: string;
  sourceHome: string;
  partnerNewest: string;
  partnerRecommended: string;
  partnerAgeQ: string;
  partnerTopicsQ: string;
  partnerTimeQ: string;
  partnerBedtime: string;
  partnerAdult: string;
  partnerPrefsTitle: string;
  partnerReset: string;
  partnerFavorite: string;
  partnerNotInterested: string;
  partnerReadHere: string;
  partnerLoadError: string;
  partnerDiscussion: string;
  partnerCredits: string;
  partnerCategoriesQ: string;
  partnerThemesQ: string;
  partnerOnlyAudio: string;
  partnerOnlyNew: string;
  partnerHideRead: string;
  partnerLanguageQ: string;
  partnerLangAny: string;
  partnerLangAr: string;
  partnerLangEn: string;
  partnerSortQ: string;
  partnerSortNew: string;
  partnerSortPopular: string;
  partnerSortTitle: string;
  partnerNoResults: string;
  loadMore: string;
  searchPlaceholder: string;
  searchNoResults: string;
  filters: string;
  chipAll: string;
  filtersActive: string;
  reasonNew: string;
  reasonAge: string;
  storyFiltersTitle: string;
  learnedTitle: string;
  learnedHint: string;
  learnedPause: string;
  learnedReset: string;
  installApp: string;
  installHint: string;
  installIosHint: string;
  installChromeHint: string;
  installFirefoxHint: string;
  installOtherHint: string;
  installedApp: string;
  learnedTop: string;
  reasonLearned: string;
  adminTitle: string;
  storyUnavailable: string;
  adminPassword: string;
  adminLogin: string;
  adminLogout: string;
  adminWrongPassword: string;
  adminNotConfigured: string;
  adminLocalNote: string;
  adminOwnStories: string;
  adminPartnerStories: string;
  adminSearchPlaceholder: string;
  adminAll: string;
  adminView: string;
  adminApprove: string;
  adminSendToPending: string;
  adminHide: string;
  adminDelete: string;
  adminRestore: string;
  adminConfirmDelete: string;
  adminStatus: Record<"approved" | "pending" | "hidden" | "deleted", string>;
  partnerCats: Record<string, string>;
  /** Topic/value chips: keyed by the Hebrew term stored in story data. */
  terms: Record<string, string>;
}

const he: Dict = {
  siteName: "סיפורי דוד",
  tagline: "לומדים שפות דרך סיפורים",
  metaDescription:
    "סיפורים באנגלית, ספרדית, צרפתית ועברית — אותו סיפור מאויר בכל שפה, לילדים ולמבוגרים לפי רמה.",
  uiLanguage: "שפת הממשק",
  privacy: "פרטיות",
  dismiss: "סגירה",
  welcome: "שלום וברוכים הבאים 👋",
  heroText:
    "לומדים אנגלית, ספרדית, צרפתית ועברית דרך סיפורים מאוירים — קוראים, שומעים, ומחליפים שפה מתי שרוצים. לילדים ולמבוגרים, לפי רמה.",
  nativeLanguage: "שפת האם שלי",
  learning: "אני לומד",
  level: "רמה",
  allLevels: "כל הרמות",
  audience: "קהל",
  everyone: "כולם",
  age: "גיל",
  allAges: "כל הגילים",
  readingTime: "זמן קריאה",
  anyTime: "כמה שיש",
  upToMinutes: "עד {minutes} דקות",
  searchStories: "חפש סיפורים",
  clearFilters: "נקה סינון",
  featuredStory: "⭐ סיפור השבוע",
  byAge: "לפי גיל",
  howMuchTime: "כמה זמן יש לכם?",
  topicsAndTalk: "נושאים, ועל מה נדבר אחרי הסיפור",
  library: "הספרייה",
  storiesCount: "({count} סיפורים)",
  noStories: "לא נמצאו סיפורים בסינון הזה. נסו להרחיב את הרמה או את הזמן.",
  readBadge: "✓ נקרא",
  levelBadge: "רמה {level}",
  minutes: "⏱ {minutes} דקות",
  talkAfter: "💬 לדבר אחרי הסיפור: {values}",
  audienceLabels: {
    kids: "ילדים",
    adults: "מבוגרים",
    both: "ילדים ומבוגרים",
  },
  ageGroups: {
    "0-2": "גיל 0–2 · משפטים קצרים וחזרות",
    "3-5": "גיל 3–5 · סיפורים פשוטים",
    "6-10": "גיל 6–10 · עלילות עשירות יותר",
    "11-17": "גיל 11–17 · נוער",
    "18+": "מבוגרים",
  },
  backToLibrary: "חזרה לספרייה",
  learningMeta: "לומדים {language} · רמה {level} · {age} · ⏱ {minutes} דקות",
  switchHint: "אפשר להחליף את שפת הסיפור בכל רגע — אותו עמוד, שפה אחרת.",
  creditsAuthor: "מאת: {name}",
  creditsIllustrator: "איורים: {name}",
  creditsTranslator: "תרגום: {name}",
  creditsSource: "מקור: {name}",
  storyLanguage: "שפת הסיפור",
  questions: "שאלות הבנה",
  correct: "✅ נכון!",
  notQuite: "❌ לא בדיוק — התשובה הנכונה מסומנת בירוק.",
  finishedScore: "סיימת: {correct} מתוך {total} תשובות נכונות 🎉",
  markRead: "סמן כנקרא",
  readUndo: "✓ נקרא — לחץ לביטול",
  listen: "האזנה",
  pause: "השהה",
  stopNarration: "עצור",
  restartNarration: "מההתחלה",
  narrationSpeed: "מהירות הקראה",
  loading: "⏳ טוען…",
  listenSentence: "השמע את המשפט",
  listenPage: "השמע את העמוד",
  storyAria: "הסיפור",
  pictureBookAria: "ספר תמונות",
  coverAlt: "כריכת הספר {title}",
  pageAlt: "איור מעמוד {page} של {title}",
  byAuthor: "מאת {name}",
  illustratorInline: "איורים: {name}",
  prev: "הקודם",
  next: "הבא",
  startReading: "התחל לקרוא",
  cover: "כריכה",
  pageOf: "עמוד {page} מתוך {total}",
  pageNav: "מעבר בין עמודים",
  mixedMode: "🌙 מצב מעורב: לומדים שפה בתוך הסיפור",
  mixedModeShort: "🌙 מעורב",
  mixedExit: "חזרה לקריאה רגילה",
  mixedHint: "הסיפור בשפה שלך, והדמות מדברת בשפה שאתה לומד — קצת יותר בכל שלב.",
  iKnow: "אני יודע",
  imLearning: "אני לומד",
  howMuchTarget: "כמה {language}?",
  dosageLabels: ["מילים", "משפטים", "יותר", "הכול"],
  transliteration: "תעתיק",
  wordsLearned: "המילים שלמדנו 🌟",
  tapWordHint: "לחצו על מילה בשפה החדשה כדי לשמוע אותה שוב, לאט.",
  narrator: "המספר",
  settings: "הגדרות",
  close: "סגירה",
  generalSettings: "כללי",
  thisStorySettings: "הסיפור הזה",
  autoAdvance: "דפדוף אוטומטי בהקראה",
  autoAdvanceHint: "כשההקראה מסתיימת, הסיפור עובר לעמוד הבא וממשיך. כבו כדי להישאר באותו עמוד.",
  bookView: "תצוגת ספר",
  bookViewHint: "שני עמודים זה לצד זה, כמו ספר פתוח.",
  pagesOf: "עמודים {from}–{to} מתוך {total}",
  navHome: "בית",
  navLibrary: "ספרייה",
  continueReading: "המשך קריאה",
  seriesTitle: "🚪 האורח של דוד",
  seriesHint:
    "דוד מארח חברים שמדברים שפה אחרת — לומדים מילים חדשות בתוך הסיפור, במצב מעורב.",
  episodeLabel: "פרק {number}",
  comingSoon: "בקרוב",
  sourceTitle: "🤝 בשיתוף עם הסיפור שלי",
  sourceHint:
    "סיפורים מהאתר המקורי \"הסיפור שלי\" של דב בר — קוראים אותם כאן, והתוכן נטען חי מהמקור, בלי עותק אצלנו.",
  sourceRead: "לקריאה באתר המקורי ↗",
  sourceCredit: "כתיבה ואיור: דב בר · הסיפור שלי (my1story.top)",
  sourceHome: "לאתר הסיפור שלי ↗",
  partnerNewest: "✨ הכי חדש בשבילך",
  partnerRecommended: "💛 מומלץ בשבילך",
  partnerAgeQ: "בן כמה הילד?",
  partnerTopicsQ: "מה אוהבים?",
  partnerTimeQ: "כמה זמן יש?",
  partnerBedtime: "🌙 לפני שינה",
  partnerAdult: "מבוגר לומד",
  partnerPrefsTitle: "העדפות סיפורי שותף",
  partnerReset: "איפוס העדפות ומשוב",
  partnerFavorite: "מועדף",
  partnerNotInterested: "לא מעניין",
  partnerReadHere: "לקריאה כאן 📖",
  partnerLoadError:
    "לא הצלחנו לטעון את הסיפור מהמקור כרגע. אפשר לקרוא אותו באתר המקורי:",
  partnerDiscussion: "שאלות לשיחה",
  partnerCredits: "קרדיטים",
  partnerCategoriesQ: "קטגוריות",
  partnerThemesQ: "ערכים ונושאים",
  partnerOnlyAudio: "🎧 רק עם הקראה",
  partnerOnlyNew: "✨ רק חדשים",
  partnerHideRead: "הסתר סיפורים שכבר קראתי",
  partnerLanguageQ: "גרסת שפה נוספת",
  partnerLangAny: "לא משנה",
  partnerLangAr: "יש גם בערבית",
  partnerLangEn: "יש גם באנגלית",
  partnerSortQ: "מיון",
  partnerSortNew: "הכי חדש",
  partnerSortPopular: "הכי נקרא",
  partnerSortTitle: "לפי שם",
  partnerNoResults: "אין סיפורים שמתאימים לפילטרים — נסו לרכך אותם בהגדרות ⚙️",
  loadMore: "עוד סיפורים",
  searchPlaceholder: "🔎 חיפוש סיפור…",
  searchNoResults: "לא נמצא סיפור כזה",
  filters: "סינון",
  chipAll: "הכול",
  filtersActive: "סינון, {count} פעילים",  reasonNew: "✨ חדש",
  reasonAge: "מתאים לגיל {age}",
  storyFiltersTitle: "סינון סיפורים",
  learnedTitle: "העדפות שנלמדו מהקריאה",
  learnedHint: "האפליקציה לומדת מהסיפורים שאתם פותחים ומסיימים כדי להמליץ טוב יותר. הכול נשמר רק במכשיר הזה.",
  learnedPause: "השהה למידה מהקריאה",
  learnedReset: "אפס העדפות שנלמדו",
  installApp: "התקן כאפליקציה",
  installHint: "אייקון במסך הבית, מסך מלא, וקריאה גם עם רשת חלשה.",
  installIosHint: "באייפון: לחץ שיתוף ⬆ ואז ״הוסף למסך הבית״.",
  installChromeHint: "בכרום: לחץ ⋮ בתפריט הדפדפן ואז ״התקן אפליקציה״ / ״הוסף למסך הבית״.",
  installFirefoxHint: "בפיירפוקס: לחץ ⋮ בתפריט הדפדפן ואז ״הוסף למסך הבית״ / ״התקן״.",
  installOtherHint: "בדפדפן שלך: פתח את תפריט הדפדפן ובחר ״הוסף למסך הבית״ / ״התקן אפליקציה״.",
  installedApp: "האפליקציה מותקנת ✓",
  learnedTop: "למדנו שאתם אוהבים:",
  reasonLearned: "💛 כי קראתם {topic}",
  adminTitle: "🔐 ניהול סיפורים",
  storyUnavailable: "הסיפור הזה לא זמין כרגע.",
  adminPassword: "סיסמת אדמין",
  adminLogin: "כניסה",
  adminLogout: "יציאה",
  adminWrongPassword: "סיסמה שגויה",
  adminNotConfigured:
    "הכניסה עדיין לא מוגדרת: צריך להגדיר משתנה סביבה ADMIN_PASSWORD ב־Vercel ולפרוס מחדש.",
  adminLocalNote:
    "שימו לב: ההחלטות נשמרות כרגע במכשיר הזה בלבד (אין עדיין מסד נתונים), וחלות על האתר במכשיר הזה. בהמשך הן יעברו לשרת ויחולו על כולם.",
  adminOwnStories: "הסיפורים שלנו",
  adminPartnerStories: "סיפורי שותף",
  adminSearchPlaceholder: "חיפוש סיפור…",
  adminAll: "הכול",
  adminView: "צפייה",
  adminApprove: "אישור",
  adminSendToPending: "החזרה לבדיקה",
  adminHide: "הסתרה",
  adminDelete: "מחיקה",
  adminRestore: "שחזור",
  adminConfirmDelete: "למחוק את הסיפור מהאתר? אפשר לשחזר כאן בכל רגע.",
  adminStatus: {
    approved: "מאושר",
    pending: "ממתין לאישור",
    hidden: "מוסתר",
    deleted: "מחוק",
  },
  partnerCats: {
    animals: "🐰 חיות", bedtime: "🌙 לפני שינה", humor: "😄 מצחיק",
    adventures: "🧭 הרפתקאות", friendship: "🤝 חברות", nature: "🌿 טבע",
    values: "💛 ערכים", fables: "🦊 משלים", fantasy: "✨ פנטזיה",
    educational: "🎓 למידה", judaism: "🕯️ יהדות", family: "👨‍👩‍👧 משפחה",
    courage: "🦁 אומץ", kindness: "💗 טוב לב", patience: "🐢 סבלנות",
    "home-education": "🏠 חינוך ביתי", parasha: "📜 פרשת השבוע", transitions: "🌱 מעברים",
    overcoming: "💪 התגברות", sharing: "🤲 שיתוף", gratitude: "🙏 הכרת תודה",
    perseverance: "🐜 התמדה", imagination: "💭 דמיון", honesty: "🪞 כנות",
    empathy: "🫂 אמפתיה", responsibility: "🎒 אחריות", curiosity: "🔍 סקרנות", feelings: "💭 רגשות", "self-confidence": "🌟 ביטחון עצמי", independence: "🦋 עצמאות",
  },
  terms: {
    שינה: "שינה",
    לילה: "לילה",
    טבע: "טבע",
    רוגע: "רוגע",
    "סוף יום": "סוף יום",
    חיות: "חיות",
    "יום הולדת": "יום הולדת",
    מסיבה: "מסיבה",
    "טוב לב": "טוב לב",
    חברות: "חברות",
    "עזרה לזולת": "עזרה לזולת",
    גשם: "גשם",
    חורף: "חורף",
    משפחה: "משפחה",
    אומץ: "אומץ",
    רגשות: "רגשות",
    "התגברות על פחד": "התגברות על פחד",
    עבודה: "עבודה",
    עיר: "עיר",
    אוכל: "אוכל",
    סבלנות: "סבלנות",
    קהילה: "קהילה",
    זיכרון: "זיכרון",
    משחק: "משחק",
    שמחה: "שמחה",
  },
};

const en: Dict = {
  siteName: "Uncle David's Stories",
  tagline: "Learn languages through stories",
  metaDescription:
    "Stories in English, Spanish, French and Hebrew — the same illustrated story in every language, for children and adults, by level.",
  uiLanguage: "Interface language",
  privacy: "Privacy",
  dismiss: "Dismiss",
  welcome: "Hello and welcome 👋",
  heroText:
    "Learn English, Spanish, French and Hebrew through illustrated stories — read, listen, and switch language whenever you like. For children and adults, by level.",
  nativeLanguage: "My native language",
  learning: "I'm learning",
  level: "Level",
  allLevels: "All levels",
  audience: "Audience",
  everyone: "Everyone",
  age: "Age",
  allAges: "All ages",
  readingTime: "Reading time",
  anyTime: "Any length",
  upToMinutes: "Up to {minutes} minutes",
  searchStories: "Find stories",
  clearFilters: "Clear filters",
  featuredStory: "⭐ Story of the week",
  byAge: "By age",
  howMuchTime: "How much time do you have?",
  topicsAndTalk: "Topics, and what to talk about after the story",
  library: "The library",
  storiesCount: "({count} stories)",
  noStories: "No stories match these filters. Try a wider level or time.",
  readBadge: "✓ Read",
  levelBadge: "Level {level}",
  minutes: "⏱ {minutes} min",
  talkAfter: "💬 Talk about after the story: {values}",
  audienceLabels: {
    kids: "Children",
    adults: "Adults",
    both: "Children & adults",
  },
  ageGroups: {
    "0-2": "Ages 0–2 · short sentences & repetition",
    "3-5": "Ages 3–5 · simple stories",
    "6-10": "Ages 6–10 · richer plots",
    "11-17": "Ages 11–17 · teens",
    "18+": "Adults",
  },
  backToLibrary: "Back to the library",
  learningMeta: "Learning {language} · Level {level} · {age} · ⏱ {minutes} min",
  switchHint: "Switch the story language any time — same page, another language.",
  creditsAuthor: "By: {name}",
  creditsIllustrator: "Illustrations: {name}",
  creditsTranslator: "Translation: {name}",
  creditsSource: "Source: {name}",
  storyLanguage: "Story language",
  questions: "Comprehension questions",
  correct: "✅ Correct!",
  notQuite: "❌ Not quite — the correct answer is marked in green.",
  finishedScore: "Done: {correct} of {total} correct 🎉",
  markRead: "Mark as read",
  readUndo: "✓ Read — tap to undo",
  listen: "Listen",
  pause: "Pause",
  stopNarration: "Stop",
  restartNarration: "Restart",
  narrationSpeed: "Narration speed",
  loading: "⏳ Loading…",
  listenSentence: "Play the sentence",
  listenPage: "Play the page",
  storyAria: "The story",
  pictureBookAria: "Picture book",
  coverAlt: "Cover of {title}",
  pageAlt: "Illustration from page {page} of {title}",
  byAuthor: "by {name}",
  illustratorInline: "illustrations: {name}",
  prev: "Previous",
  next: "Next",
  startReading: "Start reading",
  cover: "Cover",
  pageOf: "Page {page} of {total}",
  pageNav: "Page navigation",
  mixedMode: "🌙 Mixed mode: learn a language inside the story",
  mixedModeShort: "🌙 Mixed",
  mixedExit: "Back to regular reading",
  mixedHint: "The story is in your language, and the character speaks the language you are learning — a little more at each level.",
  iKnow: "I know",
  imLearning: "I'm learning",
  howMuchTarget: "How much {language}?",
  dosageLabels: ["Words", "Sentences", "More", "All"],
  transliteration: "Transliteration",
  wordsLearned: "Words we learned 🌟",
  tapWordHint: "Tap a word in the new language to hear it again, slowly.",
  narrator: "Narrator",
  settings: "Settings",
  close: "Close",
  generalSettings: "General",
  thisStorySettings: "This story",
  autoAdvance: "Auto-advance while listening",
  autoAdvanceHint: "When narration ends, the story moves to the next page and keeps playing. Turn off to stay on the same page.",
  bookView: "Book view",
  bookViewHint: "Two pages side by side, like an open book.",
  pagesOf: "Pages {from}–{to} of {total}",
  navHome: "Home",
  navLibrary: "Library",
  continueReading: "Continue",
  seriesTitle: "🚪 David's Guest",
  seriesHint:
    "David hosts friends who speak another language — learn new words inside the story, in mixed mode.",
  episodeLabel: "Episode {number}",
  comingSoon: "Coming soon",
  sourceTitle: "🤝 In partnership with My Story",
  sourceHint:
    "Stories from Dov Bar's original site, \"My Story\" — read them right here; content loads live from the source, with no copy kept here.",
  sourceRead: "Read on the original site ↗",
  sourceCredit: "Written and illustrated by Dov Bar · My Story (my1story.top)",
  sourceHome: "Visit My Story ↗",
  partnerNewest: "✨ Newest for you",
  partnerRecommended: "💛 Recommended for you",
  partnerAgeQ: "How old is your child?",
  partnerTopicsQ: "What do you like?",
  partnerTimeQ: "How much time?",
  partnerBedtime: "🌙 Bedtime",
  partnerAdult: "Adult learner",
  partnerPrefsTitle: "Partner story preferences",
  partnerReset: "Reset preferences & feedback",
  partnerFavorite: "Favorite",
  partnerNotInterested: "Not interested",
  partnerReadHere: "Read here 📖",
  partnerLoadError:
    "We could not load this story from the source right now. You can read it on the original site:",
  partnerDiscussion: "Discussion questions",
  partnerCredits: "Credits",
  partnerCategoriesQ: "Categories",
  partnerThemesQ: "Values & themes",
  partnerOnlyAudio: "🎧 Only with narration",
  partnerOnlyNew: "✨ Only new",
  partnerHideRead: "Hide stories I already read",
  partnerLanguageQ: "Extra language version",
  partnerLangAny: "Any",
  partnerLangAr: "Also in Arabic",
  partnerLangEn: "Also in English",
  partnerSortQ: "Sort by",
  partnerSortNew: "Newest",
  partnerSortPopular: "Most read",
  partnerSortTitle: "Title",
  partnerNoResults: "No stories match the filters — try relaxing them in Settings ⚙️",
  loadMore: "More stories",
  searchPlaceholder: "🔎 Search a story…",
  searchNoResults: "No such story found",
  filters: "Filters",
  chipAll: "All",
  filtersActive: "Filters, {count} active",  reasonNew: "✨ New",
  reasonAge: "Fits age {age}",
  storyFiltersTitle: "Story filters",
  learnedTitle: "Preferences learned from reading",
  learnedHint: "The app learns from the stories you open and finish to recommend better. Everything stays on this device only.",
  learnedPause: "Pause learning from reading",
  learnedReset: "Reset learned preferences",
  installApp: "Install as an app",
  installHint: "Home-screen icon, full screen, and reading even on a weak connection.",
  installIosHint: "On iPhone: tap Share ⬆, then \"Add to Home Screen\".",
  installChromeHint: "In Chrome: tap ⋮ in the browser menu, then \"Install app\" / \"Add to Home screen\".",
  installFirefoxHint: "In Firefox: tap ⋮ in the browser menu, then \"Add to Home screen\" / \"Install\".",
  installOtherHint: "In your browser: open the browser menu and choose \"Add to Home screen\" / \"Install app\".",
  installedApp: "App installed ✓",
  learnedTop: "We learned you like:",
  reasonLearned: "💛 Because you read {topic}",
  adminTitle: "🔐 Story admin",
  storyUnavailable: "This story is not available right now.",
  adminPassword: "Admin password",
  adminLogin: "Log in",
  adminLogout: "Log out",
  adminWrongPassword: "Wrong password",
  adminNotConfigured:
    "Login is not set up yet: set the ADMIN_PASSWORD environment variable in Vercel and redeploy.",
  adminLocalNote:
    "Note: decisions are currently saved on this device only (no database yet) and apply to the site on this device. They will move to the server later and apply to everyone.",
  adminOwnStories: "Our stories",
  adminPartnerStories: "Partner stories",
  adminSearchPlaceholder: "Search a story…",
  adminAll: "All",
  adminView: "View",
  adminApprove: "Approve",
  adminSendToPending: "Send back to review",
  adminHide: "Hide",
  adminDelete: "Delete",
  adminRestore: "Restore",
  adminConfirmDelete: "Delete this story from the site? You can restore it here anytime.",
  adminStatus: {
    approved: "Approved",
    pending: "Pending approval",
    hidden: "Hidden",
    deleted: "Deleted",
  },
  partnerCats: {
    animals: "🐰 Animals", bedtime: "🌙 Bedtime", humor: "😄 Funny",
    adventures: "🧭 Adventures", friendship: "🤝 Friendship", nature: "🌿 Nature",
    values: "💛 Values", fables: "🦊 Fables", fantasy: "✨ Fantasy",
    educational: "🎓 Learning", judaism: "🕯️ Judaism", family: "👨‍👩‍👧 Family",
    courage: "🦁 Courage", kindness: "💗 Kindness", patience: "🐢 Patience",
    "home-education": "🏠 Home & routine", parasha: "📜 Weekly portion", transitions: "🌱 Transitions",
    overcoming: "💪 Overcoming", sharing: "🤲 Sharing", gratitude: "🙏 Gratitude",
    perseverance: "🐜 Perseverance", imagination: "💭 Imagination", honesty: "🪞 Honesty",
    empathy: "🫂 Empathy", responsibility: "🎒 Responsibility", curiosity: "🔍 Curiosity", feelings: "💭 Feelings", "self-confidence": "🌟 Self-confidence", independence: "🦋 Independence",
  },
  terms: {
    שינה: "Sleep",
    לילה: "Night",
    טבע: "Nature",
    רוגע: "Calm",
    "סוף יום": "End of day",
    חיות: "Animals",
    "יום הולדת": "Birthday",
    מסיבה: "Party",
    "טוב לב": "Kindness",
    חברות: "Friendship",
    "עזרה לזולת": "Helping others",
    גשם: "Rain",
    חורף: "Winter",
    משפחה: "Family",
    אומץ: "Courage",
    רגשות: "Feelings",
    "התגברות על פחד": "Overcoming fear",
    עבודה: "Work",
    עיר: "City",
    אוכל: "Food",
    סבלנות: "Patience",
    קהילה: "Community",
    זיכרון: "Memory",
    משחק: "Play",
    שמחה: "Joy",
  },
};

const es: Dict = {
  siteName: "Los cuentos del tío David",
  tagline: "Aprende idiomas con cuentos",
  metaDescription:
    "Cuentos en inglés, español, francés y hebreo — el mismo cuento ilustrado en cada idioma, para niños y adultos, por nivel.",
  uiLanguage: "Idioma de la interfaz",
  privacy: "Privacidad",
  dismiss: "Cerrar",
  welcome: "Hola y bienvenidos 👋",
  heroText:
    "Aprende inglés, español, francés y hebreo con cuentos ilustrados: lee, escucha y cambia de idioma cuando quieras. Para niños y adultos, por nivel.",
  nativeLanguage: "Mi idioma nativo",
  learning: "Estoy aprendiendo",
  level: "Nivel",
  allLevels: "Todos los niveles",
  audience: "Público",
  everyone: "Todos",
  age: "Edad",
  allAges: "Todas las edades",
  readingTime: "Tiempo de lectura",
  anyTime: "Sin límite",
  upToMinutes: "Hasta {minutes} minutos",
  searchStories: "Buscar cuentos",
  clearFilters: "Borrar filtros",
  featuredStory: "⭐ Cuento de la semana",
  byAge: "Por edad",
  howMuchTime: "¿Cuánto tiempo tienes?",
  topicsAndTalk: "Temas, y de qué hablar después del cuento",
  library: "La biblioteca",
  storiesCount: "({count} cuentos)",
  noStories: "Ningún cuento coincide con estos filtros. Prueba con otro nivel o tiempo.",
  readBadge: "✓ Leído",
  levelBadge: "Nivel {level}",
  minutes: "⏱ {minutes} min",
  talkAfter: "💬 Para hablar después del cuento: {values}",
  audienceLabels: {
    kids: "Niños",
    adults: "Adultos",
    both: "Niños y adultos",
  },
  ageGroups: {
    "0-2": "0–2 años · frases cortas y repeticiones",
    "3-5": "3–5 años · cuentos sencillos",
    "6-10": "6–10 años · tramas más ricas",
    "11-17": "11–17 años · adolescentes",
    "18+": "Adultos",
  },
  backToLibrary: "Volver a la biblioteca",
  learningMeta: "Aprendiendo {language} · Nivel {level} · {age} · ⏱ {minutes} min",
  switchHint: "Cambia el idioma del cuento cuando quieras: misma página, otro idioma.",
  creditsAuthor: "Autor: {name}",
  creditsIllustrator: "Ilustraciones: {name}",
  creditsTranslator: "Traducción: {name}",
  creditsSource: "Fuente: {name}",
  storyLanguage: "Idioma del cuento",
  questions: "Preguntas de comprensión",
  correct: "✅ ¡Correcto!",
  notQuite: "❌ No del todo: la respuesta correcta está marcada en verde.",
  finishedScore: "Terminado: {correct} de {total} correctas 🎉",
  markRead: "Marcar como leído",
  readUndo: "✓ Leído — toca para deshacer",
  listen: "Escuchar",
  pause: "Pausar",
  stopNarration: "Parar",
  restartNarration: "Reiniciar",
  narrationSpeed: "Velocidad de narración",
  loading: "⏳ Cargando…",
  listenSentence: "Escuchar la frase",
  listenPage: "Escuchar la página",
  storyAria: "El cuento",
  pictureBookAria: "Libro ilustrado",
  coverAlt: "Portada de {title}",
  pageAlt: "Ilustración de la página {page} de {title}",
  byAuthor: "de {name}",
  illustratorInline: "ilustraciones: {name}",
  prev: "Anterior",
  next: "Siguiente",
  startReading: "Empezar a leer",
  cover: "Portada",
  pageOf: "Página {page} de {total}",
  pageNav: "Navegación de páginas",
  mixedMode: "🌙 Modo mixto: aprende un idioma dentro del cuento",
  mixedModeShort: "🌙 Mixto",
  mixedExit: "Volver a la lectura normal",
  mixedHint: "El cuento está en tu idioma, y el personaje habla el idioma que aprendes, un poco más en cada nivel.",
  iKnow: "Yo sé",
  imLearning: "Estoy aprendiendo",
  howMuchTarget: "¿Cuánto {language}?",
  dosageLabels: ["Palabras", "Frases", "Más", "Todo"],
  transliteration: "Transliteración",
  wordsLearned: "Palabras que aprendimos 🌟",
  tapWordHint: "Toca una palabra en el idioma nuevo para escucharla otra vez, despacio.",
  narrator: "Narrador",
  settings: "Ajustes",
  close: "Cerrar",
  generalSettings: "General",
  thisStorySettings: "Este cuento",
  autoAdvance: "Avance automático al escuchar",
  autoAdvanceHint: "Cuando termina la narración, el cuento pasa a la página siguiente y sigue. Desactívalo para quedarte en la misma página.",
  bookView: "Vista de libro",
  bookViewHint: "Dos páginas una al lado de la otra, como un libro abierto.",
  pagesOf: "Páginas {from}–{to} de {total}",
  navHome: "Inicio",
  navLibrary: "Biblioteca",
  continueReading: "Seguir leyendo",
  seriesTitle: "🚪 El invitado de David",
  seriesHint:
    "David recibe a amigos que hablan otro idioma: aprende palabras nuevas dentro del cuento, en modo mixto.",
  episodeLabel: "Episodio {number}",
  comingSoon: "Próximamente",
  sourceTitle: "🤝 En colaboración con Mi cuento",
  sourceHint:
    "Cuentos del sitio original de Dov Bar, \"Mi cuento\": se leen aquí mismo; el contenido se carga en vivo desde la fuente, sin copia.",
  sourceRead: "Leer en el sitio original ↗",
  sourceCredit: "Texto e ilustraciones: Dov Bar · Mi cuento (my1story.top)",
  sourceHome: "Visitar Mi cuento ↗",
  partnerNewest: "✨ Lo más nuevo para ti",
  partnerRecommended: "💛 Recomendado para ti",
  partnerAgeQ: "¿Cuántos años tiene tu hijo/a?",
  partnerTopicsQ: "¿Qué les gusta?",
  partnerTimeQ: "¿Cuánto tiempo?",
  partnerBedtime: "🌙 Antes de dormir",
  partnerAdult: "Adulto que aprende",
  partnerPrefsTitle: "Preferencias de cuentos asociados",
  partnerReset: "Restablecer preferencias",
  partnerFavorite: "Favorito",
  partnerNotInterested: "No me interesa",
  partnerReadHere: "Leer aquí 📖",
  partnerLoadError:
    "No pudimos cargar este cuento desde la fuente ahora. Puedes leerlo en el sitio original:",
  partnerDiscussion: "Preguntas para conversar",
  partnerCredits: "Créditos",
  partnerCategoriesQ: "Categorías",
  partnerThemesQ: "Valores y temas",
  partnerOnlyAudio: "🎧 Solo con narración",
  partnerOnlyNew: "✨ Solo nuevos",
  partnerHideRead: "Ocultar cuentos ya leídos",
  partnerLanguageQ: "Versión en otro idioma",
  partnerLangAny: "Cualquiera",
  partnerLangAr: "También en árabe",
  partnerLangEn: "También en inglés",
  partnerSortQ: "Ordenar por",
  partnerSortNew: "Más nuevos",
  partnerSortPopular: "Más leídos",
  partnerSortTitle: "Título",
  partnerNoResults: "Ningún cuento coincide con los filtros: prueba a relajarlos en Ajustes ⚙️",
  loadMore: "Más cuentos",
  searchPlaceholder: "🔎 Buscar un cuento…",
  searchNoResults: "No se encontró ese cuento",
  filters: "Filtros",
  chipAll: "Todo",
  filtersActive: "Filtros, {count} activos",  reasonNew: "✨ Nuevo",
  reasonAge: "Para {age} años",
  storyFiltersTitle: "Filtros de cuentos",
  learnedTitle: "Preferencias aprendidas de la lectura",
  learnedHint: "La app aprende de los cuentos que abres y terminas para recomendar mejor. Todo se guarda solo en este dispositivo.",
  learnedPause: "Pausar el aprendizaje de la lectura",
  learnedReset: "Restablecer preferencias aprendidas",
  installApp: "Instalar como app",
  installHint: "Icono en la pantalla de inicio, pantalla completa y lectura incluso con mala conexión.",
  installIosHint: "En iPhone: toca Compartir ⬆ y luego \"Añadir a pantalla de inicio\".",
  installChromeHint: "En Chrome: toca ⋮ en el menú y luego \"Instalar aplicación\" / \"Añadir a pantalla de inicio\".",
  installFirefoxHint: "En Firefox: toca ⋮ en el menú y luego \"Añadir a pantalla de inicio\" / \"Instalar\".",
  installOtherHint: "En tu navegador: abre el menú y elige \"Añadir a pantalla de inicio\" / \"Instalar aplicación\".",
  installedApp: "App instalada ✓",
  learnedTop: "Aprendimos que te gusta:",
  reasonLearned: "💛 Porque leíste {topic}",
  adminTitle: "🔐 Administración de cuentos",
  storyUnavailable: "Este cuento no está disponible ahora.",
  adminPassword: "Contraseña de administrador",
  adminLogin: "Entrar",
  adminLogout: "Salir",
  adminWrongPassword: "Contraseña incorrecta",
  adminNotConfigured:
    "El acceso aún no está configurado: define la variable de entorno ADMIN_PASSWORD en Vercel y vuelve a desplegar.",
  adminLocalNote:
    "Nota: las decisiones se guardan por ahora solo en este dispositivo (aún no hay base de datos) y se aplican al sitio en este dispositivo. Más adelante pasarán al servidor y se aplicarán a todos.",
  adminOwnStories: "Nuestros cuentos",
  adminPartnerStories: "Cuentos asociados",
  adminSearchPlaceholder: "Buscar un cuento…",
  adminAll: "Todo",
  adminView: "Ver",
  adminApprove: "Aprobar",
  adminSendToPending: "Volver a revisión",
  adminHide: "Ocultar",
  adminDelete: "Eliminar",
  adminRestore: "Restaurar",
  adminConfirmDelete: "¿Eliminar este cuento del sitio? Puedes restaurarlo aquí cuando quieras.",
  adminStatus: {
    approved: "Aprobado",
    pending: "Pendiente de aprobación",
    hidden: "Oculto",
    deleted: "Eliminado",
  },
  partnerCats: {
    animals: "🐰 Animales", bedtime: "🌙 Antes de dormir", humor: "😄 Divertido",
    adventures: "🧭 Aventuras", friendship: "🤝 Amistad", nature: "🌿 Naturaleza",
    values: "💛 Valores", fables: "🦊 Fábulas", fantasy: "✨ Fantasía",
    educational: "🎓 Aprendizaje", judaism: "🕯️ Judaísmo", family: "👨‍👩‍👧 Familia",
    courage: "🦁 Valentía", kindness: "💗 Bondad", patience: "🐢 Paciencia",
    "home-education": "🏠 Hogar y rutina", parasha: "📜 Porción semanal", transitions: "🌱 Transiciones",
    overcoming: "💪 Superación", sharing: "🤲 Compartir", gratitude: "🙏 Gratitud",
    perseverance: "🐜 Perseverancia", imagination: "💭 Imaginación", honesty: "🪞 Honestidad",
    empathy: "🫂 Empatía", responsibility: "🎒 Responsabilidad", curiosity: "🔍 Curiosidad", feelings: "💭 Sentimientos", "self-confidence": "🌟 Confianza", independence: "🦋 Independencia",
  },
  terms: {
    שינה: "Sueño",
    לילה: "Noche",
    טבע: "Naturaleza",
    רוגע: "Calma",
    "סוף יום": "Fin del día",
    חיות: "Animales",
    "יום הולדת": "Cumpleaños",
    מסיבה: "Fiesta",
    "טוב לב": "Bondad",
    חברות: "Amistad",
    "עזרה לזולת": "Ayudar a otros",
    גשם: "Lluvia",
    חורף: "Invierno",
    משפחה: "Familia",
    אומץ: "Valentía",
    רגשות: "Sentimientos",
    "התגברות על פחד": "Superar el miedo",
    עבודה: "Trabajo",
    עיר: "Ciudad",
    אוכל: "Comida",
    סבלנות: "Paciencia",
    קהילה: "Comunidad",
    זיכרון: "Memoria",
    משחק: "Juego",
    שמחה: "Alegría",
  },
};

const fr: Dict = {
  siteName: "Les histoires de l'oncle David",
  tagline: "Apprends les langues avec des histoires",
  metaDescription:
    "Des histoires en anglais, espagnol, français et hébreu — la même histoire illustrée dans chaque langue, pour enfants et adultes, par niveau.",
  uiLanguage: "Langue de l'interface",
  privacy: "Confidentialité",
  dismiss: "Fermer",
  welcome: "Bonjour et bienvenue 👋",
  heroText:
    "Apprends l'anglais, l'espagnol, le français et l'hébreu avec des histoires illustrées : lis, écoute et change de langue quand tu veux. Pour enfants et adultes, par niveau.",
  nativeLanguage: "Ma langue maternelle",
  learning: "J'apprends",
  level: "Niveau",
  allLevels: "Tous les niveaux",
  audience: "Public",
  everyone: "Tout le monde",
  age: "Âge",
  allAges: "Tous les âges",
  readingTime: "Temps de lecture",
  anyTime: "Sans limite",
  upToMinutes: "Jusqu'à {minutes} minutes",
  searchStories: "Chercher des histoires",
  clearFilters: "Effacer les filtres",
  featuredStory: "⭐ Histoire de la semaine",
  byAge: "Par âge",
  howMuchTime: "Combien de temps as-tu ?",
  topicsAndTalk: "Thèmes, et de quoi parler après l'histoire",
  library: "La bibliothèque",
  storiesCount: "({count} histoires)",
  noStories: "Aucune histoire ne correspond à ces filtres. Essaie un autre niveau ou une autre durée.",
  readBadge: "✓ Lu",
  levelBadge: "Niveau {level}",
  minutes: "⏱ {minutes} min",
  talkAfter: "💬 À discuter après l'histoire : {values}",
  audienceLabels: {
    kids: "Enfants",
    adults: "Adultes",
    both: "Enfants et adultes",
  },
  ageGroups: {
    "0-2": "0–2 ans · phrases courtes et répétitions",
    "3-5": "3–5 ans · histoires simples",
    "6-10": "6–10 ans · intrigues plus riches",
    "11-17": "11–17 ans · adolescents",
    "18+": "Adultes",
  },
  backToLibrary: "Retour à la bibliothèque",
  learningMeta: "J'apprends {language} · Niveau {level} · {age} · ⏱ {minutes} min",
  switchHint: "Change la langue de l'histoire à tout moment — même page, autre langue.",
  creditsAuthor: "Par : {name}",
  creditsIllustrator: "Illustrations : {name}",
  creditsTranslator: "Traduction : {name}",
  creditsSource: "Source : {name}",
  storyLanguage: "Langue de l'histoire",
  questions: "Questions de compréhension",
  correct: "✅ Correct !",
  notQuite: "❌ Pas tout à fait — la bonne réponse est marquée en vert.",
  finishedScore: "Terminé : {correct} bonnes réponses sur {total} 🎉",
  markRead: "Marquer comme lu",
  readUndo: "✓ Lu — toucher pour annuler",
  listen: "Écouter",
  pause: "Pause",
  stopNarration: "Arrêter",
  restartNarration: "Recommencer",
  narrationSpeed: "Vitesse de narration",
  loading: "⏳ Chargement…",
  listenSentence: "Écouter la phrase",
  listenPage: "Écouter la page",
  storyAria: "L'histoire",
  pictureBookAria: "Livre illustré",
  coverAlt: "Couverture de {title}",
  pageAlt: "Illustration de la page {page} de {title}",
  byAuthor: "par {name}",
  illustratorInline: "illustrations : {name}",
  prev: "Précédent",
  next: "Suivant",
  startReading: "Commencer à lire",
  cover: "Couverture",
  pageOf: "Page {page} sur {total}",
  pageNav: "Navigation entre les pages",
  mixedMode: "🌙 Mode mixte : apprends une langue dans l'histoire",
  mixedModeShort: "🌙 Mixte",
  mixedExit: "Retour à la lecture normale",
  mixedHint: "L'histoire est dans ta langue, et le personnage parle la langue que tu apprends — un peu plus à chaque niveau.",
  iKnow: "Je connais",
  imLearning: "J'apprends",
  howMuchTarget: "Combien de {language} ?",
  dosageLabels: ["Mots", "Phrases", "Plus", "Tout"],
  transliteration: "Translittération",
  wordsLearned: "Les mots appris 🌟",
  tapWordHint: "Touche un mot dans la nouvelle langue pour l'entendre encore, lentement.",
  narrator: "Narrateur",
  settings: "Réglages",
  close: "Fermer",
  generalSettings: "Général",
  thisStorySettings: "Cette histoire",
  autoAdvance: "Avance automatique à l'écoute",
  autoAdvanceHint: "Quand la narration se termine, l'histoire passe à la page suivante et continue. Désactive pour rester sur la même page.",
  bookView: "Vue livre",
  bookViewHint: "Deux pages côte à côte, comme un livre ouvert.",
  pagesOf: "Pages {from}–{to} sur {total}",
  navHome: "Accueil",
  navLibrary: "Bibliothèque",
  continueReading: "Continuer",
  seriesTitle: "🚪 L'invité de David",
  seriesHint:
    "David accueille des amis qui parlent une autre langue : apprends de nouveaux mots dans l'histoire, en mode mixte.",
  episodeLabel: "Épisode {number}",
  comingSoon: "Bientôt",
  sourceTitle: "🤝 En partenariat avec Mon histoire",
  sourceHint:
    "Des histoires du site d'origine de Dov Bar, \"Mon histoire\" — à lire ici même ; le contenu est chargé en direct depuis la source, sans copie.",
  sourceRead: "Lire sur le site d'origine ↗",
  sourceCredit: "Texte et illustrations : Dov Bar · Mon histoire (my1story.top)",
  sourceHome: "Visiter Mon histoire ↗",
  partnerNewest: "✨ Les nouveautés pour toi",
  partnerRecommended: "💛 Recommandé pour toi",
  partnerAgeQ: "Quel âge a ton enfant ?",
  partnerTopicsQ: "Qu'est-ce que vous aimez ?",
  partnerTimeQ: "Combien de temps ?",
  partnerBedtime: "🌙 Avant de dormir",
  partnerAdult: "Adulte qui apprend",
  partnerPrefsTitle: "Préférences des histoires partenaires",
  partnerReset: "Réinitialiser les préférences",
  partnerFavorite: "Favori",
  partnerNotInterested: "Pas intéressé",
  partnerReadHere: "Lire ici 📖",
  partnerLoadError:
    "Impossible de charger cette histoire depuis la source pour le moment. Vous pouvez la lire sur le site d'origine :",
  partnerDiscussion: "Questions pour discuter",
  partnerCredits: "Crédits",
  partnerCategoriesQ: "Catégories",
  partnerThemesQ: "Valeurs et thèmes",
  partnerOnlyAudio: "🎧 Avec narration seulement",
  partnerOnlyNew: "✨ Nouveautés seulement",
  partnerHideRead: "Masquer les histoires déjà lues",
  partnerLanguageQ: "Version dans une autre langue",
  partnerLangAny: "Peu importe",
  partnerLangAr: "Aussi en arabe",
  partnerLangEn: "Aussi en anglais",
  partnerSortQ: "Trier par",
  partnerSortNew: "Plus récentes",
  partnerSortPopular: "Plus lues",
  partnerSortTitle: "Titre",
  partnerNoResults: "Aucune histoire ne correspond aux filtres — essayez de les assouplir dans les Réglages ⚙️",
  loadMore: "Plus d'histoires",
  searchPlaceholder: "🔎 Rechercher une histoire…",
  searchNoResults: "Histoire introuvable",
  filters: "Filtres",
  chipAll: "Tout",
  filtersActive: "Filtres, {count} actifs",
  reasonNew: "✨ Nouveau",
  reasonAge: "Pour les {age} ans",
  storyFiltersTitle: "Filtres d'histoires",
  learnedTitle: "Préférences apprises de la lecture",
  learnedHint: "L'app apprend des histoires que vous ouvrez et terminez pour mieux recommander. Tout reste sur cet appareil uniquement.",
  learnedPause: "Mettre l'apprentissage en pause",
  learnedReset: "Réinitialiser les préférences apprises",
  installApp: "Installer comme application",
  installHint: "Icône sur l’écran d’accueil, plein écran et lecture même avec une faible connexion.",
  installIosHint: "Sur iPhone : touchez Partager ⬆, puis « Sur l’écran d’accueil ».",
  installChromeHint: "Dans Chrome : touchez ⋮ dans le menu, puis « Installer l’application » / « Ajouter à l’écran d’accueil ».",
  installFirefoxHint: "Dans Firefox : touchez ⋮ dans le menu, puis « Ajouter à l’écran d’accueil » / « Installer ».",
  installOtherHint: "Dans votre navigateur : ouvrez le menu et choisissez « Ajouter à l’écran d’accueil » / « Installer l’application ».",
  installedApp: "Application installée ✓",
  learnedTop: "Nous avons appris que vous aimez :",
  reasonLearned: "💛 Parce que vous avez lu {topic}",
  adminTitle: "🔐 Administration des histoires",
  storyUnavailable: "Cette histoire n'est pas disponible pour le moment.",
  adminPassword: "Mot de passe admin",
  adminLogin: "Se connecter",
  adminLogout: "Se déconnecter",
  adminWrongPassword: "Mot de passe incorrect",
  adminNotConfigured:
    "La connexion n'est pas encore configurée : définissez la variable d'environnement ADMIN_PASSWORD dans Vercel et redéployez.",
  adminLocalNote:
    "Note : les décisions sont pour l'instant enregistrées sur cet appareil uniquement (pas encore de base de données) et s'appliquent au site sur cet appareil. Elles passeront plus tard sur le serveur et s'appliqueront à tous.",
  adminOwnStories: "Nos histoires",
  adminPartnerStories: "Histoires partenaires",
  adminSearchPlaceholder: "Rechercher une histoire…",
  adminAll: "Tout",
  adminView: "Voir",
  adminApprove: "Approuver",
  adminSendToPending: "Renvoyer en révision",
  adminHide: "Masquer",
  adminDelete: "Supprimer",
  adminRestore: "Restaurer",
  adminConfirmDelete: "Supprimer cette histoire du site ? Vous pourrez la restaurer ici à tout moment.",
  adminStatus: {
    approved: "Approuvée",
    pending: "En attente d'approbation",
    hidden: "Masquée",
    deleted: "Supprimée",
  },
  partnerCats: {
    animals: "🐰 Animaux", bedtime: "🌙 Avant de dormir", humor: "😄 Drôle",
    adventures: "🧭 Aventures", friendship: "🤝 Amitié", nature: "🌿 Nature",
    values: "💛 Valeurs", fables: "🦊 Fables", fantasy: "✨ Fantaisie",
    educational: "🎓 Apprentissage", judaism: "🕯️ Judaïsme", family: "👨‍👩‍👧 Famille",
    courage: "🦁 Courage", kindness: "💗 Gentillesse", patience: "🐢 Patience",
    "home-education": "🏠 Maison et routine", parasha: "📜 Paracha", transitions: "🌱 Transitions",
    overcoming: "💪 Dépassement", sharing: "🤲 Partage", gratitude: "🙏 Gratitude",
    perseverance: "🐜 Persévérance", imagination: "💭 Imagination", honesty: "🪞 Honnêteté",
    empathy: "🫂 Empathie", responsibility: "🎒 Responsabilité", curiosity: "🔍 Curiosité", feelings: "💭 Émotions", "self-confidence": "🌟 Confiance en soi", independence: "🦋 Autonomie",
  },
  terms: {
    שינה: "Sommeil",
    לילה: "Nuit",
    טבע: "Nature",
    רוגע: "Calme",
    "סוף יום": "Fin de journée",
    חיות: "Animaux",
    "יום הולדת": "Anniversaire",
    מסיבה: "Fête",
    "טוב לב": "Gentillesse",
    חברות: "Amitié",
    "עזרה לזולת": "Aider les autres",
    גשם: "Pluie",
    חורף: "Hiver",
    משפחה: "Famille",
    אומץ: "Courage",
    רגשות: "Sentiments",
    "התגברות על פחד": "Surmonter la peur",
    עבודה: "Travail",
    עיר: "Ville",
    אוכל: "Nourriture",
    סבלנות: "Patience",
    קהילה: "Communauté",
    זיכרון: "Mémoire",
    משחק: "Jeu",
    שמחה: "Joie",
  },
};

export const DICT: Record<Lang, Dict> = { he, en, es, fr };

/** Fill {placeholders} in a dictionary template. */
export function fill(
  template: string,
  vars: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match,
  );
}

/** Translate a topic/value term stored in story data; unknown terms pass through. */
export function term(dict: Dict, value: string): string {
  return dict.terms[value] ?? value;
}
