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
,
{
  "id": "a-kind-word",
  "slug": "a-kind-word",
  "coverImage": "/stories/a-kind-word/cover.svg",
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
    "הערכה"
  ],
  "values": [
    "הערכה כנה",
    "עידוד",
    "אמת"
  ],
  "summaries": {
    "he": "יעל מתוסכלת מהציור שלה, והשבח המוגזם של נועה לא עוזר. דוד מלמד אותן לראות משהו אמיתי וטוב — ולומר אותו.",
    "en": "Yael is frustrated with her drawing, and Noa's exaggerated praise does not help. Uncle David teaches them to see something true and good — and say it.",
    "es": "Yael está frustrada con su dibujo y el elogio exagerado de Noa no ayuda. El tío David les enseña a ver algo verdadero y bueno, y decirlo.",
    "fr": "Yaël est frustrée par son dessin et les compliments exagérés de Noa n'aident pas. L'oncle David leur apprend à voir quelque chose de vrai et de bien, et à le dire."
  },
  "titles": {
    "en": "A Kind Word",
    "es": "Una palabra amable",
    "fr": "Un mot gentil",
    "he": "מילה טובה"
  },
  "pages": [
    {
      "id": "kind-1",
      "image": "/stories/a-kind-word/page-01.svg",
      "textNikud": "בְּבֹקֶר אֶחָד בַּגִּנָּה שֶׁל דּוֹד דָּוִד, יָשְׁבָה יָעֵל וְצִיְּרָה צִפּוֹר כְּחֻלָּה. בַּת־דּוֹדָתָהּ נֹעָה יָשְׁבָה לְיָדָהּ וְהֶחֱזִיקָה אֶת הַדַּף. הַכָּנָף עֲקֻמָּה! אֲנִי לֹא יוֹדַעַת לְצַיֵּר.",
      "text": {
        "en": "One morning in Uncle David's garden, Yael sat drawing a blue bird. Her cousin Noa sat beside her, holding the page. The wing is crooked! I don't know how to draw.",
        "es": "Una mañana en el jardín del tío David, Yael dibujaba un pájaro azul. Su prima Noa estaba a su lado, sujetando la hoja. ¡El ala está torcida! No sé dibujar.",
        "fr": "Un matin dans le jardin de l'oncle David, Yaël dessinait un oiseau bleu. Sa cousine Noa était assise près d'elle et tenait la feuille. L'aile est tordue ! Je ne sais pas dessiner.",
        "he": "בבקר אחד בגנה של דוד דוד, ישבה יעל וצירה צפור כחלה. בתדודתה נעה ישבה לידה והחזיקה את הדף. הכנף עקמה! אני לא יודעת לציר."
      },
      "glosses": []
    },
    {
      "id": "kind-2",
      "image": "/stories/a-kind-word/page-02.svg",
      "textNikud": "זֶה מֻשְׁלָם! אַתְּ הַצַּיֶּרֶת הֲכִי טוֹבָה בָּעוֹלָם! אֲבָל יָעֵל הִנִּיחָה אֶת הָעִפָּרוֹן וְהִבִּיטָה לְמַטָּה. הַמִּלִּים הַגְּדוֹלוֹת לֹא חִמְּמוּ אֶת לִבָּהּ.",
      "text": {
        "en": "It's perfect! You're the best artist in the whole world! But Yael put down her pencil and looked down. The big words did not warm her heart.",
        "es": "¡Es perfecto! ¡Eres la mejor artista del mundo! Pero Yael dejó el lápiz y miró hacia abajo. Las palabras grandes no calentaron su corazón.",
        "fr": "C'est parfait ! Tu es la meilleure artiste du monde ! Mais Yaël posa son crayon et baissa les yeux. Les grands mots ne réchauffèrent pas son cœur.",
        "he": "זה משלם! את הצירת הכי טובה בעולם! אבל יעל הניחה את העפרון והביטה למטה. המלים הגדולות לא חממו את לבה."
      },
      "glosses": []
    },
    {
      "id": "kind-3",
      "image": "/stories/a-kind-word/page-03.svg",
      "textNikud": "לֹא נָכוֹן. אַתְּ רַק אוֹמֶרֶת כָּכָה. רַק רָצִיתִי לַעֲזֹר...",
      "text": {
        "en": "That's not true. You're just saying that. I only wanted to help...",
        "es": "No es verdad. Solo lo dices por decir. Solo quería ayudar...",
        "fr": "Ce n'est pas vrai. Tu dis ça comme ça. Je voulais seulement aider...",
        "he": "לא נכון. את רק אומרת ככה. רק רציתי לעזר..."
      },
      "glosses": []
    },
    {
      "id": "kind-4",
      "image": "/stories/a-kind-word/page-04.svg",
      "textNikud": "דּוֹד דָּוִד הִתְקָרֵב, יָשַׁב לְיָדָן, וְהִבִּיט בַּצִּיּוּר בְּשֶׁקֶט. מִלָּה טוֹבָה צְרִיכָה לִהְיוֹת אֲמִתִּית. בּוֹאוּ נִסְתַּכֵּל יַחַד, מָה בֶּאֱמֶת טוֹב כָּאן?",
      "text": {
        "en": "Uncle David came closer, sat beside them, and looked at the drawing quietly. A kind word should be true. Let's look together: what is really good here?",
        "es": "El tío David se acercó, se sentó junto a ellas y miró el dibujo en silencio. Una palabra amable debe ser verdadera. Miremos juntas: ¿qué hay de bueno aquí de verdad?",
        "fr": "L'oncle David s'approcha, s'assit près d'elles et regarda le dessin en silence. Un mot gentil doit être vrai. Regardons ensemble : qu'y a-t-il de vraiment bien ici ?",
        "he": "דוד דוד התקרב, ישב לידן, והביט בציור בשקט. מלה טובה צריכה להיות אמתית. בואו נסתכל יחד, מה באמת טוב כאן?"
      },
      "glosses": []
    },
    {
      "id": "kind-5",
      "image": "/stories/a-kind-word/page-05.svg",
      "textNikud": "רָאִיתִי שֶׁצִּיֵּרְתְּ כָּל נוֹצָה לְאַט־לְאַט, בְּסַבְלָנוּת גְּדוֹלָה. וְהַצֶּבַע הַכָּחֹל שֶׁל הַצִּפּוֹר מַתְאִים בְּדִיּוּק לַשָּׁמַיִם!",
      "text": {
        "en": "I saw that you drew every feather slowly, with great patience. And the bird's blue color fits the sky exactly!",
        "es": "Vi que dibujaste cada pluma despacio, con mucha paciencia. ¡Y el color azul del pájaro combina exactamente con el cielo!",
        "fr": "J'ai vu que tu as dessiné chaque plume lentement, avec beaucoup de patience. Et le bleu de l'oiseau va exactement avec le ciel !",
        "he": "ראיתי שצירת כל נוצה לאטלאט, בסבלנות גדולה. והצבע הכחל של הצפור מתאים בדיוק לשמים!"
      },
      "glosses": []
    },
    {
      "id": "kind-6",
      "image": "/stories/a-kind-word/page-06.svg",
      "textNikud": "עֵינֶיהָ שֶׁל יָעֵל זָהֲרוּ. הִיא לָקְחָה שׁוּב אֶת הָעִפָּרוֹן. בֶּאֱמֶת? כְּשֶׁאוֹמְרִים לִי בְּדִיּוּק מָה טוֹב, יֵשׁ לִי כֹּחַ לְנַסּוֹת שׁוּב.",
      "text": {
        "en": "Yael's eyes shone. She picked up her pencil again. Really? When you tell me exactly what is good, I have strength to try again.",
        "es": "Los ojos de Yael brillaron. Tomó otra vez su lápiz. ¿De verdad? Cuando me dicen exactamente qué está bien, tengo fuerza para intentarlo otra vez.",
        "fr": "Les yeux de Yaël brillèrent. Elle reprit son crayon. Vraiment ? Quand on me dit exactement ce qui est bien, j'ai la force de réessayer.",
        "he": "עיניה של יעל זהרו. היא לקחה שוב את העפרון. באמת? כשאומרים לי בדיוק מה טוב, יש לי כח לנסות שוב."
      },
      "glosses": []
    },
    {
      "id": "kind-7",
      "image": "/stories/a-kind-word/page-07.svg",
      "textNikud": "יָעֵל צִיְּרָה אֶת הַכָּנָף שׁוּב, עֲגֻלָּה וְרַכָּה. אָז הִיא חִיְּכָה אֶל נֹעָה. וְאַתְּ, נֹעָה, הֶחֱזַקְתְּ אֶת הַדַּף בְּשֶׁקֶט הַרְבֵּה זְמַן. זֶה עָזַר לִי מְאֹד. שַׂמְתְּ לֵב אֵלַי!",
      "text": {
        "en": "Yael drew the wing again, round and soft. Then she smiled at Noa. And you, Noa, held the page quietly for a long time. That helped me a lot. You noticed me!",
        "es": "Yael dibujó el ala otra vez, redonda y suave. Luego sonrió a Noa. Y tú, Noa, sujetaste la hoja en silencio mucho tiempo. Eso me ayudó mucho. ¡Te fijaste en mí!",
        "fr": "Yaël redessina l'aile, ronde et douce. Puis elle sourit à Noa. Et toi, Noa, tu as tenu la feuille en silence longtemps. Ça m'a beaucoup aidée. Tu m'as remarquée !",
        "he": "יעל צירה את הכנף שוב, עגלה ורכה. אז היא חיכה אל נעה. ואת, נעה, החזקת את הדף בשקט הרבה זמן. זה עזר לי מאד. שמת לב אלי!"
      },
      "glosses": []
    },
    {
      "id": "kind-8",
      "image": "/stories/a-kind-word/page-08.svg",
      "textNikud": "בָּעֶרֶב תָּלוּ אֶת הַצִּיּוּר עַל הַקִּיר. הַצִּפּוֹר הַכְּחֻלָּה חִיְּכָה אֲלֵיהֶם. לֹא צָרִיךְ לְהַגְזִים. צָרִיךְ לִרְאוֹת אֶת הַטּוֹב הָאֲמִתִּי, וְלוֹמַר אוֹתוֹ.",
      "text": {
        "en": "In the evening they hung the drawing on the wall. The blue bird smiled at them. We don't need to exaggerate. We need to see the real good, and say it.",
        "es": "Al atardecer colgaron el dibujo en la pared. El pájaro azul les sonreía. No hace falta exagerar. Hay que ver lo bueno de verdad, y decirlo.",
        "fr": "Le soir, elles accrochèrent le dessin au mur. L'oiseau bleu leur souriait. Pas besoin d'exagérer. Il faut voir le vrai bien, et le dire.",
        "he": "בערב תלו את הציור על הקיר. הצפור הכחלה חיכה אליהם. לא צריך להגזים. צריך לראות את הטוב האמתי, ולומר אותו."
      },
      "glosses": []
    }
  ],
  "questions": [
    {
      "id": "kind-q1",
      "prompt": {
        "he": "למה השבח הראשון של נועה לא עזר ליעל?",
        "en": "Why didn't Noa's first praise help Yael?",
        "es": "¿Por qué el primer elogio de Noa no ayudó a Yael?",
        "fr": "Pourquoi le premier compliment de Noa n'a-t-il pas aidé Yaël ?"
      },
      "options": {
        "he": [
          "הוא היה מוגזם ולא אמיתי",
          "הוא היה שקט מדי",
          "יעל לא שמעה"
        ],
        "en": [
          "It was exaggerated and not true",
          "It was too quiet",
          "Yael did not hear"
        ],
        "es": [
          "Era exagerado y no era verdad",
          "Era demasiado bajo",
          "Yael no lo oyó"
        ],
        "fr": [
          "Il était exagéré et pas vrai",
          "Il était trop faible",
          "Yaël n'a pas entendu"
        ]
      },
      "correctIndex": 0
    },
    {
      "id": "kind-q2",
      "prompt": {
        "he": "מה דוד אמר שראה בציור?",
        "en": "What did Uncle David say he saw in the drawing?",
        "es": "¿Qué dijo el tío David que vio en el dibujo?",
        "fr": "Qu'a dit l'oncle David avoir vu dans le dessin ?"
      },
      "options": {
        "he": [
          "יעל ציירה כל נוצה בסבלנות",
          "הציור מושלם",
          "הציפור עפה"
        ],
        "en": [
          "Yael drew every feather with patience",
          "The drawing is perfect",
          "The bird flew away"
        ],
        "es": [
          "Yael dibujó cada pluma con paciencia",
          "El dibujo es perfecto",
          "El pájaro voló"
        ],
        "fr": [
          "Yaël a dessiné chaque plume avec patience",
          "Le dessin est parfait",
          "L'oiseau s'est envolé"
        ]
      },
      "correctIndex": 0
    },
    {
      "id": "kind-q3",
      "prompt": {
        "he": "מה יעל אמרה לנועה בסוף?",
        "en": "What did Yael say to Noa at the end?",
        "es": "¿Qué le dijo Yael a Noa al final?",
        "fr": "Qu'a dit Yaël à Noa à la fin ?"
      },
      "options": {
        "he": [
          "את החזקת את הדף בשקט וזה עזר לי",
          "אל תדברי איתי",
          "הציור שלי הכי טוב"
        ],
        "en": [
          "You held the page quietly and it helped me",
          "Don't talk to me",
          "My drawing is the best"
        ],
        "es": [
          "Sujetaste la hoja en silencio y me ayudó",
          "No me hables",
          "Mi dibujo es el mejor"
        ],
        "fr": [
          "Tu as tenu la feuille en silence et ça m'a aidée",
          "Ne me parle pas",
          "Mon dessin est le meilleur"
        ]
      },
      "correctIndex": 0
    }
  ],
  "credits": {
    "author": "סיפור מקורי של סיפורי דוד",
    "illustrator": "סיפורי דוד",
    "source": "סיפור מקורי של סיפורי דוד בהשראת עקרון ההערכה הכנה של דייל קארנגי"
  }
}
];
