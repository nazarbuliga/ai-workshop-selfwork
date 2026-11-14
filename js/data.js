/**
 * ===================================================================
 * ШІ-МАЙСТЕРНЯ (AI WORKSHOP) — БАЗА ДАНИХ ТА СТРУКТУРИ ДАНИХ
 * ===================================================================
 * Повний каталог із 24 перевірених інструментів штучного інтелекту,
 * офіційними векторними логотипами (SVG), актуальними тарифами,
 * специфікаціями та критеріями комбінованої фільтрації.
 */

// Словник типів результату
const RESULT_TYPES = {
  text: {
    id: 'text',
    label: 'Текст',
    icon: 'file-text',
    color: 'emerald',
    description: 'Копірайтинг, аналітика, статті, документація, переклад'
  },
  image: {
    id: 'image',
    label: 'Зображення',
    icon: 'image',
    color: 'indigo',
    description: 'Ілюстрації, концепт-арт, логотипи, фотореалізм, вектор'
  },
  video: {
    id: 'video',
    label: 'Відео',
    icon: 'video',
    color: 'rose',
    description: 'Генерація роликів, цифрові аватари, монтаж, анімація'
  },
  presentation: {
    id: 'presentation',
    label: 'Презентація',
    icon: 'presentation',
    color: 'amber',
    description: 'Слайди, пітч-деки, інтерактивні візуальні звіти'
  },
  code: {
    id: 'code',
    label: 'Код',
    icon: 'code-2',
    color: 'cyan',
    description: 'Програмування, верстка, архітектура, дебаг, автодоповнення'
  }
};

// Словник сфер застосування / завдань користувача
const TASKS = {
  learning: { id: 'learning', label: 'Дослідження та аналітика', icon: 'compass' },
  copywriting: { id: 'copywriting', label: 'Копірайтинг і тексти', icon: 'pen-tool' },
  design: { id: 'design', label: 'Дизайн та генерація артів', icon: 'palette' },
  video: { id: 'video', label: 'Створення та монтаж відео', icon: 'film' },
  programming: { id: 'programming', label: 'Програмування та розробка', icon: 'terminal' },
  presentation: { id: 'presentation', label: 'Створення презентацій', icon: 'layout' },
  analytics: { id: 'analytics', label: 'Аналітика та робота з даними', icon: 'bar-chart-3' }
};

// Словник типів безкоштовного тарифу
const FREE_TIER_TYPES = {
  all: { id: 'all', label: 'Усі тарифи' },
  free: { id: 'free', label: 'Повністю безкоштовні (100% Free)' },
  freemium: { id: 'freemium', label: 'Freemium / Безкоштовний тріал' },
  paid: { id: 'paid', label: 'Лише платні' }
};

