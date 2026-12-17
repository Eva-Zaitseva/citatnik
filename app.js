/* Цитатник — логика сайта: лента, цитата дня, теги, гостевая, профиль */

const SEED_QUOTES = [
  {
    "id": "q1",
    "text": "Наша жизнь есть то, что мы думаем о ней.",
    "author": "Марк Аврелий",
    "source": "«Размышления»",
    "tags": [
      "мудрость",
      "жизнь"
    ],
    "date": "2026-11-22",
    "rating": 128
  },
  {
    "id": "q2",
    "text": "Мы страдаем чаще в воображении, чем в реальности.",
    "author": "Сенека",
    "source": "«Письма к Луцилию»",
    "tags": [
      "мудрость",
      "жизнь"
    ],
    "date": "2026-11-21",
    "rating": 96
  },
  {
    "id": "q3",
    "text": "Будь собой, прочие роли уже заняты.",
    "author": "Оскар Уайльд",
    "source": "",
    "tags": [
      "мотивация",
      "юмор"
    ],
    "date": "2026-11-20",
    "rating": 211
  },
  {
    "id": "q4",
    "text": "Если больной очень хочет жить, врачи бессильны.",
    "author": "Фаина Раневская",
    "source": "",
    "tags": [
      "юмор",
      "жизнь"
    ],
    "date": "2026-11-19",
    "rating": 187
  },
  {
    "id": "q5",
    "text": "Тот, кто знает, зачем жить, вынесет почти любое как.",
    "author": "Фридрих Ницше",
    "source": "«Сумерки идолов»",
    "tags": [
      "мудрость",
      "мотивация"
    ],
    "date": "2026-11-18",
    "rating": 154
  },
  {
    "id": "q6",
    "text": "Выберите себе работу по душе — и вам не придётся работать ни одного дня в своей жизни.",
    "author": "Конфуций",
    "source": "",
    "tags": [
      "мотивация",
      "работа"
    ],
    "date": "2026-11-17",
    "rating": 143
  },
  {
    "id": "q7",
    "text": "Мы в ответе за тех, кого приручили.",
    "author": "Антуан де Сент-Экзюпери",
    "source": "«Маленький принц»",
    "tags": [
      "жизнь"
    ],
    "date": "2026-11-15",
    "rating": 176
  },
  {
    "id": "q8",
    "text": "Правда — самое драгоценное, что у нас есть. Будем же её экономить.",
    "author": "Марк Твен",
    "source": "",
    "tags": [
      "юмор"
    ],
    "date": "2026-11-13",
    "rating": 89
  },
  {
    "id": "q9",
    "text": "У нас всегда хватает сил, чтобы перенести несчастья ближнего.",
    "author": "Франсуа де Ларошфуко",
    "source": "«Максимы»",
    "tags": [
      "юмор",
      "мудрость"
    ],
    "date": "2026-11-11",
    "rating": 74
  },
  {
    "id": "q10",
    "text": "Остановись, мгновенье, ты прекрасно!",
    "author": "Иоганн Вольфганг Гёте",
    "source": "«Фауст»",
    "tags": [
      "жизнь",
      "творчество"
    ],
    "date": "2026-11-09",
    "rating": 67
  },
  {
    "id": "q11",
    "text": "Краткость — сестра таланта.",
    "author": "Антон Чехов",
    "source": "из письма брату",
    "tags": [
      "творчество"
    ],
    "date": "2026-11-07",
    "rating": 132
  },
  {
    "id": "q12",
    "text": "Красота спасёт мир.",
    "author": "Фёдор Достоевский",
    "source": "«Идиот»",
    "tags": [
      "жизнь",
      "мудрость"
    ],
    "date": "2026-11-05",
    "rating": 158
  },
  {
    "id": "q13",
    "text": "Человек — всего лишь тростник, слабейшее из творений природы, но он — тростник мыслящий.",
    "author": "Блез Паскаль",
    "source": "«Мысли»",
    "tags": [
      "мудрость"
    ],
    "date": "2026-11-03",
    "rating": 112
  },
  {
    "id": "q14",
    "text": "Быть знаменитым некрасиво.",
    "author": "Борис Пастернак",
    "source": "",
    "tags": [
      "творчество",
      "жизнь"
    ],
    "date": "2026-11-01",
    "rating": 81
  },
  {
    "id": "q15",
    "text": "Воображение важнее знания.",
    "author": "Альберт Эйнштейн",
    "source": "",
    "tags": [
      "творчество",
      "мотивация"
    ],
    "date": "2026-10-28",
    "rating": 194
  },
  {
    "id": "q16",
    "text": "Пока мы откладываем жизнь, она проходит.",
    "author": "Сенека",
    "source": "«Письма к Луцилию»",
    "tags": [
      "время",
      "жизнь"
    ],
    "date": "2026-12-10",
    "rating": 232
  },
  {
    "id": "q17",
    "text": "Не потому мы не осмеливаемся, что трудно, а потому это трудно, что мы не осмеливаемся.",
    "author": "Сенека",
    "source": "«Письма к Луцилию»",
    "tags": [
      "страх",
      "мотивация"
    ],
    "date": "2026-11-30",
    "rating": 167
  },
  {
    "id": "q18",
    "text": "Лучший способ отомстить обидчику — не быть похожим на него.",
    "author": "Марк Аврелий",
    "source": "«Размышления»",
    "tags": [
      "мудрость",
      "характер"
    ],
    "date": "2026-11-26",
    "rating": 201
  },
  {
    "id": "q19",
    "text": "Счастье твоей жизни зависит от качества твоих мыслей.",
    "author": "Марк Аврелий",
    "source": "«Размышления»",
    "tags": [
      "счастье",
      "мудрость"
    ],
    "date": "2026-11-12",
    "rating": 188
  },
  {
    "id": "q20",
    "text": "Люди расстраиваются не из-за событий, а из-за своих мнений о них.",
    "author": "Эпиктет",
    "source": "«Энхиридион»",
    "tags": [
      "мудрость",
      "характер"
    ],
    "date": "2026-10-22",
    "rating": 145
  },
  {
    "id": "q21",
    "text": "Я знаю, что ничего не знаю.",
    "author": "Сократ",
    "source": "по Платону, «Апология Сократа»",
    "tags": [
      "мудрость",
      "наука"
    ],
    "date": "2026-10-15",
    "rating": 219
  },
  {
    "id": "q22",
    "text": "Счастье зависит от нас самих.",
    "author": "Аристотель",
    "source": "«Никомахова этика»",
    "tags": [
      "счастье",
      "мудрость"
    ],
    "date": "2026-09-30",
    "rating": 136
  },
  {
    "id": "q23",
    "text": "Путь в тысячу ли начинается с одного шага.",
    "author": "Лао-цзы",
    "source": "«Дао дэ цзин»",
    "tags": [
      "путь",
      "мотивация"
    ],
    "date": "2026-11-08",
    "rating": 208
  },
  {
    "id": "q24",
    "text": "Знающий людей — благоразумен; знающий себя — просвещён.",
    "author": "Лао-цзы",
    "source": "«Дао дэ цзин»",
    "tags": [
      "мудрость",
      "характер"
    ],
    "date": "2026-10-05",
    "rating": 173
  },
  {
    "id": "q25",
    "text": "Я не расстраиваюсь, если люди меня не понимают; я расстраиваюсь, если я не понимаю людей.",
    "author": "Конфуций",
    "source": "«Беседы и суждения»",
    "tags": [
      "мудрость",
      "характер"
    ],
    "date": "2026-09-18",
    "rating": 129
  },
  {
    "id": "q26",
    "text": "Учиться и не размышлять — бесполезно; размышлять и не учиться — опасно.",
    "author": "Конфуций",
    "source": "«Беседы и суждения»",
    "tags": [
      "наука",
      "мудрость"
    ],
    "date": "2026-08-27",
    "rating": 118
  },
  {
    "id": "q27",
    "text": "Пришёл, увидел, победил.",
    "author": "Юлий Цезарь",
    "source": "письмо Сенату, 47 г. до н. э.",
    "tags": [
      "успех",
      "путь"
    ],
    "date": "2026-10-12",
    "rating": 226
  },
  {
    "id": "q28",
    "text": "Я ищу человека.",
    "author": "Диоген",
    "source": "анекдот",
    "tags": [
      "юмор",
      "мудрость"
    ],
    "date": "2026-07-19",
    "rating": 163
  },
  {
    "id": "q29",
    "text": "Мы учимся для жизни, а не для школы.",
    "author": "Сенека",
    "source": "«Письма к Луцилию»",
    "tags": [
      "наука",
      "жизнь"
    ],
    "date": "2026-09-06",
    "rating": 102
  },
  {
    "id": "q30",
    "text": "Я мыслю, следовательно, существую.",
    "author": "Рене Декарт",
    "source": "«Рассуждение о методе»",
    "tags": [
      "мудрость",
      "наука"
    ],
    "date": "2026-10-29",
    "rating": 214
  },
  {
    "id": "q31",
    "text": "Знание — сила.",
    "author": "Фрэнсис Бэкон",
    "source": "«Размышления священные»",
    "tags": [
      "наука",
      "работа"
    ],
    "date": "2026-08-14",
    "rating": 131
  },
  {
    "id": "q32",
    "text": "Имей мужество пользоваться собственным умом.",
    "author": "Иммануил Кант",
    "source": "«Что такое Просвещение?»",
    "tags": [
      "свобода",
      "мудрость"
    ],
    "date": "2026-09-12",
    "rating": 156
  },
  {
    "id": "q33",
    "text": "Все несчастья людей происходят от того, что они не умеют спокойно сидеть в своей комнате.",
    "author": "Блез Паскаль",
    "source": "«Мысли»",
    "tags": [
      "мудрость",
      "жизнь"
    ],
    "date": "2026-08-01",
    "rating": 142
  },
  {
    "id": "q34",
    "text": "Все счастливые семьи похожи друг на друга, каждая несчастливая семья несчастлива по-своему.",
    "author": "Лев Толстой",
    "source": "«Анна Каренина»",
    "tags": [
      "жизнь",
      "книги",
      "счастье"
    ],
    "date": "2026-11-02",
    "rating": 238
  },
  {
    "id": "q35",
    "text": "В человеке всё должно быть прекрасно: и лицо, и одежда, и душа, и мысли.",
    "author": "Антон Чехов",
    "source": "«Дядя Ваня»",
    "tags": [
      "жизнь",
      "творчество"
    ],
    "date": "2026-10-18",
    "rating": 221
  },
  {
    "id": "q36",
    "text": "Человек есть тайна. Её надо разгадать, и ежели будешь её разгадывать всю жизнь, то не говори, что потерял время.",
    "author": "Фёдор Достоевский",
    "source": "письмо брату, 1838",
    "tags": [
      "мудрость",
      "жизнь"
    ],
    "date": "2026-07-25",
    "rating": 193
  },
  {
    "id": "q37",
    "text": "Мы почитаем всех нулями, а единицами — себя.",
    "author": "Александр Пушкин",
    "source": "«Евгений Онегин»",
    "tags": [
      "юмор",
      "характер"
    ],
    "date": "2026-11-10",
    "rating": 178
  },
  {
    "id": "q38",
    "text": "Привычка свыше нам дана: замена счастию она.",
    "author": "Александр Пушкин",
    "source": "«Евгений Онегин»",
    "tags": [
      "жизнь",
      "счастье"
    ],
    "date": "2026-06-30",
    "rating": 152
  },
  {
    "id": "q39",
    "text": "Служить бы рад, прислуживаться тошно.",
    "author": "Александр Грибоедов",
    "source": "«Горе от ума»",
    "tags": [
      "работа",
      "характер"
    ],
    "date": "2026-09-22",
    "rating": 165
  },
  {
    "id": "q40",
    "text": "Уж не жду от жизни ничего я, и не жаль мне прошлого ничуть.",
    "author": "Михаил Лермонтов",
    "source": "«Выхожу один я на дорогу»",
    "tags": [
      "жизнь",
      "путь"
    ],
    "date": "2026-05-14",
    "rating": 147
  },
  {
    "id": "q41",
    "text": "Берегите наш язык, наш прекрасный русский язык, этот клад, это достояние, переданное нам нашими предшественниками.",
    "author": "Иван Тургенев",
    "source": "«Русский язык»",
    "tags": [
      "книги",
      "творчество"
    ],
    "date": "2026-06-06",
    "rating": 137
  },
  {
    "id": "q42",
    "text": "Я могу устоять против всего, кроме соблазна.",
    "author": "Оскар Уайльд",
    "source": "«Веер леди Уиндермир»",
    "tags": [
      "юмор",
      "характер"
    ],
    "date": "2026-10-24",
    "rating": 244
  },
  {
    "id": "q43",
    "text": "Жизнь подражает искусству гораздо больше, чем искусство подражает жизни.",
    "author": "Оскар Уайльд",
    "source": "«Упадок лжи»",
    "tags": [
      "творчество",
      "жизнь"
    ],
    "date": "2026-08-19",
    "rating": 119
  },
  {
    "id": "q44",
    "text": "Классика — это то, что все хотели бы прочитать, но никто не читает.",
    "author": "Марк Твен",
    "source": "речь",
    "tags": [
      "книги",
      "юмор"
    ],
    "date": "2026-11-05",
    "rating": 207
  },
  {
    "id": "q45",
    "text": "Никогда не откладывай на завтра то, что можешь сделать послезавтра.",
    "author": "Марк Твен",
    "source": "«Записная книжка Пудднхеда Вильсона»",
    "tags": [
      "юмор",
      "работа"
    ],
    "date": "2026-07-04",
    "rating": 190
  },
  {
    "id": "q46",
    "text": "Кто умеет — делает, кто не умеет — учит.",
    "author": "Бернард Шоу",
    "source": "«Человек и сверхчеловек»",
    "tags": [
      "юмор",
      "работа"
    ],
    "date": "2026-08-08",
    "rating": 226
  },
  {
    "id": "q47",
    "text": "Успех — это способность идти от неудачи к неудаче, не теряя энтузиазма.",
    "author": "Уинстон Черчилль",
    "source": "",
    "tags": [
      "мотивация",
      "успех"
    ],
    "date": "2026-11-15",
    "rating": 287
  },
  {
    "id": "q48",
    "text": "Все мы гении. Но если вы будете судить рыбу по её способности лазать по деревьям, она всю жизнь проживёт, считая себя дурой.",
    "author": "Альберт Эйнштейн",
    "source": "",
    "tags": [
      "юмор",
      "мотивация"
    ],
    "date": "2026-10-20",
    "rating": 302
  },
  {
    "id": "q49",
    "text": "Есть два способа прожить жизнь: как будто чудес не бывает и как будто всё вокруг — чудо.",
    "author": "Альберт Эйнштейн",
    "source": "",
    "tags": [
      "жизнь",
      "мудрость"
    ],
    "date": "2026-09-05",
    "rating": 255
  },
  {
    "id": "q50",
    "text": "В жизни нет ничего, чего стоило бы бояться; есть только то, что стоит понять.",
    "author": "Мария Кюри",
    "source": "",
    "tags": [
      "наука",
      "мотивация"
    ],
    "date": "2026-11-11",
    "rating": 154
  },
  {
    "id": "q51",
    "text": "Если я видел дальше других, то потому, что стоял на плечах гигантов.",
    "author": "Исаак Ньютон",
    "source": "письмо Роберту Гуку, 1676",
    "tags": [
      "наука",
      "мудрость"
    ],
    "date": "2026-07-12",
    "rating": 181
  },
  {
    "id": "q52",
    "text": "Ваше время ограничено, не тратьте его на жизнь чужой жизнью.",
    "author": "Стив Джобс",
    "source": "речь в Стэнфорде, 2005",
    "tags": [
      "время",
      "мотивация"
    ],
    "date": "2026-11-18",
    "rating": 312
  },
  {
    "id": "q53",
    "text": "Если вы думаете, что можете что-то сделать, или думаете, что не можете, — в обоих случаях вы правы.",
    "author": "Генри Форд",
    "source": "",
    "tags": [
      "мотивация",
      "успех"
    ],
    "date": "2026-10-03",
    "rating": 279
  },
  {
    "id": "q54",
    "text": "Время — деньги.",
    "author": "Бенджамин Франклин",
    "source": "«Советы молодому торговцу»",
    "tags": [
      "время",
      "работа"
    ],
    "date": "2026-09-09",
    "rating": 124
  },
  {
    "id": "q55",
    "text": "Готовься к худшему, надейся на лучшее.",
    "author": "Бенджамин Франклин",
    "source": "",
    "tags": [
      "мудрость",
      "жизнь"
    ],
    "date": "2026-06-18",
    "rating": 108
  },
  {
    "id": "q56",
    "text": "Оптимизм — это недостаток информации.",
    "author": "Фаина Раневская",
    "source": "",
    "tags": [
      "юмор",
      "жизнь"
    ],
    "date": "2026-10-27",
    "rating": 264
  },
  {
    "id": "q57",
    "text": "Ты видишь хорошо только сердцем. Самое главное не видно глазами.",
    "author": "Антуан де Сент-Экзюпери",
    "source": "«Маленький принц»",
    "tags": [
      "любовь",
      "книги"
    ],
    "date": "2026-11-19",
    "rating": 289
  },
  {
    "id": "q58",
    "text": "Любить — это не смотреть друг на друга, а смотреть в одном направлении.",
    "author": "Антуан де Сент-Экзюпери",
    "source": "«Планета людей»",
    "tags": [
      "любовь",
      "путь"
    ],
    "date": "2026-08-23",
    "rating": 246
  },
  {
    "id": "q59",
    "text": "Весь мир — театр, а люди в нём — актёры.",
    "author": "Уильям Шекспир",
    "source": "«Как вам это понравится»",
    "tags": [
      "творчество",
      "жизнь"
    ],
    "date": "2026-09-15",
    "rating": 232
  },
  {
    "id": "q60",
    "text": "Быть или не быть — вот в чём вопрос.",
    "author": "Уильям Шекспир",
    "source": "«Гамлет»",
    "tags": [
      "мудрость",
      "жизнь"
    ],
    "date": "2026-06-12",
    "rating": 198
  }
];

