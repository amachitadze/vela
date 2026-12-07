/**
 * Content of the platform presentation page (/platform), in Georgian and English.
 * Kept in its own file because it is long, marketing-style copy. Every number is either sourced (see SOURCES)
 * or marked as an illustrative assumption. Nothing here is a measured result of the product.
 */

export type Lang = "ka" | "en"
export type L = { ka: string; en: string }

export const pick = (l: L, lang: Lang) => l[lang]

export const UI = {
  title: { ka: "Vela — პლატფორმის პრეზენტაცია", en: "Vela — platform presentation" } as L,
  present: { ka: "პრეზენტაციის რეჟიმი", en: "Presentation mode" } as L,
  exit: { ka: "დახურვა", en: "Close" } as L,
  prev: { ka: "წინა", en: "Previous" } as L,
  next: { ka: "შემდეგი", en: "Next" } as L,
  openLive: { ka: "გახსენი ცოცხალ დემოში", en: "Open in the live demo" } as L,
  needsLogin: { ka: "საჭიროა მაღაზიის დემო-ანგარიში", en: "Needs a store demo account" } as L,
  demoNote: {
    ka: "ეტაპი: ფუნქციონალური დემო. ციფრები და ფასები საილუსტრაციოა და გაზომილი შედეგი არ არის.",
    en: "Stage: working demo. Numbers and prices are illustrative, not measured results.",
  } as L,
}

export const CHAPTERS: { id: string; label: L }[] = [
  { id: "intro", label: { ka: "რა არის Vela", en: "What it is" } },
  { id: "why", label: { ka: "რატომ შეიქმნა", en: "Why it exists" } },
  { id: "shoppers", label: { ka: "მყიდველისთვის", en: "For shoppers" } },
  { id: "stores", label: { ka: "მაღაზიისთვის", en: "For stores" } },
  { id: "sales", label: { ka: "გაყიდვების ჩაშენება", en: "Where sales plug in" } },
  { id: "value", label: { ka: "ვის რა აქვს მოგება", en: "Who gains what" } },
  { id: "calc", label: { ka: "კალკულატორი", en: "Calculator" } },
  { id: "spain", label: { ka: "ესპანეთის ბაზარი", en: "Spanish market" } },
  { id: "gallery", label: { ka: "გალერეა", en: "Gallery" } },
  { id: "status", label: { ka: "სტატუსი და გეგმა", en: "Status and plan" } },
]

export interface Step {
  image: string
  title: L
  text: L
  href?: string
  login?: boolean
}

export const SHOPPER_STEPS: Step[] = [
  {
    image: "/platform/home.jpg",
    title: { ka: "1. მოძებნე ერთხელ", en: "1. Search once" },
    text: { ka: "ერთი საძიებო ველი ყველა სუპერმარკეტისთვის: პროდუქტი, ბრენდი, კატეგორია ან შტრიხკოდი.", en: "One search box for every supermarket: product, brand, category or barcode." },
    href: "/",
  },
  {
    image: "/platform/search.jpg",
    title: { ka: "2. შეადარე ფასები", en: "2. Compare prices" },
    text: { ka: "შედეგებში ჩანს ყველაზე იაფი მაღაზია. სპონსორირებული ბლოკი ყოველთვის მონიშნულია და ფასების რიგს არ ცვლის.", en: "Results show the cheapest store. A sponsored block is always labelled and never changes the price order." },
    href: "/search?q=leche",
  },
  {
    image: "/platform/product.jpg",
    title: { ka: "3. ნახე მაქსიმალური დანაზოგი", en: "3. See the possible saving" },
    text: { ka: "პროდუქტის გვერდი აჩვენებს ფასს ყველა მაღაზიაში, განახლების თარიღს და სხვაობას ყველაზე იაფსა და ყველაზე ძვირს შორის.", en: "The product page shows every store's price, when it was updated and the gap between cheapest and dearest." },
    href: "/product/off-8480000824776",
  },
  {
    image: "/platform/recipes.jpg",
    title: { ka: "4. მოამზადე რეცეპტით", en: "4. Cook from a recipe" },
    text: { ka: "„My Fridge“: შეიყვანე რაც გაქვს, Vela აჩვენებს რეცეპტებს და რა აკლია. აკლია? დაამატე სიაში უიაფეს მაღაზიასთან.", en: "“My Fridge”: enter what you have; Vela shows recipes and what is missing. Missing something? Add it to your list at the cheapest store." },
    href: "/blog",
  },
  {
    image: "/platform/store.jpg",
    title: { ka: "5. გახსენი მაღაზიის გვერდი", en: "5. Open the store's page" },
    text: { ka: "აქციები, პროდუქცია, პოსტები, ჟურნალი, საათები და ფილიალები ერთ გვერდზე; „ახლა ღიაა“ სტატუსით.", en: "Sales, products, posts, magazine, hours and branches on one page, with an “open now” status." },
    href: "/supermarket/mercadona-1",
  },
]

