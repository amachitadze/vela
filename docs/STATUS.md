# Vela — სამუშაოს სტატუსი

ბოლო განახლება: 2026-12-01

## მიმდინარე მდგომარეობა
- მთავარი რეპო: **`amachitadze/vela`** (`main`, commit `8a36d23`), დაკავშირებულია Vercel-თან, დომენი **https://vela.avma.ge/**.
- `iliamartaliskola/vela_cloud` ამავე commit-ის ასლია; სამუშაოდ აღარ გამოიყენება.
- შექმნილია გუნდის ინსტრუქციები (`.claude/agents/*`), `CLAUDE.md`, ეს ფაილი და `docs/research/price-data-sources.md`.
- ფუნქციური კოდი **ჯერ არ შეცვლილა**.

## გადაწყვეტილებები
| თარიღი | გადაწყვეტილება | ვინ |
|---|---|---|
| 2026-12-01 | გუნდი: 8 აგენტი + მთავარი მენეჯერი | მომხმარებელი |
| 2026-12-01 | სახელი — **Vela**. „Wisely“, „ComparePrecios“ და სხვა ძველი სახელები იშლება | მომხმარებელი |
| 2026-12-01 | პირველი ბაზარი — **ესპანეთი** (მონაცემები ხელმისაწვდომია, მომხმარებელი ესპანეთშია). საქართველო — შემდეგი ბაზარი; არქიტექტურა ქვეყნებზე გაფართოებადი (ქვეყანა/ვალუტა/მაღაზიები კონფიგურაციით) | მენეჯერი (მომხმარებლის მინდობით) |
| 2026-12-01 | ~~ინტერფეისის ენები: ქართული და ესპანური~~ — ჩანაცვლდა ქვემოთ | მომხმარებელი |
| 2026-12-01 | საიტის ენა: **მხოლოდ ინგლისური**. ტექსტები ენის ფაილებში ისე, რომ ახალი ენის დამატება იყოს მარტივი (ახალი ფაილი, კოდის შეცვლის გარეშე) | მომხმარებელი |
| 2026-12-01 | შემდეგი ეტაპი: UX/UI მოთხოვნების ანალიზი + მსგავსი პლატფორმების კვლევა → გეგმა (`docs/ux/`) | მომხმარებელი |
| 2026-12-01 | MVP-ის მთავარი ფუნქცია — **ფასების შედარება მაღაზიებს შორის** | მომხმარებელი |
| 2026-12-01 | v0.dev აღარ გამოიყენება. სამუშაო: აქ → GitHub (`amachitadze/vela`) → Vercel | მომხმარებელი |
| 2026-12-01 | ბაზა/ავტორიზაცია/გადახდა არ არის არჩეული; დემო მომხმარებლები და პაროლები **დემოში რჩება** ხილვადი | მომხმარებელი |
| 2026-12-01 | მონაცემების სტრატეგია: მხოლოდ უფასო წყაროები — იხ. `docs/research/price-data-sources.md` | მენეჯერი (დასამტკიცებელი) |

## ღია კითხვები
| # | კითხვა | რატომ |
|---|---|---|
| 1 | მონაცემების სტრატეგიის დამტკიცება (Open Prices + მომხმარებლების ქვითრები + დემო; Mercadona-ს საიტიდან ავტომატური შეგროვება — მხოლოდ წესების შემოწმების შემდეგ) | backend-ის დაწყება |
| 2 | Vercel-ის კავშირი ამ სესიასთან (`/mcp` → vercel) | deploy-ის შემოწმება |