const STORE_KEY = 'citatnik.v2';
const USER_KEY = 'citatnik.user';
const GUEST_KEY = 'citatnik.guestbook.v1';
const DAILY_KEY = 'citatnik.daily.v1';
const PER_PAGE = 6;

const PAGE = document.body.dataset.page || 'feed';

const state = {
  quotes: [],
  query: '',
  tag: null,
  sort: 'new',
  votes: {},
  dailyId: null,
  randomOrder: null,
  page: 1,
};

/* ---------- Утилиты ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const byId = (id) => state.quotes.find((q) => q.id === id);
const ratingOf = (q) => q.rating + (state.votes[q.id] || 0);

function todayISO() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

const fmtDate = (iso) => {
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

function plural(n, forms) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return forms[2];
  if (b > 1 && b < 5) return forms[1];
  if (b === 1) return forms[0];
  return forms[2];
}

function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

const hueOf = (s) => hashStr(s) % 360;

/* Пиксельные аватары в духе старых форумов */
const AVATAR = {
  bg: ['#1a2811', '#203020', '#142416', '#26351c'],
  skin: ['#e0b080', '#c08050', '#a06040', '#ffcc99', '#d8a878'],
  hair: ['#000000', '#402000', '#806000', '#202020', '#5a3a24'],
  shirt: ['#004000', '#000080', '#800000', '#006060', '#3f6b4a', '#806000'],
  ink: '#080808',
};

