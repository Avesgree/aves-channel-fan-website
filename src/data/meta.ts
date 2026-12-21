import avatar from "../assets/aves.jpg";
import type { CatId } from "./videos";

export const CHANNEL = {
  name: "Aves",
  handle: "@Aves_gree",
  owner: "Кирилл",
  avatar,
  url: "https://www.youtube.com/@Aves_gree",
  subs: 3030,
  views: 526706,
  videos: 797,
  since: "2023-01-14",
  goals: [
    { n: 1000, done: true },
    { n: 1500, done: true },
    { n: 2000, done: true },
    { n: 5000, done: false },
    { n: 10000, done: false },
    { n: 20000, done: false },
  ],
};

export const LINKS = [
  { label: "YouTube · Aves", hint: "основной канал", href: "https://www.youtube.com/@Aves_gree", tone: "primary" as const },
  { label: "AvesWithFriends", hint: "второй канал (реал лайф)", href: "https://www.youtube.com/@AvesWithFriends", tone: "ghost" as const },
  { label: "Telegram", hint: "новости и вопросы", href: "https://t.me/+0qBf30LwIYVmNjhi", tone: "ghost" as const },
  { label: "Discord", hint: "конкурсы почти каждый день", href: "https://discord.gg/veFrZrz5hR", tone: "ghost" as const },
  { label: "Boosty", hint: "поддержать автора", href: "https://boosty.to/aves_gree", tone: "ghost" as const },
  { label: "DonationAlerts", hint: "донат на стримах", href: "https://www.donationalerts.com/r/aves_gree", tone: "ghost" as const },
];

export const MAPS_EMAIL = "kartadlaavesa@gmail.com";

/* ───────────── Rubrics ───────────── */
export type IconKey =
  | "clapperboard"
  | "door"
  | "users"
  | "shapes"
  | "crosshair"
  | "ghost"
  | "sparkles"
  | "pickaxe"
  | "radio"
  | "handshake"
  | "zap"
  | "flask";

export interface Rubric {
  id: CatId;
  name: string;
  blurb: string;
  icon: IconKey;
  grad: string; // tailwind gradient
  size: "lg" | "md" | "sm";
}

export const RUBRICS: Rubric[] = [
  {
    id: "among",
    name: "Among Us в Майнкрафте",
    blurb:
      "Золотая жила канала. Рубрика «Новая роль…»: Авес сам придумывает роли, режимы и карты для Among Us прямо в Minecraft — от Дока и Шерифа до Блок-оборотня.",
    icon: "users",
    grad: "from-lime-300 to-emerald-500",
    size: "lg",
  },
  {
    id: "schoolboy",
    name: "Schoolboy Runaway",
    blurb: "Главный долгострой: побеги от злых родителей, нянек, учителей и… собственного сценария.",
    icon: "door",
    grad: "from-emerald-300 to-teal-600",
    size: "md",
  },
  {
    id: "series",
    name: "Сериалы и кино",
    blurb: "«Эксперимент», «Среди нас», «Хардкор», короткометражки и проекты с настоящим сюжетом.",
    icon: "clapperboard",
    grad: "from-green-300 to-green-600",
    size: "md",
  },
  {
    id: "squid",
    name: "Игра в кальмара",
    blurb: "Минигры на выживание: надзиратели, таблетки, предательства и «Красный свет».",
    icon: "shapes",
    grad: "from-rose-300 to-red-500",
    size: "sm",
  },
  {
    id: "cs2",
    name: "CS:2 в Майнкрафте",
    blurb: "Dust 2, Inferno, Mirage и Train — прямо в кубах.",
    icon: "crosshair",
    grad: "from-amber-200 to-orange-500",
    size: "sm",
  },
  {
    id: "games",
    name: "Хорроры и другие игры",
    blurb: "Phasmophobia, SCP-3008, Content Warning, PEAK, Cleaner Company, Roblox и всё остальное.",
    icon: "ghost",
    grad: "from-teal-200 to-cyan-600",
    size: "md",
  },
  {
    id: "but",
    name: "Майнкрафт НО…",
    blurb: "Фирменные челленджи: «но я могу есть мобов», «но я стал Человеком-пауком», «но структуры каждую минуту».",
    icon: "sparkles",
    grad: "from-yellow-200 to-lime-500",
    size: "md",
  },
  {
    id: "streams",
    name: "Стримы и ивенты",
    blurb: "«Внезапные ивенты», Спидраннер против охотников, Бедроковая тюрьма и ивенты от друзей.",
    icon: "radio",
    grad: "from-fuchsia-300 to-violet-500",
    size: "md",
  },
  {
    id: "shorts",
    name: "Шортсы и анимации",
    blurb: "Мемы, майнкрафт-анимации, тренды. Здесь живёт самое просматриваемое видео канала.",
    icon: "zap",
    grad: "from-cyan-200 to-emerald-500",
    size: "md",
  },
  {
    id: "friends",
    name: "Друзья и коллабы",
    blurb: "Вопрос-ответ, «Игры Авеса», приватные сервера и коллаборации.",
    icon: "handshake",
    grad: "from-orange-200 to-rose-400",
    size: "sm",
  },
  {
    id: "mc",
    name: "Выживание и эксперименты",
    blurb: "Выживания, СССР в Майнкрафте, Terraria-вылазки и разные одиночные ролики.",
    icon: "pickaxe",
    grad: "from-stone-200 to-emerald-600",
    size: "sm",
  },
  {
    id: "retro",
    name: "Portal и Half-Life",
    blurb: "С чего всё началось: тестовые камеры Portal 2, Half-Life 2, Entropy Zero и Garry's Mod.",
    icon: "flask",
    grad: "from-sky-200 to-blue-500",
    size: "sm",
  },
];