## Build და დამოკიდებულებები (branch `fix/build-deps`, 2026-12-01)
- პაკეტების მენეჯერი: **npm** (`package-lock.json`); ცარიელი `pnpm-lock.yaml` წაიშალა.
- `vaul` 0.9 → 1.1.2 (React 19-ის მხარდაჭერა) — `npm install` ახლა გადის დამატებითი ფლაგების გარეშე.
- 23 დამოკიდებულება `latest` → ამჟამად დაყენებული ვერსია (`^x.y.z`); production-ს იგივე ვერსიები ჰქონდა.
- `engines.node: ">=22"`, სკრიპტი `npm run typecheck`, პროექტის სახელი `vela`.
- CI: `.github/workflows/ci.yml` — `npm ci` → `build` (ბლოკავს) → `typecheck` (ჯერ არ ბლოკავს).
- შემოწმება (Node 26.14): სუფთა `npm install` ✅ · `npm run build` ✅ · `typecheck` — 85 შეცდომა წყაროს კოდში (იგივე, რაც ადრე; ახალი არ დამატებულა) · `npm run dev`: `/`, `/search`, `/create-list`, `/pricing`, `/login`, `/deals`, `/product/1`, `/api/products` → 200, უცნობი გვერდი → 404, ბრაუზერის კონსოლში შეცდომა არ არის.
- ნაპოვნი: `app/search/page.tsx` — Next 15-ის გაფრთხილება `searchParams` უნდა იყოს `await`-ით; `/fonts/inter.woff2` და `/favicon-16x16.png` → 404.
- არ შემოწმებულა: Vercel preview build; CI GitHub-ზე.

**დარჩენილი:** ESLint-ის კონფიგურაცია (`next lint` კონფიგს არ პოულობს).

## ტიპის შეცდომები (branch `fix/type-errors`, 2026-12-01)
- 85 → **0** ტიპის შეცდომა. `typescript.ignoreBuildErrors` მოხსნილია — build ახლა ტიპებს ამოწმებს; CI-ში `typecheck` ბლოკავს.
- ბიბლიოთეკების ახალ ვერსიებთან შესაბამისობა: `components/ui/calendar.tsx` (react-day-picker 10: `month_grid`, `autoFocus`, `startMonth`/`disabled`), `components/ui/chart.tsx` და პარტნიორის გრაფიკები (recharts 3: `TooltipContentProps`), `components/ui/sheet.tsx` (Radix Portal).
- Next 15: `app/search/page.tsx` — `searchParams` ახლა `await`-ით; `app/deals/all/page.tsx` — მაღაზია URL-იდან `useSearchParams()`-ით.
- ტიპების დამატება: delivery-options, header, payment, checkout, pricing, saved-lists, receipt-approval, recipes, auth-store (`MockUser`, `RegisterData`, `User.language`), `@types/qrcode`.
- ამ პროცესში ნაპოვნი და გასწორებული რეალური შეცდომები:
  - `/admin/brand` → Logo ჩანართი: `Logo variant="full"/"icon"` არ არსებობდა → გვერდი იშლებოდა. ახლა 4-ვე ვარიანტი ჩანს.
  - `shopping-list`: `currentSession.id` (არ არსებობს) → `sessionId`; checkout-ის მიტოვების აღრიცხვა არასოდეს მუშაობდა.
  - `/deals/all?store=X`: მაღაზიის ფილტრი URL-იდან არ მუშაობდა (Next 15-ში `searchParams` Promise-ია).
  - რეგისტრაციისას მომხმარებელს `role`/`permissions` არ ჰქონდა; ახლა `role: "user"`, `permissions: []`.
  - მთავარ გვერდზე „Recipes with “ (ცარიელი სახელით) → „Recipes“.
  - `tailwind.config.ts`: Tailwind v1-ის ფლაგი `removeDeprecatedGapUtilities` წაიშალა (v3-ში ეფექტი არ ჰქონდა).
- შემოწმება: `typecheck` 0 · `npm run build` ✅ (ტიპების შემოწმებით) · dev: 15 გვერდი → 200 · ბრაუზერში: რეგისტრაცია, პარტნიორის ანალიტიკა (გრაფიკის tooltip, თარიღის არჩევა), `/admin/brand` ლოგოები, `/deals/all?store=Lidl`, მობილური მენიუ (Sheet) — მუშაობს.
- ნაპოვნი: `ProtectedRoute`-ის გადამისამართება და `RegisterPage`-ის `router.push` — გასწორდა `fix/protected-route-hydration`-ში. დარჩა: `<html>` hydration mismatch (next-themes).

