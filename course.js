// Each entry has a short reference and two drills [translation, instruction, model answer].
const COURSE = {
  1: {
    "title": "Simple Tenses",
    "desc": "Привычки и завершённые действия",
    "pattern": "does / did + начальная форма",
    "note": "В утверждении окончание времени стоит на основном глаголе. В вопросе его берёт на себя помощник. Сравни She checks и Does she check?",
    "words": [
      [
        "check",
        "проверять"
      ],
      [
        "drawing",
        "чертёж"
      ],
      [
        "send",
        "отправлять"
      ],
      [
        "file",
        "файл"
      ]
    ],
    "cards": [
      [
        "Она проверяет чертежи.",
        "Correct the mistake. She check drawings.",
        "She checks drawings."
      ],
      [
        "Ты отправил файл?",
        "Ask a question. You sent the file.",
        "Did you send the file?"
      ]
    ]
  },
  2: {
    "title": "Pronouns & Questions",
    "desc": "Как спросить о человеке или причине",
    "pattern": "Why + did + кто + глагол?",
    "note": "Когда спрашиваешь о причине, сохрани порядок слов вопроса после why. Если неизвестен сам исполнитель, who занимает его место.",
    "words": [
      [
        "why",
        "почему"
      ],
      [
        "call",
        "звонить"
      ],
      [
        "him",
        "ему"
      ],
      [
        "help",
        "помогать"
      ]
    ],
    "cards": [
      [
        "Почему ты ему позвонил?",
        "Ask why. You called him.",
        "Why did you call him?"
      ],
      [
        "Кто помог тебе?",
        "Ask who helped. Someone helped you.",
        "Who helped you?"
      ]
    ]
  },
  3: {
    "title": "To be & More",
    "desc": "Состояние и действие сейчас",
    "pattern": "am / is / are + признак или глагол с -ing",
    "note": "Для состояния поставь после be прилагательное. Для действия в процессе добавь к глаголу -ing. В вопросе перенеси be перед подлежащим.",
    "words": [
      [
        "ready",
        "готовый"
      ],
      [
        "wait",
        "ждать"
      ],
      [
        "outside",
        "снаружи"
      ],
      [
        "now",
        "сейчас"
      ]
    ],
    "cards": [
      [
        "Они готовы?",
        "Ask a question. They are ready.",
        "Are they ready?"
      ],
      [
        "Мы сейчас ждём на улице.",
        "Use the present continuous. We, wait outside, now.",
        "We are waiting outside now."
      ]
    ]
  },
  4: {
    "title": "Possessives",
    "desc": "Как назвать владельца вещи",
    "pattern": "my + предмет • mine без предмета",
    "note": "Перед существительным ставь my, your, her, our или their. Если предмет уже назван, используй mine, yours, hers, ours или theirs. У his форма одна.",
    "words": [
      [
        "key",
        "ключ"
      ],
      [
        "mine",
        "мой"
      ],
      [
        "their",
        "их"
      ],
      [
        "office",
        "офис"
      ]
    ],
    "cards": [
      [
        "Этот ключ мой.",
        "Replace my key with one word. This key is my key.",
        "This key is mine."
      ],
      [
        "Это их офис?",
        "Ask a question. This is their office.",
        "Is this their office?"
      ]
    ]
  },
  5: {
    "title": "Articles & Jobs",
    "desc": "Профессия и знакомый собеседнику человек",
    "pattern": "a / an + профессия • the + конкретный человек",
    "note": "В первый раз назови профессию с a или an. Выбор зависит от первого звука. Сравни an engineer и a university student. Когда оба понимают, о ком речь, употреби the.",
    "words": [
      [
        "engineer",
        "инженер"
      ],
      [
        "designer",
        "дизайнер"
      ],
      [
        "here",
        "здесь"
      ],
      [
        "already",
        "уже"
      ]
    ],
    "cards": [
      [
        "Она инженер.",
        "Add the article. She is engineer.",
        "She is an engineer."
      ],
      [
        "Дизайнер уже здесь.",
        "Use the definite article. Designer is already here.",
        "The designer is already here."
      ]
    ]
  },
  6: {
    "title": "Comparisons",
    "desc": "Как сравнить два варианта и выбрать лучший",
    "pattern": "shorter than • more useful than • the best",
    "note": "К коротким прилагательным часто добавляют -er или -est. Для длинных обычно нужны more и most. Запомни цепочку good, better, best.",
    "words": [
      [
        "light",
        "лёгкий"
      ],
      [
        "than",
        "чем"
      ],
      [
        "option",
        "вариант"
      ],
      [
        "best",
        "лучший"
      ]
    ],
    "cards": [
      [
        "Эта деталь легче той.",
        "Compare using light. This part, that one.",
        "This part is lighter than that one."
      ],
      [
        "Это лучший вариант.",
        "Use the superlative of good. This is a good option.",
        "This is the best option."
      ]
    ]
  },
  7: {
    "title": "Much & Many",
    "desc": "Сколько времени и сколько предметов",
    "pattern": "How much + масса • How many + предметы во множественном числе",
    "note": "Выбери единицу счёта. Воду измеряют как вещество, а бутылки считают поштучно. Для небольшого количества пригодятся a little water и a few bottles.",
    "words": [
      [
        "time",
        "время"
      ],
      [
        "need",
        "нуждаться"
      ],
      [
        "bottle",
        "бутылка"
      ],
      [
        "buy",
        "покупать"
      ]
    ],
    "cards": [
      [
        "Сколько времени тебе нужно?",
        "Ask about quantity. You need time.",
        "How much time do you need?"
      ],
      [
        "Сколько бутылок ты купил?",
        "Ask about quantity. You bought some bottles.",
        "How many bottles did you buy?"
      ]
    ]
  },
  8: {
    "title": "Time & Dates",
    "desc": "Часы, дни недели и месяцы",
    "pattern": "at + время • on + день • in + месяц или год",
    "note": "Сужай интервал от месяца к конкретному дню и часу. Для даты используй порядковое числительное, например on the fifth of May. Перед next Monday предлог опускается.",
    "words": [
      [
        "start",
        "начинать"
      ],
      [
        "noon",
        "полдень"
      ],
      [
        "Monday",
        "понедельник"
      ],
      [
        "April",
        "апрель"
      ]
    ],
    "cards": [
      [
        "Мы начинаем в полдень в понедельник.",
        "Add prepositions. We start, noon, Monday.",
        "We start at noon on Monday."
      ],
      [
        "Она переехала в апреле.",
        "Add a preposition. She moved, April.",
        "She moved in April."
      ]
    ]
  },
  9: {
    "title": "There is & There are",
    "desc": "Как сообщить, что находится рядом",
    "pattern": "There is + один • There are + несколько",
    "note": "Если впервые упоминаешь предмет, начни с there. Согласуй be с предметом. В вопросе поставь be перед there, а для неопределённого количества используй any.",
    "words": [
      [
        "desk",
        "письменный стол"
      ],
      [
        "near",
        "возле"
      ],
      [
        "window",
        "окно"
      ],
      [
        "chair",
        "стул"
      ]
    ],
    "cards": [
      [
        "Возле окна стоит стол.",
        "Use there is. A desk near the window.",
        "There is a desk near the window."
      ],
      [
        "Здесь есть стулья?",
        "Ask with there and any. Chairs here.",
        "Are there any chairs here?"
      ]
    ]
  },
  10: {
    "title": "Movement",
    "desc": "Путь к цели и вход внутрь",
    "pattern": "go to • walk into • come from",
    "note": "To показывает цель движения, into подчёркивает пересечение границы, from указывает исходную точку. У home после go особая форма без to.",
    "words": [
      [
        "walk",
        "идти пешком"
      ],
      [
        "room",
        "комната"
      ],
      [
        "go home",
        "идти домой"
      ],
      [
        "after work",
        "после работы"
      ]
    ],
    "cards": [
      [
        "Он вошёл в комнату.",
        "Use walked and into. He entered the room.",
        "He walked into the room."
      ],
      [
        "Мы идём домой после работы.",
        "Correct the mistake. We go to home after work.",
        "We go home after work."
      ]
    ]
  },
  11: {
    "title": "Modal Verbs",
    "desc": "Совет, возможность и обязанность",
    "pattern": "can / should / must + глагол без to",
    "note": "Can выражает возможность, should даёт совет, must передаёт требование. Для вопроса перенеси модальный глагол вперёд. У he и she окончание -s не добавляется.",
    "words": [
      [
        "should",
        "стоит"
      ],
      [
        "check",
        "проверить"
      ],
      [
        "size",
        "размер"
      ],
      [
        "swim",
        "плавать"
      ]
    ],
    "cards": [
      [
        "Тебе стоит проверить размер.",
        "Correct the mistake. You should to check the size.",
        "You should check the size."
      ],
      [
        "Она умеет плавать?",
        "Ask a question. She can swim.",
        "Can she swim?"
      ]
    ]
  },
  12: {
    "title": "Continuous",
    "desc": "Действие в определённый момент",
    "pattern": "be в нужном времени + глагол с -ing",
    "note": "Представь момент, когда кто-то звонит. Если в эту минуту ты готовил, используй was cooking. Для процесса в будущем понадобится will be cooking.",
    "words": [
      [
        "cook",
        "готовить"
      ],
      [
        "call",
        "звонить"
      ],
      [
        "sleep",
        "спать"
      ],
      [
        "at noon",
        "в полдень"
      ]
    ],
    "cards": [
      [
        "Я готовил, когда ты позвонил.",
        "Use past continuous for cook. I cook when you called.",
        "I was cooking when you called."
      ],
      [
        "Они будут спать в полдень.",
        "Use future continuous. They, sleep at noon.",
        "They will be sleeping at noon."
      ]
    ]
  },
  13: {
    "title": "Feelings & Weather",
    "desc": "Как описать самочувствие и погоду",
    "pattern": "человек + feel + признак • it + be + погода",
    "note": "После feel назови состояние прилагательным. Tired описывает уставшего человека, tiring описывает утомительное занятие. В погодных фразах поставь it даже там, где в русском нет подлежащего.",
    "words": [
      [
        "feel",
        "чувствовать себя"
      ],
      [
        "tired",
        "уставший"
      ],
      [
        "cold",
        "холодный"
      ],
      [
        "outside",
        "на улице"
      ]
    ],
    "cards": [
      [
        "Я чувствую себя уставшим.",
        "Complete the sentence with tired or tiring. I feel…",
        "I feel tired."
      ],
      [
        "На улице холодно?",
        "Ask about the weather. It is cold outside.",
        "Is it cold outside?"
      ]
    ]
  },
  14: {
    "title": "Experience & Time",
    "desc": "Опыт в жизни и событие вчера",
    "pattern": "Have you ever + V3? • did + глагол",
    "note": "Для опыта до настоящего момента подойдёт Present Perfect. Если уточняешь, что произошло вчера, переходи на Past Simple. V3 означает третью форму, например see, saw, seen.",
    "words": [
      [
        "ever",
        "когда-нибудь"
      ],
      [
        "see",
        "видеть"
      ],
      [
        "snow",
        "снег"
      ],
      [
        "yesterday",
        "вчера"
      ]
    ],
    "cards": [
      [
        "Ты когда-нибудь видел снег?",
        "Ask about experience with ever. You, see snow.",
        "Have you ever seen snow?"
      ],
      [
        "Я видел его вчера.",
        "Correct the tense. I have seen him yesterday.",
        "I saw him yesterday."
      ]
    ]
  },
  15: {
    "title": "Requests & Conditions",
    "desc": "Вежливая просьба и реальное условие",
    "pattern": "Could you + глагол? • If + Present Simple, will + глагол",
    "note": "Для просьбы начни с Could you. Если действие зависит от будущего события, поставь will в части с результатом. После if для такого условия используй настоящее время.",
    "words": [
      [
        "repeat",
        "повторить"
      ],
      [
        "please",
        "пожалуйста"
      ],
      [
        "rain",
        "идти (о дожде)"
      ],
      [
        "stay",
        "оставаться"
      ]
    ],
    "cards": [
      [
        "Не мог бы ты повторить это, пожалуйста?",
        "Make a polite request with could. Repeat that, please.",
        "Could you repeat that, please?"
      ],
      [
        "Если пойдёт дождь, мы останемся дома.",
        "Correct the mistake. If it will rain, we will stay home.",
        "If it rains, we will stay home."
      ]
    ]
  },
  16: {
    "title": "Phrasal Verbs",
    "desc": "Куда поставить дополнение во фразовом глаголе",
    "pattern": "turn it off • look after someone",
    "note": "У разделяемых глаголов короткое местоимение ставь между частями. Сравни turn off the light и turn it off. В look after обе части всегда остаются рядом.",
    "words": [
      [
        "turn off",
        "выключать"
      ],
      [
        "light",
        "свет"
      ],
      [
        "look after",
        "присматривать за"
      ],
      [
        "son",
        "сын"
      ]
    ],
    "cards": [
      [
        "Выключи это.",
        "Replace the light with it. Turn off the light.",
        "Turn it off."
      ],
      [
        "Она присматривает за моим сыном.",
        "Use look after. She takes care of my son.",
        "She looks after my son."
      ]
    ]
  },
  17: {
    "title": "Present Perfect",
    "desc": "Результат, который важен сейчас",
    "pattern": "have / has + V3",
    "note": "Потерянный ключ всё ещё нужен. Эту связь с настоящим передаёт Present Perfect. С he, she, it выбери has. В вопросе вынеси have или has вперёд. Already обычно стоит перед V3, yet в вопросе часто идёт в конце.",
    "words": [
      [
        "lose",
        "терять"
      ],
      [
        "key",
        "ключ"
      ],
      [
        "finish",
        "закончить"
      ],
      [
        "yet",
        "уже"
      ]
    ],
    "cards": [
      [
        "Она потеряла ключ.",
        "Use present perfect. She, lose her key.",
        "She has lost her key."
      ],
      [
        "Ты уже закончил?",
        "Ask with yet. You, finish.",
        "Have you finished yet?"
      ]
    ]
  },
  18: {
    "title": "Past Perfect",
    "desc": "Что произошло раньше другого события в прошлом",
    "pattern": "had + V3 • второе событие в Past Simple",
    "note": "Сначала найди точку отсчёта в прошлом. К этому моменту поезд уже ушёл. Для более раннего события выбери had left. Вопрос начинается с had независимо от лица.",
    "words": [
      [
        "train",
        "поезд"
      ],
      [
        "leave",
        "уезжать"
      ],
      [
        "arrive",
        "прибывать"
      ],
      [
        "before",
        "до того как"
      ]
    ],
    "cards": [
      [
        "Поезд уже ушёл, когда мы приехали.",
        "Use past perfect for leave. The train already left when we arrived.",
        "The train had already left when we arrived."
      ],
      [
        "Она ушла до того, как ты позвонил?",
        "Ask a question. She had left before you called.",
        "Had she left before you called?"
      ]
    ]
  },
  19: {
    "title": "Future Perfect",
    "desc": "Что будет готово к сроку",
    "pattern": "will have + V3 + by…",
    "note": "Перенесись мысленно к будущему сроку и назови готовый результат. By задаёт границу, к которой действие завершится. После by the time в придаточном о будущем используй Present Simple.",
    "words": [
      [
        "by noon",
        "к полудню"
      ],
      [
        "report",
        "отчёт"
      ],
      [
        "send",
        "отправлять"
      ],
      [
        "by then",
        "к тому времени"
      ]
    ],
    "cards": [
      [
        "Я закончу отчёт к полудню.",
        "Use future perfect. I, finish the report by noon.",
        "I will have finished the report by noon."
      ],
      [
        "Они отправят его к тому времени?",
        "Ask a question. They will have sent it by then.",
        "Will they have sent it by then?"
      ]
    ]
  },
  20: {
    "title": "Perfect Tenses",
    "desc": "Выбор точки отсчёта для результата",
    "pattern": "сейчас have / has • тогда had • к сроку will have + V3",
    "note": "Третья форма остаётся одной и той же. Меняется вспомогательная часть. Сравни I have done it и I had done it by noon. Во втором случае полдень уже прошёл.",
    "words": [
      [
        "complete",
        "завершать"
      ],
      [
        "test",
        "испытание"
      ],
      [
        "by Friday",
        "к пятнице"
      ],
      [
        "already",
        "уже"
      ]
    ],
    "cards": [
      [
        "Мы уже завершили испытание.",
        "Talk about the result now. We, already complete the test.",
        "We have already completed the test."
      ],
      [
        "Мы завершим испытание к пятнице.",
        "Move to a future deadline. We, complete the test by Friday.",
        "We will have completed the test by Friday."
      ]
    ]
  },
  21: {
    "title": "Present Perfect Continuous",
    "desc": "Как долго продолжается действие",
    "pattern": "have / has been + глагол с -ing",
    "note": "Действие началось раньше и продолжается или только что закончилось с заметным последствием. Since указывает начало, for измеряет длительность. Для состояния know обычно выбирай have known.",
    "words": [
      [
        "wait",
        "ждать"
      ],
      [
        "since noon",
        "с полудня"
      ],
      [
        "how long",
        "как долго"
      ],
      [
        "study",
        "изучать"
      ]
    ],
    "cards": [
      [
        "Я жду с полудня.",
        "Use present perfect continuous. I, wait since noon.",
        "I have been waiting since noon."
      ],
      [
        "Как долго она изучает английский?",
        "Ask how long. She has been studying English.",
        "How long has she been studying English?"
      ]
    ]
  },
  22: {
    "title": "Past Perfect Continuous",
    "desc": "Длительность до события в прошлом",
    "pattern": "had been + глагол с -ing",
    "note": "Спроси, сколько времени шёл процесс до другого момента. Форма подходит и для объяснения причины в прошлом. В She was tired because she had been running бег объясняет усталость.",
    "words": [
      [
        "drive",
        "вести машину"
      ],
      [
        "hour",
        "час"
      ],
      [
        "stop",
        "останавливаться"
      ],
      [
        "rain",
        "идти (о дожде)"
      ]
    ],
    "cards": [
      [
        "Мы ехали два часа, прежде чем остановились.",
        "Use past perfect continuous. We, drive for two hours before we stopped.",
        "We had been driving for two hours before we stopped."
      ],
      [
        "Дождь шёл всю ночь до этого момента?",
        "Ask a question. It had been raining all night.",
        "Had it been raining all night?"
      ]
    ]
  },
  23: {
    "title": "Future Perfect Continuous",
    "desc": "Стаж или длительность к будущей дате",
    "pattern": "will have been + глагол с -ing",
    "note": "Проведи линию от начала действия до будущей даты. By называет дату подсчёта, for показывает накопленное время. Проверь, что после have осталось been.",
    "words": [
      [
        "by May",
        "к маю"
      ],
      [
        "year",
        "год"
      ],
      [
        "work",
        "работать"
      ],
      [
        "by then",
        "к тому времени"
      ]
    ],
    "cards": [
      [
        "К маю я буду работать здесь уже год.",
        "Use future perfect continuous. By May, I, work here for a year.",
        "By May, I will have been working here for a year."
      ],
      [
        "Как долго ты к тому времени будешь ждать?",
        "Ask how long. You will have been waiting for an hour by then.",
        "How long will you have been waiting by then?"
      ]
    ]
  },
  24: {
    "title": "Perfect Continuous Tenses",
    "desc": "Как связать длительность с прошлым, настоящим и будущим",
    "pattern": "have / had / will have + been + глагол с -ing",
    "note": "Сначала выбери момент наблюдения, потом оцени длительность. В форме had been working наблюдатель находится в прошлом. Для результата в штуках обычно выбирай Perfect, для часов работы подходит Perfect Continuous.",
    "words": [
      [
        "repair",
        "ремонтировать"
      ],
      [
        "bike",
        "велосипед"
      ],
      [
        "all day",
        "весь день"
      ],
      [
        "for hours",
        "часами"
      ]
    ],
    "cards": [
      [
        "Они весь день ремонтируют велосипед.",
        "Describe an ongoing activity. They, repair the bike all day.",
        "They have been repairing the bike all day."
      ],
      [
        "К тому моменту мы ждали уже несколько часов.",
        "Use past perfect continuous. We, wait for hours by then.",
        "We had been waiting for hours by then."
      ]
    ]
  },
  25: {
    "title": "Present Participle Simple",
    "desc": "Как описать человека через его действие",
    "pattern": "существительное + глагол с -ing",
    "note": "Если человек сам выполняет действие, оборот с -ing может заменить who is или who are. В начале фразы такой оборот обычно относится к подлежащему основной части.",
    "words": [
      [
        "stand",
        "стоять"
      ],
      [
        "door",
        "дверь"
      ],
      [
        "smile",
        "улыбаться"
      ],
      [
        "wave",
        "махать рукой"
      ]
    ],
    "cards": [
      [
        "Человек, стоящий у двери, — мой брат.",
        "Shorten the relative clause. The man who is standing by the door is my brother.",
        "The man standing by the door is my brother."
      ],
      [
        "Улыбаясь, она помахала рукой.",
        "Start with smiling. She smiled and waved.",
        "Smiling, she waved."
      ]
    ]
  },
  26: {
    "title": "Past Participle",
    "desc": "Как описать предмет через действие над ним",
    "pattern": "предмет + V3",
    "note": "В the parts made here детали производят люди. Форму made можно развернуть в which are made. Время всего сообщения определяет основной глагол. У неправильных глаголов проверь третью форму.",
    "words": [
      [
        "made",
        "изготовленный"
      ],
      [
        "part",
        "деталь"
      ],
      [
        "broken",
        "сломанный"
      ],
      [
        "glass",
        "стекло"
      ]
    ],
    "cards": [
      [
        "Детали, изготовленные здесь, дорогие.",
        "Shorten the clause. The parts that are made here are expensive.",
        "The parts made here are expensive."
      ],
      [
        "Я заметил разбитое стекло.",
        "Use the past participle of break. I noticed the glass. Put the adjective before glass.",
        "I noticed the broken glass."
      ]
    ]
  },
  27: {
    "title": "Present Participle Perfect",
    "desc": "Как показать, что первый шаг уже завершён",
    "pattern": "Having + V3, кто + действие",
    "note": "Используй having, когда нужно подчеркнуть последовательность. Исполнитель обоих действий должен совпадать. Если отчёт проверил инженер, после запятой назови инженера.",
    "words": [
      [
        "check",
        "проверять"
      ],
      [
        "sign",
        "подписать"
      ],
      [
        "finish",
        "закончить"
      ],
      [
        "leave",
        "уходить"
      ]
    ],
    "cards": [
      [
        "Проверив отчёт, она подписала его.",
        "Start with having. She checked the report and then signed it.",
        "Having checked the report, she signed it."
      ],
      [
        "Закончив работу, мы ушли.",
        "Start with having. We finished the work and then left.",
        "Having finished the work, we left."
      ]
    ]
  },
  28: {
    "title": "The Participle",
    "desc": "Как выбрать форму причастия",
    "pattern": "-ing для действия • V3 для воздействия • having + V3 для предыдущего шага",
    "note": "Определи роль существительного. В a moving car машина движется сама. В a damaged car она получила повреждения. Если исполнитель закончил один шаг перед другим, начни с having.",
    "words": [
      [
        "move",
        "двигаться"
      ],
      [
        "damage",
        "повредить"
      ],
      [
        "park",
        "парковать"
      ],
      [
        "lock",
        "запирать"
      ]
    ],
    "cards": [
      [
        "Я видел повреждённую машину.",
        "Use damage as a participle before car. I saw the car.",
        "I saw the damaged car."
      ],
      [
        "Припарковав машину, он запер её.",
        "Start with having. He parked the car and then locked it.",
        "Having parked the car, he locked it."
      ]
    ]
  },
  29: {
    "title": "Simple Passive",
    "desc": "Как сделать объект действия главной темой",
    "pattern": "am / is / are / was / were / will be + V3",
    "note": "Поставь объект на первое место. Выбери форму be по времени и числу, затем добавь V3. Исполнителя можно назвать через by, если он важен.",
    "words": [
      [
        "make",
        "изготавливать"
      ],
      [
        "part",
        "деталь"
      ],
      [
        "deliver",
        "доставить"
      ],
      [
        "order",
        "заказ"
      ]
    ],
    "cards": [
      [
        "Эти детали делают здесь.",
        "Use the passive. They make these parts here.",
        "These parts are made here."
      ],
      [
        "Заказ доставили вчера?",
        "Use the passive. Did they deliver the order yesterday?",
        "Was the order delivered yesterday?"
      ]
    ]
  },
  30: {
    "title": "Continuous Passive",
    "desc": "Что сейчас делают с объектом",
    "pattern": "am / is / are / was / were + being + V3",
    "note": "Being показывает, что действие над предметом в процессе. Сравни The road is closed и The road is being repaired. В вопросе перенеси только первый глагол be в начало.",
    "words": [
      [
        "road",
        "дорога"
      ],
      [
        "repair",
        "ремонтировать"
      ],
      [
        "test",
        "испытывать"
      ],
      [
        "engine",
        "двигатель"
      ]
    ],
    "cards": [
      [
        "Дорогу сейчас ремонтируют.",
        "Use the passive. They are repairing the road now.",
        "The road is being repaired now."
      ],
      [
        "Двигатель испытывали в тот момент?",
        "Ask a question. The engine was being tested at that moment.",
        "Was the engine being tested at that moment?"
      ]
    ]
  },
  31: {
    "title": "Perfect Passive",
    "desc": "Как сообщить о готовом результате в пассиве",
    "pattern": "have / has / had / will have + been + V3",
    "note": "Сначала выбери время для результата, затем добавь been и третью форму. Has been sent сообщает о результате отправки. Is being sent описывает сам процесс.",
    "words": [
      [
        "send",
        "отправлять"
      ],
      [
        "email",
        "письмо"
      ],
      [
        "approve",
        "утверждать"
      ],
      [
        "plan",
        "план"
      ]
    ],
    "cards": [
      [
        "Письмо уже отправлено.",
        "Use the passive. They have already sent the email.",
        "The email has already been sent."
      ],
      [
        "План утвердили до встречи?",
        "Ask a question. The plan had been approved before the meeting.",
        "Had the plan been approved before the meeting?"
      ]
    ]
  },
  32: {
    "title": "Passive Voice",
    "desc": "Факт, процесс или результат в пассиве",
    "pattern": "is checked • is being checked • has been checked",
    "note": "Найди объект и уточни смысл. Every day указывает на регулярную проверку, right now на процесс, already на готовый результат. Во всех трёх конструкциях основной глагол сохраняет V3.",
    "words": [
      [
        "check",
        "проверять"
      ],
      [
        "machine",
        "станок"
      ],
      [
        "every day",
        "каждый день"
      ],
      [
        "already",
        "уже"
      ]
    ],
    "cards": [
      [
        "Станок проверяют каждый день.",
        "Use the passive. They check the machine every day.",
        "The machine is checked every day."
      ],
      [
        "Станок уже проверили.",
        "Use the passive. They have already checked the machine.",
        "The machine has already been checked."
      ]
    ]
  },
  33: {
    "title": "Conditionals",
    "desc": "Реальные планы и воображаемые ситуации",
    "pattern": "If + Present, will + глагол • If + Past, would + глагол",
    "note": "Для реальной возможности используй настоящее после if. Для воображаемой ситуации выбери форму прошедшего. В таком контексте Past показывает дистанцию от реальности.",
    "words": [
      [
        "free",
        "свободный"
      ],
      [
        "join",
        "присоединяться"
      ],
      [
        "travel",
        "путешествовать"
      ],
      [
        "more",
        "больше"
      ]
    ],
    "cards": [
      [
        "Если я буду свободен, я к вам присоединюсь.",
        "Use the first conditional. If I, be free, I, join you.",
        "If I am free, I will join you."
      ],
      [
        "Если бы у меня было больше времени, я бы больше путешествовал.",
        "Use the second conditional. If I, have more time, I, travel more.",
        "If I had more time, I would travel more."
      ]
    ]
  },
  34: {
    "title": "Gerund & Infinitive",
    "desc": "Как выбрать форму второго глагола",
    "pattern": "enjoy / avoid + -ing • decide / want + to + глагол",
    "note": "Запоминай первый глагол вместе с продолжением. Иногда форма меняет смысл. Stop working означает прекратить работу, stop to rest означает остановиться для отдыха.",
    "words": [
      [
        "enjoy",
        "получать удовольствие"
      ],
      [
        "read",
        "читать"
      ],
      [
        "decide",
        "решить"
      ],
      [
        "stay",
        "остаться"
      ]
    ],
    "cards": [
      [
        "Я люблю читать.",
        "Correct the mistake. I enjoy to read.",
        "I enjoy reading."
      ],
      [
        "Они решили остаться.",
        "Correct the mistake. They decided staying.",
        "They decided to stay."
      ]
    ]
  },
  35: {
    "title": "Indirect Questions",
    "desc": "Как вежливо уточнить информацию",
    "pattern": "Could you tell me + where + подлежащее + глагол?",
    "note": "Внутри косвенного вопроса используй порядок слов утверждения. Убери do или does и верни окончание глаголу. Для вопроса без вопросительного слова добавь if или whether.",
    "words": [
      [
        "station",
        "станция"
      ],
      [
        "know",
        "знать"
      ],
      [
        "open",
        "открытый"
      ],
      [
        "shop",
        "магазин"
      ]
    ],
    "cards": [
      [
        "Не могли бы вы сказать, где станция?",
        "Start with could you tell me. Where is the station?",
        "Could you tell me where the station is?"
      ],
      [
        "Ты знаешь, открыт ли магазин?",
        "Start with do you know if. Is the shop open?",
        "Do you know if the shop is open?"
      ]
    ]
  },
  36: {
    "title": "Reported Speech",
    "desc": "Как передать чужие слова",
    "pattern": "said + сообщение • told + кому + сообщение",
    "note": "При пересказе в прошлом проверь местоимения и точку отсчёта. Если ситуация осталась в прошлом, am обычно переходит в was, will в would. Если факт всё ещё верен, настоящее иногда сохраняется.",
    "words": [
      [
        "say",
        "сказать"
      ],
      [
        "tell",
        "сообщить"
      ],
      [
        "busy",
        "занятый"
      ],
      [
        "call",
        "позвонить"
      ]
    ],
    "cards": [
      [
        "Она сказала, что занята.",
        "Report in the past. She said, I am busy.",
        "She said she was busy."
      ],
      [
        "Он сказал мне, что позвонит.",
        "Report using told me. He said to me, I will call.",
        "He told me he would call."
      ]
    ]
  },
};

function addCourseDrills(d, ensure) {
  for (const [id, lesson] of Object.entries(COURSE)) {
    lesson.cards.forEach(([, , answer], index) => {
      // Keep the sync key stable when wording changes.
      const unit = Number(id), b = 'drill-' + index;
      ensure({unit, kind:'drill', b, x:'', p:b, s:b, index},
        [[1, answer.endsWith('?') ? 2 : 0, 'I']]);
    });
  }
}

function drillFor(l) {
  return l.kind === 'drill' ? COURSE[l.unit].cards[l.index] : null;
}

function courseWord([en, ru]) {
  return `<div class="lesson-word"><div><b lang="en">${esc(en)}</b><small>${esc(ru)}</small></div>
    <button class="task-play" type="button" data-t="${esc(en)}" onclick="playLessonWord(this.dataset.t)" aria-label="Озвучить">▶</button></div>`;
}

function courseNotes(unit) {
  const {desc, pattern, note, cards} = COURSE[unit];
  return `<h3>${esc(desc)}</h3><div class="notes-pattern">${esc(pattern)}</div>
    <p>${esc(note)}</p><h3>Примеры</h3>
    ${cards.map(([ru,,en]) => courseWord([en,ru])).join('')}`;
}