export const STORE_STEPS: Step[] = [
  {
    image: "/platform/store-editor.jpg",
    title: { ka: "1. შექმენი საკუთარი გვერდი", en: "1. Build your own page" },
    text: { ka: "ლოგო, ქავერი, სლოგანი, ამბავი, საათები, ფილიალები, სოც. ბმულები. პატარა მაღაზიას, რომელსაც ვებგვერდი არ აქვს, ეს ვებგვერდად გამოადგება.", en: "Logo, cover, slogan, story, hours, branches, social links. For a small shop with no website, this becomes one." },
    href: "/partner/store-page",
    login: true,
  },
  {
    image: "/platform/prices.jpg",
    title: { ka: "2. შეიყვანე ფასები", en: "2. Enter your prices" },
    text: { ka: "მაღაზია მხოლოდ საკუთარ ფასებს ცვლის; მყიდველი ცვლილებას მაშინვე ხედავს ძიებაში, პროდუქტის გვერდზე და რეცეპტებში.", en: "A store edits only its own prices; shoppers see every change at once in search, product pages and recipes." },
    href: "/partner/dashboard",
    login: true,
  },
  {
    image: "/platform/promote-sale.jpg",
    title: { ka: "3. გაუშვი აქცია", en: "3. Run a sale" },
    text: { ka: "აირჩიე პროდუქტი, ფასდაკლება და ვადა. ფასი თავისით მცირდება, ძველი ფასი გადახაზულად ჩანს და ვადის ბოლოს უბრუნდება.", en: "Pick a product, discount and duration. The price drops by itself, the old price shows crossed out and returns when it ends." },
    href: "/partner/promote",
    login: true,
  },
  {
    image: "/platform/promote-campaign.jpg",
    title: { ka: "4. გაუშვი რეკლამა", en: "4. Launch an ad" },
    text: { ka: "აირჩიე სად ჩანდეს (ძიება, რეცეპტი, მთავარი გვერდი), რისთვის იხდი (1000 ნახვა ან კლიკი) და ბიუჯეტი. ხარჯი ითვლება სერვერზე, ბიუჯეტი არ გადაიჭარბება.", en: "Choose where it shows (search, recipe, home), what you pay for (1,000 views or clicks) and a budget. Spend is counted on the server and never exceeds the budget." },
    href: "/partner/promote",
    login: true,
  },
  {
    image: "/platform/promote-plans.jpg",
    title: { ka: "5. აირჩიე გეგმა", en: "5. Pick a plan" },
    text: { ka: "Basic, Growth, Premium: რაც უფრო მაღალია გეგმა, მით მეტი სარეკლამო ადგილი იხსნება. ფასები საილუსტრაციოა, გადახდა ჯერ არ არის ჩართული.", en: "Basic, Growth, Premium: a higher plan unlocks more ad placements. Prices are illustrative and payment is not connected yet." },
    href: "/partner/promote",
    login: true,
  },
  {
    image: "/platform/stats.jpg",
    title: { ka: "6. მიყევი შედეგს", en: "6. Follow the result" },
    text: { ka: "ნახვები, კლიკები, სიაში დამატებები და სავარაუდო გაყიდვები. ახლა ეს გრაფიკები დემოა, რეალური ტრაფიკის მიერთებამდე.", en: "Views, clicks, list additions and estimated sales. These charts are demo data until real traffic is connected." },
    href: "/partner/stats",
    login: true,
  },
]

export interface Touchpoint {
  name: L
  where: L
  status: "demo" | "built" | "planned"
  href?: string
}