## დაცული გვერდები (branch `fix/protected-route-hydration`, 2026-12-01)
- ახალი hook `hooks/use-auth-hydrated.ts` — ელოდება auth სთორის აღდგენას localStorage-იდან; გადამისამართება ხდება მხოლოდ ამის შემდეგ და `useEffect`-იდან (არა render-ის დროს).
- გამოყენებულია: `components/protected-route.tsx`, `app/settings/page.tsx`, `app/loyalty-cards/page.tsx`; `app/register/page.tsx` — `router.push` render-იდან `useEffect`-ში.
- შემოწმება (ბრაუზერი, სრული ჩატვირთვით): შესული პარტნიორი — `/partner/analytics`, `/partner/dashboard`, `/settings`, `/loyalty-cards`, `/admin/brand`, `/blog/new`, `/admin/marketplace/new` რჩება გვერდზე ✅ · გამოსული — `/partner/analytics`, `/settings`, `/loyalty-cards` → `/login` ✅ · უფლების გარეშე `/blog/new` → `/login` → `/` ✅ · `typecheck` 0, `build` ✅.

## დიზაინის დახვეწა (branch `design/visual-polish`, 2026-12-01)
- წესი: არაფერი წაშლილა — მხოლოდ ვიზუალი, ხელმისაწვდომობა და ვიზუალური ხარვეზები.
- **ფერი:** ერთი ბრენდის მწვანე სკალა (`tailwind.config.ts` → `green`, `primary`). ძველად ორი განსხვავებული მწვანე იყო და არცერთი არ აკმაყოფილებდა WCAG AA-ს; ახლა green-600/primary = `#147d3c` (5.2:1). `--muted-foreground` ოდნავ მუქი (AA მუქ ფონზეც).
- **შრიფტი:** სათაურები ეყრდნობოდა ჩაუტვირთავ `--font-playfair`-ს → ახლა Inter; ქართული ტექსტისთვის დაემატა Noto Sans Georgian; წაიშალა 404 preload (`/fonts/inter.woff2`) და გამოუყენებელი Google Fonts preconnect; `<html suppressHydrationWarning>`.
- **საერთო სტილი:** რადიუსი 0.75rem, ბარათების რბილი ჩრდილი, ღილაკზე დაჭერის ეფექტი, ხილული ფოკუსი (`:focus-visible`), სათაურების `text-wrap: balance`, header — გამჭვირვალე + blur სქროლისას.
- **placeholder სურათი** (`public/placeholder.svg`, 262 გამოყენება) — ნაცრისფერი v0-ის ნიმუშის ნაცვლად ბრენდის რბილი ფონი და კალათის ხატულა.
- **მთავარი გვერდი:** hero პანელი და დიდი საძიებო ველი; კატეგორიები ბარათებად; „Drinks“-ს ფონი არ ჰქონდა (`bg-brown-100` არ არსებობს); დუბლირებული სათაურები („How It Works“, „Nearby Markets“, „Recipe Suggestions“) — თითო ერთხელ; `<main>`-ში ჩადგმული `<main>` → `<div>`; შეთავაზებები მობილურზე 2 სვეტად; რეცეპტების ღილაკები ერთ ხაზზე; carousel-ებს snap.
- **სხვა:** `/deals` ჩანართები მობილურზე აღარ სცდება ეკრანს; `/pricing` — „Most Popular“ ბარათის კიდეზე, ბარათები გასწორებული; `/login` — h1, ბარათი, შეცდომის ფერი AA; შეხების ზონები (header ლოგო/Login, scan barcode, Back).
- **შემოწმება (DOM აუდიტი, 8 გვერდი × desktop 1280 + mobile 375):** კონტრასტის შეცდომები 16/13/18/6/… → **0**; ჰორიზონტალური გადავსება → 0; დუბლირებული სათაურები → 0; გატეხილი სურათები 0. ვიზუალურად: მთავარი, pricing, login, მობილური. `typecheck` 0, `build` ✅.
- **შენიშვნა:** `middleware.ts` `.svg/.png`-ს 1 წლით `immutable` ქეშავს — ძველ მომხმარებლებს ახალი placeholder შეიძლება მაშინვე არ გამოუჩნდეთ. `/favicon-16x16.png` 404 — ფაილი არ არსებობს (ცალკე ამოცანა).