function pixelAvatar(name) {
  const h = hashStr(name || 'guest');
  const bg = AVATAR.bg[h % AVATAR.bg.length];
  const skin = AVATAR.skin[(h >> 1) % AVATAR.skin.length];
  const hair = AVATAR.hair[(h >> 3) % AVATAR.hair.length];
  const shirt = AVATAR.shirt[(h >> 5) % AVATAR.shirt.length];
  const g = Array.from({ length: 8 }, () => Array(8).fill(bg));

  for (let y = 2; y <= 6; y++) for (let x = 2; x <= 5; x++) g[y][x] = skin;

  const hairTop = 1 + (h % 2);
  for (let y = 0; y < hairTop; y++) for (let x = 1; x <= 6; x++) g[y][x] = hair;
  for (let x = 1; x <= 6; x++) g[hairTop][x] = hair;
  g[hairTop][1] = hair;
  g[hairTop][6] = hair;
  if (hairTop + 1 < 8) { g[hairTop + 1][1] = hair; g[hairTop + 1][6] = hair; }

  g[3][2] = AVATAR.ink;
  g[3][5] = AVATAR.ink;
  g[5][3] = AVATAR.ink;
  g[5][4] = AVATAR.ink;

  if (h % 5 === 0) {
    g[3][1] = AVATAR.ink;
    g[3][6] = AVATAR.ink;
    g[3][3] = AVATAR.ink;
    g[3][4] = AVATAR.ink;
  }

  for (let x = 0; x < 8; x++) g[7][x] = shirt;
  g[6][2] = shirt;
  g[6][5] = shirt;

  let rects = '';
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${g[y][x]}"/>`;
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" shape-rendering="crispEdges">${rects}</svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}

function initials(author) {
  const parts = author.trim().split(/\s+/);
  const a = parts[0] ? parts[0][0] : '?';
  const b = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (a + b).toUpperCase();
}

const starsOf = (rating) => {
  const n = Math.max(1, Math.min(5, Math.round(rating / 45)));
  return '★'.repeat(n) + '☆'.repeat(5 - n);
};

function highlight(text) {
  const tokens = state.query.trim().split(/\s+/).filter(Boolean).map(esc);
  const safe = esc(text);
  if (!tokens.length) return safe;
  const re = new RegExp('(' + tokens.map(escRe).join('|') + ')', 'gi');
  return safe.replace(re, '<mark>$1</mark>');
}

function readJSON(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || 'null');
    return value == null ? fallback : value;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
}

/* ---------- Хранилище ---------- */
function load() {
  const saved = readJSON(STORE_KEY, null);
  const userQuotes = Array.isArray(saved?.userQuotes) ? saved.userQuotes : [];
  state.quotes = [...userQuotes, ...SEED_QUOTES];
  state.votes = saved?.votes && typeof saved.votes === 'object' ? saved.votes : {};
}

function save() {
  const userQuotes = state.quotes.filter((q) => q.own);
  writeJSON(STORE_KEY, { userQuotes, votes: state.votes });
}

function getUser() {
  const user = readJSON(USER_KEY, null);
  return user && user.name ? user : null;
}

