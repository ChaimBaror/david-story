import type { StoryInput } from "@/lib/types";

/**
 * Original picture-book stories written and illustrated for Sipurei Dod
 * (2026-12-30, at the project owner's request for stories of our own
 * instead of copies). Hebrew with nikud is the source text; English,
 * Spanish and French are faithful per-page translations of the same
 * story. Character names use the customary form in each language
 * (נועה / Noa; פיפ / Pip). Illustrations are original SVG scenes under
 * public/stories/<slug>/, drawn for these stories.
 */
const ORIGINAL_CREDITS = {
  author: "סיפור מקורי של סיפורי דוד",
  illustrator: "סיפורי דוד",
  source: "סיפור מקורי של סיפורי דוד",
};

export const ORIGINAL_PICTURE_BOOKS: StoryInput[] = [
  {
    id: "noas-red-ball",
    slug: "noas-red-ball",
    coverImage: "/stories/noas-red-ball/cover.svg",
    level: "A1",
    audience: "kids",
    ageGroup: "0-2",
    minutes: 2,
    publishedAt: "2026-12-30",
    featured: false,
    topics: ["חיות", "משחק"],
    values: ["שמחה", "חברות"],
    titles: {
      en: "Noa's Red Ball",
      es: "La pelota roja de Noa",
      fr: "Le ballon rouge de Noa",
      he: "הכדור האדום של נועה",
    },
    pages: [
      {
        id: "ball-1",
        image: "/stories/noas-red-ball/page-01.svg",
        textNikud: "נֹעָה מְשַׂחֶקֶת בְּכַדּוּר אָדֹם. הַכַּדּוּר מִתְגַּלְגֵּל, מִתְגַּלְגֵּל...",
        text: {
          en: "Noa plays with a red ball. The ball rolls and rolls...",
          es: "Noa juega con una pelota roja. La pelota rueda y rueda...",
          fr: "Noa joue avec un ballon rouge. Le ballon roule et roule...",
          he: "נועה משחקת בכדור אדום. הכדור מתגלגל, מתגלגל...",
        },
        glosses: [
          {
            forms: { en: "ball", es: "pelota", fr: "ballon", he: "בכדור" },
            meaning: { en: "ball", es: "pelota", fr: "ballon", he: "כדור" },
          },
        ],
      },
      {
        id: "ball-2",
        image: "/stories/noas-red-ball/page-02.svg",
        textNikud: "הַכַּדּוּר מִתְגַּלְגֵּל אֶל הֶחָתוּל. הֶחָתוּל אוֹמֵר: מְיָאוּ!",
        text: {
          en: "The ball rolls to the cat. The cat says: Meow!",
          es: "La pelota rueda hasta el gato. El gato dice: ¡Miau!",
          fr: "Le ballon roule jusqu'au chat. Le chat dit : Miaou !",
          he: "הכדור מתגלגל אל החתול. החתול אומר: מיאו!",
        },
        glosses: [
          {
            forms: { en: "cat", es: "gato", fr: "chat", he: "החתול" },
            meaning: { en: "cat", es: "gato", fr: "chat", he: "חתול" },
          },
        ],
      },
      {
        id: "ball-3",
        image: "/stories/noas-red-ball/page-03.svg",
        textNikud: "הַכַּדּוּר מִתְגַּלְגֵּל אֶל הַכֶּלֶב. הַכֶּלֶב אוֹמֵר: הַב הַב!",
        text: {
          en: "The ball rolls to the dog. The dog says: Woof woof!",
          es: "La pelota rueda hasta el perro. El perro dice: ¡Guau guau!",
          fr: "Le ballon roule jusqu'au chien. Le chien dit : Ouaf ouaf !",
          he: "הכדור מתגלגל אל הכלב. הכלב אומר: הב הב!",
        },
        glosses: [
          {
            forms: { en: "dog", es: "perro", fr: "chien", he: "הכלב" },
            meaning: { en: "dog", es: "perro", fr: "chien", he: "כלב" },
          },
        ],
      },
      {
        id: "ball-4",
        image: "/stories/noas-red-ball/page-04.svg",
        textNikud: "הַכַּדּוּר מִתְגַּלְגֵּל אֶל הַבַּרְוָז. הַבַּרְוָז אוֹמֵר: גַּע גַּע!",
        text: {
          en: "The ball rolls to the duck. The duck says: Quack quack!",
          es: "La pelota rueda hasta el pato. El pato dice: ¡Cua cua!",
          fr: "Le ballon roule jusqu'au canard. Le canard dit : Coin coin !",
          he: "הכדור מתגלגל אל הברווז. הברווז אומר: גע גע!",
        },
        glosses: [
          {
            forms: { en: "duck", es: "pato", fr: "canard", he: "הברווז" },
            meaning: { en: "duck", es: "pato", fr: "canard", he: "ברווז" },
          },
        ],
      },
      {
        id: "ball-5",
        image: "/stories/noas-red-ball/page-05.svg",
        textNikud: "הַכַּדּוּר מִתְגַּלְגֵּל אֶל סַבְתָּא. סַבְתָּא צוֹחֶקֶת: חָה חָה!",
        text: {
          en: "The ball rolls to Grandma. Grandma laughs: Ha ha!",
          es: "La pelota rueda hasta la abuela. La abuela se ríe: ¡Ja ja!",
          fr: "Le ballon roule jusqu'à mamie. Mamie rit : Ha ha !",
          he: "הכדור מתגלגל אל סבתא. סבתא צוחקת: חה חה!",
        },
        glosses: [],
      },
      {
        id: "ball-6",
        image: "/stories/noas-red-ball/page-06.svg",
        textNikud: "הַכַּדּוּר מִתְגַּלְגֵּל בַּחֲזָרָה אֶל נֹעָה.",
        text: {
          en: "The ball rolls back to Noa.",
          es: "La pelota vuelve rodando hasta Noa.",
          fr: "Le ballon revient en roulant jusqu'à Noa.",
          he: "הכדור מתגלגל בחזרה אל נועה.",
        },
        glosses: [],
      },
      {
        id: "ball-7",
        image: "/stories/noas-red-ball/page-07.svg",
        textNikud: "נֹעָה מְחַבֶּקֶת אֶת הַכַּדּוּר. \"שׁוּב!\" הִיא אוֹמֶרֶת.",
        text: {
          en: "Noa hugs the ball. \"Again!\" she says.",
          es: "Noa abraza la pelota. —¡Otra vez! —dice.",
          fr: "Noa serre le ballon dans ses bras. « Encore ! » dit-elle.",
          he: "נועה מחבקת את הכדור. \"שוב!\" היא אומרת.",
        },
        glosses: [],
      },
    ],
    questions: [
      {
        id: "ball-q1",
        prompt: {
          en: "What color is the ball?",
          es: "¿De qué color es la pelota?",
          fr: "De quelle couleur est le ballon ?",
          he: "מה צבע הכדור?",
        },
        options: {
          en: ["Red", "Blue", "Green"],
          es: ["Roja", "Azul", "Verde"],
          fr: ["Rouge", "Bleu", "Vert"],
          he: ["אדום", "כחול", "ירוק"],
        },
        correctIndex: 0,
      },
      {
        id: "ball-q2",
        prompt: {
          en: "Who says \"Meow\"?",
          es: "¿Quién dice «miau»?",
          fr: "Qui dit « miaou » ?",
          he: "מי אומר \"מיאו\"?",
        },
        options: {
          en: ["The dog", "The cat", "The duck"],
          es: ["El perro", "El gato", "El pato"],
          fr: ["Le chien", "Le chat", "Le canard"],
          he: ["הכלב", "החתול", "הברווז"],
        },
        correctIndex: 1,
      },
      {
        id: "ball-q3",
        prompt: {
          en: "Who does the ball roll back to at the end?",
          es: "¿Hasta quién vuelve la pelota al final?",
          fr: "Jusqu'à qui le ballon revient-il à la fin ?",
          he: "אל מי הכדור מתגלגל בחזרה בסוף?",
        },
        options: {
          en: ["Grandma", "The cat", "Noa"],
          es: ["La abuela", "El gato", "Noa"],
          fr: ["Mamie", "Le chat", "Noa"],
          he: ["סבתא", "החתול", "נועה"],
        },
        correctIndex: 2,
      },
    ],
    credits: ORIGINAL_CREDITS,
  },
  {
    id: "pip-learns-to-fly",
    slug: "pip-learns-to-fly",
    coverImage: "/stories/pip-learns-to-fly/cover.svg",
    level: "A2",
    audience: "kids",
    ageGroup: "3-5",
    minutes: 4,
    publishedAt: "2026-12-30",
    featured: false,
    topics: ["חיות", "טבע"],
    values: ["אומץ", "התגברות על פחד"],
    titles: {
      en: "Pip the Chick Learns to Fly",
      es: "Pip, el pajarito, aprende a volar",
      fr: "Pip l'oisillon apprend à voler",
      he: "פיפ הגוזל לומד לעוף",
    },
    pages: [
      {
        id: "pip-1",
        image: "/stories/pip-learns-to-fly/page-01.svg",
        textNikud: "עַל עָנָף גָּבֹהַּ גָּר גּוֹזָל קָטָן בְּשֵׁם פִּיפּ. פִּיפּ אָהַב לָשִׁיר, אֲבָל פָּחַד לָעוּף.",
        text: {
          en: "On a high branch lived a little chick named Pip. Pip loved to sing, but he was afraid to fly.",
          es: "En una rama alta vivía un pajarito llamado Pip. A Pip le encantaba cantar, pero tenía miedo de volar.",
          fr: "Sur une branche haute vivait un petit oisillon nommé Pip. Pip adorait chanter, mais il avait peur de voler.",
          he: "על ענף גבוה גר גוזל קטן בשם פיפ. פיפ אהב לשיר, אבל פחד לעוף.",
        },
        glosses: [],
      },
      {
        id: "pip-2",
        image: "/stories/pip-learns-to-fly/page-02.svg",
        textNikud: "בְּכָל בֹּקֶר אִמָּא צִפּוֹר אָמְרָה: \"הַיּוֹם תְּנַסֶּה, פִּיפּ.\" פִּיפּ הִסְתַּכֵּל לְמַטָּה וְרָעַד.",
        text: {
          en: "Every morning, Mother Bird said: \"Today you will try, Pip.\" Pip looked down and trembled.",
          es: "Cada mañana, mamá pájaro decía: —Hoy lo intentarás, Pip. Pip miraba hacia abajo y temblaba.",
          fr: "Chaque matin, maman oiseau disait : « Aujourd'hui, tu essaieras, Pip. » Pip regardait en bas et tremblait.",
          he: "בכל בוקר אמא ציפור אמרה: \"היום תנסה, פיפ.\" פיפ הסתכל למטה ורעד.",
        },
        glosses: [],
      },
      {
        id: "pip-3",
        image: "/stories/pip-learns-to-fly/page-03.svg",
        textNikud: "הַחֲבֵרִים שֶׁלּוֹ כְּבָר עָפוּ מֵעַל הַגַּגּוֹת. \"בּוֹא אִתָּנוּ!\" הֵם קָרְאוּ. פִּיפּ נִשְׁאַר עַל הֶעָנָף.",
        text: {
          en: "His friends already flew over the roofs. \"Come with us!\" they called. Pip stayed on the branch.",
          es: "Sus amigos ya volaban sobre los tejados. —¡Ven con nosotros! —llamaban. Pip se quedaba en la rama.",
          fr: "Ses amis volaient déjà au-dessus des toits. « Viens avec nous ! » appelaient-ils. Pip restait sur la branche.",
          he: "החברים שלו כבר עפו מעל הגגות. \"בוא איתנו!\" הם קראו. פיפ נשאר על הענף.",
        },
        glosses: [],
      },
      {
        id: "pip-4",
        image: "/stories/pip-learns-to-fly/page-04.svg",
        textNikud: "יוֹם אֶחָד רוּחַ חֲזָקָה נָשְׁבָה, וְהֶעָנָף הִתְנַדְנֵד מִצַּד לְצַד.",
        text: {
          en: "One day a strong wind blew, and the branch swayed from side to side.",
          es: "Un día sopló un viento fuerte y la rama se balanceó de un lado a otro.",
          fr: "Un jour, un vent fort souffla et la branche se balança d'un côté à l'autre.",
          he: "יום אחד רוח חזקה נשבה, והענף התנדנד מצד לצד.",
        },
        glosses: [
          {
            forms: { en: "wind", es: "viento", fr: "vent", he: "רוח" },
            meaning: { en: "wind", es: "viento", fr: "vent", he: "רוח" },
          },
        ],
      },
      {
        id: "pip-5",
        image: "/stories/pip-learns-to-fly/page-05.svg",
        textNikud: "פִּיפּ פָּרַשׂ אֶת הַכְּנָפַיִם הַקְּטַנּוֹת... וְקָפַץ!",
        text: {
          en: "Pip spread his little wings... and jumped!",
          es: "Pip abrió sus pequeñas alas... ¡y saltó!",
          fr: "Pip ouvrit ses petites ailes... et sauta !",
          he: "פיפ פרש את הכנפיים הקטנות... וקפץ!",
        },
        glosses: [
          {
            forms: { en: "wings", es: "alas", fr: "ailes", he: "הכנפיים" },
            meaning: { en: "wings", es: "alas", fr: "ailes", he: "כנפיים" },
          },
        ],
      },
      {
        id: "pip-6",
        image: "/stories/pip-learns-to-fly/page-06.svg",
        textNikud: "בַּהַתְחָלָה הוּא יָרַד מַהֵר, אֲבָל אָז הַכְּנָפַיִם תָּפְסוּ אֶת הָרוּחַ. פִּיפּ עָף!",
        text: {
          en: "At first he went down fast, but then his wings caught the wind. Pip was flying!",
          es: "Al principio bajó rápido, pero luego sus alas atraparon el viento. ¡Pip volaba!",
          fr: "D'abord, il descendit vite, mais ensuite ses ailes attrapèrent le vent. Pip volait !",
          he: "בהתחלה הוא ירד מהר, אבל אז הכנפיים תפסו את הרוח. פיפ עף!",
        },
        glosses: [],
      },
      {
        id: "pip-7",
        image: "/stories/pip-learns-to-fly/page-07.svg",
        textNikud: "הוּא עָף מֵעַל הַפְּרָחִים, מֵעַל הַבַּיִת, וְצָחַק מֵרֹב שִׂמְחָה.",
        text: {
          en: "He flew over the flowers, over the house, and laughed with joy.",
          es: "Voló sobre las flores, sobre la casa, y se rió de alegría.",
          fr: "Il vola au-dessus des fleurs, au-dessus de la maison, et rit de joie.",
          he: "הוא עף מעל הפרחים, מעל הבית, וצחק מרוב שמחה.",
        },
        glosses: [],
      },
      {
        id: "pip-8",
        image: "/stories/pip-learns-to-fly/page-08.svg",
        textNikud: "בָּעֶרֶב חָזַר פִּיפּ אֶל הַקֵּן. \"מָחָר אָעוּף רָחוֹק יוֹתֵר,\" אָמַר וְנִרְדַּם.",
        text: {
          en: "In the evening, Pip returned to the nest. \"Tomorrow I will fly farther,\" he said, and fell asleep.",
          es: "Al atardecer, Pip volvió al nido. —Mañana volaré más lejos —dijo, y se durmió.",
          fr: "Le soir, Pip revint au nid. « Demain, je volerai plus loin », dit-il, et il s'endormit.",
          he: "בערב חזר פיפ אל הקן. \"מחר אעוף רחוק יותר,\" אמר ונרדם.",
        },
        glosses: [
          {
            forms: { en: "nest", es: "nido", fr: "nid", he: "הקן" },
            meaning: { en: "nest", es: "nido", fr: "nid", he: "קן" },
          },
        ],
      },
    ],
    questions: [
      {
        id: "pip-q1",
        prompt: {
          en: "What was Pip afraid of?",
          es: "¿De qué tenía miedo Pip?",
          fr: "De quoi Pip avait-il peur ?",
          he: "ממה פיפ פחד?",
        },
        options: {
          en: ["Singing", "Flying", "The wind"],
          es: ["Cantar", "Volar", "El viento"],
          fr: ["Chanter", "Voler", "Le vent"],
          he: ["לשיר", "לעוף", "הרוח"],
        },
        correctIndex: 1,
      },
      {
        id: "pip-q2",
        prompt: {
          en: "What happened when the strong wind blew?",
          es: "¿Qué pasó cuando sopló el viento fuerte?",
          fr: "Que s'est-il passé quand le vent fort a soufflé ?",
          he: "מה קרה כשהרוח החזקה נשבה?",
        },
        options: {
          en: ["The branch swayed", "The nest fell", "Mother sang"],
          es: ["La rama se balanceó", "El nido se cayó", "Mamá cantó"],
          fr: ["La branche s'est balancée", "Le nid est tombé", "Maman a chanté"],
          he: ["הענף התנדנד", "הקן נפל", "אמא שרה"],
        },
        correctIndex: 0,
      },
      {
        id: "pip-q3",
        prompt: {
          en: "What did Pip say in the evening?",
          es: "¿Qué dijo Pip al atardecer?",
          fr: "Qu'a dit Pip le soir ?",
          he: "מה פיפ אמר בערב?",
        },
        options: {
          en: [
            "\"I am hungry\"",
            "\"I will never fly again\"",
            "\"Tomorrow I will fly farther\"",
          ],
          es: [
            "«Tengo hambre»",
            "«Nunca volveré a volar»",
            "«Mañana volaré más lejos»",
          ],
          fr: [
            "« J'ai faim »",
            "« Je ne volerai plus jamais »",
            "« Demain, je volerai plus loin »",
          ],
          he: ["\"אני רעב\"", "\"אני לא עף יותר\"", "\"מחר אעוף רחוק יותר\""],
        },
        correctIndex: 2,
      },
    ],
    credits: ORIGINAL_CREDITS,
  },
];