## მონაცემთა ბაზა, Super Admin და პარტნიორები (branch `feat/db-partners-superadmin`, 2026-12-02)
- **ბაზა:** Neon Postgres (Vercel), ცხრილები `stores`, `users`, `products`, `prices`, `activity_log` (`db/schema.sql`, `scripts/db-setup.mjs`). 5 მაღაზია: Mercadona, Lidl, Carrefour, Dia, Alcampo.
- **როლები (სერვერზე შემოწმებული):** Super Admin — ყველაფერი + Activity; Partner — მხოლოდ საკუთარი მაღაზიის ფასები. სესია — ხელმოწერილი httpOnly cookie (`SESSION_SECRET`), პაროლები scrypt-ით. დემო მომხმარებლები უცვლელია. გზამკვლევი: `docs/admin-guide.md`.
- **`/admin/marketplace`:** Products = რეალური ფასების მენეჯერი (ძიება, კატეგორია, „Missing price only“, Super Admin-ისთვის მაღაზიის არჩევა და „Compare all stores“), Add Product ინახავს და შტრიხკოდით ავსებს Open Food Facts-იდან; ახალი Activity ჩანართი. სხვა ჩანართები უცვლელია (დემო).
- **რეალური პროდუქტები:** 71 ესპანური პროდუქტი 12 კატეგორიაში, ნამდვილი ფოტოებით, ბრენდით, წონით, კვებითი ღირებულებით (Open Food Facts; `scripts/fetch-real-products.mjs` → `data/real-products.json` → `scripts/seed-products.mjs`). Open Prices მოთხოვნის დროს მიუწვდომელი იყო → საწყისი რეალური ფასი 0; ფასებს შეიყვანენ პარტნიორები/ადმინი.
- **საჯარო გვერდები** კითხულობს ბაზას (`/api/catalog`, ~15 წმ ქეში): ძიება, პროდუქტი (თარიღი + წყარო თითო ფასთან, „No prices yet“), deals (რეალური აქციები), create-list (ზოგადი ნივთი → რეალური პროდუქტი სახელით). ბაზის შეცდომისას — დემო კატალოგი. footer-ში წყაროების მითითება (ODbL / CC BY-SA).
- **შემოწმება:** API — 14/14 (არასწორი პაროლი, გაყალბებული cookie, სხვა მაღაზიის ფასი, Activity პარტნიორისთვის, ფასის ჩაწერა და საჯარო კატალოგში გამოჩენა); ბრაუზერი — ძიება და პროდუქტის გვერდი რეალური ფოტოებით; `typecheck` 0, `build` ✅. სატესტო ანგარიშები და ფასები წაშლილია (ბაზაში: 71 პროდუქტი, 0 ანგარიში, 0 ფასი).
- **არ შემოწმებულა:** ადმინ-პანელის ვიზუალური ტესტი შესვლით (სატესტო პაროლის წაკითხვა აიკრძალა) — preview-ზე მომხმარებელი ამოწმებს.
- **საჭიროა მომხმარებლისგან:** `SESSION_SECRET` Vercel-ში (Production + Preview); ანგარიშები `node scripts/create-admin.mjs`-ით.

## ცოცხალი დემო — ეტაპი 1: ანგარიშები და პირადი მონაცემები სერვერზე (branch `feat/stage1-accounts-sync`, 2026-12-03)
- გეგმა: `docs/live-demo-plan.md` (8 ეტაპი).
- **ერთიანი შესვლა** (`/api/auth/login`, `/register`, `/me`, `/logout`) მყიდველებისთვის, პარტნიორებისა და Super Admin-ისთვის. დემო მომხმარებლები (Free/Plus/Pro/Partner/Avtandil) ბაზაშია როგორც `shopper` (პაროლები ჰეშით, `scripts/seed-demo-users.mjs`); მათ სერვერზე მონაცემების შეცვლის უფლება არ აქვთ (`getAdminSession()` shopper-ს არ აბრუნებს).
- **პირადი მონაცემები ანგარიშზე** (`user_state`): სია, შენახული სიები, Favorites, შენახული რეცეპტები, ძიების ისტორია, მიწოდების მისამართი, ლოიალობის ბარათები. `components/user-sync.tsx` — შესვლისას ჩამოტვირთვა (პირველად მოწყობილობაზე — სტუმრის მონაცემების შერწყმა), ცვლილებისას შენახვა (0.8 წმ). გასვლისას მოწყობილობიდან იშლება; გასვლის შემდეგ შენახვა დაბლოკილია (3 დონე).
- Settings → პროფილი (სახელი, ტელეფონი, მისამართი) ინახება სერვერზე; ელ-ფოსტა — მხოლოდ წასაკითხი. Loyalty cards — სერვერზე.
- **შემოწმება (ბრაუზერი):** Free User-ით შესვლა → სერვერის მონაცემები; პროდუქტის დამატება → 2 წმ-ში სერვერზე; „ახალი მოწყობილობა“ (ბრაუზერის გასუფთავება) → ყველაფერი აღდგა; shopper → ფასის შეცვლა/ადმინ API = 401; Loyalty cards სერვერიდან; Settings ინახება; გასვლა → მოწყობილობა სუფთაა, სერვერის მონაცემები ხელუხლებელი; რეგისტრაცია → shopper, დუბლიკატი 409. სატესტო ანგარიში წაშლილია, Free User დაბრუნებულია საწყის მდგომარეობაში. typecheck 0, build ✅.
- **არ შემოწმებულა ამ ეტაპზე:** Super Admin/პარტნიორის შესვლა ახალ გზაზე (ლოგიკა იგივეა; ავტომატური ტესტი უსაფრთხოების მიზეზით დაიბლოკა) — მომხმარებელი ამოწმებს preview-ზე.

