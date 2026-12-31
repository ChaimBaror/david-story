import type { Lang, StoryInput } from "@/lib/types";

/**
 * "האורח של דוד" (David's Guest) — original Sipurei Dod language-learning
 * series, episodes 1-3 (see docs/guest-of-david-series.md). Each episode
 * is authored once as speaker-tagged lines in five languages in
 * src/lib/mixed/content.json (same slugs); here it also stands as a
 * regular picture book per the original-site standard: cover, 8 pages
 * with full nikud and an illustration per page, summary, credits,
 * age/minutes/categories/values/tags and discussion questions. Page text
 * is the mixed lines flattened (narrator + guest dialogue + echo), with
 * the reader family guests only (cousins, aunt); daytime visits; the guest speaks the
 * page language. No tap-to-translate glosses, per project direction.
 * Arabic text lives in the mixed content and is a draft pending a
 * native-speaker check.
 */
export const GUEST_SERIES_BOOKS: StoryInput[] = [
  {
    id: "davids-guest-1-hello",
    slug: "davids-guest-1-hello",
    coverImage: "/stories/davids-guest-1-hello/cover.svg",
    level: "A1",
    audience: "kids",
    ageGroup: "3-5",
    minutes: 3,
    publishedAt: "2026-12-30",
    featured: false,
    topics: ["לימודי", "משפחה"],
    values: ["כבוד", "טוב־לב"],
    tags: ["ברכות", "נימוסים", "אורחים", "שלום"],
    titles: {
      en: "Hello, Who's There?",
      es: "¡Hola! ¿Quién viene?",
      fr: "Bonjour, qui vient ?",
      he: "אהלן, מי בא?",
    },
    summaries: {
      en: "A knock at the door — Cousin Omar comes to visit David. David learns to greet, introduce themselves, and say please and thank you.",
      es: "Tocan a la puerta: su primo Omar viene a visitar a David. David aprende a saludar, a presentarse y a decir por favor y gracias.",
      fr: "On frappe à la porte : son cousin Omar vient rendre visite à David. David apprend à saluer, à se présenter et à dire s'il te plaît et merci.",
      he: "דפיקה בדלת — בן דוד עומר באה לבקר את דוד. דוד לומד לברך, להציג את עצמם ולהגיד בבקשה ותודה.",
    },
    pages: [
      {
        id: "davids-guest-1-hello-1",
        image: "/stories/davids-guest-1-hello/page-01.svg",
        textNikud: "טוּק טוּק! מִישֶׁהוּ דּוֹפֵק בַּדֶּלֶת שֶׁל דָּוִד. דָּוִד שׁוֹאֵל: מִי בָּא? בֶּן דּוֹד עוֹמֶר אוֹמֵר: שָׁלוֹם! בֹּקֶר טוֹב! מִישֶׁהוּ אוֹמֵר שָׁלוֹם וּבֹקֶר טוֹב מֵאֲחוֹרֵי הַדֶּלֶת.",
        text: {
          en: "Knock knock! Someone is knocking on David's door. David asks: Who's there? Cousin Omar says: Hello! Good morning! Someone is saying hello and good morning behind the door.",
          es: "¡Toc, toc! Alguien llama a la puerta de David. David pregunta: ¿Quién viene? primo Omar dice: ¡Hola! ¡Buenos días! Alguien dice hola y buenos días detrás de la puerta.",
          fr: "Toc toc ! Quelqu'un frappe à la porte de David. David demande : Qui vient ? cousin Omar dit : Bonjour ! Bonjour ! Quelqu'un dit bonjour derrière la porte.",
          he: "טוק טוק! מישהו דופק בדלת של דוד. דוד שואל: מי בא? בן דוד עומר אומר: שלום! בוקר טוב! מישהו אומר שלום ובוקר טוב מאחורי הדלת.",
        },
        glosses: [],
      },
      {
        id: "davids-guest-1-hello-2",
        image: "/stories/davids-guest-1-hello/page-02.svg",
        textNikud: "דָּוִד פּוֹתֵחַ אֶת הַדֶּלֶת וּמְחַיֵּךְ חִיּוּךְ גָּדוֹל. דָּוִד אוֹמֵר: שָׁלוֹם! בֹּקֶר טוֹב! בֶּן דּוֹד עוֹמֶר אוֹמֵר: שָׁלוֹם, דָּוִד! שָׁלוֹם! הָאוֹרֵחַ אוֹמֵר שָׁלוֹם לְדָוִד, וְשָׁלוֹם גַּם לְךָ.",
        text: {
          en: "David opens the door and smiles a big smile. David says: Hello! Good morning! Cousin Omar says: Hello, David! Hello! The guest says hello to David, and hello to you too.",
          es: "David abre la puerta y sonríe con una gran sonrisa. David dice: ¡Hola! ¡Buenos días! primo Omar dice: ¡Hola, David! ¡Hola! El invitado dice hola a David, y hola a ti también.",
          fr: "David ouvre la porte et fait un grand sourire. David dit : Bonjour ! Bonjour ! cousin Omar dit : Bonjour, David ! Bonjour ! L'invité dit bonjour à David, et bonjour à toi aussi.",
          he: "דוד פותח את הדלת ומחייך חיוך גדול. דוד אומר: שלום! בוקר טוב! בן דוד עומר אומר: שלום, דוד! שלום! האורח אומר שלום לדוד, ושלום גם לך.",
        },
        glosses: [],
      },
      {
        id: "davids-guest-1-hello-3",
        image: "/stories/davids-guest-1-hello/page-03.svg",
        textNikud: "הָאוֹרֵחַ נִכְנָס הַבַּיְתָה. הוּא בֶּן דּוֹד שֶׁל דָּוִד. בֶּן דּוֹד עוֹמֶר אוֹמֵר: אֲנִי בֶּן דּוֹד עוֹמֶר. אֲנִי בֶּן דּוֹד שֶׁל דָּוִד. בֶּן דּוֹד עוֹמֶר הוּא בֶּן דּוֹד טוֹב שֶׁל דָּוִד.",
        text: {
          en: "The guest comes into the house. He is David's cousin. Cousin Omar says: I am Cousin Omar. I am David's cousin. Cousin Omar is a good cousin of David.",
          es: "El invitado entra en la casa. Es el primo de David. primo Omar dice: Soy primo Omar. Soy el primo de David. primo Omar es un buen primo de David.",
          fr: "L'invité entre dans la maison. C'est le cousin de David. cousin Omar dit : Je suis cousin Omar. Je suis le cousin de David. cousin Omar est un bon cousin de David.",
          he: "האורח נכנס הביתה. הוא בן דוד של דוד. בן דוד עומר אומר: אני בן דוד עומר. אני בן דוד של דוד. בן דוד עומר הוא בן דוד טוב של דוד.",
        },
        glosses: [],
      },
      {
        id: "davids-guest-1-hello-4",
        image: "/stories/davids-guest-1-hello/page-04.svg",
        textNikud: "דָּוִד שׁוֹאֵל אֶת בֶּן דּוֹד עוֹמֶר: מַה שְׁלוֹמֵךְ? בֶּן דּוֹד עוֹמֶר אוֹמֵר: אֲנִי בְּסֵדֶר! מַה שְׁלוֹמְךָ? בֶּן דּוֹד עוֹמֶר בְּסֵדֶר, וְהוּא שׁוֹאֵל: מַה שְׁלוֹמֵךְ?",
        text: {
          en: "David asks Cousin Omar: How are you? Cousin Omar says: I'm fine! How are you? Cousin Omar is fine, and he asks: How are you?",
          es: "David pregunta a primo Omar: ¿Cómo estás? primo Omar dice: ¡Estoy bien! ¿Cómo estás, amigo? primo Omar está bien, y pregunta: ¿Cómo estás?",
          fr: "David demande à cousin Omar : Comment vas-tu ? cousin Omar dit : Je vais bien ! Comment vas-tu, ami ? cousin Omar va bien, et il demande : Comment vas-tu ?",
          he: "דוד שואל את בן דוד עומר: מה שלומך? בן דוד עומר אומר: אני בסדר! מה שלומך? בן דוד עומר בסדר, והוא שואל: מה שלומך?",
        },
        glosses: [],
      },
      {
        id: "davids-guest-1-hello-5",
        image: "/stories/davids-guest-1-hello/page-05.svg",
        textNikud: "דָּוִד מֵבִיא מַיִם וְתֵה חַם לַשֻּׁלְחָן. בֶּן דּוֹד עוֹמֶר אוֹמֵר: תֵּה, בְּבַקָּשָׁה. תּוֹדָה רַבָּה, דָּוִד! בֶּן דּוֹד עוֹמֶר אוֹמֵר בְּבַקָּשָׁה, וְאָז אוֹמֵר תּוֹדָה.",
        text: {
          en: "David brings water and hot tea to the table. Cousin Omar says: Tea, please. Thank you very much, David! Cousin Omar says please, and then she says thank you.",
          es: "David trae agua y té caliente a la mesa. primo Omar dice: Té, por favor. ¡Muchas gracias, David! primo Omar dice por favor, y luego dice gracias.",
          fr: "David apporte de l'eau et du thé chaud à table. cousin Omar dit : Du thé, s'il te plaît. Merci beaucoup, David ! cousin Omar dit s'il te plaît, puis elle dit merci.",
          he: "דוד מביא מים ותה חם לשולחן. בן דוד עומר אומר: תה, בבקשה. תודה רבה, דוד! בן דוד עומר אומר בבקשה, ואז אומר תודה.",
        },
        glosses: [],
      },
      {
        id: "davids-guest-1-hello-6",
        image: "/stories/davids-guest-1-hello/page-06.svg",
        textNikud: "עַכְשָׁו תּוֹרְךָ. אַתָּה רוֹצֶה מַיִם? בֶּן דּוֹד עוֹמֶר אוֹמֵר: חָה חָה! לֹא תּוֹדָה — בְּבַקָּשָׁה! מַיִם, בְּבַקָּשָׁה. אָמַרְתָּ תּוֹדָה בִּמְקוֹם בְּבַקָּשָׁה, וְכֻלָּם צוֹחֲקִים. עַכְשָׁו: בְּבַקָּשָׁה!",
        text: {
          en: "Now it's your turn. Do you want water? Cousin Omar says: Ha ha! Not thank you — please! Water, please. You said thank you instead of please, and everyone laughs. Now: please!",
          es: "Ahora te toca a ti, amigo. ¿Quieres agua? primo Omar dice: ¡Ja, ja! No gracias: ¡por favor! Agua, por favor. Dijiste gracias en vez de por favor, y todos se ríen. Ahora: ¡por favor!",
          fr: "À toi maintenant, ami. Tu veux de l'eau ? cousin Omar dit : Ha ha ! Pas merci : s'il te plaît ! De l'eau, s'il te plaît. Tu as dit merci au lieu de s'il te plaît, et tout le monde rit. Maintenant : s'il te plaît !",
          he: "עכשיו תורך. אתה רוצה מים? בן דוד עומר אומר: חה חה! לא תודה — בבקשה! מים, בבקשה. אמרת תודה במקום בבקשה, וכולם צוחקים. עכשיו: בבקשה!",
        },
        glosses: [],
      },
      {
        id: "davids-guest-1-hello-7",
        image: "/stories/davids-guest-1-hello/page-07.svg",
        textNikud: "כֻּלָּם מְבָרְכִים זֶה אֶת זֶה, שׁוּב וָשׁוּב, כְּמוֹ מִשְׂחָק. בֶּן דּוֹד עוֹמֶר אוֹמֵר: שָׁלוֹם! בֹּקֶר טוֹב! מַה שְׁלוֹמְךָ? אֲנִי בְּסֵדֶר! בְּבַקָּשָׁה! תּוֹדָה! לְהִתְרָאוֹת! שָׁלוֹם וּבֹקֶר טוֹב, מַה שְׁלוֹמְךָ וַאֲנִי בְּסֵדֶר — כֻּלָּם מְחַיְּכִים.",
        text: {
          en: "Everyone greets each other, again and again, like a game. Cousin Omar says: Hello! Good morning! How are you? I'm fine! Please! Thank you! Goodbye! Hello and good morning, how are you and I'm fine — everyone smiles.",
          es: "Todos se saludan, una y otra vez, como un juego. primo Omar dice: ¡Hola! ¡Buenos días! ¿Cómo estás? ¡Estoy bien! ¡Por favor! ¡Gracias! ¡Adiós! Hola y buenos días, cómo estás y estoy bien: todos sonríen.",
          fr: "Tout le monde se salue, encore et encore, comme un jeu. cousin Omar dit : Bonjour ! Bonjour ! Comment vas-tu ? Je vais bien ! S'il te plaît ! Merci ! Au revoir ! Bonjour et bonjour, comment vas-tu et je vais bien : tout le monde sourit.",
          he: "כולם מברכים זה את זה, שוב ושוב, כמו משחק. בן דוד עומר אומר: שלום! בוקר טוב! מה שלומך? אני בסדר! בבקשה! תודה! להתראות! שלום ובוקר טוב, מה שלומך ואני בסדר — כולם מחייכים.",
        },
        glosses: [],
      },
      {
        id: "davids-guest-1-hello-8",
        image: "/stories/davids-guest-1-hello/page-08.svg",
        textNikud: "אַחַר הַצָּהֳרַיִם. בֶּן דּוֹד עוֹמֶר הוֹלֵךְ הַבַּיְתָה, וְדָוִד מְנוֹפֵף בְּיָד. בֶּן דּוֹד עוֹמֶר אוֹמֵר: לְהִתְרָאוֹת, דָּוִד! לְהִתְרָאוֹת! אַתָּה בֶּן דּוֹד טוֹב. לְהִתְרָאוֹת, בֶּן דּוֹד עוֹמֶר! אַתָּה בֶּן דּוֹד טוֹב. לְהִתְרָאוֹת!",
        text: {
          en: "In the afternoon. Cousin Omar goes home, and David waves his hand. Cousin Omar says: Goodbye, David! Goodbye! You are a good cousin. Goodbye, Cousin Omar! You are a good cousin. Goodbye!",
          es: "Por la tarde. primo Omar se va a casa, y David saluda con la mano. primo Omar dice: ¡Adiós, David! ¡Adiós! Eres un buen primo. ¡Adiós, primo Omar! Eres un buen primo. ¡Adiós!",
          fr: "L'après-midi. cousin Omar rentre à la maison, et David fait un signe de la main. cousin Omar dit : Au revoir, David ! Au revoir ! Tu es un bon cousin. Au revoir, cousin Omar ! Tu es un bon cousin. Au revoir !",
          he: "אחר הצהריים. בן דוד עומר הולך הביתה, ודוד מנופף ביד. בן דוד עומר אומר: להתראות, דוד! להתראות! אתה בן דוד טוב. להתראות, בן דוד עומר! אתה בן דוד טוב. להתראות!",
        },
        glosses: [],
      },
    ],
    questions: [
      {
        id: "guest1-q1",
        correctIndex: 0,
        prompt: {
          en: "Who comes to visit David?",
          es: "¿Quién viene a visitar a David?",
          fr: "Qui vient rendre visite à David ?",
          he: "מי בא לבקר את דוד?",
        },
        options: {
          he: ["בן דוד עומר", "בן דוד סאם", "דודה סלמה"],
          en: ["Cousin Omar", "Cousin Sam", "Aunt Salma"],
          es: ["primo Omar", "primo Sam", "tía Salma"],
          fr: ["cousin Omar", "cousin Sam", "tante Salma"],
        },
      },
      {
        id: "guest1-q2",
        correctIndex: 1,
        prompt: {
          en: "What word do we say when we receive something?",
          es: "¿Qué palabra decimos cuando recibimos algo?",
          fr: "Quel mot dit-on quand on reçoit quelque chose ?",
          he: "איזו מילה אומרים כשמקבלים משהו?",
        },
        options: {
          he: ["בבקשה", "תודה", "להתראות"],
          en: ["Please", "Thank you", "Goodbye"],
          es: ["Por favor", "Gracias", "Adiós"],
          fr: ["S'il te plaît", "Merci", "Au revoir"],
        },
      },
      {
        id: "guest1-q3",
        correctIndex: 1,
        prompt: {
          en: "Who would you like to greet today?",
          es: "¿A quién te gustaría saludar hoy?",
          fr: "Qui aimerais-tu saluer aujourd'hui ?",
          he: "את מי הייתם רוצים לברך היום?",
        },
        options: {
          he: ["בן דוד", "אמא", "המורה"],
          en: ["A cousin", "Mom", "The teacher"],
          es: ["Un primo", "Mamá", "La maestra"],
          fr: ["Un cousin", "Maman", "La maîtresse"],
        },
      },
    ],
    credits: {
      author: "סיפור מקורי של סיפורי דוד",
      illustrator: "סיפורי דוד",
      source: "סיפור מקורי של סיפורי דוד",
    },
  },
  {
    id: "davids-guest-2-market",
    slug: "davids-guest-2-market",
    coverImage: "/stories/davids-guest-2-market/cover.svg",
    level: "A1",
    audience: "kids",
    ageGroup: "3-5",
    minutes: 3,
    publishedAt: "2026-12-30",
    featured: false,
    topics: ["לימודי", "חינוך ביתי"],
    values: ["סקרנות"],
    tags: ["שוק", "אוכל", "מספרים", "ספירה"],
    titles: {
      en: "At the Market with David",
      es: "En el mercado con David",
      fr: "Au marché avec David",
      he: "בשוק עם דוד",
    },
    summaries: {
      en: "David and Cousin Sam go to the market to buy food for a meal. They count, they taste, and in the end they cook together.",
      es: "David y su primo Sam van al mercado a comprar comida para una comida. Cuentan, prueban y, al final, cocinan juntos.",
      fr: "David et son cousin Sam vont au marché acheter de quoi faire un repas. Ils comptent, ils goûtent et, à la fin, ils cuisinent ensemble.",
      he: "דוד ובן דוד סאם הולכים לשוק לקנות מצרכים לארוחה. הם סופרים, טועמים, ובסוף מבשלים ביחד.",
    },
    pages: [
      {
        id: "davids-guest-2-market-1",
        image: "/stories/davids-guest-2-market/page-01.svg",
        textNikud: "טוּק טוּק! בַּבֹּקֶר בֶּן דּוֹד סַאם בָּא לְבַקֵּר אֶת דָּוִד. הַיּוֹם הוֹלְכִים לַשּׁוּק! בֶּן דּוֹד סַאם אוֹמֵר: שָׁלוֹם, דָּוִד! שָׁלוֹם! בּוֹאוּ לַשּׁוּק! בֶּן דּוֹד סַאם אוֹמֵר שָׁלוֹם, וְכֻלָּם הוֹלְכִים לַשּׁוּק.",
        text: {
          en: "Knock knock! In the morning, Cousin Sam comes to visit David. Today we go to the market! Cousin Sam says: Hello, David! Hello! Let's go to the market! Cousin Sam says hello, and everyone goes to the market.",
          es: "¡Toc, toc! Por la mañana, primo Sam viene a visitar a David. ¡Hoy vamos al mercado! primo Sam dice: ¡Hola, David! ¡Hola! ¡Vamos al mercado! primo Sam dice hola, y todos van al mercado.",
          fr: "Toc toc ! Le matin, cousin Sam vient rendre visite à David. Aujourd'hui, on va au marché ! cousin Sam dit : Bonjour, David ! Bonjour ! Allons au marché ! cousin Sam dit bonjour, et tout le monde va au marché.",
          he: "טוק טוק! בבוקר בן דוד סאם בא לבקר את דוד. היום הולכים לשוק! בן דוד סאם אומר: שלום, דוד! שלום! בואו לשוק! בן דוד סאם אומר שלום, וכולם הולכים לשוק.",
        },
        glosses: [],
      },
      {
        id: "davids-guest-2-market-2",
        image: "/stories/davids-guest-2-market/page-02.svg",
        textNikud: "בַּשּׁוּק יֵשׁ דּוּכָן עִם תַּפּוּחִים אֲדֻמִּים וְיָפִים. בֶּן דּוֹד סַאם אוֹמֵר: תַּפּוּחַ! אֶחָד, שְׁתַּיִם, שָׁלוֹשׁ — שְׁלוֹשָׁה תַּפּוּחִים! בַּשּׁוּק, בֶּן דּוֹד סַאם סוֹפֵר תַּפּוּחִים: אֶחָד, שְׁתַּיִם, שָׁלוֹשׁ.",
        text: {
          en: "At the market there is a stall with red, pretty apples. Cousin Sam says: An apple! One, two, three — three apples! At the market, Cousin Sam counts apples: one, two, three.",
          es: "En el mercado hay un puesto con manzanas rojas y bonitas. primo Sam dice: ¡Una manzana! Uno, dos, tres: ¡tres manzanas! En el mercado, primo Sam cuenta manzanas: uno, dos, tres.",
          fr: "Au marché, il y a un étal avec de belles pommes rouges. cousin Sam dit : Une pomme ! Un, deux, trois : trois pommes ! Au marché, cousin Sam compte les pommes : un, deux, trois.",
          he: "בשוק יש דוכן עם תפוחים אדומים ויפים. בן דוד סאם אומר: תפוח! אחד, שתיים, שלוש — שלושה תפוחים! בשוק, בן דוד סאם סופר תפוחים: אחד, שתיים, שלוש.",
        },
        glosses: [],
      },
      {
        id: "davids-guest-2-market-3",
        image: "/stories/davids-guest-2-market/page-03.svg",
        textNikud: "לְיַד הַתַּפּוּחִים יֵשׁ לֶחֶם חַם וּגְבִינָה לְבָנָה. בֶּן דּוֹד סַאם אוֹמֵר: לֶחֶם וּגְבִינָה, בְּבַקָּשָׁה. כַּמָּה עוֹלֶה? בֶּן דּוֹד סַאם שׁוֹאֵל כַּמָּה עוֹלֶה הַלֶּחֶם, וְכַמָּה עוֹלָה הַגְּבִינָה.",
        text: {
          en: "Next to the apples there is warm bread and white cheese. Cousin Sam says: Bread and cheese, please. How much is it? Cousin Sam asks how much the bread is, and how much the cheese is.",
          es: "Junto a las manzanas hay pan caliente y queso blanco. primo Sam dice: Pan y queso, por favor. ¿Cuánto cuesta? primo Sam pregunta cuánto cuesta el pan y cuánto cuesta el queso.",
          fr: "À côté des pommes, il y a du pain chaud et du fromage blanc. cousin Sam dit : Du pain et du fromage, s'il te plaît. Combien ça coûte ? cousin Sam demande combien coûte le pain et combien coûte le fromage.",
          he: "ליד התפוחים יש לחם חם וגבינה לבנה. בן דוד סאם אומר: לחם וגבינה, בבקשה. כמה עולה? בן דוד סאם שואל כמה עולה הלחם, וכמה עולה הגבינה.",
        },
        glosses: [],
      },
      {
        id: "davids-guest-2-market-4",
        image: "/stories/davids-guest-2-market/page-04.svg",
        textNikud: "דָּוִד סוֹפֵר אֶת הַתַּפּוּחִים בַּסַּל, לְאַט לְאַט. בֶּן דּוֹד סַאם אוֹמֵר: אַרְבַּע, חָמֵשׁ! עוֹד תַּפּוּחַ אֶחָד, בְּבַקָּשָׁה. כַּמָּה עוֹלֶה? עוֹד תַּפּוּחַ אֶחָד! סוֹפְרִים: אֶחָד, שְׁתַּיִם, שָׁלוֹשׁ, אַרְבַּע, חָמֵשׁ.",
        text: {
          en: "David counts the apples in the basket, slowly. Cousin Sam says: Four, five! One more apple, please. How much is it? One more apple! We count: one, two, three, four, five.",
          es: "David cuenta las manzanas de la cesta, despacio. primo Sam dice: ¡Cuatro, cinco! Una manzana más, por favor. ¿Cuánto cuesta? ¡Una manzana más! Contamos: uno, dos, tres, cuatro, cinco.",
          fr: "David compte les pommes dans le panier, lentement. cousin Sam dit : Quatre, cinq ! Encore une pomme, s'il te plaît. Combien ça coûte ? Encore une pomme ! On compte : un, deux, trois, quatre, cinq.",
          he: "דוד סופר את התפוחים בסל, לאט לאט. בן דוד סאם אומר: ארבע, חמש! עוד תפוח אחד, בבקשה. כמה עולה? עוד תפוח אחד! סופרים: אחד, שתיים, שלוש, ארבע, חמש.",
        },
        glosses: [],
      },
      {
        id: "davids-guest-2-market-5",
        image: "/stories/davids-guest-2-market/page-05.svg",
        textNikud: "בֶּן דּוֹד סַאם טוֹעֵם חֲתִיכַת גְּבִינָה קְטַנָּה וּמְחַיֵּךְ. בֶּן דּוֹד סַאם אוֹמֵר: טָעִים! הַגְּבִינָה טְעִימָה, וְהַלֶּחֶם טָעִים! טָעִים, טָעִים! כֻּלָּם טוֹעֲמִים וּמְחַיְּכִים.",
        text: {
          en: "Cousin Sam tastes a little piece of cheese and smiles. Cousin Sam says: Tasty! The cheese is tasty, and the bread is tasty! Tasty, tasty! Everyone tastes and smiles.",
          es: "primo Sam prueba un trocito de queso y sonríe. primo Sam dice: ¡Rico! El queso está rico y el pan está rico. ¡Rico, rico! Todos prueban y sonríen.",
          fr: "cousin Sam goûte un petit morceau de fromage et sourit. cousin Sam dit : Délicieux ! Le fromage est délicieux et le pain est délicieux. Délicieux, délicieux ! Tout le monde goûte et sourit.",
          he: "בן דוד סאם טועם חתיכת גבינה קטנה ומחייך. בן דוד סאם אומר: טעים! הגבינה טעימה, והלחם טעים! טעים, טעים! כולם טועמים ומחייכים.",
        },
        glosses: [],
      },
      {
        id: "davids-guest-2-market-6",
        image: "/stories/davids-guest-2-market/page-06.svg",
        textNikud: "בֶּן דּוֹד סַאם מְבַקֵּשׁ חֲמִשָּׁה תַּפּוּחִים, אֲבָל מְקַבֵּל חֲמִשָּׁה לְחָמִים! בֶּן דּוֹד סַאם אוֹמֵר: חָה חָה! חֲמִשָּׁה לְחָמִים? אֲנִי רוֹצֶה תַּפּוּחִים! עוֹד תַּפּוּחַ, בְּבַקָּשָׁה. חֲמִשָּׁה לְחָמִים בִּמְקוֹם תַּפּוּחִים — כֻּלָּם צוֹחֲקִים וּמַחְלִיפִים.",
        text: {
          en: "Cousin Sam asks for five apples, but he gets five breads! Cousin Sam says: Ha ha! Five breads? I want apples! One more apple, please. Five breads instead of apples — everyone laughs and swaps them.",
          es: "primo Sam pide cinco manzanas, ¡pero recibe cinco panes! primo Sam dice: ¡Ja, ja! ¿Cinco panes? ¡Quiero manzanas! Una manzana más, por favor. Cinco panes en vez de manzanas: todos se ríen y los cambian.",
          fr: "cousin Sam demande cinq pommes, mais il reçoit cinq pains ! cousin Sam dit : Ha ha ! Cinq pains ? Je veux des pommes ! Encore une pomme, s'il te plaît. Cinq pains au lieu de pommes : tout le monde rit et on les échange.",
          he: "בן דוד סאם מבקש חמישה תפוחים, אבל מקבל חמישה לחמים! בן דוד סאם אומר: חה חה! חמישה לחמים? אני רוצה תפוחים! עוד תפוח, בבקשה. חמישה לחמים במקום תפוחים — כולם צוחקים ומחליפים.",
        },
        glosses: [],
      },
      {
        id: "davids-guest-2-market-7",
        image: "/stories/davids-guest-2-market/page-07.svg",
        textNikud: "בַּבַּיִת, דָּוִד וְבֶּן דּוֹד סַאם מְבַשְּׁלִים בְּיַחַד בַּמִּטְבָּח. בֶּן דּוֹד סַאם אוֹמֵר: תַּפּוּחַ, לֶחֶם וּגְבִינָה — עוֹד קְצָת גְּבִינָה, בְּבַקָּשָׁה! מְבַשְּׁלִים עִם תַּפּוּחַ, לֶחֶם וּגְבִינָה. כַּמָּה טָעִים!",
        text: {
          en: "At home, David and Cousin Sam cook together in the kitchen. Cousin Sam says: Apple, bread and cheese — a little more cheese, please! We cook with apple, bread and cheese. How tasty!",
          es: "En casa, David y su primo Sam cocinan juntos en la cocina. primo Sam dice: Manzana, pan y queso: un poco más de queso, por favor. Cocinamos con manzana, pan y queso. ¡Qué rico!",
          fr: "À la maison, David et son cousin Sam cuisinent ensemble dans la cuisine. cousin Sam dit : Pomme, pain et fromage : encore un peu de fromage, s'il te plaît ! On cuisine avec de la pomme, du pain et du fromage. Comme c'est délicieux !",
          he: "בבית, דוד ובן דוד סאם מבשלים ביחד במטבח. בן דוד סאם אומר: תפוח, לחם וגבינה — עוד קצת גבינה, בבקשה! מבשלים עם תפוח, לחם וגבינה. כמה טעים!",
        },
        glosses: [],
      },
      {
        id: "davids-guest-2-market-8",
        image: "/stories/davids-guest-2-market/page-08.svg",
        textNikud: "כֻּלָּם יוֹשְׁבִים וְאוֹכְלִים בְּיַחַד. אֵיזוֹ אֲרוּחָה טְעִימָה! בֶּן דּוֹד סַאם אוֹמֵר: תּוֹדָה, דָּוִד! תּוֹדָה! לְהִתְרָאוֹת! תַּפּוּחַ, לֶחֶם, גְּבִינָה — תּוֹדָה וּלְהִתְרָאוֹת, בֶּן דּוֹד סַאם!",
        text: {
          en: "Everyone sits and eats together. What a tasty meal! Cousin Sam says: Thank you, David! Thank you! Goodbye! Apple, bread, cheese — thank you and goodbye, Cousin Sam!",
          es: "Todos se sientan y comen juntos. ¡Qué comida tan rica! primo Sam dice: ¡Gracias, David! ¡Gracias! ¡Adiós! Manzana, pan, queso: ¡gracias y adiós, primo Sam!",
          fr: "Tout le monde s'assoit et mange ensemble. Quel repas délicieux ! cousin Sam dit : Merci, David ! Merci ! Au revoir ! Pomme, pain, fromage : merci et au revoir, cousin Sam !",
          he: "כולם יושבים ואוכלים ביחד. איזו ארוחה טעימה! בן דוד סאם אומר: תודה, דוד! תודה! להתראות! תפוח, לחם, גבינה — תודה ולהתראות, בן דוד סאם!",
        },
        glosses: [],
      },
    ],
    questions: [
      {
        id: "guest2-q1",
        correctIndex: 0,
        prompt: {
          en: "What did David and Cousin Sam buy at the market?",
          es: "¿Qué compraron David y su primo Sam en el mercado?",
          fr: "Qu'ont acheté David et son cousin Sam au marché ?",
          he: "מה דוד ובן דוד סאם קנו בשוק?",
        },
        options: {
          he: ["תפוחים, לחם וגבינה", "רק תפוחים", "שוקולד"],
          en: ["Apples, bread and cheese", "Only apples", "Chocolate"],
          es: ["Manzanas, pan y queso", "Solo manzanas", "Chocolate"],
          fr: [
            "Des pommes, du pain et du fromage",
            "Seulement des pommes",
            "Du chocolat",
          ],
        },
      },
      {
        id: "guest2-q2",
        correctIndex: 1,
        prompt: {
          en: "How far did we count?",
          es: "¿Hasta qué número contamos?",
          fr: "Jusqu'à quel nombre avons-nous compté ?",
          he: "עד כמה ספרנו?",
        },
        options: {
          he: ["עד שלוש", "עד חמש", "עד עשר"],
          en: ["Up to three", "Up to five", "Up to ten"],
          es: ["Hasta tres", "Hasta cinco", "Hasta diez"],
          fr: ["Jusqu'à trois", "Jusqu'à cinq", "Jusqu'à dix"],
        },
      },
      {
        id: "guest2-q3",
        correctIndex: 2,
        prompt: {
          en: "Which food tastes best to you?",
          es: "¿Qué comida te parece la más rica?",
          fr: "Quel aliment trouves-tu le plus délicieux ?",
          he: "מה המאכל הכי טעים בעיניכם?",
        },
        options: {
          he: ["תפוח", "לחם", "גבינה"],
          en: ["Apple", "Bread", "Cheese"],
          es: ["La manzana", "El pan", "El queso"],
          fr: ["La pomme", "Le pain", "Le fromage"],
        },
      },
    ],
    credits: {
      author: "סיפור מקורי של סיפורי דוד",
      illustrator: "סיפורי דוד",
      source: "סיפור מקורי של סיפורי דוד",
    },
  },
  {
    id: "davids-guest-3-colors",
    slug: "davids-guest-3-colors",
    coverImage: "/stories/davids-guest-3-colors/cover.svg",
    level: "A1",
    audience: "kids",
    ageGroup: "3-5",
    minutes: 3,
    publishedAt: "2026-12-30",
    featured: false,
    topics: ["לימודי", "טבע"],
    values: ["דמיון"],
    tags: ["צבעים", "ציור", "קשת", "בית"],
    titles: {
      en: "What Color?",
      es: "¿Qué color?",
      fr: "Quelle couleur ?",
      he: "איזה צבע?",
    },
    summaries: {
      en: "Aunt Salma brings colors and paper, and everyone draws David's house. Each part gets a different color, and at the end a rainbow rises over the house.",
      es: "tía Salma trae colores y papel, y todos dibujan la casa de David. Cada parte tiene un color distinto y, al final, un arcoíris aparece sobre la casa.",
      fr: "tante Salma apporte des couleurs et du papier, et tout le monde dessine la maison de David. Chaque partie a une autre couleur et, à la fin, un arc-en-ciel apparaît au-dessus de la maison.",
      he: "דודה סלמה מביאה צבעים ונייר, וכולם מציירים את הבית של דוד. כל חלק בצבע אחר, ובסוף קשת בענן מעל הבית.",
    },
    pages: [
      {
        id: "davids-guest-3-colors-1",
        image: "/stories/davids-guest-3-colors/page-01.svg",
        textNikud: "טוּק טוּק! בַּבֹּקֶר דּוֹדָה סַלְמָה בָּאָה לְבַקֵּר, עִם תִּיק מָלֵא צְבָעִים. דּוֹדָה סַלְמָה אוֹמֶרֶת: שָׁלוֹם, דָּוִד! שָׁלוֹם! יֵשׁ לִי צְבָעִים! דּוֹדָה סַלְמָה אוֹמֶרֶת שָׁלוֹם וּמַרְאָה אֶת הַצְּבָעִים.",
        text: {
          en: "Knock knock! In the morning, Aunt Salma comes to visit, with a bag full of colors. Aunt Salma says: Hello, David! Hello! I have colors! Aunt Salma says hello and shows the colors.",
          es: "¡Toc, toc! Por la mañana, tía Salma viene de visita, con una bolsa llena de colores. tía Salma dice: ¡Hola, David! ¡Hola! ¡Tengo colores! tía Salma dice hola y muestra los colores.",
          fr: "Toc toc ! Le matin, tante Salma vient en visite, avec un sac plein de couleurs. tante Salma dit : Bonjour, David ! Bonjour ! J'ai des couleurs ! tante Salma dit bonjour et montre les couleurs.",
          he: "טוק טוק! בבוקר דודה סלמה באה לבקר, עם תיק מלא צבעים. דודה סלמה אומרת: שלום, דוד! שלום! יש לי צבעים! דודה סלמה אומרת שלום ומראה את הצבעים.",
        },
        glosses: [],
      },
      {
        id: "davids-guest-3-colors-2",
        image: "/stories/davids-guest-3-colors/page-02.svg",
        textNikud: "מְצַיְּרִים אֶת הַבַּיִת שֶׁל דָּוִד. קֹדֶם הַגָּג. דּוֹדָה סַלְמָה אוֹמֶרֶת: הַגָּג אָדֹם! אֵיזֶה צֶבַע יָפֶה — אָדֹם! גַּג אָדֹם עַל הַבַּיִת שֶׁל דָּוִד.",
        text: {
          en: "We draw David's house. First the roof. Aunt Salma says: The roof is red! What a pretty color — red! A red roof on David's house.",
          es: "Dibujamos la casa de David. Primero el tejado. tía Salma dice: ¡El tejado es rojo! Qué color tan bonito: ¡rojo! Un tejado rojo en la casa de David.",
          fr: "On dessine la maison de David. D'abord le toit. tante Salma dit : Le toit est rouge ! Quelle belle couleur : rouge ! Un toit rouge sur la maison de David.",
          he: "מציירים את הבית של דוד. קודם הגג. דודה סלמה אומרת: הגג אדום! איזה צבע יפה — אדום! גג אדום על הבית של דוד.",
        },
        glosses: [],
      },
      {
        id: "davids-guest-3-colors-3",
        image: "/stories/davids-guest-3-colors/page-03.svg",
        textNikud: "עַכְשָׁו מְצַיְּרִים שָׁמַיִם וְעֵץ גָּדוֹל לְיַד הַבַּיִת. דּוֹדָה סַלְמָה אוֹמֶרֶת: הַשָּׁמַיִם כְּחֻלִּים, וְהָעֵץ יָרֹק! שָׁמַיִם כְּחֻלִּים וְעֵץ יָרֹק — אֵיזֶה צְבָעִים יָפִים!",
        text: {
          en: "Now we draw the sky and a big tree next to the house. Aunt Salma says: The sky is blue, and the tree is green! A blue sky and a green tree — what pretty colors!",
          es: "Ahora dibujamos el cielo y un árbol grande junto a la casa. tía Salma dice: ¡El cielo es azul y el árbol es verde! Un cielo azul y un árbol verde: ¡qué colores tan bonitos!",
          fr: "Maintenant, on dessine le ciel et un grand arbre à côté de la maison. tante Salma dit : Le ciel est bleu et l'arbre est vert ! Un ciel bleu et un arbre vert : quelles belles couleurs !",
          he: "עכשיו מציירים שמיים ועץ גדול ליד הבית. דודה סלמה אומרת: השמיים כחולים, והעץ ירוק! שמיים כחולים ועץ ירוק — איזה צבעים יפים!",
        },
        glosses: [],
      },
      {
        id: "davids-guest-3-colors-4",
        image: "/stories/davids-guest-3-colors/page-04.svg",
        textNikud: "דָּוִד מְצַיֵּר שֶׁמֶשׁ גְּדוֹלָה וְעָנָן קָטָן. דּוֹדָה סַלְמָה אוֹמֶרֶת: הַשֶּׁמֶשׁ צְהֻבָּה, וְהֶעָנָן לָבָן! שֶׁמֶשׁ צְהֻבָּה וְעָנָן לָבָן בַּשָּׁמַיִם הַכְּחֻלִּים.",
        text: {
          en: "David draws a big sun and a little cloud. Aunt Salma says: The sun is yellow, and the cloud is white! A yellow sun and a white cloud in the blue sky.",
          es: "David dibuja un sol grande y una nube pequeña. tía Salma dice: ¡El sol es amarillo y la nube es blanca! Un sol amarillo y una nube blanca en el cielo azul.",
          fr: "David dessine un grand soleil et un petit nuage. tante Salma dit : Le soleil est jaune et le nuage est blanc ! Un soleil jaune et un nuage blanc dans le ciel bleu.",
          he: "דוד מצייר שמש גדולה וענן קטן. דודה סלמה אומרת: השמש צהובה, והענן לבן! שמש צהובה וענן לבן בשמיים הכחולים.",
        },
        glosses: [],
      },
      {
        id: "davids-guest-3-colors-5",
        image: "/stories/davids-guest-3-colors/page-05.svg",
        textNikud: "מִי מִתְחַבֵּא בַּצִּיּוּר, מֵאֲחוֹרֵי הָעֵץ הַיָּרֹק? דּוֹדָה סַלְמָה אוֹמֶרֶת: חָתוּל שָׁחֹר! הֶחָתוּל הַשָּׁחֹר מִתְחַבֵּא! חָתוּל שָׁחֹר קָטָן מִתְחַבֵּא מֵאֲחוֹרֵי הָעֵץ.",
        text: {
          en: "Who is hiding in the drawing, behind the green tree? Aunt Salma says: A black cat! The black cat is hiding! A little black cat hides behind the tree.",
          es: "¿Quién se esconde en el dibujo, detrás del árbol verde? tía Salma dice: ¡Un gato negro! ¡El gato negro se esconde! Un gatito negro se esconde detrás del árbol.",
          fr: "Qui se cache dans le dessin, derrière l'arbre vert ? tante Salma dit : Un chat noir ! Le chat noir se cache ! Un petit chat noir se cache derrière l'arbre.",
          he: "מי מתחבא בציור, מאחורי העץ הירוק? דודה סלמה אומרת: חתול שחור! החתול השחור מתחבא! חתול שחור קטן מתחבא מאחורי העץ.",
        },
        glosses: [],
      },
      {
        id: "davids-guest-3-colors-6",
        image: "/stories/davids-guest-3-colors/page-06.svg",
        textNikud: "אוֹי! דָּוִד צוֹבֵעַ אֶת הַשָּׁמַיִם בְּיָרֹק, כְּמוֹ עֵץ! דּוֹדָה סַלְמָה אוֹמֶרֶת: חָה חָה! שָׁמַיִם יְרֻקִּים? אֵיזֶה צֶבַע הַשָּׁמַיִם — כָּחֹל! שָׁמַיִם יְרֻקִּים זֶה מַצְחִיק. הַשָּׁמַיִם כְּחֻלִּים!",
        text: {
          en: "Oh no! David paints the sky green, like a tree! Aunt Salma says: Ha ha! A green sky? What color is the sky — blue! A green sky is funny. The sky is blue!",
          es: "¡Ay! David pinta el cielo de verde, ¡como un árbol! tía Salma dice: ¡Ja, ja! ¿Un cielo verde? ¿De qué color es el cielo? ¡Azul! Un cielo verde es divertido. ¡El cielo es azul!",
          fr: "Oh là là ! David peint le ciel en vert, comme un arbre ! tante Salma dit : Ha ha ! Un ciel vert ? De quelle couleur est le ciel ? Bleu ! Un ciel vert, c'est drôle. Le ciel est bleu !",
          he: "אוי! דוד צובע את השמיים בירוק, כמו עץ! דודה סלמה אומרת: חה חה! שמיים ירוקים? איזה צבע השמיים — כחול! שמיים ירוקים זה מצחיק. השמיים כחולים!",
        },
        glosses: [],
      },
      {
        id: "davids-guest-3-colors-7",
        image: "/stories/davids-guest-3-colors/page-07.svg",
        textNikud: "עַכְשָׁו מְצַיְּרִים קֶשֶׁת גְּדוֹלָה מֵעַל הַבַּיִת. דּוֹדָה סַלְמָה אוֹמֶרֶת: קֶשֶׁת! אָדֹם, צָהֹב, יָרֹק, כָּחֹל — כָּל הַצְּבָעִים! קֶשֶׁת בְּכָל הַצְּבָעִים: אָדֹם וְצָהֹב, יָרֹק וְכָחֹל, לָבָן וְשָׁחֹר.",
        text: {
          en: "Now we draw a big rainbow over the house. Aunt Salma says: A rainbow! Red, yellow, green, blue — all the colors! A rainbow in all the colors: red and yellow, green and blue, white and black.",
          es: "Ahora dibujamos un gran arcoíris sobre la casa. tía Salma dice: ¡Un arcoíris! Rojo, amarillo, verde, azul: ¡todos los colores! Un arcoíris con todos los colores: rojo y amarillo, verde y azul, blanco y negro.",
          fr: "Maintenant, on dessine un grand arc-en-ciel au-dessus de la maison. tante Salma dit : Un arc-en-ciel ! Rouge, jaune, vert, bleu : toutes les couleurs ! Un arc-en-ciel de toutes les couleurs : rouge et jaune, vert et bleu, blanc et noir.",
          he: "עכשיו מציירים קשת גדולה מעל הבית. דודה סלמה אומרת: קשת! אדום, צהוב, ירוק, כחול — כל הצבעים! קשת בכל הצבעים: אדום וצהוב, ירוק וכחול, לבן ושחור.",
        },
        glosses: [],
      },
      {
        id: "davids-guest-3-colors-8",
        image: "/stories/davids-guest-3-colors/page-08.svg",
        textNikud: "תּוֹלִים אֶת הַצִּיּוּר עַל הַקִּיר. הַבַּיִת שֶׁל דָּוִד מְחַיֵּךְ. דּוֹדָה סַלְמָה אוֹמֶרֶת: תּוֹדָה, דָּוִד! תּוֹדָה! לְהִתְרָאוֹת! לְהִתְרָאוֹת, דּוֹדָה סַלְמָה! הַצִּיּוּר עִם הַקֶּשֶׁת נִשְׁאָר עַל הַקִּיר.",
        text: {
          en: "We hang the drawing on the wall. David's house smiles. Aunt Salma says: Thank you, David! Thank you! Goodbye! Goodbye, Aunt Salma! The drawing with the rainbow stays on the wall.",
          es: "Colgamos el dibujo en la pared. La casa de David sonríe. tía Salma dice: ¡Gracias, David! ¡Gracias! ¡Adiós! ¡Adiós, tía Salma! El dibujo con el arcoíris se queda en la pared.",
          fr: "On accroche le dessin au mur. La maison de David sourit. tante Salma dit : Merci, David ! Merci ! Au revoir ! Au revoir, tante Salma ! Le dessin avec l'arc-en-ciel reste sur le mur.",
          he: "תולים את הציור על הקיר. הבית של דוד מחייך. דודה סלמה אומרת: תודה, דוד! תודה! להתראות! להתראות, דודה סלמה! הציור עם הקשת נשאר על הקיר.",
        },
        glosses: [],
      },
    ],
    questions: [
      {
        id: "guest3-q1",
        correctIndex: 0,
        prompt: {
          en: "What color is the roof in the drawing?",
          es: "¿De qué color es el tejado en el dibujo?",
          fr: "De quelle couleur est le toit dans le dessin ?",
          he: "איזה צבע הגג בציור?",
        },
        options: {
          he: ["אדום", "כחול", "ירוק"],
          en: ["Red", "Blue", "Green"],
          es: ["Rojo", "Azul", "Verde"],
          fr: ["Rouge", "Bleu", "Vert"],
        },
      },
      {
        id: "guest3-q2",
        correctIndex: 1,
        prompt: {
          en: "Which color do you like best?",
          es: "¿Qué color te gusta más?",
          fr: "Quelle couleur préfères-tu ?",
          he: "איזה צבע אתם הכי אוהבים?",
        },
        options: {
          he: ["אדום", "כחול", "צהוב"],
          en: ["Red", "Blue", "Yellow"],
          es: ["Rojo", "Azul", "Amarillo"],
          fr: ["Rouge", "Bleu", "Jaune"],
        },
      },
      {
        id: "guest3-q3",
        correctIndex: 2,
        prompt: {
          en: "What else in your home is that color?",
          es: "¿Qué más hay en tu casa de ese color?",
          fr: "Qu'y a-t-il d'autre de cette couleur chez toi ?",
          he: "מה עוד בבית שלכם בצבע הזה?",
        },
        options: {
          he: ["הכרית", "הדלת", "הכיסא"],
          en: ["The pillow", "The door", "The chair"],
          es: ["La almohada", "La puerta", "La silla"],
          fr: ["L'oreiller", "La porte", "La chaise"],
        },
      },
    ],
    credits: {
      author: "סיפור מקורי של סיפורי דוד",
      illustrator: "סיפורי דוד",
      source: "סיפור מקורי של סיפורי דוד",
    },
  },
];