function setUser(user) {
  if (user) writeJSON(USER_KEY, user);
  else {
    try { localStorage.removeItem(USER_KEY); } catch { /* ignore */ }
  }
  syncUserUI();
}

function syncUserUI() {
  const user = getUser();
  const name = user ? user.name : 'гость';
  const initial = name.trim().charAt(0).toUpperCase() || 'Г';
  const status = user ? 'авторизован' : 'не авторизован';
  const btn = user ? 'профиль' : 'войти';
  $$('[data-user-name]').forEach((el) => { el.textContent = name; });
  $$('[data-user-initial]').forEach((el) => { el.textContent = initial; });
  $$('[data-user-avatar]').forEach((el) => {
    el.style.backgroundImage = `url("${pixelAvatar(user ? user.name : 'guest')}")`;
    el.style.backgroundSize = 'cover';
    el.style.backgroundPosition = 'center';
  });
  $$('[data-user-status]').forEach((el) => { el.textContent = status; });
  const loginBtn = $('#loginBtn');
  if (loginBtn) loginBtn.textContent = btn;
}

/* ---------- Тост ---------- */
let toastTimer = null;
function toast(msg) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2600);
}

/* ---------- Цитата дня ---------- */
function dailyForDate(date) {
  if (!state.quotes.length) return null;
  return state.quotes[hashStr(date) % state.quotes.length];
}

function pickDaily(forceRandom = false) {
  if (!state.quotes.length) return;
  const date = todayISO();
  let q = null;

  if (!forceRandom) {
    const saved = readJSON(DAILY_KEY, null);
    if (saved && saved.date === date) q = byId(saved.id);
    if (!q) {
      q = dailyForDate(date);
      if (q) writeJSON(DAILY_KEY, { date, id: q.id });
    }
  }

  if (forceRandom) {
    const pool = state.quotes.filter((x) => x.id !== state.dailyId);
    q = pool[Math.floor(Math.random() * pool.length)] || state.quotes[0];
  }

  if (!q) return;
  state.dailyId = q.id;
  renderDaily();
}

function renderDaily() {
  const q = byId(state.dailyId) || state.quotes[0];
  if (!q || !$('#dailyText')) return;
  $('#dailyText').textContent = q.text;
  $('#dailyAuthor').textContent = '— ' + q.author;
  $('#dailySource').textContent = q.source || (q.tags[0] ? '#' + q.tags[0] : '');

  const av = $('#dailyAvatar');
  if (av) {
    av.textContent = '';
    av.style.backgroundImage = `url("${pixelAvatar(q.author)}")`;
    av.style.backgroundSize = 'cover';
    av.style.backgroundPosition = 'center';
  }

  const dateEl = $('#dailyDate');
  if (dateEl) {
    dateEl.textContent = new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
  }
}

/* ---------- Фильтрация ---------- */
function visibleQuotes() {
  const q = state.query.trim().toLowerCase();
  let list = state.quotes.filter((item) => {
    if (state.tag && !item.tags.includes(state.tag)) return false;
    if (!q) return true;
    const hay = (item.text + ' ' + item.author + ' ' + item.source + ' ' + item.tags.join(' ')).toLowerCase();
    return q.split(/\s+/).every((tok) => hay.includes(tok));
  });

  if (state.sort === 'top') list = [...list].sort((a, b) => ratingOf(b) - ratingOf(a));
  else if (state.sort === 'old') list = [...list].sort((a, b) => a.date.localeCompare(b.date));
  else if (state.sort === 'new') list = [...list].sort((a, b) => b.date.localeCompare(a.date));
  else if (state.sort === 'random') {
    if (!state.randomOrder) state.randomOrder = [...list].map((x) => x.id).sort(() => Math.random() - 0.5);
    const order = state.randomOrder;
    list = [...list].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  }
  return list;
}

function postHTML(q, idx, authorCount) {
  const my = state.votes[q.id] || 0;
  const rating = ratingOf(q);
  const authorHref = `index.html?q=${encodeURIComponent(q.author)}`;

  return `
    <article class="post" data-id="${esc(q.id)}">
      <aside class="post__user">
        <img class="avatar" src="${pixelAvatar(q.author)}" alt="" width="64" height="64" loading="lazy">
        <a class="post__author" href="${authorHref}">${highlight(q.author)}</a>
        <span class="post__role">${authorCount} ${plural(authorCount, ['цитата', 'цитаты', 'цитат'])}</span>
        <span class="post__stars" title="Рейтинг: ${rating}">${starsOf(rating)}</span>
      </aside>

      <div class="post__body">
        <div class="post__head">
          <span class="post__num">#${idx}</span>
          <time class="post__date" datetime="${esc(q.date)}">${fmtDate(q.date)}</time>
          ${q.source ? `<span class="post__src">${highlight(q.source)}</span>` : ''}
          <div class="post__vote">
            <button class="vote vote--up" type="button" data-vote="1" aria-label="Нравится" aria-pressed="${my === 1}" title="Нравится">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5m0 0-6 6m6-6 6 6"/></svg>
            </button>
            <span class="score" title="Рейтинг">${rating}</span>
            <button class="vote vote--down" type="button" data-vote="-1" aria-label="Не нравится" aria-pressed="${my === -1}" title="Не нравится">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14m0 0 6-6m-6 6-6-6"/></svg>
            </button>
          </div>
        </div>

        <p class="quote__text">“${highlight(q.text)}”</p>
        <div class="quote__tags">${q.tags.map((t) => `<button class="tag" type="button" data-tag="${esc(t)}">#${esc(t)}</button>`).join('')}</div>

        <div class="post__foot">
          <span class="post__sig">Действия:</span>
          <div class="post__actions">
            <button class="act" type="button" data-act="copy">Цитировать</button>
            <button class="act" type="button" data-act="txt">.txt</button>
            <button class="act" type="button" data-act="image">Картинка</button>
            <button class="act" type="button" data-act="report">Пожаловаться</button>
          </div>
        </div>
      </div>
    </article>`;
}

/* ---------- Лента ---------- */
function renderFeed() {
  const host = $('#feed');
  if (!host) return;

  const list = visibleQuotes();
  const totalPages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  state.page = Math.min(Math.max(1, state.page), totalPages);
  const start = (state.page - 1) * PER_PAGE;
  const pageItems = list.slice(start, start + PER_PAGE);

  const authorCounter = new Map();
  state.quotes.forEach((q) => authorCounter.set(q.author, (authorCounter.get(q.author) || 0) + 1));

  const countEl = $('#feedCount');
  if (countEl) {
    const range = list.length ? `${start + 1}–${Math.min(start + PER_PAGE, list.length)}` : '0';
    countEl.textContent = `${list.length} ${plural(list.length, ['запись', 'записи', 'записей'])}`
      + (totalPages > 1 ? ` · ${range} · стр. ${state.page}/${totalPages}` : '');
  }

  host.innerHTML = pageItems.map((q, i) => postHTML(q, start + i + 1, authorCounter.get(q.author) || 1)).join('');

  const empty = $('#empty');
  if (empty) empty.hidden = list.length > 0;

  renderPages(totalPages);
  renderChips();
  renderStats();
}

function renderPages(total) {
  const host = $('#pages');
  if (!host) return;
  if (total <= 1) {
    host.innerHTML = '';
    host.hidden = true;
    return;
  }
  host.hidden = false;

  const nums = [];
  if (total <= 7) {
    for (let i = 1; i <= total; i++) nums.push(i);
  } else {
    nums.push(1);
    if (state.page > 3) nums.push('gap');
    const from = Math.max(2, state.page - 1);
    const to = Math.min(total - 1, state.page + 1);
    for (let i = from; i <= to; i++) nums.push(i);
    if (state.page < total - 2) nums.push('gap');
    nums.push(total);
  }

  const btn = (page, label, opts = '') => `
    <button class="pages__item${opts.includes('current') ? ' is-current' : ''}" type="button" data-page="${page}" ${opts}
      ${opts.includes('current') ? 'aria-current="page"' : ''}>${label}</button>`;

  let html = `<button class="pages__item" type="button" data-page="${state.page - 1}" aria-label="Назад" ${state.page === 1 ? 'disabled' : ''}>‹</button>`;
  nums.forEach((n) => {
    html += n === 'gap'
      ? '<span class="pages__gap" aria-hidden="true">…</span>'
      : btn(n, String(n).padStart(2, '0'), n === state.page ? 'current' : '');
  });
  html += `<button class="pages__item" type="button" data-page="${state.page + 1}" aria-label="Вперёд" ${state.page === total ? 'disabled' : ''}>›</button>`;
  host.innerHTML = html;
}

function renderChips() {
  const host = $('#chips');
  if (!host) return;
  const counts = new Map();
  state.quotes.forEach((q) => q.tags.forEach((t) => counts.set(t, (counts.get(t) || 0) + 1)));
  const tags = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  if (state.tag && !tags.some(([t]) => t === state.tag)) tags.push([state.tag, counts.get(state.tag) || 0]);

  host.innerHTML =
    `<button class="chip" type="button" data-chip="all" aria-pressed="${!state.tag}">Все теги</button>` +
    tags.map(([t, n]) => `<button class="chip" type="button" data-chip="${esc(t)}" aria-pressed="${state.tag === t}">#${esc(t)} <span class="chip__n">${n}</span></button>`).join('');
}

