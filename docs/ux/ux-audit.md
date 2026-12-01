# Vela — UX აუდიტი (კოდის მიხედვით)

თარიღი: 2026-12-01 · ux-ui-designer · მხოლოდ კოდის წაკითხვით (ბრაუზერში არ გაშვებულა).
მენეჯერის გადამოწმება კოდში ✅: `/list` სთორს არ კითხულობს · პროდუქტის მოკში მხოლოდ `id: "1"` · „Clear List“ არ მუშაობს · `search-results` ფილტრებს არ კითხულობს · `<html lang="es">` · მობილური redirect `router.push`-ით.

## 1. ინფორმაციის არქიტექტურა
**48 გვერდი:**
- **ბირთვი:** `/`, `/search`, `/product/[id]`, `/list`, `/create-list`, `/saved-lists`, `/list/share`, `/categories`, `/deals`, `/deals/all`, `/markets`, `/supermarket/[id]`, `/favorites`
- **ანგარიში:** `/login`, `/register`, `/settings`, `/statistics`, `/loyalty-cards`, `/orders`, `/orders/[id]`, `/rewards`, `/profile/contributions`
- **მეორეხარისხოვანი:** `/list/checkout`, `/list/payment`, `/pricing`, `/blog`, `/blog/recipes/[id]`, `/blog/new`, `/saved-recipes`
- **კომპანია/იურიდიული:** `/about`, `/contact`, `/privacy`, `/terms`, `/sitemap`
- **B2B:** `/partner-program`, `/partner-register`, `/partner-success`, `/partner/dashboard`, `/partner/analytics`, `/partner/ads/create`
- **ადმინი:** `/admin/analytics`, `/admin/brand`, `/admin/deals`, `/admin/marketplace`, `/admin/marketplace/new`, `/admin/monetization` — ⚠️ პირველი სამი `ProtectedRoute`-ის გარეშეა (qa-security)
- **შიდა/დემო:** `/test-users`, `/translations` („Wisely“, 8 ენა)

**გატეხილი ბმულები (404):** `/help` (`components/header.tsx:682`), `/faq`, `/cookies` (`components/footer.tsx:116,170`), `/forgot-password` (`app/login/page.tsx:86`), `/profile` (`app/profile/contributions/page.tsx:171`), `/compare` (manifest).

**ნავიგაციის პრობლემები** (`components/header.tsx`): 4 ჩამოსაშლელი, 17 ბმული; პროფილის მენიუში 12 პუნქტი; „Current List“ და „Create New List“ — ორი გვერდი ერთი სიისთვის; მობილური მენიუს ბმულები `<button onClick=router.push>` (არ არის ბმული ეკრანის წამკითხველისთვის/ახალ ჩანართში); header `isMounted`-მდე `null` → SSR-ში არ ჩანს, layout shift; „Download Our App“ არარსებულ აპზე.

## 2. ძირითადი ნაკადები
**(a) ძიება → პროდუქტი**
1. `components/search-bar.tsx` — ყალბი autocomplete (`${query} Olive Oil`); „Seasonal“ ჩანართი აშშ-ის დღესასწაულებით.
2. `/search` — 6 მოკ-პროდუქტი; ზოგ კატეგორიაზე „No products found“ ალტერნატივის გარეშე.
3. `components/search-filters.tsx` URL-ს ცვლის, `search-results` არ კითხულობს → sort/მაღაზია/ფასი არ მოქმედებს; მრავალი `category` იკარგება.
4. მობილურზე „Apply Filters“ `SheetContent`-ის გარეთაა (სტრ. 239).
5. სკანერი → `/search?barcode=`, გვერდი პარამეტრს არ კითხულობს.
6. `/product/[id]` — მხოლოდ `id: "1"` → ძიების, deals-ისა და სიის ბმულების უმეტესობა „Not found“. **ჩიხი.**
7. ჩატვირთვა = ტექსტი; `error.tsx` / `not-found.tsx` არცერთ მარშრუტზე.

**(b) სია → ჯამები**
1. „Add to List“ toast + header-ის რაოდენობა მუშაობს.
2. **`components/shopping-list.tsx:27,70` — ჩაწერილი `initialItems`, სთორი არა** → დამატებული არ ჩანს; `/saved-lists`-ის ჩატვირთვაც.
3. „Clear List“ (`app/list/page.tsx:37`) — `onClick`-ის გარეშე.
4. „Price Comparison“ აჯგუფებს **არჩეული მაღაზიის** მიხედვით და არა „მთელი კალათა მაღაზია X-ში“ → „1 of 3 items available“ შეცდომაში შემყვანი; მთავარ კითხვას არ პასუხობს.
5. „Potential Savings“ — ფინანსურად უაზრო სხვაობა.
6. ძირითადი CTA „Proceed to Checkout“ (მიწოდება) — MVP-ს არ ემთხვევა.
7. რაოდენობის ღილაკები 32px, label-ის გარეშე; მაღაზიის `<select>`-ს label არ აქვს; ნაგვის ხატულას `aria-label` არა.