export const RUBRIC_BY_ID = Object.fromEntries(RUBRICS.map((r) => [r.id, r])) as Record<CatId, Rubric>;

/* ───────────── Series ───────────── */
export type SeriesStatus = "ongoing" | "cliff" | "frozen" | "finished";

export const STATUS_LABEL: Record<SeriesStatus, { label: string; cls: string; dot: string }> = {
  ongoing: { label: "Идёт сейчас", cls: "bg-emerald-400/15 text-emerald-300 border-emerald-300/30", dot: "bg-emerald-400" },
  cliff: { label: "Ждём продолжения", cls: "bg-amber-300/15 text-amber-200 border-amber-200/30", dot: "bg-amber-300" },
  frozen: { label: "На паузе", cls: "bg-sky-300/15 text-sky-200 border-sky-200/30", dot: "bg-sky-300" },
  finished: { label: "Завершён", cls: "bg-white/10 text-white/70 border-white/15", dot: "bg-white/60" },
};

export interface SeriesMeta {
  id: string;
  title: string;
  kicker: string;
  status: SeriesStatus;
  blurb: string;
  grad: string;
  icon: IconKey;
  caseId?: string; // theory dossier
  /** which series ids (from the data set) belong to this card */
  ids: string[];
}

export const SERIES: SeriesMeta[] = [
  {
    id: "experiment",
    title: "Эксперимент",
    kicker: "Первый сюжетный сезон выживания",
    status: "ongoing",
    blurb:
      "Так Авес сам называет этот проект в описании. Экспедиции, новая раса, странный сигнал, скалковый город и загадочный Мистер К. Новая серия — раз в 2–4 недели.",
    grad: "from-emerald-300 via-green-400 to-teal-600",
    icon: "flask",
    caseId: "experiment",
    ids: ["experiment"],
  },
  {
    id: "schoolboy",
    title: "Schoolboy Runaway",
    kicker: "Хоррор-побег · 43 серии",
    status: "ongoing",
    blurb:
      "Школьник убегает от злых родителей, нянек, учителей и соседа — а потом проваливается в метро, больницы и другие вселенные. Самый длинный сериал канала.",
    grad: "from-lime-300 via-emerald-400 to-green-600",
    icon: "door",
    caseId: "schoolboy",
    ids: ["schoolboy"],
  },
  {
    id: "sredi",
    title: "Среди нас",
    kicker: "Космо-детектив · 3 сезона",
    status: "cliff",
    blurb:
      "Сюжетный сериал по мотивам Among Us, снятый в Майнкрафте: незваные гости, пропавшие, корпорация «Эдлайн» и бегство с Полюса. Третий сезон закончился на «Мы наконец-то покинули Полюс».",
    grad: "from-cyan-300 via-teal-400 to-emerald-600",
    icon: "users",
    caseId: "sredi",
    ids: ["sredi1", "sredi2", "sredi3"],
  },
  {
    id: "hardcore",
    title: "Хардкор",
    kicker: "Выживание с одной жизнью",
    status: "ongoing",
    blurb:
      "Первый сезон (2024): моды, нубы, Нижний мир и капсула возрождения. Второй сезон стартовал 19 сентября 2026 — пока вышла одна серия.",
    grad: "from-red-300 via-rose-400 to-red-600",
    icon: "pickaxe",
    caseId: "hardcore",
    ids: ["hardcore1", "hardcore2"],
  },
  {
    id: "portal",
    title: "Portal: Revolution",
    kicker: "Короткометражка · часть 1",
    status: "cliff",
    blurb:
      "«Не судите строго, это мой первый фильм». 27 минут революции в тестовых камерах — и ни одной второй части. Пока.",
    grad: "from-sky-300 via-blue-400 to-indigo-500",
    icon: "flask",
    caseId: "portal",
    ids: ["portal"],
  },
  {
    id: "monster",
    title: "Проклятье монстра",
    kicker: "Хоррор-цикл · 8 серий",
    status: "finished",
    blurb: "SCP-фонд, школа с призраком, психбольница, лагерь со Slasher и два захода в Monstrum.",
    grad: "from-teal-300 via-emerald-500 to-green-800",
    icon: "ghost",
    ids: ["monster"],
  },
  {
    id: "zombie",
    title: "Зомбоостров",
    kicker: "2 серии · лето 2024",
    status: "frozen",
    blurb: "«Странный остров» и «Ночной лагерь». Дальше — тишина. Или нет?",
    grad: "from-lime-200 via-green-400 to-emerald-700",
    icon: "ghost",
    caseId: "lost",
    ids: ["zombie"],
  },
  {
    id: "silence",
    title: "Один день до смерти: Долгое молчание",
    kicker: "Постапокалипсис · 3 серии",
    status: "frozen",
    blurb: "Торговый пункт Виктора, Лагерь Западных Оленей и Одинокая Башня. Дальше эфир замолчал.",
    grad: "from-stone-300 via-slate-400 to-emerald-700",
    icon: "radio",
    caseId: "lost",
    ids: ["silence"],
  },
  {
    id: "films",
    title: "Короткометражки и проекты",
    kicker: "Фильмы Авеса",
    status: "frozen",
    blurb: "«Ненормальные охранники», «Психушка», «Лаборатория Аномальных Тварей» и «Проект Грэмтар — 1 часть: Кто это».",
    grad: "from-violet-300 via-fuchsia-400 to-purple-600",
    icon: "clapperboard",
    caseId: "lost",
    ids: ["films"],
  },
  {
    id: "happyface",
    title: "Happy Face",
    kicker: "Мини-анимации · 14 эпизодов",
    status: "frozen",
    blurb: "Крошечные серии про улыбку, которая не всегда добрая. Есть версии для горизонтали и для шортсов.",
    grad: "from-yellow-200 via-amber-300 to-orange-500",
    icon: "sparkles",
    ids: ["happyface"],
  },
  {
    id: "phasmo",
    title: "Phasmophobia в Майнкрафте",
    kicker: "Охота на призраков · 14 серий",
    status: "frozen",
    blurb: "Друзья ловят привидений, теряют друг друга и устраивают предательства. Последний заход — в январе 2025.",
    grad: "from-indigo-300 via-violet-400 to-purple-700",
    icon: "ghost",
    ids: ["phasmo"],
  },
  {
    id: "hero",
    title: "Супергеройское выживание",
    kicker: "2023 · Человек-паук",
    status: "finished",
    blurb: "Сборка модов, радиоактивный паук и Веном с Железным человеком. Ранний и очень милый Авес.",
    grad: "from-red-200 via-orange-300 to-amber-500",
    icon: "zap",
    ids: ["hero"],
  },
  {
    id: "popal",
    title: "Майнкрафт НО я попал в…",
    kicker: "Вселенная ФНАФ и другие миры",
    status: "frozen",
    blurb: "Мир девушек, радиоактивный мир, три части вселенной ФНАФ и «Кошмар FNAF 4».",
    grad: "from-fuchsia-200 via-pink-400 to-rose-600",
    icon: "sparkles",
    ids: ["popal"],
  },
];

