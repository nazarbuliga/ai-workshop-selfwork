# Сервіс «ШІ-майстерня» (AI Workshop)

### Підсумкова самостійна робота з дисципліни «Технології веб-розробки та дизайну»
- **ЗВО:** Національний університет «Львівська політехніка»
- **Кафедра:** Систем автоматизованого проектування (САПР)
- **Виконав:** студент групи ПП-25 **Булига Назарій**
- **Перевірила:** доцент кафедри САПР **Паращин Ж.Д.**
- **Варіант 2:** Сервіс «ШІ-майстерня» — каталог інструментів штучного інтелекту для навчання, творчості та роботи
- **Специфікація:** інтерактивний підбір ШІ-сервісів за завданням, бюджетом, наявністю безкоштовного тарифу та типом результату (текст, зображення, відео, презентація, код)

---

## Ключові технічні та UX/UI-рішення (ЛР №1–№12 + вимоги рівня «Відмінно»)

1. **Асинхронна архітектура даних (`data/tools.json` + `fetch()`):**
   - База з **24 актуальних ШІ-інструментів** винесена у структурований JSON-файл `data/tools.json` та завантажується асинхронно через `fetch()` + `async/await` у модулі `js/data.js` із подією готовності `aiworkshop:ready` та офлайн-резервом `data/tools-fallback.js` для `file:///`.
2. **Інтерактивний майстер підбору (`js/wizard.js`) та 4-вимірний каталог (`js/catalog.js`):**
   - Доступний 4-кроковий майстер (`sr-only` радіокнопки, клавіатурне керування) з алгоритмом диференційованого скорингу (`60%–99%`) без нічиїх у ТОП-3.
   - Живий пошук, мульти-чіпси типів результату, повзунок бюджету, фільтр тарифів (`All / Free / Freemium / Paid`), сортування за 5 критеріями, перемикач `Grid / List` і синхронізація URL-параметрів (`?type=...` / `?resultType=...`, `?task=...`, `?budget=...`, `?freeTier=...`).
3. **Багатосторінкова структура (6 сторінок з єдиним хедером і футером):**
   - `index.html` — Hero-секція з Typed.js, ШІ-ілюстрацією (`<picture>` WebP/JPG), Swiper-каруселлю трендів, 4-кроковим майстром і FAQ.
   - `catalog.html` — повний інтерактивний каталог із детальним модальним вікном (`role="dialog"`) і копіюванням промптів.
   - `compare.html` — порівняння до 4 сервісів (десктопна таблиця на `md+` та адаптивні стек-картки на `<768px`, готові пресети, доступне вікно підтвердження `#confirm-clear-modal`).
   - `favorites.html` — «Моя майстерня»: персональні нотатки в `localStorage`, вікно підтвердження видалення `#confirm-fav-modal`, експорт у **CSV** (UTF-8 BOM) та **JSON**.
   - `suggest.html` — двоколонкова форма додавання нового ШІ з **Live Card Preview**, RegExp-валідацією URL/цін і `aria-invalid`.
   - `about.html` — Промпт-паспорт (ЛР №11), таблиця покриття ЛР №1–№12, мультимедійні вставки YouTube + карта САПР (ЛР №7), клієнтський QR-генератор із завантаженням PNG (ЛР №12), телеметрія та форма зворотного зв’язку `#feedbackForm` із нормалізацією `+380XXXXXXXXX` (ЛР №9).
4. **Візуальна система, доступність (WCAG 2.2 AA) та продуктивність:**
   - Статичний мінімізований `css/tailwind.min.css` (43 KB) + дизайн-система `css/style.css` (Claymorphism, Glow Blobs, `:focus-visible`, `overflow-x: clip`, `prefers-reduced-motion`).
   - Світла та темна теми зі збереженням у `localStorage` без FOUC.
   - Власні візуальні активи: векторний логотип `assets/logo.svg`, ШІ-генеровані `assets/hero-ai-workshop.webp` (1280×714) і `assets/og-banner.jpg` (1129×630).
   - XSS-захист через `escapeHtml()`, `sanitizeUrl()`, `sanitizeHexColor()`.
5. **SEO, телеметрія та CI/CD (ЛР №8, ЛР №12):**
   - Повні мета-теги `title` (≤60 символів), `description` (≤160), `<link rel="canonical">`, Open Graph, Twitter Card, `robots.txt`, `sitemap.xml`.
   - Web Analytics (`js/analytics.js`: локальна телеметрія + `/_vercel/insights/script.js` для середовища Vercel).
   - Автоматичний CI/CD workflow `.github/workflows/deploy.yml` (валідація JSON/JS, перевірка HTML/SEO та публікація на GitHub Pages).

---

## База інструментів (`data/tools.json` — 24 сервіси, 22 із Free/Freemium)

- **Текст (6):** ChatGPT (OpenAI), Claude (Anthropic), Google Gemini, DeepSeek (R1 & V3), Perplexity AI, Gamma App
- **Зображення (6):** Google Gemini, Midjourney v6.1, FLUX.1 (Black Forest Labs), Recraft AI, Leonardo.Ai, Canva Magic Studio
- **Відео (5):** Runway Gen-3 Alpha, Luma Dream Machine, Kling AI, HeyGen, CapCut AI Studio
- **Презентація (6):** Canva Magic Studio, HeyGen, Gamma App, Tome AI, Beautiful.ai, Pitch AI
- **Код (9):** ChatGPT (OpenAI), Claude (Anthropic), Google Gemini, DeepSeek (R1 & V3), Cursor (Anysphere), GitHub Copilot, v0 by Vercel, Bolt.new (StackBlitz), Tabnine

*(Деякі мультимодальні сервіси належать одразу до кількох категорій результату.)*

---

## Швидкий запуск локально

```bash
# 1. Python HTTP-сервер (рекомендовано для роботи fetch('data/tools.json'))
python -m http.server 8765

# 2. Або через Node.js
npx serve -l 8765 .
```

Відкрийте у браузері: `http://localhost:8765/index.html`

---

## Результати незалежної верифікації та аудиту (28.11.2026)

1. **Автоматизований наскрізний прогін Playwright (Chromium) на `1440px`, `853px`, `375px` (Light & Dark):**
   - **0** помилок у консолі браузера (`console.error` / `pageerror`).
   - **0** помилок мережі (усі запити `data/tools.json` та ресурсів повертають `200 OK`).
   - **0 px** горизонтального переповнення на всіх 6 сторінках і всіх брейкпойнтах.
   - Підтверджено роботу майстра підбору (`99% / 98% / 97%`), синхронізацію URL-фільтрів каталогу, стек-карток порівняння на `375px`, експорту CSV/JSON, Live Preview, QR-генератора та форми зворотного зв’язку `#feedbackForm`.
2. **Google Lighthouse (Chrome Headless, `index.html`):**
   - **Desktop:** Performance **65** (`FCP 0.5 s`, `LCP 0.9 s`, `CLS 0.059`, `Speed Index 2.1 s`), Accessibility **100**, Best Practices **100**, SEO **100**.
   - **Mobile (4x CPU throttling):** Performance **51** (`FCP 1.8 s`, `CLS 0.03`), Accessibility **100**, Best Practices **100**, SEO **100**.