function renderStats() {
  const quotes = state.quotes;
  const authors = new Set(quotes.map((q) => q.author));
  const likes = quotes.reduce((s, q) => s + Math.max(0, ratingOf(q)), 0);

  if ($('#statQuotes')) $('#statQuotes').textContent = quotes.length;
  if ($('#statAuthors')) $('#statAuthors').textContent = authors.size;
  if ($('#statLikes')) $('#statLikes').textContent = likes;
  if ($('#tickerQuotes')) $('#tickerQuotes').textContent = quotes.length;

  const cloudCounts = new Map();
  quotes.forEach((q) => q.tags.forEach((t) => cloudCounts.set(t, (cloudCounts.get(t) || 0) + 1)));
  const cloud = $('#tagCloud');
  if (cloud) {
    cloud.innerHTML = [...cloudCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([t, n]) => `<button class="chip" type="button" data-chip="${esc(t)}" aria-pressed="${state.tag === t}">#${esc(t)} <span class="chip__n">${n}</span></button>`)
      .join('');
  }

  const byAuthor = new Map();
  quotes.forEach((q) => byAuthor.set(q.author, (byAuthor.get(q.author) || 0) + 1));
  const top = $('#topAuthors');
  if (top) {
    top.innerHTML = [...byAuthor.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, n], i) => `<li><span class="n">${i + 1}</span><a class="name" href="index.html?q=${encodeURIComponent(name)}">${esc(name)}</a><span class="cnt">${n}</span></li>`)
      .join('');
  }

  const gbCount = $('#guestCount');
  if (gbCount && PAGE === 'guestbook') gbCount.textContent = loadGuestbook().length;
}

/* ---------- Голосование ---------- */
function vote(id, dir) {
  const cur = state.votes[id] || 0;
  if (cur === dir) delete state.votes[id];
  else state.votes[id] = dir;
  save();
  if (PAGE === 'feed') renderFeed();
  else if (PAGE === 'daily') {
    renderDailyMore();
    renderStats();
  }
  if (state.dailyId === id) renderDaily();
}

/* ---------- Копирование ---------- */
async function copyQuote(q) {
  if (!q) return;
  const text = `«${q.text}»\n— ${q.author}${q.source ? ', ' + q.source : ''}`;
  try {
    await navigator.clipboard.writeText(text);
    toast('Цитата скопирована в буфер');
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    toast('Цитата скопирована в буфер');
  }
}