/* ───────────── Eras ───────────── */
export interface Era {
  id: string;
  name: string;
  from: string;
  to: string;
  blurb: string;
  mood: string;
}

export const ERAS: Era[] = [
  {
    id: "e1",
    name: "Эра Portal и Half-Life",
    from: "2023-01-01",
    to: "2023-06-26",
    mood: "🧪",
    blurb:
      "Канал создан 14 января 2023. Первое видео — «Моя тестовая камера в Portal 2». Дальше Half-Life 2, Entropy Zero, выживание на 1.19.2 и первая короткометражка «Portal: Revolution».",
  },
  {
    id: "e2",
    name: "Эра Скибиди и анимаций",
    from: "2023-06-27",
    to: "2023-12-31",
    mood: "🚽",
    blurb:
      "Скибиди-шорты, «Майнкрафт но я стал Скибиди туалетом», анимации, первый ФНАФ, Happy Face и «Лаборатория Аномальных Тварей».",
  },
  {
    id: "e3",
    name: "Among Us: золотая лихорадка",
    from: "2024-01-01",
    to: "2024-05-31",
    mood: "🔪",
    blurb:
      "С 29 января выходит «Новая роль…» почти каждый день. Параллельно стартуют сериал «Среди нас», Игра в кальмара и первый Хардкор. Рекордный март: 44 видео.",
  },
  {
    id: "e4",
    name: "Сериальный сезон",
    from: "2024-06-01",
    to: "2024-12-31",
    mood: "🎬",
    blurb:
      "CS:2 в кубах, Проклятье монстра, «Долгое молчание», Зомбоостров, SCP-3008 и — с 21 августа — Schoolboy Runaway. В декабре анонс 3 сезона «Среди нас».",
  },
  {
    id: "e5",
    name: "Стримы, охотники и затишье",
    from: "2025-01-01",
    to: "2025-12-31",
    mood: "📡",
    blurb:
      "Реже, но дольше: «Игры Авеса», 3 сезон «Среди нас», Спидраннер против охотников, «Внезапные ивенты», Cleaner Company и PEAK.",
  },
  {
    id: "e6",
    name: "Эксперимент и возвращения",
    from: "2026-01-01",
    to: "2026-12-31",
    mood: "🧬",
    blurb:
      "Запуск «Эксперимента», возвращение CS:2, Among Us и Игры в кальмара, Хардкор 2, ивенты Faz_Zy, хит-анимация «Cola and Potato Chips» и анонс сталкер-сервера.",
  },
];