## აუდიტები
- Is Agentic (აგენტებისთვის მზადყოფნა), vela.avma.ge: **66/100** — `docs/audits/is-agentic-2026-12-01.md`.

## ცნობილი პრობლემები (გადასამოწმებელი qa-security-ს მიერ)
- დემოსთვის მისაღები, production-მდე აუცილებლად გასასწორებელი: პაროლები კლიენტის კოდში (`lib/auth-store.ts`), ავტორიზაცია მხოლოდ კლიენტზე.
- ✅ `ProtectedRoute`-ის hydration race — გასწორდა (`fix/protected-route-hydration`).
- საშუალო: ESLint კონფიგურირებული არ არის (build აიგნორებს ESLint-ს). ტიპის შეცდომები და დამოკიდებულებები — გასწორდა.
- საშუალო: მითითებული, მაგრამ `public/`-ში არ ჩანს: `images/og-image.jpg`, `fonts/inter.woff2`, `favicon.ico`, `screenshots/*`; manifest-ში `/compare`, რომელიც `app/`-ში არ არის.
- საშუალო: SEO — `metadataBase` = `vela.com` (უნდა იყოს `vela.avma.ge`), `hreflang` მარშრუტები არ არსებობს, `lang="es"` ფიქსირებული.
- Inter შრიფტი იტვირთება მხოლოდ `latin` subset-ით — ქართული ტექსტი შესამოწმებელია.

## UX კვლევა და გეგმა (branch `docs/ux-research-plan`, 2026-12-01)
- `docs/ux/ux-plan.md` — სინთეზი: პერსონები, კონკურენტების გაკვეთილები, MVP მოთხოვნები, სამიზნე ნავიგაცია, ეკრანები, i18n (next-intl), ეტაპები 0–5, გადაწყვეტილებები.
- `docs/ux/research-competitors.md` — 14 პლატფორმა, მომხმარებლის საჭიროებები წყაროებით, სამართლებრივი სიფრთხილე.
- `docs/ux/ux-audit.md` — 48 გვერდის აუდიტი, 20 პრობლემა ფაილების მითითებით.
- გადამოწმებული: აუდიტის 6 კრიტიკული მტკიცება კოდში; Open Prices — ესპანეთი 1 185 ფასი (API).
- **გადაწყვეტილებები მიღებულია (2026-12-01, რეკომენდაციები):** სამიზნე — ინგლისურენოვანი რეზიდენტები ესპანეთში (ესპანური მოგვიანებით); მონაცემები — დემო კატალოგი „Demo“ ნიშნით + ქვითრები; ქეშბექი/მიწოდება/გამოწერები/რეცეპტები — ნავიგაციიდან დამალვა + „Coming soon“, არაფერი იშლება; სიძველის ზღვარი — 7 დღე; i18n — next-intl.

