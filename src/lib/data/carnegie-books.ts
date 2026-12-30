import type { StoryInput } from "@/lib/types";

/**
 * Carnegie-principle picture books (original Sipurei Dod stories inspired
 * by Dale Carnegie principles, in our own words). Generated watercolor
 * illustrations (webp embedded in svg for text-only upload) and Google
 * Gemini multi-voice narration: fixed voice per character, see
 * docs/voices.md. Hebrew with nikud is the source text.
 */
export const CARNEGIE_BOOKS: StoryInput[] = [
{
  "id": "davids-ears",
  "slug": "davids-ears",
  "coverImage": "/stories/davids-ears/cover.svg",
  "level": "A1",
  "audience": "kids",
  "ageGroup": "3-5",
  "minutes": 3,
  "publishedAt": "2026-12-30",
  "featured": false,
  "topics": [
    "ערכים",
    "משפחה"
  ],
  "tags": [
    "דייל קארנגי",
    "הקשבה"
  ],
  "values": [
    "הקשבה",
    "כבוד",
    "סבלנות"
  ],
  "summaries": {
    "he": "יעל באה לספר לדוד דוד על הנבט שלה, אבל האוזניים שלו עסוקות. סיפור על הקשבה באמת.",
    "en": "Yael comes to tell Uncle David about her sprout, but his ears are busy. A story about truly listening.",
    "es": "Yael viene a contarle al tío David sobre su brote, pero sus oídos están ocupados. Un cuento sobre escuchar de verdad.",
    "fr": "Yaël vient raconter à l'oncle David sa pousse, mais ses oreilles sont occupées. Une histoire sur l'écoute vraie."
  },
  "titles": {
    "en": "Uncle David's Ears",
    "es": "Las orejas del tío David",
    "fr": "Les oreilles de l'oncle David",
    "he": "האוזניים של דוד"
  },
  "pages": [
    {
      "id": "ears-1",
      "image": "/stories/davids-ears/page-01.svg",
      "textNikud": "בְּבֹקֶר שֶׁמֶשׁ בָּאָה יָעֵל אֶל הַגִּנָּה שֶׁל דּוֹד דָּוִד, וּבְיָדֶיהָ עֲצִיץ קָטָן. דּוֹד דָּוִד, תִּרְאֶה מַה יֵּשׁ לִי!",
      "text": {
        "en": "On a sunny morning, Yael came to Uncle David's garden, holding a little pot. Uncle David, look what I have!",
        "es": "En una mañana soleada, Yael llegó al jardín del tío David con una maceta pequeña. ¡Tío David, mira lo que tengo!",
        "fr": "Par un matin ensoleillé, Yaël vint au jardin de l'oncle David avec un petit pot. Oncle David, regarde ce que j'ai !",
        "he": "בבקר שמש באה יעל אל הגנה של דוד דוד, ובידיה עציץ קטן. דוד דוד, תראה מה יש לי!"
      },
      "glosses": []
    },
    {
      "id": "ears-2",
      "image": "/stories/davids-ears/page-02.svg",
      "textNikud": "אֲבָל דּוֹד דָּוִד תִּקֵּן כִּסֵּא יָשָׁן. הוּא הִבִּיט בַּכִּסֵּא, וְלֹא בְּיָעֵל. מְעַט, מְעַט... רַק עוֹד בֹּרֶג אֶחָד.",
      "text": {
        "en": "But Uncle David was fixing an old chair. He looked at the chair, not at Yael. In a moment, in a moment... just one more screw.",
        "es": "Pero el tío David arreglaba una silla vieja. Miraba la silla, no a Yael. Un momento, un momento... solo un tornillo más.",
        "fr": "Mais l'oncle David réparait une vieille chaise. Il regardait la chaise, pas Yaël. Un moment, un moment... encore une vis.",
        "he": "אבל דוד דוד תקן כסא ישן. הוא הביט בכסא, ולא ביעל. מעט, מעט... רק עוד ברג אחד."
      },
      "glosses": []
    },
    {
      "id": "ears-3",
      "image": "/stories/davids-ears/page-03.svg",
      "textNikud": "זָרַעְתִּי זֶרַע קָטָן, וְכָל יוֹם הִשְׁקֵיתִי אוֹתוֹ בְּמַיִם. דּוֹד דָּוִד הִנְהֵן בְּרֹאשׁוֹ, אֲבָל אָזְנָיו הָיוּ עֲסוּקוֹת בַּכִּסֵּא.",
      "text": {
        "en": "I planted a little seed, and every day I gave it water. Uncle David nodded, but his ears were busy with the chair.",
        "es": "Sembré una semilla pequeña y cada día le di agua. El tío David asintió, pero sus oídos estaban ocupados con la silla.",
        "fr": "J'ai planté une petite graine et chaque jour je lui ai donné de l'eau. L'oncle David hocha la tête, mais ses oreilles étaient occupées par la chaise.",
        "he": "זרעתי זרע קטן, וכל יום השקיתי אותו במים. דוד דוד הנהן בראשו, אבל אזניו היו עסוקות בכסא."
      },
      "glosses": []
    },
    {
      "id": "ears-4",
      "image": "/stories/davids-ears/page-04.svg",
      "textNikud": "הַחִיּוּךְ שֶׁל יָעֵל נֶעֱלַם. הִיא חִבְּקָה אֶת הָעֲצִיץ וּפָנְתָה לָלֶכֶת. לֹא חָשׁוּב... אוּלַי בְּפַעַם אַחֶרֶת.",
      "text": {
        "en": "Yael's smile disappeared. She hugged the pot and turned to go. Never mind... maybe another time.",
        "es": "La sonrisa de Yael desapareció. Abrazó la maceta y se dio la vuelta para irse. No importa... quizá en otro momento.",
        "fr": "Le sourire de Yaël disparut. Elle serra le pot contre elle et se retourna pour partir. Ce n'est pas grave... une autre fois peut-être.",
        "he": "החיוך של יעל נעלם. היא חבקה את העציץ ופנתה ללכת. לא חשוב... אולי בפעם אחרת."
      },
      "glosses": []
    },
    {
      "id": "ears-5",
      "image": "/stories/davids-ears/page-05.svg",
      "textNikud": "אָז הֵרִים דּוֹד דָּוִד אֶת רֹאשׁוֹ וְרָאָה אֶת עֵינֶיהָ הָעֲצוּבוֹת. הוּא הִנִּיחַ אֶת הַכֵּלִים מִיָּד. סְלִיחָה, יָעֵל. הָאׇזְנַיִם שֶׁלִּי הָיוּ סְגוּרוֹת. עַכְשָׁו אֲנִי מַקְשִׁיב בֶּאֱמֶת.",
      "text": {
        "en": "Then Uncle David lifted his head and saw her sad eyes. He put his tools down at once. Forgive me, Yael. My ears were closed. Now I am really listening.",
        "es": "Entonces el tío David levantó la cabeza y vio sus ojos tristes. Dejó las herramientas enseguida. Perdóname, Yael. Mis oídos estaban cerrados. Ahora escucho de verdad.",
        "fr": "Alors l'oncle David leva la tête et vit ses yeux tristes. Il posa ses outils aussitôt. Pardonne-moi, Yaël. Mes oreilles étaient fermées. Maintenant, j'écoute vraiment.",
        "he": "אז הרים דוד דוד את ראשו וראה את עיניה העצובות. הוא הניח את הכלים מיד. סליחה, יעל. האזנים שלי היו סגורות. עכשו אני מקשיב באמת."
      },
      "glosses": []
    },
    {
      "id": "ears-6",
      "image": "/stories/davids-ears/page-06.svg",
      "textNikud": "דּוֹד דָּוִד יָשַׁב מוּלָהּ, הִבִּיט בְּעֵינֶיהָ, וְלֹא הִפְסִיק אוֹתָהּ אַף פַּעַם. וְהַבֹּקֶר... הַבֹּקֶר יָצָא עָלֶה יָרֹק רִאשׁוֹן!",
      "text": {
        "en": "Uncle David sat facing her, looked into her eyes, and never interrupted her. And this morning... this morning the first green leaf came out!",
        "es": "El tío David se sentó frente a ella, la miró a los ojos y no la interrumpió ni una vez. Y esta mañana... ¡esta mañana salió la primera hoja verde!",
        "fr": "L'oncle David s'assit face à elle, la regarda dans les yeux et ne l'interrompit jamais. Et ce matin... ce matin, la première feuille verte est sortie !",
        "he": "דוד דוד ישב מולה, הביט בעיניה, ולא הפסיק אותה אף פעם. והבקר... הבקר יצא עלה ירק ראשון!"
      },
      "glosses": []
    },
    {
      "id": "ears-7",
      "image": "/stories/davids-ears/page-07.svg",
      "textNikud": "עָלֶה רִאשׁוֹן! סַפְּרִי לִי עוֹד. אֵיךְ הוּא נִרְאָה? יָעֵל צָחֲקָה וְסִפְּרָה וְסִפְּרָה, וְדוֹד דָּוִד שָׁאַל וְהִקְשִׁיב, שָׁאַל וְהִקְשִׁיב.",
      "text": {
        "en": "A first leaf! Tell me more. What does it look like? Yael laughed and told and told, and Uncle David asked and listened, asked and listened.",
        "es": "¡Una primera hoja! Cuéntame más. ¿Cómo es? Yael rió y contó y contó, y el tío David preguntó y escuchó, preguntó y escuchó.",
        "fr": "Une première feuille ! Raconte-moi encore. Comment est-elle ? Yaël rit et raconta, raconta, et l'oncle David demanda et écouta, demanda et écouta.",
        "he": "עלה ראשון! ספרי לי עוד. איך הוא נראה? יעל צחקה וספרה וספרה, ודוד דוד שאל והקשיב, שאל והקשיב."
      },
      "glosses": []
    },
    {
      "id": "ears-8",
      "image": "/stories/davids-ears/page-08.svg",
      "textNikud": "בָּעֶרֶב הִשְׁקוּ שְׁנֵיהֶם אֶת הַנֶּבֶט יַחַד. הָעָלֶה הַקָּטָן זָהַר בְּאוֹר הַשֶּׁמֶשׁ. כְּשֶׁמַּקְשִׁיבִים בֶּאֱמֶת, גַּם הַלֵּב גָּדֵל, כְּמוֹ עָלֶה יָרֹק.",
      "text": {
        "en": "In the evening they watered the sprout together. The little leaf shone in the sunlight. When we truly listen, the heart grows too, like a green leaf.",
        "es": "Al atardecer regaron el brote juntos. La hojita brillaba con la luz del sol. Cuando escuchamos de verdad, el corazón también crece, como una hoja verde.",
        "fr": "Le soir, ils arrosèrent la pousse ensemble. La petite feuille brillait au soleil. Quand on écoute vraiment, le cœur grandit aussi, comme une feuille verte.",
        "he": "בערב השקו שניהם את הנבט יחד. העלה הקטן זהר באור השמש. כשמקשיבים באמת, גם הלב גדל, כמו עלה ירק."
      },
      "glosses": []
    }
  ],
  "questions": [
    {
      "id": "ears-q1",
      "prompt": {
        "he": "למה יעל הייתה עצובה?",
        "en": "Why was Yael sad?",
        "es": "¿Por qué estaba triste Yael?",
        "fr": "Pourquoi Yaël était-elle triste ?"
      },
      "options": {
        "he": [
          "דוד דוד לא הקשיב לה",
          "העציץ נשבר",
          "ירד גשם"
        ],
        "en": [
          "Uncle David did not listen to her",
          "The pot broke",
          "It rained"
        ],
        "es": [
          "El tío David no la escuchó",
          "La maceta se rompió",
          "Llovió"
        ],
        "fr": [
          "L'oncle David ne l'écoutait pas",
          "Le pot s'est cassé",
          "Il a plu"
        ]
      },
      "correctIndex": 0
    },
    {
      "id": "ears-q2",
      "prompt": {
        "he": "מה דוד דוד עשה כשהבין?",
        "en": "What did Uncle David do when he understood?",
        "es": "¿Qué hizo el tío David cuando lo entendió?",
        "fr": "Qu'a fait l'oncle David quand il a compris ?"
      },
      "options": {
        "he": [
          "המשיך לתקן את הכיסא",
          "הניח את הכלים והקשיב באמת",
          "הלך לישון"
        ],
        "en": [
          "Kept fixing the chair",
          "Put down his tools and truly listened",
          "Went to sleep"
        ],
        "es": [
          "Siguió arreglando la silla",
          "Dejó las herramientas y escuchó de verdad",
          "Se fue a dormir"
        ],
        "fr": [
          "Il a continué la chaise",
          "Il a posé ses outils et écouté vraiment",
          "Il est allé dormir"
        ]
      },
      "correctIndex": 1
    },
    {
      "id": "ears-q3",
      "prompt": {
        "he": "מה יצא בעציץ של יעל?",
        "en": "What came out in Yael's pot?",
        "es": "¿Qué salió en la maceta de Yael?",
        "fr": "Qu'est-ce qui est sorti dans le pot de Yaël ?"
      },
      "options": {
        "he": [
          "פרח אדום",
          "עלה ירוק ראשון",
          "תפוח"
        ],
        "en": [
          "A red flower",
          "A first green leaf",
          "An apple"
        ],
        "es": [
          "Una flor roja",
          "Una primera hoja verde",
          "Una manzana"
        ],
        "fr": [
          "Une fleur rouge",
          "Une première feuille verte",
          "Une pomme"
        ]
      },
      "correctIndex": 1
    }
  ],
  "credits": {
    "author": "סיפור מקורי של סיפורי דוד",
    "illustrator": "סיפורי דוד",
    "source": "סיפור מקורי של סיפורי דוד בהשראת עקרון ההקשבה של דייל קארנגי"
  }
}
];