**(c) პირველი ვიზიტი** — „How It Works“ მიწოდებას გვპირდება; არ ჩანს რომელი მაღაზიები/ქალაქი/როდის განახლდა/რომ დემოა; `/create-list` ითხოვს ავტორიზაციას, `/list` — არა; login ყოველთვის `/`-ზე აბრუნებს.

**(d) მობილური** — `app/page.tsx:21` `router.push("/create-list")` → „უკან“ მარყუჟი, ცარიელი ეკრანი redirect-მდე; `components/create-list-form.tsx` — ფასის გარეშე პროდუქტები (`price: 0`), `clearShoppingList()` დადასტურების გარეშე, state reload-ზე იკარგება, Enter არაფერს აკეთებს, შეთავაზებები `div onClick`.

## 3. ფასების ჩვენება — რა აკლია ნდობისთვის
ერთეულის ფასი (€/kg, €/L) — არსად · თარიღი და წყარო — არსად · მაღაზიის ვიზუალური ნიშანი (ExternalLink `#`-ზე, `search-results.tsx:203`) · აქციის პირობები (ვადა, ლოიალობის ბარათი, 2x1) · „არ არის / ფასი უცნობია“ ≠ €0 · ფასის ისტორია `Math.random()` (`components/price-history-chart.tsx:22`) · „Cheapest: Lidl €3.49 · €0.76 less than Carrefour“ ხაზი · `Yuka` ქულა მოკ-რიცხვით.

## 4. ხელმისაწვდომობა და მობილური ერგონომიკა
- `<html lang="es">` (`app/layout.tsx:104`) → `en`.
- `Link` > `Button` ჩადგმა (`header.tsx:551,559`, `list/page.tsx`, `search-results.tsx:213`, `product/[id]:380`) → `Button asChild`.
- ხატულა-ღილაკები სახელის გარეშე: გული (`search-results.tsx:168`), ExternalLink, ნაგავი, +/-, PWA დახურვა (24px).
- Combobox ARIA არასრული; „Recent/Popular“ კლავიატურით მიუწვდომელი; `create-list-form.tsx:298` ინპუტი label-ის გარეშე.
- შეხების ზონა < 44px: რაოდენობა, `h-8` ღილაკები, ფილტრების checkbox-ები, dropdown-ის „X“.
- Sheet-ებს `SheetTitle` არ აქვს (`header.tsx:141`, `search-bar.tsx:592`).
- მთავარი მოქმედებები მობილურზე ცერით მიუწვდომელია → sticky ქვედა ზოლი.
- PWA prompt (`components/pwa-install-prompt.tsx`) — `localStorage.isAuthorized`-ზე დამოკიდებული, რომელსაც არავინ წერს → არასოდეს ჩნდება; 12 სთ ინტერვალი; `alert()`.

## 5. i18n
დღეს: `lib/translations.ts` (`"use client"`, en/es/ka, „Wisely“), ენა `user.language`-დან (სტუმარს ვერ შეუცვლის), 7 ფაილში; ~40 გვერდი ტექსტს კოდში წერს; ნედლი გასაღები `product.by_choosing_best_price` (`app/product/[id]/page.tsx:336`); `€${n.toFixed(2)}`, `toLocaleDateString("es-ES")`.
რეკომენდაცია — next-intl URL-ის ენის გარეშე (დეტალები: `ux-plan.md` §7).

## 6. პრიორიტეტები
**კრიტიკული:** (1) `/list` სთორს არ კითხულობს · (2) პროდუქტი მხოლოდ id 1 · (3) სიის ჯამები არასწორ კითხვას პასუხობს, უცნობი = €0 · (4) მობილური redirect-ის მარყუჟი; create-list შლის სიას დადასტურების გარეშე
**მაღალი:** (5) ფილტრები/sort, „Apply“ sheet-ის გარეთ · (6) ყალბი autocomplete, აშშ-ის სეზონური · (7) ერთეულის ფასი/თარიღი/წყარო, `Math.random` ისტორია · (8) გატეხილი ბმულები · (9) გადატვირთული ნავიგაცია, ტაბ-ბარის გარეშე · (10) კოდში ჩაწერილი ტექსტები, `lang="es"`, ნედლი გასაღები
**საშუალო:** (11) error/not-found/loading · (12) header `null` mount-მდე · (13) `Link`>`Button`, label-ები, < 44px · (14) Clear List · (15) login `returnTo`, დაცვის არათანმიმდევრობა · (16) PWA prompt
**დაბალი:** (17) „How It Works“ მიწოდება, footer-ის placeholder-ები · (18) `/test-users`, `/translations` საჯარო · (19) `SheetTitle` · (20) „Compare Precios“ metadata-ში (`app/search/page.tsx:9`, `app/list/page.tsx:9`)