## ეტაპი 0 — ბირთვის შეკეთება (branch `feat/phase0-core-flow`, 2026-12-01)
- **ერთი დემო კატალოგი** `lib/catalog.ts` (12 პროდუქტი, ყველა კატეგორია) — იყენებს ძიება, პროდუქტის გვერდი, deals და `/api/products`. ადრე 4 განსხვავებული ასლი იყო (პროდუქტის გვერდზე მხოლოდ 1 პროდუქტი).
- **ძიება:** ყველა ფილტრი (მაღაზია, კატეგორია, ბრენდი, ფასი, დალაგება) მოქმედებს; ფილტრების პანელი URL-იდან იტვირთება; მობილურზე „Apply“ პანელის შიგნით; „No results“ → „Clear“/„Browse categories“.
- **სია:** კითხულობს რეალურ კალათას (`useAppStore`), ჩატვირთვამდე skeleton; **„Where is your list cheapest?“** — მთელი სიის ჯამი თითო მაღაზიაში, აკლებულის ჩამონათვალით (უცნობი ≠ €0) + „Split across stores“; „You could save“ = შენი არჩევანი − ყველაზე იაფი ვარიანტი (`lib/list-totals.ts`). Clear list — დადასტურებით. label-ები +/−/წაშლა/მაღაზია.
- **Create list:** აღარ შლის არსებულ სიას; ზოგადი ნივთები → კატალოგის პროდუქტი (Bread → Baguette …) ან „No price data yet“ (`generic-` id, აღარ ეჯახება კატალოგის id-ებს).
- **სხვა:** მობილური redirect `/create-list`-ზე მოხსნილია („უკან“ მარყუჟი); `<html lang="en">`; გატეხილი ბმულები → არსებული გვერდები (`/help`,`/faq` → `/contact`; `/cookies` → `/privacy`; `/profile` → `/settings`); ახალი `/forgot-password` (დემოს გულწრფელი შეტყობინება); `#`-ზე მიმავალი „View“ ღილაკები ჩანს მხოლოდ რეალური ბმულით.
- **შემოწმება (ბრაუზერი):** ძიება და 6 ფილტრის კომბინაცია; პროდუქტები 2/4/7/12 იხსნება, 99 → Not found; 3 პროდუქტი „Add to List“-ით → სია, ჯამები ხელით გამოთვლილს ზუსტად ემთხვევა (Mercadona €7.13, Dia €7.35, Carrefour €7.79, Lidl/Alcampo 2/3, Split €6.77; მაღაზიის შეცვლა → „save €0.16“); Clear: Cancel ინახავს, Confirm ასუფთავებს; Create list: არსებული რჩება, Bread → Baguette, Butter → უფასოდ არა; მობილური: redirect არა, `lang=en`, overflow არა; მობილური ფილტრების Apply პანელში. `typecheck` 0, `build` ✅.
- **დარჩა (შემდეგი ეტაპები):** „Demo“ ნიშანი (ეტაპი 4); „Proceed to Checkout“ ჯერ ძირითადი CTA-ა (ეტაპი 3); ყალბი autocomplete და აშშ-ის სეზონური ჩანართი (ეტაპი 3); მობილური ტაბ-ბარი (ეტაპი 2); i18n (ეტაპი 1).

## შემდეგი ნაბიჯები (რიგით)
1. ✅ ფაილების ატვირთვა — branch `team-setup/agents-and-claude-md`.
2. ✅ build-ის სტაბილიზაცია — branch `fix/build-deps`.
2a. ✅ ტიპის შეცდომები 85 → 0 — branch `fix/type-errors`.
2b. ✅ დაცული გვერდების გადამისამართება — branch `fix/protected-route-hydration` (დარჩა: ESLint, v0-ის README).
3. **qa-security** — საბაზისო აუდიტი: ძირითადი ნაკადები და უსაფრთხოება (კოდის შეცვლის გარეშე).
4. **ბრენდი და ენები**: frontend-developer + copywriter — ძველი სახელების წაშლა, ქართული/ესპანური თარგმანები, `metadataBase` → `vela.avma.ge`.
5. **product-analyst** — ფასების შედარების MVP-ის სპეციფიკაცია (ძიება → პროდუქტი → ფასები მაღაზიებით → სია და ჯამი მაღაზიის მიხედვით).
6. **backend-developer** — Open Prices-ის ინტეგრაციის პროტოტიპი `app/api/products`-ში (მოკის ჩანაცვლება, დემო მონაცემები სარეზერვოდ).