/* ---------- Скачивание .txt ---------- */
function downloadText(q) {
  if (!q) return;
  const text = `«${q.text}»\n— ${q.author}${q.source ? ', ' + q.source : ''}\n\nЦитатник · ${fmtDate(q.date)} · #${q.tags.join(' #')}\n`;
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `citata-${q.id}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  toast('Текст сохранён в .txt');
}

/* ---------- Экспорт в PNG ---------- */
function wrapLines(ctx, text, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

async function exportImage(q) {
  if (!q) return;
  try { await document.fonts.ready; } catch { /* ignore */ }

  const S = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  ctx.textAlign = 'left';

  // рабочий стол: светло-серая пиксельная клетка
  for (let y = 0; y < S; y += 8) {
    for (let x = 0; x < S; x += 8) {
      ctx.fillStyle = ((x + y) / 8) % 2 ? '#c4ccbc' : '#b9c1b1';
      ctx.fillRect(x, y, 8, 8);
    }
  }

  // окно
  ctx.fillStyle = 'rgba(0, 0, 0, .35)';
  ctx.fillRect(78, 70, 960, 980);
  ctx.fillStyle = '#c0c0c0';
  ctx.fillRect(60, 50, 960, 980);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(60, 50, 960, 4);
  ctx.fillRect(60, 50, 4, 980);
  ctx.fillStyle = '#404040';
  ctx.fillRect(60, 1026, 960, 4);
  ctx.fillRect(1016, 50, 4, 980);

  // заголовок окна
  const grad = ctx.createLinearGradient(64, 54, 1016, 54);
  grad.addColorStop(0, '#000080');
  grad.addColorStop(1, '#1084d0');
  ctx.fillStyle = grad;
  ctx.fillRect(64, 54, 952, 40);
  ctx.fillStyle = '#7fb24a';
  ctx.fillRect(72, 62, 22, 22);
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 1;
  ctx.strokeRect(72.5, 62.5, 21, 21);
  ctx.fillStyle = '#000000';
  ctx.font = '700 16px Handjet, Tahoma, sans-serif';
  ctx.fillText('“', 79, 80);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 20px Tahoma, Verdana, sans-serif';
  ctx.fillText('CITATNIK.EXE — ЦИТАТА ДНЯ', 106, 81);

  [990, 962, 934].forEach((bx) => {
    ctx.fillStyle = '#c0c0c0';
    ctx.fillRect(bx, 62, 22, 24);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx, 62, 22, 2);
    ctx.fillRect(bx, 62, 2, 24);
    ctx.fillStyle = '#404040';
    ctx.fillRect(bx, 84, 22, 2);
    ctx.fillRect(bx + 20, 62, 2, 24);
  });

  // меню
  ctx.fillStyle = '#c0c0c0';
  ctx.fillRect(64, 96, 952, 26);
  ctx.fillStyle = '#808080';
  ctx.fillRect(64, 121, 952, 1);
  ctx.fillStyle = '#000000';
  ctx.font = '14px Tahoma, Verdana, sans-serif';
  ['Файл', 'Правка', 'Вид', 'Избранное', 'Сервис', 'Справка'].forEach((item, i) => {
    ctx.fillText(item, 78 + i * 118, 115);
  });

  // клиентская область
  ctx.fillStyle = '#fffff0';
  ctx.fillRect(68, 126, 944, 820);
  ctx.fillStyle = '#808080';
  ctx.fillRect(68, 126, 944, 2);
  ctx.fillRect(68, 126, 2, 820);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(68, 944, 944, 2);
  ctx.fillRect(1010, 126, 2, 820);

  // верхняя строка клиента
  ctx.fillStyle = '#e8e8e8';
  ctx.fillRect(70, 128, 940, 34);
  ctx.fillStyle = '#000080';
  ctx.font = '700 14px "Courier New", monospace';
  ctx.fillText('C:\\CITATNIK\\QUOTE.DAT', 84, 150);
  ctx.fillStyle = '#404040';
  ctx.font = '13px Tahoma, Verdana, sans-serif';
  const dateStr = new Date().toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
  ctx.fillText(dateStr, 916, 150);

  // декоративная кавычка
  ctx.fillStyle = 'rgba(0, 128, 0, .10)';
  ctx.font = '700 220px Georgia, serif';
  ctx.fillText('“', 850, 390);

  // цитата
  const maxWidth = 800;
  let fontSize = 56;
  let lines = [];
  const ratio = 1.34;
  while (fontSize >= 24) {
    ctx.font = `400 ${fontSize}px Georgia, "Times New Roman", serif`;
    lines = wrapLines(ctx, '«' + q.text + '»', maxWidth);
    if (lines.length * fontSize * ratio <= 390) break;
    fontSize -= 2;
  }
  const lh = fontSize * ratio;
  const startY = Math.max(228, 470 - (lines.length * lh) / 2);
  ctx.fillStyle = '#111111';
  ctx.font = `400 ${fontSize}px Georgia, "Times New Roman", serif`;
  lines.forEach((line, i) => ctx.fillText(line, 100, startY + i * lh));

  // автор
  const authorY = Math.min(startY + lines.length * lh + 56, 760);
  let avatarImg = null;
  try {
    avatarImg = new Image();
    avatarImg.src = pixelAvatar(q.author);
    await avatarImg.decode();
  } catch { avatarImg = null; }

  if (avatarImg) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(96, authorY - 54, 64, 64);
    ctx.strokeStyle = '#808080';
    ctx.lineWidth = 2;
    ctx.strokeRect(97, authorY - 53, 62, 62);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(avatarImg, 100, authorY - 50, 56, 56);
  }

  const authorX = avatarImg ? 176 : 100;
  ctx.fillStyle = '#008000';
  ctx.fillRect(authorX, authorY - 32, 90, 3);
  ctx.fillStyle = '#000080';
  ctx.font = '700 28px Tahoma, Verdana, sans-serif';
  ctx.fillText('— ' + q.author, authorX, authorY + 10);
  if (q.source) {
    ctx.fillStyle = '#404040';
    ctx.font = 'italic 19px Georgia, serif';
    ctx.fillText(q.source, authorX, authorY + 42);
  }

  ctx.fillStyle = '#b8860b';
  ctx.font = '22px Tahoma, Verdana, sans-serif';
  ctx.fillText('★★★★★', authorX, authorY + 82);

  // теги
  ctx.fillStyle = '#000080';
  ctx.font = '15px Tahoma, Verdana, sans-serif';
  ctx.fillText(q.tags.map((t) => '#' + t).join('   '), 100, Math.min(authorY + 124, 862));

  // нижняя подпись
  ctx.fillStyle = '#606060';
  ctx.font = '13px "Courier New", monospace';
  ctx.fillText('Ц И Т А Т Н И К · архив мыслей · 2003—2026', 100, 918);
  ctx.textAlign = 'right';
  ctx.fillText('PNG 1080×1080', 980, 918);
  ctx.textAlign = 'left';

  // статус-бар
  ctx.fillStyle = '#c0c0c0';
  ctx.fillRect(64, 952, 952, 30);
  ctx.fillStyle = '#808080';
  ctx.fillRect(64, 952, 952, 2);
  const cells = [
    [66, 300, 'Готово'],
    [370, 300, 'Цитатник 2.0'],
    [674, 338, dateStr],
  ];
  cells.forEach(([x, w, text]) => {
    ctx.fillStyle = '#c0c0c0';
    ctx.fillRect(x, 956, w, 23);
    ctx.fillStyle = '#808080';
    ctx.fillRect(x, 956, w, 1);
    ctx.fillRect(x, 956, 1, 23);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, 978, w, 1);
    ctx.fillRect(x + w - 1, 956, 1, 23);
    ctx.fillStyle = '#000000';
    ctx.font = '12px Tahoma, Verdana, sans-serif';
    ctx.fillText(text, x + 8, 973);
  });

  try { window.__lastExport = canvas.toDataURL('image/png'); } catch { /* ignore */ }

  const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
  if (!blob) return toast('Не удалось создать картинку');
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `citata-${q.id}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  toast('Картинка сохранена');
}

/* ---------- Модалка ---------- */
function initDialog() {
  const dlg = $('#addDialog');
  const form = $('#addForm');
  if (!dlg || !form) return;
  const open = () => {
    dlg.showModal();
    setTimeout(() => form.elements.text?.focus(), 40);
  };

  const addBtn = $('#addBtn');
  if (addBtn) addBtn.addEventListener('click', open);
  const addBtn2 = $('#addBtn2');
  if (addBtn2) addBtn2.addEventListener('click', open);
  $$('[data-open-add]').forEach((btn) => btn.addEventListener('click', open));
  $('#closeDialog')?.addEventListener('click', () => dlg.close());
  $('#cancelDialog')?.addEventListener('click', () => dlg.close());

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const text = String(fd.get('text') || '').trim();
    const author = String(fd.get('author') || '').trim();
    if (!text || !author) return;

    const tags = String(fd.get('tags') || '')
      .split(',')
      .map((t) => t.trim().toLowerCase().replace(/^#/, ''))
      .filter(Boolean)
      .slice(0, 5);

    const q = {
      id: 'u' + Date.now().toString(36),
      text,
      author,
      source: String(fd.get('source') || '').trim(),
      tags: tags.length ? tags : ['без-тега'],
      date: todayISO(),
      rating: 0,
      own: true,
    };

    state.quotes.unshift(q);
    state.votes[q.id] = 1;
    save();
    form.reset();
    dlg.close();
    state.dailyId = q.id;
    renderDaily();

    if (PAGE === 'feed') {
      state.query = '';
      state.tag = null;
      state.sort = 'new';
      state.randomOrder = null;
      state.page = 1;
      const search = $('#search');
      const sort = $('#sort');
      if (search) search.value = '';
      if (sort) sort.value = 'new';
      state.dailyId = null;
      pickDaily();
      renderFeed();
      syncUrl();
      toast('Цитата опубликована');
      $('#feed .post')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      toast('Цитата опубликована');
      setTimeout(() => { location.href = 'index.html'; }, 500);
    }
  });
}

/* ---------- События ленты ---------- */
function handleQuoteClick(e, container) {
  const card = e.target.closest('.post');
  if (!card) return;
  const q = byId(card.dataset.id);
  if (!q) return;

  const voteBtn = e.target.closest('[data-vote]');
  if (voteBtn) return vote(q.id, Number(voteBtn.dataset.vote));

  const tagBtn = e.target.closest('.tag');
  if (tagBtn) {
    const val = tagBtn.dataset.tag;
    if (PAGE === 'feed') {
      state.tag = state.tag === val ? null : val;
      state.page = 1;
      renderFeed();
      syncUrl();
      scrollToFeed();
    } else {
      location.href = `index.html?tag=${encodeURIComponent(val)}`;
    }
    return;
  }

  const act = e.target.closest('[data-act]');
  if (act) {
    if (act.dataset.act === 'copy') copyQuote(q);
    if (act.dataset.act === 'txt') downloadText(q);
    if (act.dataset.act === 'image') exportImage(q);
    if (act.dataset.act === 'report') toast('Жалоба отправлена модератору :-)');
  }
}