/* ───────────── Crew ───────────── */
export interface CrewMember {
  id: string;
  name: string;
  role: string;
  note: string;
  match: RegExp;
  seed: number;
}

export const CREW: CrewMember[] = [
  {
    id: "diniar",
    name: "Диниар",
    role: "Лучший друг и подопытный",
    note: "Автор карт, жертва троллинга и именинник: «Майнкрафт но день рождения Диниара».",
    match: /ДИНИЯР|ДИНИАР/i,
    seed: 11,
  },
  {
    id: "pepe",
    name: "Пепе",
    role: "Напарник по психушкам",
    note: "Вместе с Авесом сбегает из психушки, портит Бедварс и «возвращает прайм».",
    match: /ПЕПЕ/i,
    seed: 23,
  },
  {
    id: "pantera",
    name: "Пантера",
    role: "Terraria и интервью",
    note: "С первых месяцев канала: Terraria, интервью и шорт AvesAndPantera.",
    match: /ПАНТЕР/i,
    seed: 37,
  },
  {
    id: "fazzy",
    name: "Faz_Zy",
    role: "Организатор ивентов",
    note: "«Империя просмотров», «Точка невозврата» и коллаба про глупых обезьян с бомбой.",
    match: /FAZ_?ZY/i,
    seed: 41,
  },
  {
    id: "fireman",
    name: "FIREMAN",
    role: "Коллаборации",
    note: "Дружный дуэт в «Глупые обезьяны разминируют бомбу» и «Смертельной рулетке».",
    match: /FIREMAN/i,
    seed: 53,
  },
  {
    id: "beatlewind",
    name: "Битлвинд",
    role: "Ивенты и голодные игры",
    note: "Автор «Ивента Битлвинда — Голодные игры» и гость коллабы со смертельной рулеткой.",
    match: /БИТЛВИНД|BEATLEWIND/i,
    seed: 61,
  },
  {
    id: "morgart",
    name: "Моргарт",
    role: "Внезапные ивенты",
    note: "«Внезапный ивент от Моргарта» — тот самый случай, когда Авес не готовился.",
    match: /МОРГАРТ/i,
    seed: 71,
  },
  {
    id: "coffeek",
    name: "Коффеек",
    role: "Расстроенный",
    note: "Герой рубрики «Майнкрафт но … расстроился» наряду с Авесом и Пантерой.",
    match: /КОФФЕЕК/i,
    seed: 83,
  },
  {
    id: "kiwi",
    name: "Киви и Лимон",
    role: "Пати-тусовка",
    note: "Те, кого не позвали… или позвали: «пати без Пепе, Киви и Лимона».",
    match: /КИВИ|ЛИМОН/i,
    seed: 97,
  },
  {
    id: "winter",
    name: "Винтер",
    role: "Разработчик игр",
    note: "Первый стрим Винтера и бета-версия его игры — на канале Авеса в июне 2023.",
    match: /ВИНТЕР/i,
    seed: 107,
  },
];
