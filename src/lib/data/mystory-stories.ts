import type { StoryInput } from "@/lib/types";

/**
 * Stories from mystory / my1story.top, used with the owner's permission
 * (per the project owner, 2026-12-30). Hebrew text is the source; the
 * English, Spanish and French translations were made for Sipurei Dod.
 * Pages, illustrations and nikud match the original books page for page.
 * Author/illustrator/license credits are preserved from the source.
 */
const SOURCE_CREDITS = {
  author: "דב בר",
  illustrator: "דב בר",
  license: "כל הזכויות שמורות. מותר לשימוש אישי",
  source:
    "mystory / my1story.top — סיפור מקורי שנוצר במיוחד לאתר על ידי דב בר; בשימוש באישור הבעלים",
};

export const MYSTORY_STORIES: StoryInput[] = [
  {
    id: "little-star-goes-to-sleep",
    slug: "little-star-goes-to-sleep",
    coverImage: "/stories/little-star-goes-to-sleep/cover.svg",
    level: "A1",
    audience: "kids",
    ageGroup: "0-2",
    minutes: 2,
    publishedAt: "2026-12-29",
    featured: false,
    topics: ["שינה", "לילה", "טבע"],
    values: ["רוגע", "סוף יום"],
    titles: {
      en: "The Little Star Goes to Sleep",
      es: "La estrellita se va a dormir",
      fr: "La petite étoile va dormir",
      he: "הכוכב הקטן הולך לישון",
    },
    pages: [
      {
        id: "star-1",
        image: "/stories/little-star-goes-to-sleep/page-01.svg",
        textNikud: "הַכּוֹכָב הַקָּטָן מְפַהֵק. הִגִּיעַ הַזְּמַן לִישֹׁן.",
        text: {
          en: "The little star yawns. It is time to sleep.",
          es: "La estrellita bosteza. Es hora de dormir.",
          fr: "La petite étoile bâille. Il est temps de dormir.",
          he: "הכוכב הקטן מפהק. הגיע הזמן לישון.",
        },
        glosses: [
          {
            forms: { en: "star", es: "estrellita", fr: "étoile", he: "הכוכב" },
            meaning: { en: "star", es: "estrella", fr: "étoile", he: "כוכב" },
          },
        ],
      },
      {
        id: "star-2",
        image: "/stories/little-star-goes-to-sleep/page-02.svg",
        textNikud: "לַיְלָה טוֹב, עָנָן רַךְ.",
        text: {
          en: "Good night, soft cloud.",
          es: "Buenas noches, nube suave.",
          fr: "Bonne nuit, nuage doux.",
          he: "לילה טוב, ענן רך.",
        },
        glosses: [],
      },
      {
        id: "star-3",
        image: "/stories/little-star-goes-to-sleep/page-03.svg",
        textNikud: "לַיְלָה טוֹב, יָרֵחַ עָגֹל.",
        text: {
          en: "Good night, round moon.",
          es: "Buenas noches, luna redonda.",
          fr: "Bonne nuit, lune ronde.",
          he: "לילה טוב, ירח עגול.",
        },
        glosses: [
          {
            forms: { en: "moon", es: "luna", fr: "lune", he: "ירח" },
            meaning: { en: "moon", es: "luna", fr: "lune", he: "ירח" },
          },
        ],
      },
      {
        id: "star-4",
        image: "/stories/little-star-goes-to-sleep/page-04.svg",
        textNikud: "לַיְלָה טוֹב, יַנְשׁוּף עֵר.",
        text: {
          en: "Good night, awake owl.",
          es: "Buenas noches, búho despierto.",
          fr: "Bonne nuit, hibou éveillé.",
          he: "לילה טוב, ינשוף ער.",
        },
        glosses: [
          {
            forms: { en: "owl", es: "búho", fr: "hibou", he: "ינשוף" },
            meaning: { en: "owl", es: "búho", fr: "hibou", he: "ינשוף" },
          },
        ],
      },
      {
        id: "star-5",
        image: "/stories/little-star-goes-to-sleep/page-05.svg",
        textNikud: "לַיְלָה טוֹב, יָם שָׁקֵט.",
        text: {
          en: "Good night, quiet sea.",
          es: "Buenas noches, mar tranquilo.",
          fr: "Bonne nuit, mer calme.",
          he: "לילה טוב, ים שקט.",
        },
        glosses: [
          {
            forms: { en: "sea", es: "mar", fr: "mer", he: "ים" },
            meaning: { en: "sea", es: "mar", fr: "mer", he: "ים" },
          },
        ],
      },
      {
        id: "star-6",
        image: "/stories/little-star-goes-to-sleep/page-06.svg",
        textNikud: "לַיְלָה טוֹב, בַּיִת קָטָן עִם חַלּוֹן מוּאָר.",
        text: {
          en: "Good night, little house with a lit window.",
          es: "Buenas noches, casita con una ventana iluminada.",
          fr: "Bonne nuit, petite maison à la fenêtre éclairée.",
          he: "לילה טוב, בית קטן עם חלון מואר.",
        },
        glosses: [],
      },
      {
        id: "star-7",
        image: "/stories/little-star-goes-to-sleep/page-07.svg",
        textNikud: "הַכּוֹכָב עוֹצֵם עֵינַיִם. שְׁשְׁשְׁ... לַיְלָה טוֹב.",
        text: {
          en: "The star closes its eyes. Shhh... good night.",
          es: "La estrella cierra los ojos. Shhh... buenas noches.",
          fr: "L'étoile ferme les yeux. Chut... bonne nuit.",
          he: "הכוכב עוצם עיניים. ששש... לילה טוב.",
        },
        glosses: [],
      },
    ],
    questions: [
      {
        id: "star-q1",
        prompt: {
          en: "Who yawns?",
          es: "¿Quién bosteza?",
          fr: "Qui bâille ?",
          he: "מי מפהק?",
        },
        options: {
          en: ["The little star", "The cloud", "The owl"],
          es: ["La estrellita", "La nube", "El búho"],
          fr: ["La petite étoile", "Le nuage", "Le hibou"],
          he: ["הכוכב הקטן", "הענן", "הינשוף"],
        },
        correctIndex: 0,
      },
      {
        id: "star-q2",
        prompt: {
          en: "Who does the star say good night to?",
          es: "¿A quién dice buenas noches la estrella?",
          fr: "À qui l'étoile dit-elle bonne nuit ?",
          he: "למי הכוכב אומר לילה טוב?",
        },
        options: {
          en: ["Only to the moon", "To the cloud, the moon, the owl and more", "To nobody"],
          es: ["Solo a la luna", "A la nube, la luna, el búho y más", "A nadie"],
          fr: ["Seulement à la lune", "Au nuage, à la lune, au hibou et plus", "À personne"],
          he: ["רק לירח", "לענן, לירח, לינשוף ולעוד", "לאף אחד"],
        },
        correctIndex: 1,
      },
      {
        id: "star-q3",
        prompt: {
          en: "What does the star do at the end?",
          es: "¿Qué hace la estrella al final?",
          fr: "Que fait l'étoile à la fin ?",
          he: "מה הכוכב עושה בסוף?",
        },
        options: {
          en: ["It jumps", "It sings", "It closes its eyes"],
          es: ["Salta", "Canta", "Cierra los ojos"],
          fr: ["Elle saute", "Elle chante", "Elle ferme les yeux"],
          he: ["קופץ", "שר", "עוצם עיניים"],
        },
        correctIndex: 2,
      },
    ],
    credits: { ...SOURCE_CREDITS },
  },
  {
    id: "the-snail-who-was-late",
    slug: "the-snail-who-was-late",
    coverImage: "/stories/the-snail-who-was-late/cover.svg",
    level: "A2",
    audience: "both",
    ageGroup: "3-5",
    minutes: 5,
    publishedAt: "2026-12-29",
    featured: true,
    topics: ["חיות", "יום הולדת", "מסיבה"],
    values: ["טוב לב", "חברות", "עזרה לזולת"],
    titles: {
      en: "The Snail Who Was Late to the Party",
      es: "El caracol que llegó tarde a la fiesta",
      fr: "L'escargot en retard à la fête",
      he: "השבלול שאיחר למסיבה",
    },
    pages: [
      {
        id: "snail-1",
        image: "/stories/the-snail-who-was-late/page-01.svg",
        textNikud: "בַּבּוֹקֶר מָצָא שׁוּקִי הַשַּׁבְּלוּל הַזְמָנָה עַל עָלֶה: ״מְסִיבַּת יוֹם הוּלֶּדֶת לְחִיפּוּשִׁית! הַיּוֹם, לְיַד הַפִּטְרִיָּיה הַגְּדוֹלָה.״",
        text: {
          en: "In the morning, Shuki the snail found an invitation on a leaf: \"A birthday party for the beetle! Today, by the big mushroom.\"",
          es: "Por la mañana, Shuki el caracol encontró una invitación en una hoja: «¡Una fiesta de cumpleaños para la mariquita! Hoy, junto al hongo grande».",
          fr: "Le matin, Shuki l'escargot a trouvé une invitation sur une feuille : « Une fête d'anniversaire pour la coccinelle ! Aujourd'hui, près du grand champignon. »",
          he: "בבוקר מצא שוקי השבלול הזמנה על עלה: ״מסיבת יום הולדת לחיפושית! היום, ליד הפטרייה הגדולה.״",
        },
        glosses: [
          {
            forms: { en: "snail", es: "caracol", fr: "escargot", he: "השבלול" },
            meaning: { en: "snail", es: "caracol", fr: "escargot", he: "שבלול" },
          },
        ],
      },
      {
        id: "snail-2",
        image: "/stories/the-snail-who-was-late/page-02.svg",
        textNikud: "״אֲנִי אִיטִּי,״ אָמַר שׁוּקִי, ״אָז אֵצֵא כְּבָר עַכְשָׁיו.״ הוּא שָׂם מַתָּנָה קְטַנָּה עַל הַגַּב וְהִתְחִיל לִזְחוֹל.",
        text: {
          en: "\"I am slow,\" said Shuki, \"so I will leave right now.\" He put a small present on his back and began to crawl.",
          es: "«Soy lento», dijo Shuki, «así que saldré ahora mismo». Puso un regalo pequeño en su espalda y empezó a arrastrarse.",
          fr: "« Je suis lent, dit Shuki, alors je pars tout de suite. » Il a mis un petit cadeau sur son dos et a commencé à ramper.",
          he: "״אני איטי,״ אמר שוקי, ״אז אצא כבר עכשיו.״ הוא שם מתנה קטנה על הגב והתחיל לזחול.",
        },
        glosses: [],
      },
      {
        id: "snail-3",
        image: "/stories/the-snail-who-was-late/page-03.svg",
        textNikud: "בַּדֶּרֶךְ פָּגַשׁ נְמָלָה. הִיא מָשְׁכָה פֵּירוּר עֲנָק וְלֹא הִצְלִיחָה לְהָזִיז אוֹתוֹ. ״חַכִּי, אֲנִי אֶעֱזוֹר,״ אָמַר שׁוּקִי, וְדָחַף יַחַד אִיתָּהּ עַד הַקֵּן.",
        text: {
          en: "On the way he met an ant. She was pulling a huge crumb and could not move it. \"Wait, I will help,\" said Shuki, and he pushed with her all the way to the nest.",
          es: "En el camino se encontró con una hormiga. Arrastraba una miga enorme y no podía moverla. «Espera, yo te ayudo», dijo Shuki, y empujó con ella hasta el nido.",
          fr: "En chemin, il a rencontré une fourmi. Elle tirait une énorme miette et n'arrivait pas à la déplacer. « Attends, je vais t'aider », dit Shuki, et il a poussé avec elle jusqu'au nid.",
          he: "בדרך פגש נמלה. היא משכה פירור ענק ולא הצליחה להזיז אותו. ״חכי, אני אעזור,״ אמר שוקי, ודחף יחד איתה עד הקן.",
        },
        glosses: [
          {
            forms: { en: "ant", es: "hormiga", fr: "fourmi", he: "נמלה" },
            meaning: { en: "ant", es: "hormiga", fr: "fourmi", he: "נמלה" },
          },
        ],
      },
      {
        id: "snail-4",
        image: "/stories/the-snail-who-was-late/page-04.svg",
        textNikud: "אַחַר כָּךְ הִתְחִיל לָרֶדֶת גֶּשֶׁם. פַּרְפַּר רָטוֹב רָעַד עַל גִּבְעוֹל. ״בּוֹא, תִּתְחַבֵּא לְיַד הַקּוֹנְכִיָּיה שֶׁלִּי,״ אָמַר שׁוּקִי. הֵם חִיכּוּ יַחַד עַד שֶׁהַגֶּשֶׁם נִגְמַר.",
        text: {
          en: "Then rain began to fall. A wet butterfly trembled on a stem. \"Come, hide next to my shell,\" said Shuki. They waited together until the rain ended.",
          es: "Después empezó a llover. Una mariposa mojada temblaba en un tallo. «Ven, escóndete junto a mi caparazón», dijo Shuki. Esperaron juntos hasta que terminó la lluvia.",
          fr: "Puis la pluie a commencé à tomber. Un papillon mouillé tremblait sur une tige. « Viens, cache-toi près de ma coquille », dit Shuki. Ils ont attendu ensemble jusqu'à la fin de la pluie.",
          he: "אחר כך התחיל לרדת גשם. פרפר רטוב רעד על גבעול. ״בוא, תתחבא ליד הקונכייה שלי,״ אמר שוקי. הם חיכו יחד עד שהגשם נגמר.",
        },
        glosses: [
          {
            forms: { en: "butterfly", es: "mariposa", fr: "papillon", he: "פרפר" },
            meaning: { en: "butterfly", es: "mariposa", fr: "papillon", he: "פרפר" },
          },
          {
            forms: { en: "shell", es: "caparazón", fr: "coquille", he: "הקונכייה" },
            meaning: { en: "shell", es: "caparazón", fr: "coquille", he: "קונכייה" },
          },
        ],
      },
      {
        id: "snail-5",
        image: "/stories/the-snail-who-was-late/page-05.svg",
        textNikud: "הַשֶּׁמֶשׁ כְּבָר יָרְדָה. שׁוּקִי זָחַל וְזָחַל. ״מַהֵר, מַהֵר,״ אָמַר לְעַצְמוֹ, אֲבָל הָרַגְלַיִים... רֶגַע, לַשַּׁבְּלוּל אֵין רַגְלַיִים בִּכְלָל!",
        text: {
          en: "The sun had already gone down. Shuki crawled and crawled. \"Quick, quick,\" he said to himself, but his legs... wait, a snail has no legs at all!",
          es: "El sol ya se había puesto. Shuki se arrastró y se arrastró. «Rápido, rápido», se dijo, pero sus piernas... ¡espera, un caracol no tiene piernas!",
          fr: "Le soleil s'était déjà couché. Shuki a rampé et rampé. « Vite, vite », se dit-il, mais ses jambes... attends, un escargot n'a pas de jambes du tout !",
          he: "השמש כבר ירדה. שוקי זחל וזחל. ״מהר, מהר,״ אמר לעצמו, אבל הרגליים... רגע, לשבלול אין רגליים בכלל!",
        },
        glosses: [],
      },
      {
        id: "snail-6",
        image: "/stories/the-snail-who-was-late/page-06.svg",
        textNikud: "כְּשֶׁהִגִּיעַ לַפִּטְרִיָּיה הַגְּדוֹלָה, כְּבָר הָיָה חוֹשֶׁךְ. הַבָּלוֹנִים נָחוּ עַל הַדֶּשֶׁא. הַמְּסִיבָּה נִגְמְרָה. שׁוּקִי הוֹרִיד אֶת הָרֹאשׁ.",
        text: {
          en: "When he reached the big mushroom, it was already dark. The balloons rested on the grass. The party was over. Shuki lowered his head.",
          es: "Cuando llegó al hongo grande, ya era de noche. Los globos descansaban en la hierba. La fiesta había terminado. Shuki bajó la cabeza.",
          fr: "Quand il est arrivé au grand champignon, il faisait déjà nuit. Les ballons reposaient sur l'herbe. La fête était finie. Shuki a baissé la tête.",
          he: "כשהגיע לפטרייה הגדולה, כבר היה חושך. הבלונים נחו על הדשא. המסיבה נגמרה. שוקי הוריד את הראש.",
        },
        glosses: [],
      },
      {
        id: "snail-7",
        image: "/stories/the-snail-who-was-late/page-07.svg",
        textNikud: "״שׁוּקִי!״ קָרְאָה הַחִיפּוּשִׁית. ״הַנְּמָלָה וְהַפַּרְפַּר סִיפְּרוּ לָנוּ לָמָּה אִיחַרְתָּ. שָׁמַרְנוּ לְךָ אֶת הַפְּרוּסָה הֲכִי גְּדוֹלָה!״",
        text: {
          en: "\"Shuki!\" called the beetle. \"The ant and the butterfly told us why you were late. We saved you the biggest slice!\"",
          es: "«¡Shuki!», gritó la mariquita. «La hormiga y la mariposa nos contaron por qué llegaste tarde. ¡Te guardamos la porción más grande!»",
          fr: "« Shuki ! » a crié la coccinelle. « La fourmi et le papillon nous ont dit pourquoi tu étais en retard. Nous t'avons gardé la plus grande part ! »",
          he: "״שוקי!״ קראה החיפושית. ״הנמלה והפרפר סיפרו לנו למה איחרת. שמרנו לך את הפרוסה הכי גדולה!״",
        },
        glosses: [],
      },
      {
        id: "snail-8",
        image: "/stories/the-snail-who-was-late/page-08.svg",
        textNikud: "הַגַּחְלִילִיּוֹת הִדְלִיקוּ אוֹרוֹת קְטַנִּים, וְכוּלָּם רָקְדוּ שׁוּב. זֹאת הָיְיתָה הַמְּסִיבָּה הַשְּׁנִיָּיה שֶׁל אוֹתוֹ יוֹם, וְשׁוּקִי הִגִּיעַ אֵלֶיהָ בְּדִיּוּק בַּזְּמַן.",
        text: {
          en: "The fireflies lit small lights, and everyone danced again. It was the second party of that day, and Shuki arrived exactly on time.",
          es: "Las luciérnagas encendieron lucecitas y todos bailaron otra vez. Era la segunda fiesta de ese día, y Shuki llegó justo a tiempo.",
          fr: "Les lucières ont allumé de petites lumières, et tout le monde a dansé de nouveau. C'était la deuxième fête de la journée, et Shuki est arrivé juste à temps.",
          he: "הגחליליות הדליקו אורות קטנים, וכולם רקדו שוב. זאת הייתה המסיבה השנייה של אותו יום, ושוקי הגיע אליה בדיוק בזמן.",
        },
        glosses: [
          {
            forms: {
              en: "fireflies",
              es: "luciérnagas",
              fr: "lucières",
              he: "הגחליליות",
            },
            meaning: {
              en: "fireflies",
              es: "luciérnagas",
              fr: "lucières",
              he: "גחליליות",
            },
          },
        ],
      },
    ],
    questions: [
      {
        id: "snail-q1",
        prompt: {
          en: "Why was Shuki late to the party?",
          es: "¿Por qué Shuki llegó tarde a la fiesta?",
          fr: "Pourquoi Shuki était-il en retard à la fête ?",
          he: "למה שוקי איחר למסיבה?",
        },
        options: {
          en: [
            "He stopped to help the ant and the butterfly",
            "He slept all day",
            "He lost the invitation",
          ],
          es: [
            "Se detuvo a ayudar a la hormiga y a la mariposa",
            "Durmió todo el día",
            "Perdió la invitación",
          ],
          fr: [
            "Il s'est arrêté pour aider la fourmi et le papillon",
            "Il a dormi toute la journée",
            "Il a perdu l'invitation",
          ],
          he: [
            "הוא עצר לעזור לנמלה ולפרפר",
            "הוא ישן כל היום",
            "הוא איבד את ההזמנה",
          ],
        },
        correctIndex: 0,
      },
      {
        id: "snail-q2",
        prompt: {
          en: "Who told the beetle why Shuki was late?",
          es: "¿Quién le contó a la mariquita por qué Shuki llegó tarde?",
          fr: "Qui a dit à la coccinelle pourquoi Shuki était en retard ?",
          he: "מי סיפר לחיפושית למה שוקי איחר?",
        },
        options: {
          en: ["The fireflies", "The ant and the butterfly", "Nobody"],
          es: ["Las luciérnagas", "La hormiga y la mariposa", "Nadie"],
          fr: ["Les lucières", "La fourmi et le papillon", "Personne"],
          he: ["הגחליליות", "הנמלה והפרפר", "אף אחד"],
        },
        correctIndex: 1,
      },
      {
        id: "snail-q3",
        prompt: {
          en: "What did the friends save for Shuki?",
          es: "¿Qué guardaron los amigos para Shuki?",
          fr: "Qu'est-ce que les amis ont gardé pour Shuki ?",
          he: "מה החברים שמרו לשוקי?",
        },
        options: {
          en: ["A balloon", "A present", "The biggest slice"],
          es: ["Un globo", "Un regalo", "La porción más grande"],
          fr: ["Un ballon", "Un cadeau", "La plus grande part"],
          he: ["בלון", "מתנה", "את הפרוסה הכי גדולה"],
        },
        correctIndex: 2,
      },
    ],
    credits: { ...SOURCE_CREDITS },
  },
  {
    id: "tamars-yellow-boots",
    slug: "tamars-yellow-boots",
    coverImage: "/stories/tamars-yellow-boots/cover.svg",
    level: "A2",
    audience: "kids",
    ageGroup: "3-5",
    minutes: 5,
    publishedAt: "2026-12-29",
    featured: false,
    topics: ["גשם", "חורף", "משפחה"],
    values: ["אומץ", "רגשות", "התגברות על פחד"],
    titles: {
      en: "Tamar's Yellow Boots",
      es: "Las botas amarillas de Tamar",
      fr: "Les bottes jaunes de Tamar",
      he: "המגפיים הצהובים של תמר",
    },
    pages: [
      {
        id: "boots-1",
        image: "/stories/tamars-yellow-boots/page-01.svg",
        textNikud: "תָּמָר קִיבְּלָה מַגָּפַיִים צְהוּבִּים חֲדָשִׁים. הֵם הִבְרִיקוּ כְּמוֹ שְׁנֵי לִימוֹנִים.",
        text: {
          en: "Tamar got new yellow boots. They shone like two lemons.",
          es: "Tamar recibió unas botas amarillas nuevas. Brillaban como dos limones.",
          fr: "Tamar a reçu de nouvelles bottes jaunes. Elles brillaient comme deux citrons.",
          he: "תמר קיבלה מגפיים צהובים חדשים. הם הבריקו כמו שני לימונים.",
        },
        glosses: [
          {
            forms: { en: "boots", es: "botas", fr: "bottes", he: "מגפיים" },
            meaning: { en: "boots", es: "botas", fr: "bottes", he: "מגפיים" },
          },
        ],
      },
      {
        id: "boots-2",
        image: "/stories/tamars-yellow-boots/page-02.svg",
        textNikud: "״מָתַי יֵרֵד גֶּשֶׁם?״ שָׁאֲלָה תָּמָר כָּל בּוֹקֶר. אֲבָל הַשָּׁמַיִים הָיוּ כְּחוּלִּים, וְהַמַּגָּפַיִים חִיכּוּ לְיַד הַדֶּלֶת.",
        text: {
          en: "\"When will it rain?\" Tamar asked every morning. But the sky was blue, and the boots waited by the door.",
          es: "«¿Cuándo lloverá?», preguntaba Tamar cada mañana. Pero el cielo estaba azul y las botas esperaban junto a la puerta.",
          fr: "« Quand pleuvra-t-il ? » demandait Tamar chaque matin. Mais le ciel était bleu, et les bottes attendaient près de la porte.",
          he: "״מתי ירד גשם?״ שאלה תמר כל בוקר. אבל השמיים היו כחולים, והמגפיים חיכו ליד הדלת.",
        },
        glosses: [],
      },
      {
        id: "boots-3",
        image: "/stories/tamars-yellow-boots/page-03.svg",
        textNikud: "יוֹם אֶחָד הַשָּׁמַיִים הֶאֱפִירוּ. טִיפָּה נָחֲתָה עַל הַחַלּוֹן. וְעוֹד טִיפָּה. ״גֶּשֶׁם!״ צָעֲקָה תָּמָר וְרָצָה אֶל הַמַּגָּפַיִים.",
        text: {
          en: "One day the sky turned gray. A drop landed on the window. And another drop. \"Rain!\" shouted Tamar, and she ran to the boots.",
          es: "Un día el cielo se volvió gris. Una gota cayó en la ventana. Y otra gota. «¡Lluvia!», gritó Tamar, y corrió hacia las botas.",
          fr: "Un jour, le ciel est devenu gris. Une goutte est tombée sur la fenêtre. Et une autre goutte. « De la pluie ! » a crié Tamar, et elle a couru vers les bottes.",
          he: "יום אחד השמיים האפירו. טיפה נחתה על החלון. ועוד טיפה. ״גשם!״ צעקה תמר ורצה אל המגפיים.",
        },
        glosses: [
          {
            forms: { en: "Rain", es: "Lluvia", fr: "pluie", he: "גשם" },
            meaning: { en: "rain", es: "lluvia", fr: "pluie", he: "גשם" },
          },
        ],
      },
      {
        id: "boots-4",
        image: "/stories/tamars-yellow-boots/page-04.svg",
        textNikud: "וְאָז נִשְׁמַע רַעַם גָּדוֹל. בּוּם! תָּמָר קָפְצָה אֶל מִתַּחַת לַשְּׂמִיכָה. ״אֲנִי לֹא יוֹצֵאת,״ לָחֲשָׁה.",
        text: {
          en: "Then a big thunderclap sounded. Boom! Tamar jumped under the blanket. \"I am not going out,\" she whispered.",
          es: "Entonces sonó un trueno grande. ¡Bum! Tamar saltó debajo de la manta. «No voy a salir», susurró.",
          fr: "Puis un grand coup de tonnerre a retenti. Boum ! Tamar a sauté sous la couverture. « Je ne sors pas », a-t-elle murmuré.",
          he: "ואז נשמע רעם גדול. בום! תמר קפצה אל מתחת לשמיכה. ״אני לא יוצאת,״ לחשה.",
        },
        glosses: [
          {
            forms: { en: "thunderclap", es: "trueno", fr: "tonnerre", he: "רעם" },
            meaning: { en: "thunder", es: "trueno", fr: "tonnerre", he: "רעם" },
          },
        ],
      },
      {
        id: "boots-5",
        image: "/stories/tamars-yellow-boots/page-05.svg",
        textNikud: "אַבָּא הִתְיַישֵּׁב לְיָדָהּ. ״הָרַעַם הוּא רַק קוֹל,״ אָמַר. ״כְּשֶׁאֲנִי שׁוֹמֵעַ אוֹתוֹ, אֲנִי סוֹפֵר עַד שָׁלוֹשׁ וְנוֹשֵׁם עָמוֹק. רוֹצָה לְנַסּוֹת?״",
        text: {
          en: "Dad sat beside her. \"Thunder is only a sound,\" he said. \"When I hear it, I count to three and breathe deeply. Do you want to try?\"",
          es: "Papá se sentó a su lado. «El trueno es solo un sonido», dijo. «Cuando lo escucho, cuento hasta tres y respiro profundo. ¿Quieres intentarlo?»",
          fr: "Papa s'est assis près d'elle. « Le tonnerre n'est qu'un bruit, dit-il. Quand je l'entends, je compte jusqu'à trois et je respire profondément. Tu veux essayer ? »",
          he: "אבא התיישב לידה. ״הרעם הוא רק קול,״ אמר. ״כשאני שומע אותו, אני סופר עד שלוש ונושם עמוק. רוצה לנסות?״",
        },
        glosses: [],
      },
      {
        id: "boots-6",
        image: "/stories/tamars-yellow-boots/page-06.svg",
        textNikud: "בּוּם! ״אַחַת, שְׁתַּיִים, שָׁלוֹשׁ,״ סָפְרָה תָּמָר וְנָשְׁמָה עָמוֹק. הַלֵּב שֶׁלָּהּ עוֹד דָּפַק, אֲבָל קְצָת פָּחוֹת.",
        text: {
          en: "Boom! \"One, two, three,\" Tamar counted and breathed deeply. Her heart still beat fast, but a little less.",
          es: "¡Bum! «Uno, dos, tres», contó Tamar y respiró profundo. Su corazón todavía latía rápido, pero un poco menos.",
          fr: "Boum ! « Un, deux, trois », a compté Tamar en respirant profondément. Son cœur battait encore vite, mais un peu moins.",
          he: "בום! ״אחת, שתיים, שלוש,״ ספרה תמר ונשמה עמוק. הלב שלה עוד דפק, אבל קצת פחות.",
        },
        glosses: [],
      },
      {
        id: "boots-7",
        image: "/stories/tamars-yellow-boots/page-07.svg",
        textNikud: "הִיא נָעֲלָה אֶת הַמַּגָּפַיִים הַצְּהוּבִּים וְיָצְאָה לֶחָצֵר. שְׁלוּלִית רִאשׁוֹנָה: שְׁפְּרִיץ! שְׁלוּלִית שְׁנִיָּיה: שְׁפְּרִיץ גָּדוֹל עוֹד יוֹתֵר!",
        text: {
          en: "She put on the yellow boots and went out to the yard. First puddle: splash! Second puddle: an even bigger splash!",
          es: "Se puso las botas amarillas y salió al patio. Primer charco: ¡splash! Segundo charco: ¡un splash aún más grande!",
          fr: "Elle a mis les bottes jaunes et est sortie dans la cour. Première flaque : plouf ! Deuxième flaque : un plouf encore plus grand !",
          he: "היא נעלה את המגפיים הצהובים ויצאה לחצר. שלולית ראשונה: שפריץ! שלולית שנייה: שפריץ גדול עוד יותר!",
        },
        glosses: [
          {
            forms: { en: "puddle", es: "charco", fr: "flaque", he: "שלולית" },
            meaning: { en: "puddle", es: "charco", fr: "flaque", he: "שלולית" },
          },
        ],
      },
      {
        id: "boots-8",
        image: "/stories/tamars-yellow-boots/page-08.svg",
        textNikud: "הָרַעַם נִשְׁמַע שׁוּב, רָחוֹק רָחוֹק. תָּמָר סָפְרָה עַד שָׁלוֹשׁ וְחִיְּיכָה. ״שָׁמַעְתָּ, רַעַם? אֲנִי כָּאן, עִם הַמַּגָּפַיִים שֶׁלִּי.״",
        text: {
          en: "The thunder sounded again, far, far away. Tamar counted to three and smiled. \"Did you hear, thunder? I am here, with my boots.\"",
          es: "El trueno sonó otra vez, muy lejos. Tamar contó hasta tres y sonrió. «¿Escuchaste, trueno? Estoy aquí, con mis botas».",
          fr: "Le tonnerre a retenti de nouveau, très loin. Tamar a compté jusqu'à trois et a souri. « Tu as entendu, tonnerre ? Je suis là, avec mes bottes. »",
          he: "הרעם נשמע שוב, רחוק רחוק. תמר ספרה עד שלוש וחייכה. ״שמעת, רעם? אני כאן, עם המגפיים שלי.״",
        },
        glosses: [],
      },
    ],
    questions: [
      {
        id: "boots-q1",
        prompt: {
          en: "What color are Tamar's boots?",
          es: "¿De qué color son las botas de Tamar?",
          fr: "De quelle couleur sont les bottes de Tamar ?",
          he: "באיזה צבע המגפיים של תמר?",
        },
        options: {
          en: ["Yellow", "Red", "Blue"],
          es: ["Amarillas", "Rojas", "Azules"],
          fr: ["Jaunes", "Rouges", "Bleues"],
          he: ["צהובים", "אדומים", "כחולים"],
        },
        correctIndex: 0,
      },
      {
        id: "boots-q2",
        prompt: {
          en: "What scared Tamar?",
          es: "¿Qué asustó a Tamar?",
          fr: "Qu'est-ce qui a fait peur à Tamar ?",
          he: "ממה תמר נבהלה?",
        },
        options: {
          en: ["The rain", "The thunder", "A puddle"],
          es: ["La lluvia", "El trueno", "Un charco"],
          fr: ["La pluie", "Le tonnerre", "Une flaque"],
          he: ["מהגשם", "מהרעם", "משלולית"],
        },
        correctIndex: 1,
      },
      {
        id: "boots-q3",
        prompt: {
          en: "What did Dad suggest when she hears thunder?",
          es: "¿Qué sugirió papá cuando escucha un trueno?",
          fr: "Qu'est-ce que papa a proposé quand elle entend le tonnerre ?",
          he: "מה אבא הציע לה לעשות כשהיא שומעת רעם?",
        },
        options: {
          en: [
            "Hide under the blanket",
            "Run inside",
            "Count to three and breathe deeply",
          ],
          es: [
            "Esconderse debajo de la manta",
            "Correr adentro",
            "Contar hasta tres y respirar profundo",
          ],
          fr: [
            "Se cacher sous la couverture",
            "Rentrer en courant",
            "Compter jusqu'à trois et respirer profondément",
          ],
          he: [
            "להתחבא מתחת לשמיכה",
            "לרוץ הביתה",
            "לספור עד שלוש ולנשום עמוק",
          ],
        },
        correctIndex: 2,
      },
    ],
    credits: { ...SOURCE_CREDITS },
  },
];