function scrollToFeed() {
  const feed = $('#feed');
  const top = feed ? feed.getBoundingClientRect().top + window.scrollY - 90 : 0;
  window.scrollTo({ top, behavior: 'smooth' });
}

function syncUrl() {
  if (PAGE !== 'feed') return;
  const params = new URLSearchParams();
  if (state.query) params.set('q', state.query);
  if (state.tag) params.set('tag', state.tag);
  if (state.sort !== 'new') params.set('sort', state.sort);
  if (state.page > 1) params.set('page', String(state.page));
  const qs = params.toString();
  const hash = location.hash && location.hash !== '#feed' ? location.hash : '';
  history.replaceState(null, '', 'index.html' + (qs ? '?' + qs : '') + hash);
}

function readUrlState() {
  if (PAGE !== 'feed') return;
  const params = new URLSearchParams(location.search);
  const q = params.get('q');
  const tag = params.get('tag');
  const sort = params.get('sort');
  const page = Number(params.get('page') || 1);
  if (q) state.query = q;
  if (tag) state.tag = tag;
  if (sort && ['new', 'top', 'old', 'random'].includes(sort)) state.sort = sort;
  if (Number.isFinite(page) && page > 0) state.page = page;

  const search = $('#search');
  if (search) search.value = state.query;
  const sortEl = $('#sort');
  if (sortEl) sortEl.value = state.sort;
}

function initFeedPage() {
  readUrlState();
  state.sort = $('#sort')?.value || state.sort;

  $('#search')?.addEventListener('input', (e) => {
    state.query = e.target.value;
    state.page = 1;
    renderFeed();
    syncUrl();
  });

  $('#sort')?.addEventListener('change', (e) => {
    state.sort = e.target.value;
    state.randomOrder = null;
    state.page = 1;
    renderFeed();
    syncUrl();
  });

  const onTagPick = (val) => {
    state.tag = state.tag === val ? null : val;
    state.page = 1;
    renderFeed();
    syncUrl();
  };

  $('#chips')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-chip]');
    if (!btn) return;
    const val = btn.dataset.chip;
    onTagPick(val === 'all' ? (state.tag || '') : val);
    if (val === 'all') { state.tag = null; state.page = 1; renderFeed(); syncUrl(); }
  });

  $('#tagCloud')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-chip]');
    if (!btn) return;
    onTagPick(btn.dataset.chip);
    scrollToFeed();
  });

  $('#feed')?.addEventListener('click', (e) => handleQuoteClick(e, $('#feed')));

  $('#resetBtn')?.addEventListener('click', () => {
    state.query = '';
    state.tag = null;
    state.sort = 'new';
    state.randomOrder = null;
    state.page = 1;
    const search = $('#search');
    const sort = $('#sort');
    if (search) search.value = '';
    if (sort) sort.value = 'new';
    renderFeed();
    syncUrl();
  });

  $('#pages')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-page]');
    if (!btn || btn.disabled) return;
    const page = Number(btn.dataset.page);
    if (!page) return;
    state.page = page;
    renderFeed();
    syncUrl();
    scrollToFeed();
  });

  $('#dailyShuffle')?.addEventListener('click', () => pickDaily(true));
  $('#dailyCopy')?.addEventListener('click', () => copyQuote(byId(state.dailyId)));
  $('#dailyTxt')?.addEventListener('click', () => downloadText(byId(state.dailyId)));
  $('#dailyImage')?.addEventListener('click', () => exportImage(byId(state.dailyId)));

  state.sort = $('#sort')?.value || state.sort;
  pickDaily();
  renderFeed();
}

/* ---------- Страница «Цитата дня» ---------- */
function initDailyPage() {
  pickDaily();
  renderStats();

  $('#dailyShuffle')?.addEventListener('click', () => {
    pickDaily(true);
    renderDailyMore();
  });
  $('#dailyCopy')?.addEventListener('click', () => copyQuote(byId(state.dailyId)));
  $('#dailyTxt')?.addEventListener('click', () => downloadText(byId(state.dailyId)));
  $('#dailyImage')?.addEventListener('click', () => exportImage(byId(state.dailyId)));
  $('#tagCloud')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-chip]');
    if (btn) location.href = `index.html?tag=${encodeURIComponent(btn.dataset.chip)}`;
  });

  renderDailyMore();
}

function renderDailyMore() {
  const host = $('#dailyMore');
  if (!host) return;
  const pool = state.quotes.filter((q) => q.id !== state.dailyId);
  const picks = [];
  const used = new Set();
  while (picks.length < Math.min(4, pool.length)) {
    const q = pool[Math.floor(Math.random() * pool.length)];
    if (!used.has(q.id)) { used.add(q.id); picks.push(q); }
  }
  host.innerHTML = picks.map((q) => `
    <article class="mini" data-id="${esc(q.id)}">
      <p class="mini__text">«${esc(q.text)}»</p>
      <p class="mini__meta">— ${esc(q.author)}</p>
      <div class="mini__actions">
        <button class="act" type="button" data-act="copy">цитировать</button>
        <button class="act" type="button" data-act="txt">.txt</button>
        <button class="act" type="button" data-act="image">png</button>
      </div>
    </article>`).join('');

  host.onclick = (e) => {
    const card = e.target.closest('.mini');
    if (!card) return;
    const q = byId(card.dataset.id);
    const act = e.target.closest('[data-act]');
    if (!q || !act) return;
    if (act.dataset.act === 'copy') copyQuote(q);
    if (act.dataset.act === 'txt') downloadText(q);
    if (act.dataset.act === 'image') exportImage(q);
  };
}

/* ---------- Страница «Теги» ---------- */
function renderTagCards(filter = '') {
  const host = $('#tagCards');
  if (!host) return;
  const f = filter.trim().toLowerCase();
  const counts = new Map();
  const samples = new Map();
  state.quotes.forEach((q) => {
    q.tags.forEach((t) => {
      counts.set(t, (counts.get(t) || 0) + 1);
      if (!samples.has(t)) samples.set(t, []);
      if (samples.get(t).length < 2) samples.get(t).push(q);
    });
  });

  const tags = [...counts.entries()]
    .filter(([t]) => !f || t.includes(f))
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ru'));

  const countEl = $('#tagsCount');
  if (countEl) countEl.textContent = `${tags.length} ${plural(tags.length, ['тег', 'тега', 'тегов'])}`;

  if (!tags.length) {
    host.innerHTML = '<p class="side-note">Теги не найдены. Попробуйте другой запрос.</p>';
    return;
  }

  host.innerHTML = tags.map(([tag, n]) => {
    const list = samples.get(tag) || [];
    return `
      <a class="tag-card" href="index.html?tag=${encodeURIComponent(tag)}">
        <span class="tag-card__head"><b>#${esc(tag)}</b><span>${n} ${plural(n, ['цитата', 'цитаты', 'цитат'])}</span></span>
        <span class="tag-card__samples">
          ${list.map((q) => `<span class="tag-card__quote">«${esc(q.text)}»</span>`).join('')}
        </span>
        <span class="tag-card__go">открыть в ленте →</span>
      </a>`;
  }).join('');
}

function initTagsPage() {
  renderStats();
  renderTagCards();
  $('#tagSearch')?.addEventListener('input', (e) => renderTagCards(e.target.value));
  $('#tagCloud')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-chip]');
    if (btn) location.href = `index.html?tag=${encodeURIComponent(btn.dataset.chip)}`;
  });
}