export const TOUCHPOINTS: Touchpoint[] = [
  { name: { ka: "სპონსორირებული შედეგი ძიებაში", en: "Sponsored search result" }, where: { ka: "ძიების შედეგების თავში, როცა პროდუქტი ემთხვევა", en: "Top of search results when the product matches" }, status: "built", href: "/search?q=leche" },
  { name: { ka: "სპონსორირებული ადგილი რეცეპტში", en: "Recipe shopping slot" }, where: { ka: "„Shop this recipe“ ბლოკში — მყიდველს რეცეპტი უკვე აქვს", en: "Inside “Shop this recipe” — the buyer already has a recipe" }, status: "built", href: "/blog" },
  { name: { ka: "აქცია მაღაზიის გვერდზე", en: "Sale on the store page" }, where: { ka: "ფასი მცირდება ძიებაშიც, პროდუქტზეც და მაღაზიის გვერდზეც", en: "The price drops in search, product page and store page" }, status: "built", href: "/supermarket/mercadona-1" },
  { name: { ka: "ყოველკვირეული ჟურნალი", en: "Weekly magazine" }, where: { ka: "ესპანური და ევროპული მაღაზიების ჟურნალები მაღაზიის გვერდზე, პროდუქტებზე ბმულით", en: "Spanish and European stores' leaflets on the store page, linking to products" }, status: "built", href: "/supermarket/mercadona-1" },
  { name: { ka: "ბანერი მთავარ გვერდზე", en: "Home page banner" }, where: { ka: "ფართო ცნობადობა: ახალი ფილიალი ან მასშტაბური აქცია. ბილდერში არის, მთავარ გვერდზე ჯერ არ ჩანს", en: "Broad awareness: a new branch or big sale. In the builder, not yet shown on the home page" }, status: "planned" },
  { name: { ka: "„იყიდე მიწოდებით / აიღე მაღაზიაში“", en: "“Buy with delivery / click & collect”" }, where: { ka: "სიიდან პირდაპირ შეკვეთა მაღაზიაში ან კურიერთან; საკომისიო გაყიდვიდან", en: "Order from the list straight to the store or a courier; commission on sales" }, status: "planned" },
  { name: { ka: "ლოიალობა და ქეშბექი", en: "Loyalty and cashback" }, where: { ka: "ქვითრის ატვირთვა და ჯილდოები; მაღაზია აფინანსებს ქეშბექს. ახლა სიმულაციაა", en: "Receipt upload and rewards, funded by the store. A simulation today" }, status: "demo" },
]

export const VALUE = {
  partner: {
    title: { ka: "პატარა და რეგიონული მაღაზია (პარტნიორი)", en: "Small and regional store (partner)" } as L,
    points: [
      { ka: "საკუთარი ვებგვერდი და ინფორმაციის გავრცელების არხი გვერდის შექმნის გარეშე", en: "A website and a channel to its customers, with no site to build" },
      { ka: "პირდაპირ ხვდება იმ მყიდველთან, რომელიც ახლა ფასებს ადარებს ან რეცეპტს ამზადებს", en: "Reaches the shopper who is comparing prices or cooking right now" },
      { ka: "იხდის ნახვაზე ან კლიკზე; ბიუჯეტს თავად ზღუდავს, მინიმალური ჩართვა უფასოა (Basic)", en: "Pays per view or per click; sets its own cap; the entry plan (Basic) is free" },
      { ka: "ხედავს რა მუშაობს: ნახვები, კლიკები, სიაში დამატებები", en: "Sees what works: views, clicks, list additions" },
    ],
  },
  market: {
    title: { ka: "დიდი ქსელი (მარკეტი)", en: "Large chain (market)" } as L,
    points: [
      { ka: "ფასების შედარებისას კონკურენტებს შორის გამორჩევა და აქციის პირდაპირ მიტანა მყიდველამდე", en: "Stands out in side-by-side price comparison and puts a sale in front of the shopper" },
      { ka: "რეცეპტის მომენტი: ინგრედიენტი ჩანს მაშინ, როცა მყიდველი ყიდვას გეგმავს", en: "The recipe moment: the ingredient shows when the shopper is planning to buy" },
      { ka: "ყველა ფილიალი ერთ გვერდზე, საათებით და უახლოესი ფილიალის მითითებით", en: "All branches on one page with hours and nearest-branch sorting" },
      { ka: "გაზომვადი რეკლამა; დიდ ქსელებს საკუთარი retail-media უკვე აქვთ, ამიტომ მათი მზაობა გადასამოწმებელია", en: "Measurable ads; large chains already run their own retail media, so their willingness to pay must be verified" },
    ],
  },
  vela: {
    title: { ka: "Vela", en: "Vela" } as L,
    points: [
      { ka: "შემოსავალი მაღაზიისგან: ყოველთვიური გეგმა + სპონსორირებული განთავსება + (მომავალში) საკომისიო", en: "Revenue from stores: monthly plan + sponsored placement + (later) commission" },
      { ka: "მყიდველისთვის სერვისი უფასოა; რეკლამა მონიშნულია და ფასების რიგს არ ცვლის", en: "Free for shoppers; ads are labelled and never change price order" },
      { ka: "შედარებადი პროდუქტები (მაგ. Idealo) მერჩანტისგან იღებენ კლიკით ან გაყიდვით — ეს მოდელი ცნობილია", en: "Comparable products (e.g. Idealo) earn from merchants per click or sale, so the model is known" },
    ],
  },
}