/** One shelf entry of the series; slug is null until the episode exists. */
export interface GuestSeriesEpisode {
  number: number;
  slug: string | null;
  titles: Record<Lang, string>;
  topic: Record<Lang, string>;
}

/** All 10 planned episodes (docs/guest-of-david-series.md), in order. */
export const GUEST_SERIES_EPISODES: GuestSeriesEpisode[] = [
  {
    number: 1,
    slug: "davids-guest-1-hello",
    titles: {
      en: "Hello, Who's There?",
      es: "¡Hola! ¿Quién viene?",
      fr: "Bonjour, qui vient ?",
      he: "אהלן, מי בא?",
    },
    topic: {
      en: "Greetings and manners",
      es: "Saludos y modales",
      fr: "Salutations et politesse",
      he: "ברכות ונימוסים",
    },
  },
  {
    number: 2,
    slug: "davids-guest-2-market",
    titles: {
      en: "At the Market with David",
      es: "En el mercado con David",
      fr: "Au marché avec David",
      he: "בשוק עם דוד",
    },
    topic: {
      en: "Food and numbers 1–5",
      es: "Comida y números del 1 al 5",
      fr: "tante Salmariture et nombres de 1 à 5",
      he: "מאכלים ומספרים 1–5",
    },
  },
  {
    number: 3,
    slug: "davids-guest-3-colors",
    titles: {
      en: "What Color?",
      es: "¿Qué color?",
      fr: "Quelle couleur ?",
      he: "איזה צבע?",
    },
    topic: {
      en: "Colors",
      es: "Colores",
      fr: "Couleurs",
      he: "צבעים",
    },
  },
  {
    number: 4,
    slug: "davids-guest-4-family",
    titles: {
      en: "The Family Comes to Visit",
      es: "La familia viene de visita",
      fr: "La famille vient en visite",
      he: "המשפחה באה לבקר",
    },
    topic: {
      en: "Family members",
      es: "Miembros de la familia",
      fr: "Membres de la famille",
      he: "בני משפחה",
    },
  },
  {
    number: 5,
    slug: null,
    titles: {
      en: "How Do You Feel?",
      es: "¿Cómo te sientes?",
      fr: "Comment te sens-tu ?",
      he: "איך אתה מרגיש?",
    },
    topic: {
      en: "Feelings",
      es: "Sentimientos",
      fr: "Émotions",
      he: "רגשות",
    },
  },
  {
    number: 6,
    slug: null,
    titles: {
      en: "Going to Sleep",
      es: "A dormir",
      fr: "Au lit",
      he: "הולכים לישון",
    },
    topic: {
      en: "Good night and dreams",
      es: "Buenas noches y sueños",
      fr: "Bonne nuit et rêves",
      he: "לילה טוב וחלומות",
    },
  },
  {
    number: 7,
    slug: null,
    titles: {
      en: "In David's Garden",
      es: "En el jardín de David",
      fr: "Dans le jardin de David",
      he: "בגינה של דוד",
    },
    topic: {
      en: "Animals and nature",
      es: "Animales y naturaleza",
      fr: "Animaux et nature",
      he: "חיות וטבע",
    },
  },
  {
    number: 8,
    slug: null,
    titles: {
      en: "What Time Is It?",
      es: "¿Qué hora es?",
      fr: "Quelle heure est-il ?",
      he: "מה השעה?",
    },
    topic: {
      en: "Time and days of the week",
      es: "El tiempo y los días de la semana",
      fr: "Le temps et les jours de la semaine",
      he: "זמן וימי השבוע",
    },
  },
  {
    number: 9,
    slug: null,
    titles: {
      en: "Body in Motion",
      es: "El cuerpo en movimiento",
      fr: "Le corps en mouvement",
      he: "גוף בתנועה",
    },
    topic: {
      en: "Body parts and verbs",
      es: "Partes del cuerpo y verbos",
      fr: "Parties du corps et verbes",
      he: "איברי גוף ופעלים",
    },
  },
  {
    number: 10,
    slug: null,
    titles: {
      en: "David's Party",
      es: "La fiesta de David",
      fr: "La fête de David",
      he: "המסיבה של דוד",
    },
    topic: {
      en: "A celebration — all the words",
      es: "Una fiesta: todas las palabras",
      fr: "Une fête : tous les mots",
      he: "חגיגה — כל המילים",
    },
  },
];