/* ---------- Гостевая ---------- */
function loadGuestbook() {
  const seeds = [
    { id: 'g1', name: 'karla', text: 'Захожу каждое утро за цитатой дня. Спасибо :-)', date: '2026-12-16', own: false },
    { id: 'g2', name: 'dmitry', text: 'Экспорт в PNG — топ. Уже поставил на стену.', date: '2026-12-12', own: false },
    { id: 'g3', name: 'marina', text: 'Наконец-то архив, в котором можно найти мысль по настроению. Теги — огонь.', date: '2026-12-09', own: false },
    { id: 'g4', name: 'kirill', text: 'Сижу на сайте уже час, вместо того чтобы делать лабораторную. Цитаты виноваты.', date: '2026-12-04', own: false },
    { id: 'g5', name: 'anna', text: 'Форумная атмосфера — как в старых добрых темах. Спасибо за ретро!', date: '2026-11-28', own: false },
    { id: 'g6', name: 'pavel', text: 'Добавил свою первую цитату. Приятно, что всё сохраняется.', date: '2026-11-21', own: false },
    { id: 'g7', name: 'lera', text: 'Кнопка «другая» в цитате дня — лучшая. Можно нажимать бесконечно.', date: '2026-11-15', own: false },
  ];
  const seedIds = new Set(seeds.map((x) => x.id));
  let list = readJSON(GUEST_KEY, null);

  if (!Array.isArray(list)) {
    writeJSON(GUEST_KEY, seeds);
    return seeds;
  }

  const hasOwn = list.some((x) => x.own || !seedIds.has(x.id));
  if (!hasOwn) {
    // Старый локальный набор из двух записей заменяем расширенным.
    writeJSON(GUEST_KEY, seeds);
    return seeds;
  }

  const have = new Set(list.map((x) => x.id));
  const missing = seeds.filter((x) => !have.has(x.id));
  if (missing.length) {
    list = [...list, ...missing];
    writeJSON(GUEST_KEY, list);
  }
  return list;
}

function saveGuestbook(list) {
  writeJSON(GUEST_KEY, list);
}

function renderGuestbook() {
  const host = $('#guestList');
  if (!host) return;
  const list = loadGuestbook();
  const countEl = $('#guestCount');
  if (countEl) countEl.textContent = list.length;

  if (!list.length) {
    host.innerHTML = '<p class="gb-empty">Пока никто не оставил запись. Будьте первым :-)</p>';
    return;
  }

  const user = getUser();
  host.innerHTML = list.map((item) => `
    <article class="gb-item">
      <div class="gb-item__head">
        <span class="gb-item__user"><b>${esc(item.name)}</b> <time>${fmtDate(item.date)}</time></span>
        ${user && item.own && item.name.toLowerCase() === user.name.toLowerCase()
          ? `<button class="gb-item__del" type="button" data-del="${esc(item.id)}" aria-label="Удалить запись">удалить</button>`
          : ''}
      </div>
      <p class="gb-item__text">${esc(item.text)}</p>
    </article>`).join('');
}

function initGuestbookPage() {
  renderStats();
  renderGuestbook();

  const form = $('#guestForm');
  const user = getUser();
  const nameInput = form?.elements.name;
  if (nameInput) {
    if (user) {
      nameInput.value = user.name;
      nameInput.readOnly = true;
    }
  }

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const name = String(fd.get('name') || '').trim();
    const text = String(fd.get('text') || '').trim();
    if (!name || !text) {
      toast('Заполните имя и сообщение');
      return;
    }
    const list = loadGuestbook();
    list.unshift({
      id: 'g' + Date.now().toString(36),
      name: name.slice(0, 40),
      text: text.slice(0, 500),
      date: todayISO(),
      own: true,
    });
    saveGuestbook(list);
    form.reset();
    if (user) {
      form.elements.name.value = user.name;
      form.elements.name.readOnly = true;
    }
    renderGuestbook();
    toast('Запись добавлена в гостевую');
  });

  $('#guestList')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-del]');
    if (!btn) return;
    const list = loadGuestbook().filter((x) => x.id !== btn.dataset.del);
    saveGuestbook(list);
    renderGuestbook();
    toast('Запись удалена');
  });

  $('#tagCloud')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-chip]');
    if (btn) location.href = `index.html?tag=${encodeURIComponent(btn.dataset.chip)}`;
  });
}

/* ---------- Вход / профиль ---------- */
function initLoginPage() {
  renderStats();
  renderAuth();

  $('#authForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get('name') || '').trim();
    if (name.length < 2) {
      toast('Имя должно быть длиннее одного символа');
      return;
    }
    setUser({ name: name.slice(0, 40), since: todayISO() });
    renderAuth();
    toast('Профиль сохранён');
    setTimeout(() => { location.href = 'index.html'; }, 700);
  });

  $('#authLogout')?.addEventListener('click', () => {
    setUser(null);
    renderAuth();
    toast('Вы вышли из профиля');
  });

  $('#tagCloud')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-chip]');
    if (btn) location.href = `index.html?tag=${encodeURIComponent(btn.dataset.chip)}`;
  });
}

function renderAuth() {
  const user = getUser();
  const guestBox = $('#authGuest');
  const userBox = $('#authUser');
  if (guestBox) guestBox.hidden = !!user;
  if (userBox) userBox.hidden = !user;
  if (!user) return;

  if ($('#authName')) $('#authName').textContent = user.name;
  if ($('#authInitial')) $('#authInitial').textContent = user.name.trim().charAt(0).toUpperCase() || 'Г';
  if ($('#authSince')) $('#authSince').textContent = user.since ? fmtDate(user.since) : '—';
  if ($('#authQuotes')) $('#authQuotes').textContent = state.quotes.filter((q) => q.own).length;
  if ($('#authVotes')) $('#authVotes').textContent = Object.values(state.votes).filter(Boolean).length;
  syncUserUI();
}

/* ---------- О проекте ---------- */
function initAboutPage() {
  renderStats();
  if ($('#aboutQuotes')) $('#aboutQuotes').textContent = state.quotes.length;
  if ($('#aboutAuthors')) $('#aboutAuthors').textContent = new Set(state.quotes.map((q) => q.author)).size;
  if ($('#aboutLikes')) $('#aboutLikes').textContent = state.quotes.reduce((s, q) => s + Math.max(0, ratingOf(q)), 0);
  $('#tagCloud')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-chip]');
    if (btn) location.href = `index.html?tag=${encodeURIComponent(btn.dataset.chip)}`;
  });
}

/* ---------- Счётчик ---------- */
function initCounter() {
  const el = $('#counter');
  if (!el) return;
  let n = 1252;
  try { n = Number(localStorage.getItem('citatnik.hits') || 1252); } catch { n = 1252; }
  n += 1;
  try { localStorage.setItem('citatnik.hits', String(n)); } catch { /* ignore */ }
  const str = String(n).padStart(6, '0');
  el.innerHTML = str.split('').map((d) => `<span class="d">${d}</span>`).join('');
  el.setAttribute('aria-label', 'Счётчик посещений: ' + str);
}

/* ---------- Старт ---------- */
load();

if (PAGE === 'feed') initFeedPage();
else if (PAGE === 'daily') initDailyPage();
else if (PAGE === 'tags') initTagsPage();
else if (PAGE === 'guestbook') initGuestbookPage();
else if (PAGE === 'login') initLoginPage();
else if (PAGE === 'about') initAboutPage();

initDialog();
initCounter();
syncUserUI();

document.addEventListener('keydown', (e) => {
  const tag = document.activeElement?.tagName;
  if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && PAGE === 'feed') {
    e.preventDefault();
    $('#search')?.focus();
  }
  if (e.key === 'Escape' && document.activeElement === $('#search') && $('#search')?.value) {
    state.query = '';
    state.page = 1;
    $('#search').value = '';
    renderFeed();
    syncUrl();
  }
});

if (location.hash === '#new') $('#addBtn')?.click();