export const SPAIN = {
  chains: [
    { name: "Mercadona", share: 27.2 },
    { name: "Carrefour", share: 9.0 },
    { name: "Lidl", share: 7.3 },
    { name: "Dia", share: 4.0 },
    { name: "Alcampo", share: 2.8 },
  ],
  facts: [
    { value: "9 / 10", text: { ka: "ესპანელი ადარებს ფასებს ყიდვამდე (Ipsos, 2026, Vozpópuli-ს მიხედვით)", en: "Spaniards compare prices before buying (Ipsos, 2026, via Vozpópuli)" } },
    { value: "€1 310", text: { ka: "საშუალო წლიური დანაზოგი მაღაზიის/ქალაქის სწორი არჩევით (OCU, 2026)", en: "average yearly saving by choosing the right store/city (OCU, 2026)" } },
    { value: "7.2%", text: { ka: "ხარჯის ციფრული მყიდველების წილი (ASEDAS, 2025)", en: "share of grocery spend by digital shoppers (ASEDAS, 2025)" } },
    { value: "~50%", text: { ka: "ბრუნვის ხუთი ქსელი ფარავს (Mercadona ~27–30%; წყაროები განსხვავდება)", en: "of sales are covered by five chains (Mercadona ~27–30%; sources differ)" } },
  ],
  caveat: {
    ka: "ონლაინ სურსათის ბაზრის ზომა ვერ დადასტურდა: ორი წყარო დაახლოებით 4-ჯერ განსხვავდება, ამიტომ ბაზრის მოცულობას არ ვასახელებთ.",
    en: "The size of the online grocery market could not be verified: two sources differ about 4x, so we do not quote a market volume.",
  } as L,
}

export const STATUS_ROWS: { module: L; state: "ok" | "built" | "demo" | "plan"; note: L }[] = [
  { module: { ka: "სიები, ანგარიშები, მაღაზიის ფასების მართვა, build/CI", en: "Lists, accounts, store price management, build/CI" }, state: "ok", note: { ka: "შემოწმებულია", en: "Verified" } },
  { module: { ka: "ფასების შედარება, რეცეპტები, აქციები და რეკლამა, მაღაზიის გვერდი, admin, ბაზა", en: "Price comparison, recipes, sales and ads, store page, admin, database" }, state: "built", note: { ka: "აშენებულია; სრული QA ჯერ არ ყოფილა; ფასიანი პროდუქტი ~15-ია", en: "Built; no full QA yet; only ~15 products have prices" } },
  { module: { ka: "ტრაფიკი, სტატისტიკა, შემოსავლის მოდელი, მაღაზიის ნიმუში", en: "Traffic, statistics, revenue model, sample store content" }, state: "demo", note: { ka: "დემო მონაცემია — რეალური ტრაფიკი არ არის", en: "Demo data — there is no real traffic" } },
  { module: { ka: "გადახდა და ბილინგი, რეალური ფასების წყარო, ფაილების ატვირთვა, ka/es, ავტო-ტესტები", en: "Payment and billing, real price source, file uploads, ka/es, automated tests" }, state: "plan", note: { ka: "გეგმაა; პროვაიდერებს დამფუძნებელი ირჩევს", en: "Planned; providers are the founder's choice" } },
]

export const RISKS: L[] = [
  { ka: "ფასების მონაცემი: საკმარისი და კანონიერი წყარო ჯერ არ არის", en: "Price data: a sufficient and lawful source is not in place yet" },
  { ka: "მონეტიზაცია: ფასები და CTR საილუსტრაციოა, ჯერ არავის უყიდია", en: "Monetisation: prices and click rates are illustrative; nobody has bought yet" },
  { ka: "ორმხრივი ბაზარი: მაღაზიები ჯერ არ ჩართულა", en: "Two-sided market: stores are not on board yet" },
  { ka: "იურიდიული: GDPR, რეკლამის მარკირება, მონაცემების შეგროვება", en: "Legal: GDPR, ad labelling, data collection" },
]