// 24 реальні актуальні ШІ-сервіси з офіційними векторними логотипами
const INITIAL_AI_SERVICES = [
  // --- ТЕКСТ / УНІВЕРСАЛЬНІ ---
  {
    id: 'chatgpt',
    name: 'ChatGPT (OpenAI)',
    tagline: 'Найпопулярніший інтелектуальний ШІ-асистент у світі',
    description: 'Багатоцільова нейромережа для розв’язання аналітичних завдань, написання коду, глибокої обробки текстів та інтелектуального діалогу з підтримкою моделі GPT-4o.',
    resultTypes: ['text', 'code'],
    tasks: ['learning', 'copywriting', 'analytics', 'programming'],
    monthlyPrice: 20,
    priceLabel: '$20/міс (Pro)',
    hasFreeTier: true,
    freeTierType: 'freemium',
    freeTierDetails: 'Безкоштовно: доступ до GPT-4o mini без обмежень, базовий доступ до GPT-4o, аналіз документів та створення графіків.',
    rating: 4.9,
    popularity: 99,
    pros: ['Передова логіка та міркування', 'Підтримка мультимодальності (текст, фото, голос)', 'Величезна екосистема кастомних GPTs'],
    cons: ['Періодичні ліміти на швидкість запитів у пікові години', 'Розширені моделі серії o1 вимагають підписки'],
    samplePrompt: 'Склади детальний аналітичний звіт з порівнянням архітектур сучасних вебдодатків: переваги SPA, SSR та SSG з прикладами.',
    url: 'https://chatgpt.com',
    badgeColor: '#10A37F',
    iconSvg: `<svg viewBox="0 0 24 24" class="w-6 h-6" fill="currentColor"><path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zM8.307 12.833l-2.02-1.163a.08.08 0 0 1-.038-.057V6.03a4.499 4.499 0 0 1 7.375-3.453l-.142.08L8.703 5.415a.795.795 0 0 0-.396.681zm1.1-1.078l2.6-1.5 2.6 1.5v3l-2.6 1.5-2.6-1.5z"/></svg>`
  },
  {
    id: 'claude',
    name: 'Claude (Anthropic)',
    tagline: 'Еталон для копірайтингу, аналізу коду та складного мислення',
    description: 'ШІ нового покоління від Anthropic. Відомий неперевершеною якістю природного тексту, великим контекстним вікном (200k токенів) та інтерактивним середовищем Artifacts.',
    resultTypes: ['text', 'code'],
    tasks: ['copywriting', 'analytics', 'learning', 'programming'],
    monthlyPrice: 20,
    priceLabel: '$20/міс (Pro)',
    hasFreeTier: true,
    freeTierType: 'freemium',
    freeTierDetails: 'Безкоштовно: щоденні повідомлення до моделі Claude 3.5 Sonnet, інтерактивні артефакти та завантаження файлів.',
    rating: 4.9,
    popularity: 97,
    pros: ['Найприродніша та найбагатша українська мова', 'Інтерактивний перегляд коду та макетів в Artifacts', '200,000 токенів контексту'],
    cons: ['Суворіші динамічні ліміти на кількість запитів на годину', 'Немає вбудованої генерації зображень'],
    samplePrompt: 'Проаналізуй аналітичну статтю про сучасний стан веброзробки та виділи 5 ключових технологічних трендів для команди розробників.',
    url: 'https://claude.ai',
    badgeColor: '#D97706',
    iconSvg: `<svg viewBox="0 0 24 24" class="w-6 h-6" fill="currentColor"><path d="M4.5 19.5L12 4.5l7.5 15h-3.3l-1.6-3.4H9.4l-1.6 3.4H4.5zm6.1-5.8h2.8L12 10.8l-1.4 2.9z"/><circle cx="12" cy="2.5" r="1.5"/><circle cx="21" cy="8" r="1.5"/><circle cx="21" cy="16" r="1.5"/><circle cx="3" cy="8" r="1.5"/><circle cx="3" cy="16" r="1.5"/></svg>`
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    tagline: 'Мультимодальний ШІ від Google з живою індексацією інтернету',
    description: 'Потужна екосистема штучного інтелекту Google з гігантським контекстним вікном до 2 млн токенів, миттєвим пошуком та живою взаємодією з документами й даними.',
    resultTypes: ['text', 'code', 'image'],
    tasks: ['learning', 'copywriting', 'analytics'],
    monthlyPrice: 20,
    priceLabel: '$20/міс (Advanced)',
    hasFreeTier: true,
    freeTierType: 'freemium',
    freeTierDetails: 'Безкоштовно: доступ до моделі Gemini 1.5 Flash без жорстких обмежень, пряма інтеграція з екосистемою Google.',
    rating: 4.7,
    popularity: 94,
    pros: ['Контекстне вікно до 1-2 млн токенів (обробляє цілі книги/відео)', 'Прямий доступ до найактуальніших даних через Google Search', 'Зручна інтеграція з сервісами Google'],
    cons: ['Іноді надмірно обережні фільтри безпеки', 'Форматування коду може бути менш вичерпним ніж у Claude'],
    samplePrompt: 'Знайди найновіші тренди сучасного вебдизайну та інтерфейсів на 2026 рік і структуруй їх у порівняльну таблицю з посиланнями на джерела.',
    url: 'https://gemini.google.com',
    badgeColor: '#4285F4',
    iconSvg: `<svg viewBox="0 0 24 24" class="w-6 h-6" fill="currentColor"><path d="M12 1C12 7.075 7.075 12 1 12c6.075 0 11 4.925 11 11 0-6.075 4.925-11 11-11-6.075 0-11-4.925-11-11z"/></svg>`
  },
  {
    id: 'deepseek',
    name: 'DeepSeek (R1 & V3)',
    tagline: 'Революційний відкритий ШІ для кодингу та глибоких міркувань',
    description: 'Надпотужна відкрита модель із ланцюжком роздумів (Chain-of-Thought), що демонструє продуктивність на рівні найдорожчих закритих систем за нульовою вартістю.',
    resultTypes: ['text', 'code'],
    tasks: ['learning', 'programming', 'analytics'],
    monthlyPrice: 0,
    priceLabel: 'Повністю безкоштовно',
    hasFreeTier: true,
    freeTierType: 'free',
    freeTierDetails: 'Повністю безкоштовний доступ через офіційний вебклієнт та доступний відкритий API. Відкритий код моделі.',
    rating: 4.8,
    popularity: 96,
    pros: ['100% безкоштовний вебдоступ без обов’язкової платної підписки', 'Вражаючі аналітичні здібності R1 у математиці та алгоритмах', 'Прозорий хід міркувань'],
    cons: ['Періодичне навантаження на сервери через високу популярність', 'Не має вбудованої генерації зображень чи аудіо'],
    samplePrompt: 'Покроково поясни внутрішню архітектуру Event Loop у JavaScript та виріши алгоритмічну задачу обходу графа методом BFS.',
    url: 'https://chat.deepseek.com',
    badgeColor: '#1E40AF',
    iconSvg: `<svg viewBox="0 0 24 24" class="w-6 h-6" fill="currentColor"><path d="M18.8 6.5C17.3 4.8 15 3.8 12.5 4c-3.7.3-6.8 3-7.5 6.7-.5 2.5.1 5 1.6 7 .3.4.9.5 1.3.2.4-.3.5-.9.2-1.3-1.2-1.6-1.6-3.6-1.2-5.6.6-3 3.1-5.3 6.1-5.5 2-.1 3.9.7 5.2 2.1 1.3 1.4 1.9 3.3 1.7 5.2-.2 1.9-1.2 3.6-2.7 4.7-.4.3-.5.9-.2 1.3.2.3.6.5.9.5.2 0 .4-.1.6-.2 1.9-1.4 3.1-3.5 3.4-5.8.3-2.3-.4-4.7-2-6.4zm-7.6 5c-.7 0-1.2.5-1.2 1.2s.5 1.2 1.2 1.2 1.2-.5 1.2-1.2-.5-1.2-1.2-1.2z"/></svg>`
  },
  {
    id: 'perplexity',
    name: 'Perplexity AI',
    tagline: 'ШІ-пошуковик нового покоління з верифікованими посиланнями',
    description: 'Поєднує потужність великих мовних моделей з живою індексацією інтернету, надаючи вичерпні відповіді на запитання з точними цитатами на першоджерела та наукові праці.',
    resultTypes: ['text'],
    tasks: ['learning', 'analytics'],
    monthlyPrice: 20,
    priceLabel: '$20/міс (Pro)',
    hasFreeTier: true,
    freeTierType: 'freemium',
    freeTierDetails: 'Безкоштовно: необмежені стандартні пошукові відповіді, щоденний ліміт на 5 Pro-пошуків з вибором моделі.',
    rating: 4.8,
    popularity: 93,
    pros: ['Завжди актуальні посилання на сайти та першоджерела', 'Фокусування пошуку (Academic, YouTube, Reddit, Writing)', 'Відсутність реклами у відповідях'],
    cons: ['Менш придатний для чисто художнього сторітелінгу', 'Pro-режим вимагає підписки для необмеженого використання'],
    samplePrompt: 'Знайди офіційну специфікацію W3C щодо доступності WCAG 2.2 та підготуй перелік обов’язкових вимог для форм введення даних.',
    url: 'https://www.perplexity.ai',
    badgeColor: '#0D9488',
    iconSvg: `<svg viewBox="0 0 24 24" class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>`
  },

  // --- ЗОБРАЖЕННЯ ТА ДИЗАЙН ---
  {
    id: 'midjourney',
    name: 'Midjourney v6.1',
    tagline: 'Золотий стандарт фотореалістичної та художньої ШІ-генерації',
    description: 'Лідер у галузі генеративного мистецтва, відомий неперевершеною естетикою, текстурами, освітленням і здатністю точно візуалізувати складні дизайнерські концепції.',
    resultTypes: ['image'],
    tasks: ['design'],
    monthlyPrice: 10,
    priceLabel: 'від $10/міс',
    hasFreeTier: false,
    freeTierType: 'paid',
    freeTierDetails: 'Лише платні плани від $10/міс (Basic). Безкоштовний пробний доступ надається періодично під час промо-акцій.',
    rating: 4.9,
    popularity: 98,
    pros: ['Неперевершена естетика та фотореалізм', 'Точний контроль параметрів камери, стилів і співвідношення сторін', 'Зручний веб-інтерфейс'],
    cons: ['Немає постійного безкоштовного тарифу', 'Вимагає підписки навіть для базових тестів'],
    samplePrompt: 'Modern SaaS platform hero illustration, futuristic creative workspace with glowing holographic UI elements, clean glassmorphism aesthetic, soft isometric perspective, vibrant blue and purple neon gradient, 8k resolution --ar 16:9 --v 6.1',
    url: 'https://www.midjourney.com',
    badgeColor: '#4338CA',
    iconSvg: `<svg viewBox="0 0 24 24" class="w-6 h-6" fill="currentColor"><path d="M12 2.5L5.5 14.5h6.5V2.5zm1 0v12h6.5L13 2.5zM3.5 16.5c2.5 1.5 5.5 1.5 8.5 0 3 1.5 6 1.5 8.5 0-1 3-4.5 5-8.5 5s-7.5-2-8.5-5z"/></svg>`
  },
  {
    id: 'flux-1',
    name: 'FLUX.1 (Black Forest Labs)',
    tagline: 'Відкрита нейромережа найвищого рівня якості зображень',
    description: 'Революційна модель генерації зображень від розробників оригінального Stable Diffusion. Досконало відтворює людські руки, дрібний друкований текст та фотореалістичні сцени.',
    resultTypes: ['image'],
    tasks: ['design'],
    monthlyPrice: 0,
    priceLabel: 'Безкоштовно (Open-Weight)',
    hasFreeTier: true,
    freeTierType: 'free',
    freeTierDetails: 'Повністю безкоштовно через відкриті платформи HuggingFace, Fal.ai demo або локальний запуск на власній відеокарті.',
    rating: 4.9,
    popularity: 95,
    pros: ['100% безкоштовно у відкритому доступі', 'Ідеально генерує читабельний текст на зображеннях', 'Анатомічно правильні руки та обличчя'],
    cons: ['Локальний запуск вимагає потужного GPU (16GB+ VRAM)', 'Хмарні публічні демо мають чергу генерації'],
    samplePrompt: 'A clean flat vector icon of an artificial intelligence creative workshop tools, minimalist tech aesthetic, vibrant indigo colors, isolated on white background, high detail.',
    url: 'https://blackforestlabs.ai',
    badgeColor: '#111827',
    iconSvg: `<svg viewBox="0 0 24 24" class="w-6 h-6" fill="currentColor"><path d="M12 2L3 7.2v9.6L12 22l9-5.2V7.2L12 2zm0 2.4l6.8 3.9-6.8 3.9-6.8-3.9 6.8-3.9zm-7.6 5.5l6.8 3.9v7.7l-6.8-3.9V9.9zm15.2 7.7l-6.8 3.9v-7.7l6.8-3.9v7.7z"/></svg>`
  },
  {
    id: 'recraft',
    name: 'Recraft AI',
    tagline: 'Перша ШІ-студія для професійних дизайнерів та векторної графіки',
    description: 'Спеціалізований інструмент, який генерує не лише растрові зображення, але й чистий векторний SVG, 3D-іконки, логотипи та цілісні дизайн-системи в єдиній палітрі кольорів.',
    resultTypes: ['image'],
    tasks: ['design', 'presentation'],
    monthlyPrice: 20,
    priceLabel: '$20/міс (Pro)',
    hasFreeTier: true,
    freeTierType: 'freemium',
    freeTierDetails: 'Безкоштовно: 50 щоденних кредитів, необмежений експорт у SVG та PNG, збереження палітри бренду.',
    rating: 4.8,
    popularity: 92,
    pros: ['Пряма генерація чистого редагованого SVG-коду', 'Генерація в єдиному брендовому стилі та палітрі', 'Висока швидкість та інтуїтивний UI'],
    cons: ['Векторизація дуже складних сцен може містити багато вузлів', 'Комерційне використання на безкоштовному тарифі обмежене'],
    samplePrompt: 'Clean minimalist vector set of web development icons: HTML5 tag, CSS palette, JavaScript shield, modern flat tech style, hex colors #3B82F6 and #10B981, exportable SVG.',
    url: 'https://www.recraft.ai',
    badgeColor: '#E11D48',
    iconSvg: `<svg viewBox="0 0 24 24" class="w-6 h-6" fill="currentColor"><path d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm2 4v10h10V7H7zm2 2h6v6H9V9z"/></svg>`
  },
  {
    id: 'leonardo',
    name: 'Leonardo.Ai',
    tagline: 'Гнучка дизайн-платформа з контролем композиції та ассетами',
    description: 'Комплексний генеративний набір для художників, 3D-моделлерів та веброзробників з інструментами ControlNet, рендерингу в реальному часі та генерації текстур.',
    resultTypes: ['image'],
    tasks: ['design'],
    monthlyPrice: 12,
    priceLabel: 'від $12/міс',
    hasFreeTier: true,
    freeTierType: 'freemium',
    freeTierDetails: 'Безкоштовно: 150 токенів щодня, які оновлюються кожні 24 години, доступ до базових моделей та масштабування.',
    rating: 4.7,
    popularity: 91,
    pros: ['Щоденне поповнення безкоштовних токенів (150 токенів щодня)', 'Контроль геометрії та пози через ControlNet', 'Генерація текстур для 3D'],
    cons: ['Велика кількість налаштувань може заплутати новачка', 'Черга генерації для безкоштовних акаунтів у пікові години'],
    samplePrompt: 'Isometric 3D render of a futuristic creative design studio, workstations with holographic interfaces, vibrant ambient lighting, modern tech atmosphere, 4k concept art.',
    url: 'https://leonardo.ai',
    badgeColor: '#7C3AED',
    iconSvg: `<svg viewBox="0 0 24 24" class="w-6 h-6" fill="currentColor"><path d="M12 2L4 6v6c0 5.5 3.4 10.7 8 12 4.6-1.3 8-6.5 8-12V6l-8-4zm0 3.3l5 2.5v4.2c0 3.8-2.2 7.4-5 8.7-2.8-1.3-5-4.9-5-8.7V7.8l5-2.5zm0 3.2L9.5 12 12 15.5 14.5 12 12 8.5z"/></svg>`
  },
  {
    id: 'canva-magic',
    name: 'Canva Magic Studio',
    tagline: 'ШІ-інструменти для швидкого дизайну, графіки та презентацій',
    description: 'Інтегрований набір ШІ-функцій у популярному графічному редакторі: миттєве видалення фону, перетворення тексту в банери, генерація макетів для соцмереж та вебсайтів.',
    resultTypes: ['image', 'presentation'],
    tasks: ['design', 'presentation'],
    monthlyPrice: 15,
    priceLabel: '$15/міс (Pro)',
    hasFreeTier: true,
    freeTierType: 'freemium',
    freeTierDetails: 'Безкоштовно: доступ до базових шаблонів та 50 безкоштовних генерацій зображень через Magic Media.',
    rating: 4.6,
    popularity: 96,
    pros: ['Надзвичайно простий та зрозумілий інтерфейс', 'Величезна бібліотека готових графічних елементів', 'Зручна командна співпраця'],
    cons: ['Просунуті ШІ-функції (Magic Eraser, Resize) вимагають Pro', 'Менше художньої свободи порівняно з Midjourney'],
    samplePrompt: 'Професійний банер для вебсервісу штучного інтелекту, сучасний стиль, індиго та фіолетові тони, чіткий заклик до дії, мінімалізм.',
    url: 'https://www.canva.com',
    badgeColor: '#00C4CC',
    iconSvg: `<svg viewBox="0 0 24 24" class="w-6 h-6" fill="currentColor"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8zm2.5-12.5l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1 1-2.5zM8 12a3 3 0 1 1 3 3 3 3 0 0 1-3-3z"/></svg>`
  },

  // --- ВІДЕО ТА АНІМАЦІЯ ---
  {
    id: 'runway',
    name: 'Runway Gen-3 Alpha',
    tagline: 'Кінематографічна генерація та редагування відео за допомогою ШІ',
    description: 'Флагманська нейромережа для створення фотореалістичного та стилізованого відео за текстовим описом або референсним кадром. Підтримує точний контроль рухів камери.',
    resultTypes: ['video'],
    tasks: ['video'],
    monthlyPrice: 15,
    priceLabel: 'від $15/міс',
    hasFreeTier: true,
    freeTierType: 'freemium',
    freeTierDetails: 'Безкоштовно: 125 стартових кредитів під час реєстрації для створення перших коротких тестових відеороликів.',
    rating: 4.8,
    popularity: 94,
    pros: ['Кінематографічна якість рухів та освітлення', 'Керування камерою (Camera Control: Pan, Zoom, Orbit)', 'Генерація з тексту або картинки'],
    cons: ['Кредити швидко витрачаються при частих генераціях', 'Генерація може тривати кілька хвилин у години навантаження'],
    samplePrompt: 'Cinematic drone shot flying over a futuristic sustainable eco-city at sunrise, glass skyscrapers reflecting golden sunlight, ultra-realistic, 4k 60fps.',
    url: 'https://runwayml.com',
    badgeColor: '#18181B',
    iconSvg: `<svg viewBox="0 0 24 24" class="w-6 h-6" fill="currentColor"><path d="M5 3h8.5a5 5 0 0 1 4.3 7.5L21 21h-4.5l-2.6-9H9v9H5V3zm4 3.5v3.5h4.5a1.75 1.75 0 0 0 0-3.5H9z"/></svg>`
  },
  {
    id: 'luma-dream',
    name: 'Luma Dream Machine',
    tagline: 'Миттєва генерація плавних та реалістичних 3D-відео',
    description: 'Високопродуктивна відеомодель, здатна створювати 5-секундні динамічні сцени зі збереженням фізики світу, узгодженості персонажів та якісного відтворення переходів.',
    resultTypes: ['video'],
    tasks: ['video'],
    monthlyPrice: 30,
    priceLabel: 'від $30/міс',
    hasFreeTier: true,
    freeTierType: 'freemium',
    freeTierDetails: 'Безкоштовно: 30 відеогенерацій на місяць у стандартній черзі без необхідності вводити платіжну картку.',
    rating: 4.7,
    popularity: 90,
    pros: ['Щедрий безкоштовний ліміт (30 відео щомісяця)', 'Відмінне збереження фізики та геометрії простору', 'Підтримка подовження відеоряду'],
    cons: ['У безкоштовній черзі рендеринг може тривати до 15-30 хвилин', 'Іноді виникають артефакти при надшвидкому русі'],
    samplePrompt: 'A robotic arm assembling a glowing microchip on a circuit board, close-up macro lens, sparks of neon light, shallow depth of field, high frame rate.',
    url: 'https://lumalabs.ai/dream-machine',
    badgeColor: '#D97706',
    iconSvg: `<svg viewBox="0 0 24 24" class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5" fill="currentColor"/></svg>`
  },
  {
    id: 'kling',
    name: 'Kling AI',
    tagline: 'Відеомодель нового покоління з тривалістю кліпу до 10 секунд',
    description: 'Передова система штучного інтелекту, що вражає здатністю генерувати довгі, плавні та реалістичні відео з високою частотою кадрів та чудовим моделюванням складної фізики.',
    resultTypes: ['video'],
    tasks: ['video'],
    monthlyPrice: 10,
    priceLabel: 'від $10/міс',
    hasFreeTier: true,
    freeTierType: 'freemium',
    freeTierDetails: 'Безкоштовно: щоденні 66 кредитів при вході в систему, достатні для генерації 5-6 роликів високої чіткості щодня.',
    rating: 4.8,
    popularity: 92,
    pros: ['Щоденні безкоштовні кредити для регулярного тестування', 'Тривалі ролики (до 10 секунд на один запит)', 'Природна міміка та динаміка рухів'],
    cons: ['Потрібна авторизація через обліковий запис', 'Платний тариф потрібен для зняття водяного знаку'],
    samplePrompt: 'A web engineer typing code on a mechanical keyboard in a cozy twilight room, code reflecting in eyeglasses, camera slowly dollying in, cinematic 4k.',
    url: 'https://klingai.com',
    badgeColor: '#DC2626',
    iconSvg: `<svg viewBox="0 0 24 24" class="w-6 h-6" fill="currentColor"><path d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5zm8 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm4.5.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"/></svg>`
  },
  {
    id: 'heygen',
    name: 'HeyGen',
    tagline: 'Створення презентаційних відео з реалістичними ШІ-аватарами',
    description: 'Платформа для генерації дикторських відео з реалістичними цифровими людьми, синхронізацією губ (lip-sync) на 40+ мовах та автоматичним перекладом із збереженням тембру голосу.',
    resultTypes: ['video', 'presentation'],
    tasks: ['video', 'presentation', 'learning'],
    monthlyPrice: 29,
    priceLabel: 'від $29/міс',
    hasFreeTier: true,
    freeTierType: 'freemium',
    freeTierDetails: 'Безкоштовно: 1 стартовий кредит (до 1 хвилини відео), доступ до 120+ базових аватарів та 300+ голосів.',
    rating: 4.7,
    popularity: 89,
    pros: ['Бездоганна синхронізація губ з українським та англійським озвученням', 'Ідеально для промо-відеокурсів та стартап-пітчів', 'Швидкий відеопереклад'],
    cons: ['Відносно висока вартість розширених підписок', 'Безкоштовний тариф містить водяний знак'],
    samplePrompt: 'Create a 30-second presentation video: professional speaker explaining the key benefits of modern AI tools, modern tech studio background, friendly tone.',
    url: 'https://www.heygen.com',
    badgeColor: '#4F46E5',
    iconSvg: `<svg viewBox="0 0 24 24" class="w-6 h-6" fill="currentColor"><path d="M12 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm-6 18c0-3.3 2.7-6 6-6s6 2.7 6 6v1H6v-1zm13-10a4 4 0 0 1 0 6M21 7a7 7 0 0 1 0 10"/></svg>`
  },
  {
    id: 'capcut-ai',
    name: 'CapCut AI Studio',
    tagline: 'Автоматичний розумний монтаж, автосубтитри та відеоефекти',
    description: 'Універсальний відеоредактор із вбудованим ШІ для автогенерації субтитрів українською, видалення шуму, перетворення тексту у відео та видалення заднього фону в один клік.',
    resultTypes: ['video'],
    tasks: ['video'],
    monthlyPrice: 10,
    priceLabel: '$10/міс (Pro)',
    hasFreeTier: true,
    freeTierType: 'freemium',
    freeTierDetails: 'Безкоштовно: більшість інструментів монтажу, автоматичні субтитри, базове видалення фону без водяних знаків при експорті до 1080p.',
    rating: 4.6,
    popularity: 95,
    pros: ['Автоматичні субтитри з високою точністю розпізнавання української', 'Безкоштовний експорт без водяного знака в 1080p', 'Величезна база трендових звуків та переходів'],
    cons: ['Pro-ефекти та 4K-експорт потребують підписки', 'Десктопна версія потребує чимало оперативної пам’яті'],
    samplePrompt: 'Змонтуй динамічне 30-секундне відео-презентацію вебпроєкту: додай плавні переходи, фонову музику без авторських прав та стильні субтитри.',
    url: 'https://www.capcut.com',
    badgeColor: '#09090B',
    iconSvg: `<svg viewBox="0 0 24 24" class="w-6 h-6" fill="currentColor"><path d="M17.5 3a3.5 3.5 0 0 0-3.3 2.3L12 10.8l-2.2-5.5A3.5 3.5 0 1 0 6.5 9c.4 0 .7-.1 1.1-.2L10.3 15l-2.7 6.2c-.4-.1-.7-.2-1.1-.2a3.5 3.5 0 1 0 3.3 4.7L12 19.2l2.2 5.5a3.5 3.5 0 1 0 3.3-4.7c-.4 0-.7.1-1.1.2L13.7 14l2.7-6.2c.4.1.7.2 1.1.2a3.5 3.5 0 0 0 0-7z"/></svg>`
  },

  // --- ПРЕЗЕНТАЦІЇ ТА СЛАЙДИ ---
  {
    id: 'gamma',
    name: 'Gamma App',
    tagline: 'Створення стильних презентацій та вебдокументів за лічені секунди',
    description: 'ШІ-сервіс, що радикально переосмислює слайди. Перетворює будь-яку тему чи аналітичну довідку у готову інтерактивну презентацію або односторінковий сайт із красивою версткою та графікою.',
    resultTypes: ['presentation', 'text'],
    tasks: ['presentation', 'learning', 'copywriting'],
    monthlyPrice: 10,
    priceLabel: '$10/міс (Plus)',
    hasFreeTier: true,
    freeTierType: 'freemium',
    freeTierDetails: 'Безкоштовно: 400 стартових кредитів під час реєстрації, необмежений експорт у PDF та PPTX, перегляд інтерактивних презентацій онлайн.',
    rating: 4.9,
    popularity: 97,
    pros: ['Миттєва генерація готової структурованої презентації за 1 промптом', 'Гнучкий адаптивний макет (картки замість жорстких рамок)', 'Експорт у PowerPoint та PDF'],
    cons: ['Кредити списуються за кожну генерацію чи редагування ШІ', 'Безкоштовні презентації мають невеликий бейдж "Made with Gamma"'],
    samplePrompt: 'Створи презентацію на 8 слайдів на тему "Застосування штучного інтелекту у сучасному вебдизайні": включи слайди про архітектуру, верстку, генерацію коду та продуктивність.',
    url: 'https://gamma.app',
    badgeColor: '#8B5CF6',
    iconSvg: `<svg viewBox="0 0 24 24" class="w-6 h-6" fill="currentColor"><path d="M3.5 4h17l-8.5 17L3.5 4zm4 3.5l4.5 9 4.5-9h-9z"/></svg>`
  },
  {
    id: 'tome',
    name: 'Tome AI',
    tagline: 'Генеративний сторітелінг для презентацій та портфоліо',
    description: 'Інструмент для створення інтерактивних презентацій, бізнес-пітчів та лонгрідів з інтеграцією 3D-моделей, живих прототипів з Figma та автоматичним генеруванням ілюстрацій.',
    resultTypes: ['presentation'],
    tasks: ['presentation', 'learning'],
    monthlyPrice: 16,
    priceLabel: '$16/міс (Pro)',
    hasFreeTier: true,
    freeTierType: 'freemium',
    freeTierDetails: 'Безкоштовно: 500 стартових кредитів, можливість створення до 3 повноцінних інтерактивних презентацій.',
    rating: 4.6,
    popularity: 88,
    pros: ['Вбудовані живі ембеди з Figma, Framer та YouTube', 'Мінімалістичний сучасний дизайн слайдів', 'Генерація контенту разом із графікою'],
    cons: ['Зниження обсягу безкоштовного тарифу в останніх версіях', 'Експорт у PDF потребує Pro-плану'],
    samplePrompt: 'Створи пітч-дек стартапу "ШІ-платформа для аналітики та автоматизації веброзробки": опиши проблему, рішення, розмір ринку та бізнес-модель.',
    url: 'https://tome.app',
    badgeColor: '#D946EF',
    iconSvg: `<svg viewBox="0 0 24 24" class="w-6 h-6" fill="currentColor"><path d="M4 5h16v4.5h-5.5V20h-5V9.5H4V5z"/></svg>`
  },
  {
    id: 'beautiful-ai',
    name: 'Beautiful.ai',
    tagline: 'Розумний дизайнер презентацій з автопідлаштуванням сітки',
    description: 'Платформа автоматизованого дизайну слайдів. Достатньо ввести текст, а розумні алгоритми самостійно вирівнюють типографіку, підбирають піктограми та зберігають візуальну гармонію.',
    resultTypes: ['presentation'],
    tasks: ['presentation', 'design'],
    monthlyPrice: 12,
    priceLabel: 'від $12/міс',
    hasFreeTier: false,
    freeTierType: 'paid',
    freeTierDetails: 'Лише платні підписки (від $12/міс при оплаті за рік) або 14-денний безкоштовний пробний період.',
    rating: 4.7,
    popularity: 86,
    pros: ['Автоматичне вирівнювання блоків без необхідності вручну рухати елементи', 'Професійні бізнес-шаблони та інтелектуальні діаграми', 'Синхронізація стилю команди'],
    cons: ['Немає постійного безкоштовного плану', 'Обмежена свобода у розміщенні елементів поза сіткою'],
    samplePrompt: 'Згенеруй слайди з круговими діаграмами та порівнянням швидкості завантаження вебсайтів до та після оптимізації компонентів.',
    url: 'https://www.beautiful.ai',
    badgeColor: '#2563EB',
    iconSvg: `<svg viewBox="0 0 24 24" class="w-6 h-6" fill="currentColor"><path d="M12 2l8.5 6.5v7L12 22 3.5 15.5v-7L12 2zm0 3.2L6 9.8v4.4l6 4.6 6-4.6V9.8L12 5.2z"/></svg>`
  },
  {
    id: 'pitch-ai',
    name: 'Pitch AI',
    tagline: 'Швидка командна робота над слайдами нового покоління',
    description: 'Сучасна платформа презентацій із вбудованими ШІ-помічниками для скорочення текстів, підбору кольорових гармоній та перетворення сирих нотаток у структуровані слайди.',
    resultTypes: ['presentation'],
    tasks: ['presentation'],
    monthlyPrice: 20,
    priceLabel: '$20/міс (Pro)',
    hasFreeTier: true,
    freeTierType: 'freemium',
    freeTierDetails: 'Безкоштовно: до 2 учасників, необмежена кількість публічних презентацій, базовий генератор слайдів.',
    rating: 4.6,
    popularity: 87,
    pros: ['Чудові інструменти командної роботи в реальному часі', 'Швидке скорочення та перефразування довгих абзаців', 'Експорт презентацій у високій роздільній здатності'],
    cons: ['Просунута аналітика переглядів слайдів лише в Pro', 'Менше автоматичних ШІ-шаблонів ніж у Gamma'],
    samplePrompt: 'Перетвори тези про мікросервісну архітектуру на 6 лаконічних слайдів з інфографікою.',
    url: 'https://pitch.com',
    badgeColor: '#F43F5E',
    iconSvg: `<svg viewBox="0 0 24 24" class="w-6 h-6" fill="currentColor"><path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm2 3v10h12V7H6zm2 2h8v2H8V9zm0 4h5v2H8v-2z"/></svg>`
  },

  // --- КОД ТА РОЗРОБКА ---
  {
    id: 'cursor',
    name: 'Cursor (Anysphere)',
    tagline: 'Найкращий ШІ-редактор коду на базі VS Code у світі',
    description: 'Революційне середовище розробки, форк VS Code з глибокою інтеграцією агентів (Composer), які можуть створювати файли, виправляти баги у всьому проєкті та писати код за системним промптом.',
    resultTypes: ['code'],
    tasks: ['programming'],
    monthlyPrice: 20,
    priceLabel: '$20/міс (Pro)',
    hasFreeTier: true,
    freeTierType: 'freemium',
    freeTierDetails: 'Безкоштовно: 14-денний повний тріал Pro, після чого надається безкоштовний режим із 50 швидкими запитами та безлімітним автодоповненням коду.',
    rating: 4.9,
    popularity: 99,
    pros: ['Повне розуміння кодової бази проєкту через індексацію', 'Режим Composer для створення та редагування багатьох файлів одночасно', 'Сумісність з усіма розширеннями VS Code'],
    cons: ['Швидкі преміум-запити до Claude 3.5 Sonnet мають ліміт', 'Вимагає встановлення окремого редактора'],
    samplePrompt: 'Зроби рефакторинг JavaScript-модуля каталогу: додай мемоізацію відфільтрованих результатів, обробку порожнього стану та валідацію вхідних типів даних.',
    url: 'https://www.cursor.com',
    badgeColor: '#000000',
    iconSvg: `<svg viewBox="0 0 24 24" class="w-6 h-6" fill="currentColor"><path d="M12 2l8.5 5v10L12 22 3.5 17V7L12 2zm0 2.5L5.8 8 12 11.5 18.2 8 12 4.5zm-6.7 5.7v6.6l6.2 3.6v-6.6l-6.2-3.6zm13.4 0l-6.2 3.6v6.6l6.2-3.6v-6.6z"/></svg>`
  },
  {
    id: 'github-copilot',
    name: 'GitHub Copilot',
    tagline: 'ШІ-напарник розробника від GitHub та Microsoft',
    description: 'Класичний ШІ-помічник для розробників, інтегрований у VS Code, Visual Studio та JetBrains. Автоматично дописує функції, коментує код, знаходить вразливості та генерує модульні тести.',
    resultTypes: ['code'],
    tasks: ['programming'],
    monthlyPrice: 10,
    priceLabel: '$10/міс (Individual)',
    hasFreeTier: true,
    freeTierType: 'freemium',
    freeTierDetails: 'Безкоштовно: безкоштовний план із 2000 доповнень та 50 чат-запитів щомісяця, або 30-денний повний пробний період.',
    rating: 4.8,
    popularity: 98,
    pros: ['Миттєвий контекстний автокомпліт коду прямо під час друку', 'Широка підтримка всіх популярних IDE (VS Code, JetBrains, Neovim)', 'Глибока інтеграція з репозиторіями GitHub'],
    cons: ['Менш автономний ніж Cursor Composer у складних міжфайлових правках', 'Іноді пропонує застарілі патерни без уточнення версії бібліотек'],
    samplePrompt: '// Функція для валідації полів форми зворотного зв\'язку через регулярні вирази:\n// Перевіряє URL, email та довжину опису сервісу.',
    url: 'https://github.com/features/copilot',
    badgeColor: '#171515',
    iconSvg: `<svg viewBox="0 0 24 24" class="w-6 h-6" fill="currentColor"><path d="M12 2a9 9 0 0 0-9 9c0 3.6 2.1 6.7 5.2 8.1.3.1.5-.1.5-.4v-1.7c-2.4.5-2.9-1.2-2.9-1.2-.4-1.1-1-1.4-1-1.4-.8-.6.1-.6.1-.6.9.1 1.4.9 1.4.9.8 1.4 2.1 1 2.6.8.1-.6.3-1 .6-1.3-2-.2-4-1-4-4.5 0-1 .3-1.8.9-2.5-.1-.2-.4-1.1.1-2.4 0 0 .8-.2 2.5 1a8.6 8.6 0 0 1 4.6 0c1.7-1.2 2.5-1 2.5-1 .5 1.3.2 2.2.1 2.4.6.7.9 1.5.9 2.5 0 3.5-2.1 4.3-4.1 4.5.3.3.6.8.6 1.7v2.5c0 .3.2.5.5.4A9 9 0 0 0 21 11a9 9 0 0 0-9-9z"/></svg>`
  },
  {
    id: 'v0-vercel',
    name: 'v0 by Vercel',
    tagline: 'Генератор готових фронтенд-інтерфейсів на Tailwind CSS та React',
    description: 'Спеціалізований інструмент від розробників Next.js, який за текстовим запитом створює сучасні, повністю адаптивні веб-компоненти, форми, дашборди та лендинги з чистим кодом.',
    resultTypes: ['code', 'design'],
    tasks: ['programming', 'design'],
    monthlyPrice: 20,
    priceLabel: '$20/міс (Premium)',
    hasFreeTier: true,
    freeTierType: 'freemium',
    freeTierDetails: 'Безкоштовно: 200 щомісячних кредитів для генерації компонентів, перегляд коду та копіювання в проєкт.',
    rating: 4.8,
    popularity: 96,
    pros: ['Генерує чистий, семантичний HTML та Tailwind CSS код', 'Миттєвий візуальний попередній перегляд у браузері', 'Еталонна адаптивність компонентів під мобільні екрани'],
    cons: ['Фокусується переважно на екосистемі React / Tailwind', 'Кредити списуються за кожну дрібну ітерацію дизайну'],
    samplePrompt: 'Create a modern responsive dark-mode filter bar for an AI tools catalog with category pills, range slider for budget, search input and sort dropdown using Tailwind CSS.',
    url: 'https://v0.dev',
    badgeColor: '#000000',
    iconSvg: `<svg viewBox="0 0 24 24" class="w-6 h-6" fill="currentColor"><path d="M12 2L2 20h20L12 2zm0 5.2L18.2 18H5.8L12 7.2z"/><circle cx="12" cy="13.5" r="2"/></svg>`
  },
  {
    id: 'bolt-new',
    name: 'Bolt.new (StackBlitz)',
    tagline: 'Повноцінна розробка та запуск full-stack додатків у браузері',
    description: 'Вебсередовище на технології WebContainers, що дозволяє створювати, запускати, компілювати та деплоїти цілі вебдодатки (Node.js, Vite, React, Vue) прямо у вкладці браузера за текстовим промптом.',
    resultTypes: ['code'],
    tasks: ['programming'],
    monthlyPrice: 20,
    priceLabel: '$20/міс (Pro)',
    hasFreeTier: true,
    freeTierType: 'freemium',
    freeTierDetails: 'Безкоштовно: щоденні стартові токени для створення нових проєктів та запуск у живому пісочничному контейнері.',
    rating: 4.7,
    popularity: 94,
    pros: ['Справжній запуск Node.js додатків без встановлення локального оточення', 'Можливість завантажити готовий ZIP-архів або опублікувати на Netlify', 'Автоматичне встановлення npm-пакетів'],
    cons: ['Безкоштовні щоденні ліміти токенів закінчуються за кілька правок', 'Складні важкі бази даних важко запустити в контейнері'],
    samplePrompt: 'Build a responsive single page web application with Vanilla JS and Tailwind CSS for an AI tools directory with filtering and modal popups.',
    url: 'https://bolt.new',
    badgeColor: '#0284C7',
    iconSvg: `<svg viewBox="0 0 24 24" class="w-6 h-6" fill="currentColor"><path d="M13 2L3 14h8l-1 8 11-13h-8l1-7z"/></svg>`
  },
  {
    id: 'tabnine',
    name: 'Tabnine',
    tagline: 'Приватний та захищений ШІ-асистент для написання коду',
    description: 'Інструмент автодоповнення коду, що ставить на перше місце конфіденційність: не навчається на вашому коді, підтримує локальні моделі та чудово прискорює рутинний набір конструкцій.',
    resultTypes: ['code'],
    tasks: ['programming'],
    monthlyPrice: 12,
    priceLabel: 'від $12/міс (Pro)',
    hasFreeTier: true,
    freeTierType: 'freemium',
    freeTierDetails: 'Безкоштовно: базовий безстроковий план з автодоповненням коротких рядків коду в будь-якій IDE.',
    rating: 4.5,
    popularity: 85,
    pros: ['Повна приватність коду (Enterprise-безпека)', 'Працює швидко навіть на слабких ноутбуках', 'Широка підтримка 30+ мов програмування'],
    cons: ['Безкоштовна версія доповнює лише короткі фрагменти рядків', 'Менш винахідливий у генерації повноцінних нових архітектур'],
    samplePrompt: '// Функція фільтрації масиву об\'єктів за діапазоном ціни та масивом тегів:\nfunction filterToolsByBudget(tools, maxBudget) {',
    url: 'https://www.tabnine.com',
    badgeColor: '#4338CA',
    iconSvg: `<svg viewBox="0 0 24 24" class="w-6 h-6" fill="currentColor"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm-2 6l4 4-4 4V8z"/></svg>`
  }
];

