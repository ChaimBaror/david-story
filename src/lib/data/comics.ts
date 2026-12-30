import type { Lang, StoryInput } from "@/lib/types";

/**
 * Kids' comics ("קומיקס לילדים") — original Sipurei Dod stories told in
 * panels with speech bubbles. The themes are classic human-relations
 * ideas (really listening, honest appreciation, not criticizing…)
 * retold in our own words for children; no text is copied from any
 * book. Family characters only, modest clothing, wholesome plots.
 * Hebrew with nikud is the source; en/es/fr are faithful per-bubble
 * translations of the same story. Illustrations are original SVGs
 * (scripts/generate-comic-illustrations.py).
 */
const COMIC_CREDITS = {
  author: "סיפור מקורי של סיפורי דוד",
  illustrator: "סיפורי דוד",
  source: "סיפור מקורי של סיפורי דוד",
};

export const COMIC_STORIES: StoryInput[] = [
  {
    id: "david-listens-comic",
    slug: "david-listens-comic",
    format: "comic",
    coverImage: "/stories/david-listens-comic/cover.svg",
    level: "A1",
    audience: "kids",
    ageGroup: "6-10",
    minutes: 3,
    publishedAt: "2026-12-30",
    featured: false,
    topics: ["משפחה"],
    tags: ["קומיקס", "הקשבה"],
    values: ["הקשבה", "סבלנות", "עזרה לזולת"],
    titles: {
      en: "David Listens",
      es: "David escucha",
      fr: "David écoute",
      he: "האוזניים של דוד",
    },
    summaries: {
      en: "Yael has a story to tell, but Uncle David keeps guessing the ending. When he puts his tools down and really listens, her story can finally bloom.",
      es: "Yael tiene una historia que contar, pero el tío David no deja de adivinar el final. Cuando deja sus herramientas y escucha de verdad, su historia por fin florece.",
      fr: "Yael a une histoire à raconter, mais l'oncle David devine sans cesse la fin. Quand il pose ses outils et écoute vraiment, son histoire peut enfin fleurir.",
      he: "ליעל יש סיפור לספר, אבל דוד מנחש כל הזמן את הסוף. כשהוא מניח את הכלים ומקשיב באמת, הסיפור שלה סוף־סוף פורח.",
    },
    panels: [
      {
        id: "listen-1",
        image: "/stories/david-listens-comic/panel-01.svg",
        caption: {
          en: "One morning in Uncle David's garden…",
          es: "Una mañana en el jardín del tío David…",
          fr: "Un matin dans le jardin de l'oncle David…",
          he: "בוקר אחד בגינה של דוד...",
        },
        captionNikud: "בֹּקֶר אֶחָד בַּגִּנָּה שֶׁל דָּוִד...",
        bubbles: [
          {
            speaker: "yael",
            side: "start",
            kind: "shout",
            text: {
              en: "Uncle David, Uncle David! I have a story!",
              es: "¡Tío David, tío David! ¡Tengo una historia!",
              fr: "Oncle David, oncle David ! J'ai une histoire !",
              he: "דוד, דוד! יש לי סיפור!",
            },
            textNikud: "דָּוִד, דָּוִד! יֵשׁ לִי סִפּוּר!",
          },
          {
            speaker: "david",
            side: "end",
            text: {
              en: "Mmm… just a moment, Yael.",
              es: "Mmm… un momento, Yael.",
              fr: "Mmm… un instant, Yael.",
              he: "מממ... רק רגע, יעל.",
            },
            textNikud: "מְמְמ... רַק רֶגַע, יָעֵל.",
          },
        ],
      },
      {
        id: "listen-2",
        image: "/stories/david-listens-comic/panel-02.svg",
        bubbles: [
          {
            speaker: "yael",
            side: "start",
            text: {
              en: "I planted a tiny seed at school, and…",
              es: "Planté una semilla pequeña en la escuela, y…",
              fr: "J'ai planté une petite graine à l'école, et…",
              he: "שתלתי זרע קטן בבית הספר, ו...",
            },
            textNikud: "שָׁתַלְתִּי זֶרַע קָטָן בְּבֵית הַסֵּפֶר, וְ...",
          },
          {
            speaker: "david",
            side: "end",
            text: {
              en: "Wait, wait. The clock is almost ready.",
              es: "Espera, espera. El reloj casi está listo.",
              fr: "Attends, attends. L'horloge est presque prête.",
              he: "רגע, רגע. השעון כמעט מוכן.",
            },
            textNikud: "רֶגַע, רֶגַע. הַשָּׁעוֹן כִּמְעַט מוּכָן.",
          },
        ],
      },
      {
        id: "listen-3",
        image: "/stories/david-listens-comic/panel-03.svg",
        bubbles: [
          {
            speaker: "david",
            side: "end",
            text: {
              en: "And a flower grew? A tree? A fish?!",
              es: "¿Y creció una flor? ¿Un árbol? ¿¡Un pez?!",
              fr: "Et une fleur a poussé ? Un arbre ? Un poisson ?!",
              he: "וצמח פרח? עץ? דג?!",
            },
            textNikud: "וְצָמַח פֶּרַח? עֵץ? דָּג?!",
          },
          {
            speaker: "yael",
            side: "start",
            text: {
              en: "No… that's not my story.",
              es: "No… esa no es mi historia.",
              fr: "Non… ce n'est pas mon histoire.",
              he: "לא... זה לא הסיפור שלי.",
            },
            textNikud: "לֹא... זֶה לֹא הַסִּפּוּר שֶׁלִּי.",
          },
        ],
      },
      {
        id: "listen-4",
        image: "/stories/david-listens-comic/panel-04.svg",
        caption: {
          en: "Yael went quiet. Her heart felt sad.",
          es: "Yael se quedó callada. Su corazón estaba triste.",
          fr: "Yael s'est tue. Son cœur était triste.",
          he: "יעל שתקה. הלב שלה היה עצוב.",
        },
        captionNikud: "יָעֵל שָׁתְקָה. הַלֵּב שֶׁלָּהּ הָיָה עָצוּב.",
        bubbles: [
          {
            speaker: "david",
            side: "end",
            kind: "thought",
            text: {
              en: "Why is she so quiet?",
              es: "¿Por qué está tan callada?",
              fr: "Pourquoi est-elle si silencieuse ?",
              he: "למה היא שותקת?",
            },
            textNikud: "לָמָּה הִיא שׁוֹתֶקֶת?",
          },
        ],
      },
      {
        id: "listen-5",
        image: "/stories/david-listens-comic/panel-05.svg",
        bubbles: [
          {
            speaker: "david",
            side: "end",
            text: {
              en: "Sorry, Yael. I put the tools down. Now I will really listen. Tell me from the beginning.",
              es: "Perdón, Yael. Dejé las herramientas. Ahora voy a escuchar de verdad. Cuéntame desde el principio.",
              fr: "Pardon, Yael. J'ai posé les outils. Maintenant, je vais vraiment écouter. Raconte depuis le début.",
              he: "סליחה, יעל. הנחתי את הכלים. עכשיו אני מקשיב באמת. ספרי מההתחלה.",
            },
            textNikud:
              "סְלִיחָה, יָעֵל. הִנַּחְתִּי אֶת הַכֵּלִים. עַכְשָׁו אֲנִי מַקְשִׁיב בֶּאֱמֶת. סַפְּרִי מֵהַהַתְחָלָה.",
          },
          {
            speaker: "yael",
            side: "start",
            text: {
              en: "Will you really listen?",
              es: "¿De verdad vas a escuchar?",
              fr: "Tu vas vraiment écouter ?",
              he: "באמת תקשיב?",
            },
            textNikud: "בֶּאֱמֶת תַּקְשִׁיב?",
          },
        ],
      },
      {
        id: "listen-6",
        image: "/stories/david-listens-comic/panel-06.svg",
        bubbles: [
          {
            speaker: "yael",
            side: "start",
            text: {
              en: "I planted a tiny seed in the soil. I waited and waited…",
              es: "Planté una semilla pequeña en la tierra. Esperé y esperé…",
              fr: "J'ai planté une petite graine dans la terre. J'ai attendu et attendu…",
              he: "שתלתי זרע קטן באדמה. חיכיתי וחיכיתי...",
            },
            textNikud: "שָׁתַלְתִּי זֶרַע קָטָן בָּאֲדָמָה. חִכִּיתִי וְחִכִּיתִי...",
          },
          {
            speaker: "david",
            side: "end",
            text: {
              en: "And then what happened?",
              es: "¿Y luego qué pasó?",
              fr: "Et ensuite, que s'est-il passé ?",
              he: "ואז מה קרה?",
            },
            textNikud: "וְאָז מָה קָרָה?",
          },
        ],
      },
      {
        id: "listen-7",
        image: "/stories/david-listens-comic/panel-07.svg",
        bubbles: [
          {
            speaker: "yael",
            side: "start",
            text: {
              en: "I watered it. A day passed, a night passed, and nothing grew.",
              es: "La regué. Pasó un día, pasó una noche, y no creció nada.",
              fr: "Je l'ai arrosée. Un jour a passé, une nuit a passé, et rien n'a poussé.",
              he: "השקיתי במים. עבר יום, עבר לילה, ושום דבר לא צמח.",
            },
            textNikud:
              "הִשְׁקֵיתִי בְּמַיִם. עָבַר יוֹם, עָבַר לַיְלָה, וְשׁוּם דָּבָר לֹא צָמַח.",
          },
          {
            speaker: "david",
            side: "end",
            text: {
              en: "You waited patiently.",
              es: "Esperaste con paciencia.",
              fr: "Tu as attendu patiemment.",
              he: "חיכית בסבלנות.",
            },
            textNikud: "חִכִּית בְּסַבְלָנוּת.",
          },
        ],
      },
      {
        id: "listen-8",
        image: "/stories/david-listens-comic/panel-08.svg",
        bubbles: [
          {
            speaker: "yael",
            side: "start",
            kind: "shout",
            text: {
              en: "And then… a green sprout!",
              es: "¡Y luego… un brote verde!",
              fr: "Et ensuite… une pousse verte !",
              he: "ואז... נבט ירוק!",
            },
            textNikud: "וְאָז... נֶבֶט יָרֹק!",
          },
          {
            speaker: "david",
            side: "end",
            text: {
              en: "How wonderful!",
              es: "¡Qué bonito!",
              fr: "Comme c'est beau !",
              he: "איזה יופי!",
            },
            textNikud: "אֵיזֶה יֹפִי!",
          },
        ],
      },
      {
        id: "listen-9",
        image: "/stories/david-listens-comic/panel-09.svg",
        bubbles: [
          {
            speaker: "yael",
            side: "start",
            text: {
              en: "I also helped my cousin Noa water her pot.",
              es: "También ayudé a mi prima Noa a regar su maceta.",
              fr: "J'ai aussi aidé ma cousine Noa à arroser son pot.",
              he: "גם עזרתי לנועה בת הדודה להשקות את העציץ שלה.",
            },
            textNikud: "גַּם עָזַרְתִּי לְנֹעָה בַּת הַדּוֹדָה לְהַשְׁקוֹת אֶת הָעָצִיץ שֶׁלָּהּ.",
          },
          {
            speaker: "noa",
            side: "end",
            text: {
              en: "Thank you, Yael!",
              es: "¡Gracias, Yael!",
              fr: "Merci, Yael !",
              he: "תודה, יעל!",
            },
            textNikud: "תּוֹדָה, יָעֵל!",
          },
        ],
      },
      {
        id: "listen-10",
        image: "/stories/david-listens-comic/panel-10.svg",
        caption: {
          en: "When we really listen, the heart hears.",
          es: "Cuando escuchamos de verdad, el corazón oye.",
          fr: "Quand on écoute vraiment, le cœur entend.",
          he: "כשמקשיבים באמת, הלב שומע.",
        },
        captionNikud: "כְּשֶׁמַּקְשִׁיבִים בֶּאֱמֶת, הַלֵּב שׁוֹמֵעַ.",
        bubbles: [
          {
            speaker: "david",
            side: "start",
            text: {
              en: "I heard every word. You waited, you watered, and you helped.",
              es: "Escuché cada palabra. Esperaste, regaste y ayudaste.",
              fr: "J'ai entendu chaque mot. Tu as attendu, arrosé et aidé.",
              he: "שמעתי כל מילה. חיכית, השקית ועזרת.",
            },
            textNikud: "שָׁמַעְתִּי כָּל מִלָּה. חִכִּית, הִשְׁקֵית וְעָזַרְתְּ.",
          },
          {
            speaker: "yael",
            side: "end",
            kind: "shout",
            text: {
              en: "You listened to me, Uncle David!",
              es: "¡Me escuchaste, tío David!",
              fr: "Tu m'as écoutée, oncle David !",
              he: "הקשבת לי, דוד!",
            },
            textNikud: "הִקְשַׁבְתָּ לִי, דָּוִד!",
          },
        ],
      },
    ],
    questions: [
      {
        id: "listen-q1",
        prompt: {
          en: "What did Uncle David do when he saw Yael was sad?",
          es: "¿Qué hizo el tío David cuando vio que Yael estaba triste?",
          fr: "Qu'a fait l'oncle David quand il a vu que Yael était triste ?",
          he: "מה עשה דוד כשהבין שיעל עצובה?",
        },
        options: {
          en: ["He put the tools down and listened", "He kept fixing the clock", "He went to sleep"],
          es: ["Dejó las herramientas y escuchó", "Siguió arreglando el reloj", "Se fue a dormir"],
          fr: ["Il a posé les outils et a écouté", "Il a continué à réparer l'horloge", "Il est allé dormir"],
          he: ["הניח את הכלים והקשיב", "המשיך לתקן את השעון", "הלך לישון"],
        },
        correctIndex: 0,
      },
      {
        id: "listen-q2",
        prompt: {
          en: "What grew in Yael's pot?",
          es: "¿Qué creció en la maceta de Yael?",
          fr: "Qu'est-ce qui a poussé dans le pot de Yael ?",
          he: "מה צמח בעציץ של יעל?",
        },
        options: {
          en: ["A fish", "A green sprout", "A big tree"],
          es: ["Un pez", "Un brote verde", "Un árbol grande"],
          fr: ["Un poisson", "Une pousse verte", "Un grand arbre"],
          he: ["דג", "נבט ירוק", "עץ גדול"],
        },
        correctIndex: 1,
      },
      {
        id: "listen-q3",
        prompt: {
          en: "What did we learn from the story?",
          es: "¿Qué aprendimos de la historia?",
          fr: "Qu'avons-nous appris de cette histoire ?",
          he: "מה למדנו מהסיפור?",
        },
        options: {
          en: ["To guess the ending quickly", "To talk without stopping", "To really listen until the end"],
          es: ["A adivinar el final rápido", "A hablar sin parar", "A escuchar de verdad hasta el final"],
          fr: ["À deviner vite la fin", "À parler sans s'arrêter", "À écouter vraiment jusqu'à la fin"],
          he: ["לנחש את הסוף מהר", "לדבר בלי הפסקה", "להקשיב באמת עד הסוף"],
        },
        correctIndex: 2,
      },
    ],
    credits: COMIC_CREDITS,
  },
];