export const PILOT: L[] = [
  { ka: "3–5 პატარა ან რეგიონული მაღაზია ესპანეთში", en: "3–5 small or regional stores in Spain" },
  { ka: "ფასები მაღაზიისგან წერილობითი თანხმობით; იურისტის დასკვნა", en: "Prices from the store with written consent; a lawyer's opinion" },
  { ka: "ვზომავთ: ფასების სიზუსტე, რეალური ტრაფიკი და CTR, მზაობა გადასახდელად, ნახვა თუ კლიკი", en: "Measure: price accuracy, real traffic and click rate, willingness to pay, views vs clicks" },
  { ka: "გადახდას ვრთავთ მხოლოდ ამის შემდეგ", en: "Payment is switched on only after that" },
]

export const GALLERY: { image: string; title: L; href: string; login?: boolean }[] = [
  { image: "/platform/home.jpg", title: { ka: "მთავარი გვერდი", en: "Home" }, href: "/" },
  { image: "/platform/search.jpg", title: { ka: "ძიება და სპონსორირებული ბლოკი", en: "Search and sponsored block" }, href: "/search?q=leche" },
  { image: "/platform/product.jpg", title: { ka: "პროდუქტი და ფასები მაღაზიებში", en: "Product and store prices" }, href: "/product/off-8480000824776" },
  { image: "/platform/recipes.jpg", title: { ka: "რეცეპტები და My Fridge", en: "Recipes and My Fridge" }, href: "/blog" },
  { image: "/platform/store.jpg", title: { ka: "მაღაზიის საჯარო გვერდი", en: "Public store page" }, href: "/supermarket/mercadona-1" },
  { image: "/platform/store-editor.jpg", title: { ka: "მაღაზიის გვერდის რედაქტორი", en: "Store page editor" }, href: "/partner/store-page", login: true },
  { image: "/platform/prices.jpg", title: { ka: "მაღაზიის ფასების მართვა", en: "Store price management" }, href: "/partner/dashboard", login: true },
  { image: "/platform/promote-plans.jpg", title: { ka: "გეგმები", en: "Plans" }, href: "/partner/promote", login: true },
  { image: "/platform/promote-campaign.jpg", title: { ka: "რეკლამის ბილდერი და პროგნოზი", en: "Ad builder and forecast" }, href: "/partner/promote", login: true },
  { image: "/platform/promote-sale.jpg", title: { ka: "აქცია და ტესტ-ტრაფიკი", en: "Sales and test traffic" }, href: "/partner/promote", login: true },
  { image: "/platform/stats.jpg", title: { ka: "მაღაზიის სტატისტიკა (დემო)", en: "Store statistics (demo)" }, href: "/partner/stats", login: true },
  { image: "/platform/admin-overview.jpg", title: { ka: "Super admin: მიმოხილვა", en: "Super admin: overview" }, href: "/admin?tab=overview", login: true },
  { image: "/platform/admin-revenue.jpg", title: { ka: "Super admin: მაღაზიები და შემოსავალი (დემო)", en: "Super admin: stores and revenue (demo)" }, href: "/admin?tab=revenue", login: true },
]

export const SOURCES: { label: string; url: string }[] = [
  { label: "Ipsos via Vozpópuli (2026)", url: "https://www.vozpopuli.com/economia/la-cesta-de-la-compra-se-convierte-en-un-sudoku-nueve-de-cada-diez-espanoles-cotejan-precios-para-rascar-hasta-un-10-de-ahorro.html" },
  { label: "OCU (2026)", url: "https://www.ocu.org/organizacion/prensa/notas-de-prensa/2026/supermercados250926" },
  { label: "ASEDAS / ESM Magazine (2025)", url: "https://www.esmmagazine.com/retail/nearly-a-third-of-spanish-consumers-prefer-hybrid-grocery-shopping-asedas-315843" },
  { label: "Supermarket shares: RetailDetail / Olive Press (2026)", url: "https://www.theolivepress.es/spain-news/2026/01/27/mercadona-remains-the-shoppers-favourite-in-spain-with-almost-a-third-of-all-supermarket-sales" },
]