// Ключі для локального збереження у Web Storage API (localStorage)
const STORAGE_KEYS = {
  customServices: 'ai_workshop_custom_services',
  favorites: 'ai_workshop_favorites',
  compare: 'ai_workshop_compare',
  theme: 'ai_workshop_theme',
  userNotes: 'ai_workshop_user_notes'
};

// Допоміжні методи для роботи з даними
function getStoredCustomServices() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.customServices);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

function getAllAvailableServices() {
  return [...getStoredCustomServices(), ...INITIAL_AI_SERVICES];
}

function getServiceById(id) {
  return getAllAvailableServices().find(s => s.id === id) || null;
}

// Функція санітизації тексту для захисту від XSS (Cross-Site Scripting)
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Функція рендерингу справжнього векторного логотипа сервісу
function renderServiceIcon(service, sizeClass = 'w-6 h-6') {
  if (service && service.iconSvg) {
    return service.iconSvg.replace(/class="[^"]*"/, `class="${sizeClass} shrink-0"`);
  }
  const initial = (service?.name || 'S').charAt(0).toUpperCase();
  return `<span class="font-extrabold text-white text-base leading-none">${initial}</span>`;
}

// Функція рендерингу повноцінного бейджа сервісу з фірмовим фоном та офіційним лого
function renderServiceBadge(service, containerClass = 'w-12 h-12 rounded-2xl') {
  const bg = service?.badgeColor || '#4F46E5';
  const icon = renderServiceIcon(service, 'w-6 h-6');
  return `<div class="${containerClass} flex items-center justify-center text-white shadow-md shrink-0 transition-transform group-hover:scale-105" style="background-color: ${bg}">${icon}</div>`;
}

// Експорт глобального об'єкта для повноцінної роботи на всіх сторінках
window.escapeHtml = escapeHtml;
window.AIWorkshopData = {
  RESULT_TYPES,
  TASKS,
  FREE_TIER_TYPES,
  INITIAL_AI_SERVICES,
  STORAGE_KEYS,
  getAllAvailableServices,
  getServiceById,
  escapeHtml,
  renderServiceIcon,
  renderServiceBadge
};