/**
 * The comics shelf: published comics link by slug; the rest are
 * "coming soon" cards for the next human-relations themes, in order.
 */
export interface ComicEpisode {
  number: number;
  slug: string | null;
  titles: Record<Lang, string>;
  topic: Record<Lang, string>;
}

export const COMIC_EPISODES: ComicEpisode[] = [
  {
    number: 1,
    slug: "david-listens-comic",
    titles: {
      en: "David Listens",
      es: "David escucha",
      fr: "David écoute",
      he: "האוזניים של דוד",
    },
    topic: {
      en: "Really listening to others",
      es: "Escuchar de verdad a los demás",
      fr: "Écouter vraiment les autres",
      he: "להקשיב באמת לאחרים",
    },
  },
  {
    number: 2,
    slug: null,
    titles: {
      en: "A Kind Word",
      es: "Una palabra amable",
      fr: "Un mot gentil",
      he: "מילה טובה",
    },
    topic: {
      en: "Honest appreciation",
      es: "Aprecio sincero",
      fr: "Appréciation sincère",
      he: "הערכה כנה",
    },
  },
  {
    number: 3,
    slug: null,
    titles: {
      en: "Instead of Blaming",
      es: "En vez de culpar",
      fr: "Au lieu de blâmer",
      he: "במקום להאשים",
    },
    topic: {
      en: "Not criticizing others",
      es: "No criticar a los demás",
      fr: "Ne pas critiquer les autres",
      he: "לא לבקר אחרים",
    },
  },
  {
    number: 4,
    slug: null,
    titles: {
      en: "What's Your Name?",
      es: "¿Cómo te llamas?",
      fr: "Comment tu t'appelles ?",
      he: "איך קוראים לך?",
    },
    topic: {
      en: "Remembering people's names",
      es: "Recordar los nombres",
      fr: "Se souvenir des prénoms",
      he: "לזכור שמות של אנשים",
    },
  },
  {
    number: 5,
    slug: null,
    titles: {
      en: "In Her Shoes",
      es: "En su lugar",
      fr: "À sa place",
      he: "במקומה",
    },
    topic: {
      en: "Seeing from the other's point of view",
      es: "Ver desde el punto de vista del otro",
      fr: "Voir du point de vue de l'autre",
      he: "לראות מנקודת מבטו של האחר",
    },
  },
];
