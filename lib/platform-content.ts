/**
 * Content of the platform presentation page (/platform), in Georgian and English.
 * Kept in its own file because it is long, marketing-style copy. Every number is either sourced (see SOURCES)
 * or marked as an example/assumption. Nothing here is a measured result of the product.
 * Copy written with the copywriter agent; structure reviewed with the ux-ui-designer agent (2026-12-07).
 */

export type Lang = "ka" | "en"
export type L = { ka: string; en: string }

export const pick = (l: L, lang: Lang) => l[lang]

export const UI = {
  title: { ka: "Vela — პლატფორმის გაცნობა", en: "Vela — platform overview" } as L,
  present: { ka: "პრეზენტაციის რეჟიმი", en: "Presentation mode" } as L,
  exit: { ka: "დახურვა", en: "Close" } as L,
  prev: { ka: "წინა", en: "Previous" } as L,
  next: { ka: "შემდეგი", en: "Next" } as L,
  openLive: { ka: "გახსენი დემოში", en: "Open in the demo" } as L,
  needsLogin: { ka: "საჭიროა მაღაზიის სატესტო ანგარიში", en: "Needs a test store account" } as L,
  demoNote: {
    ka: "ეტაპი: მოქმედი დემო. ციფრები და ფასები მაგალითია და რეალური შედეგი არ არის.",
    en: "Stage: working demo. Numbers and prices are examples, not real results.",
  } as L,
}

export const CHAPTERS: { id: string; label: L }[] = [
  { id: "intro", label: { ka: "რა არის Vela", en: "What Vela is" } },
  { id: "why", label: { ka: "რატომ შევქმენით", en: "Why we built it" } },
  { id: "shoppers", label: { ka: "მყიდველისთვის", en: "For shoppers" } },
  { id: "stores", label: { ka: "მაღაზიისთვის", en: "For stores" } },
  { id: "sales", label: { ka: "სად ჩანს რეკლამა", en: "Where ads appear" } },
  { id: "value", label: { ka: "ვის რა სარგებელი აქვს", en: "Who gains what" } },
  { id: "calc", label: { ka: "კალკულატორი", en: "Calculator" } },
  { id: "status", label: { ka: "სად ვართ და რა შემდეგია", en: "Where we are, what's next" } },
  { id: "spain", label: { ka: "ესპანეთის ბაზარი", en: "The Spanish market" } },
  { id: "gallery", label: { ka: "გალერეა", en: "Gallery" } },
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
    title: { ka: "1. მოძებნეთ ერთხელ", en: "1. Search once" },
    text: { ka: "ერთი საძიებო ველი ყველა სუპერმარკეტისთვის. ეძებეთ პროდუქტი, ბრენდი, კატეგორია ან შტრიხკოდი.", en: "One search box for every supermarket. Look up a product, brand, category or barcode." },
    href: "/",
  },
  {
    image: "/platform/search.jpg",
    title: { ka: "2. შეადარეთ ფასები", en: "2. Compare prices" },
    text: { ka: "პროდუქტის გვერდზე ჩანს ფასი თითოეულ მაღაზიაში, განახლების თარიღი და სხვაობა ყველაზე დაბალ და ყველაზე მაღალ ფასს შორის. რეკლამა ყოველთვის მონიშნულია და ფასების რიგს არ ცვლის.", en: "The product page shows the price in each store, when it was last updated, and the gap between the lowest and the highest price. Ads are always labelled and never change the price order." },
    href: "/search?q=leche",
  },
  {
    image: "/platform/recipes.jpg",
    title: { ka: "3. მოამზადეთ რეცეპტით", en: "3. Cook from a recipe" },
    text: { ka: "„My Fridge“-ში ჩაწერეთ, რა გაქვთ სახლში. Vela აჩვენებს შესაფერის რეცეპტებს და იმას, რაც აკლია. გამოტოვებული პროდუქტი ერთ დაჭერით ემატება სიას იმ მაღაზიასთან, სადაც ყველაზე იაფია.", en: "In “My Fridge”, enter what you have at home. Vela shows matching recipes and what you are missing. Add a missing item to your list in one tap, at the store where it costs least." },
    href: "/blog",
  },
  {
    image: "/platform/store.jpg",
    title: { ka: "4. გახსენით მაღაზიის გვერდი", en: "4. Open the store's page" },
    text: { ka: "აქციები, პროდუქცია, პოსტები, ჟურნალი, სამუშაო საათები და ფილიალები ერთ გვერდზეა. გვერდზე წერია, ახლა ღიაა თუ დახურული.", en: "Sales, products, posts, the weekly leaflet, opening hours and branches are on one page. It also shows whether the store is open right now." },
    href: "/supermarket/mercadona-1",
  },
]

export const STORE_STEPS: Step[] = [
  {
    image: "/platform/store-editor.jpg",
    title: { ka: "1. შექმენით თქვენი გვერდი", en: "1. Build your page" },
    text: { ka: "დაამატეთ ლოგო, ქავერი, სლოგანი, მაღაზიის ამბავი, სამუშაო საათები, ფილიალები და სოციალური ქსელების ბმულები. თუ საკუთარი საიტი არ გაქვთ, ეს გვერდი საიტის ადგილს დაიკავებს.", en: "Add your logo, cover, slogan, story, opening hours, branches and social links. If you have no website, this page can serve as one." },
    href: "/partner/store-page",
    login: true,
  },
  {
    image: "/platform/prices.jpg",
    title: { ka: "2. ჩაწერეთ თქვენი ფასები", en: "2. Enter your prices" },
    text: { ka: "მაღაზია მხოლოდ საკუთარ ფასებს ცვლის. მყიდველი ცვლილებას მაშინვე ხედავს ძიებაში, პროდუქტის გვერდზე და რეცეპტებში.", en: "A store can change only its own prices. Shoppers see each change straight away in search, on product pages and in recipes." },
    href: "/partner/dashboard",
    login: true,
  },
  {
    image: "/platform/promote-sale.jpg",
    title: { ka: "3. გამართეთ აქცია", en: "3. Run a sale" },
    text: { ka: "აირჩიეთ პროდუქტი, ფასდაკლება და ვადა. ფასი თავისით მცირდება, ძველი ფასი გადახაზული ჩანს, ვადის ბოლოს კი ფასი ძველს უბრუნდება.", en: "Pick a product, a discount and an end date. The price drops on its own and the old price shows crossed out. When the sale ends, the price goes back." },
    href: "/partner/promote",
    login: true,
  },
  {
    image: "/platform/promote-campaign.jpg",
    title: { ka: "4. გაუშვით რეკლამა", en: "4. Start an ad" },
    text: { ka: "აირჩიეთ, სად გამოჩნდეს რეკლამა (ძიებაში, რეცეპტში ან მთავარ გვერდზე), რისთვის გადაიხდით (ყოველ 1 000 ნახვაზე თუ ყოველ კლიკზე) და რა თანხას გამოყოფთ. ხარჯი ავტომატურად ითვლება და დადებულ თანხას არ აღემატება.", en: "Choose where the ad appears (search, a recipe or the home page), what you pay for (every 1,000 views or every click) and your budget. Spending is counted automatically and never goes above the budget." },
    href: "/partner/promote",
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
  { name: { ka: "რეკლამა ძიების შედეგებში", en: "Ad in search results" }, where: { ka: "ძიების შედეგების თავში, როცა პროდუქტი ემთხვევა მოძებნილს", en: "At the top of search results, when the product matches what was searched" }, status: "built", href: "/search?q=leche" },
  { name: { ka: "რეკლამა რეცეპტში", en: "Ad inside a recipe" }, where: { ka: "ბლოკში „Shop this recipe“. მყიდველს რეცეპტი უკვე აქვს და ინგრედიენტი სჭირდება", en: "In the “Shop this recipe” block. The shopper already has a recipe and needs the ingredient" }, status: "built", href: "/blog" },
  { name: { ka: "აქცია მაღაზიის გვერდზე", en: "Sale on the store page" }, where: { ka: "ფასი მცირდება ძიებაშიც, პროდუქტის გვერდზეც და მაღაზიის გვერდზეც", en: "The price drops in search, on the product page and on the store page" }, status: "built", href: "/supermarket/mercadona-1" },
  { name: { ka: "ყოველკვირეული ჟურნალი", en: "Weekly leaflet" }, where: { ka: "ესპანური და ევროპული მაღაზიების ჟურნალები მაღაზიის გვერდზეა. ჟურნალიდან პროდუქტზე გადასვლა შეიძლება", en: "Spanish and European stores' leaflets sit on the store page, with links to the products" }, status: "built", href: "/supermarket/mercadona-1" },
  { name: { ka: "ბანერი მთავარ გვერდზე", en: "Home page banner" }, where: { ka: "ბევრ ადამიანამდე მისაღწევად, მაგალითად ახალი ფილიალის ან დიდი აქციის შესახებ. რეკლამის შექმნის ეკრანზე უკვე არის, მთავარ გვერდზე ჯერ არ ჩანს", en: "Reaches many people, for example for a new branch or a big sale. It is in the ad-creation screen but does not show on the home page yet" }, status: "planned" },
  { name: { ka: "შეკვეთა: მიწოდებით ან მაღაზიიდან წასაღებად", en: "Order: delivery or pick-up" }, where: { ka: "მყიდველი სიიდან პირდაპირ უკვეთავს მაღაზიას ან კურიერს. Vela-ს გაყიდვიდან პროცენტი ერგება", en: "The shopper orders from the list straight from the store or a courier. Vela takes a percentage of each sale" }, status: "planned" },
  { name: { ka: "ბონუსები და ქეშბექი", en: "Rewards and cashback" }, where: { ka: "მყიდველი ტვირთავს ქვითარს და იღებს ბონუსს. ბონუსს მაღაზია აფინანსებს. ახლა ეს მხოლოდ იმიტაციაა", en: "The shopper uploads a receipt and gets a reward, paid for by the store. For now this is only a simulation" }, status: "demo" },
]

export const VALUE = {
  partner: {
    title: { ka: "პატარა და რეგიონული მაღაზია (პარტნიორი)", en: "Small and regional stores (partners)" } as L,
    points: [
      { ka: "საკუთარი გვერდი და მყიდველებთან დაკავშირების გზა, საიტის აწყობის გარეშე", en: "Its own page and a way to reach customers, with no website to build" },
      { ka: "ხვდება მყიდველს ზუსტად იმ დროს, როცა ის ფასებს ადარებს ან რეცეპტით ამზადებს", en: "Meets the shopper exactly when they are comparing prices or cooking" },
      { ka: "იხდის ნახვაზე ან კლიკზე, ბიუჯეტს თვითონ ზღუდავს. საწყისი გეგმა (Basic) უფასოა", en: "Pays per view or per click and sets its own budget limit. The starter plan (Basic) is free" },
      { ka: "ხედავს, რა მუშაობს: ნახვებს, კლიკებს, სიაში დამატებებს", en: "Sees what works: views, clicks and list additions" },
    ],
  },
  market: {
    title: { ka: "დიდი ქსელი (მარკეტი)", en: "Large chains (supermarkets)" } as L,
    points: [
      { ka: "ფასების შედარებისას ჩანს კონკურენტებს შორის და აქციას პირდაპირ მყიდველს უჩვენებს", en: "Stands out when prices are compared side by side and puts its sale in front of the shopper" },
      { ka: "რეცეპტის მომენტი: პროდუქტი ჩანს მაშინ, როცა მყიდველი ყიდვას გეგმავს", en: "The recipe moment: the product appears just as the shopper plans to buy" },
      { ka: "ყველა ფილიალი ერთ გვერდზეა, სამუშაო საათებით და უახლოესი ფილიალის მითითებით", en: "All branches are on one page, with opening hours and the nearest branch first" },
      { ka: "რეკლამის შედეგი გაზომვადია. მაგრამ დიდი ქსელები რეკლამას საკუთარ საიტსა და აპშიც ყიდიან, ამიტომ ჯერ უნდა გადავამოწმოთ, ისურვებენ თუ არა Vela-ში გადახდას", en: "Ad results can be measured. But large chains also sell ads on their own sites and apps, so we must first check whether they would pay to advertise on Vela" },
    ],
  },
  vela: {
    title: { ka: "Vela", en: "Vela" } as L,
    points: [
      { ka: "შემოსავალი მაღაზიებიდან: ყოველთვიური გეგმა, რეკლამის გადასახადი და (მომავალში) პროცენტი გაყიდვიდან", en: "Income comes from stores: a monthly plan, ad payments and (later) a percentage of sales" },
      { ka: "მყიდველისთვის სერვისი უფასოა. რეკლამა მონიშნულია და ფასების რიგს არ ცვლის", en: "Free for shoppers. Ads are labelled and never change the price order" },
      { ka: "მსგავსი სერვისები (მაგალითად Idealo) ასე შოულობენ: მაღაზია იხდის კლიკზე ან გაყიდვაზე. ეს მოდელი ცნობილია", en: "Similar services (for example Idealo) earn this way: the merchant pays per click or per sale. The model is well known" },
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
    { value: "9 / 10", text: { ka: "ესპანელი ყიდვამდე ფასებს ადარებს (Ipsos, 2026, Vozpópuli-ს მიხედვით)", en: "Spaniards compare prices before buying (Ipsos, 2026, via Vozpópuli)" } },
    { value: "€1 310", text: { ka: "საშუალო წლიური დანაზოგი, თუ მაღაზიასა და ქალაქს სწორად აირჩევთ (OCU, 2026)", en: "average yearly saving from choosing the right store and city (OCU, 2026)" } },
    { value: "7.2%", text: { ka: "სურსათის ხარჯში ციფრული მყიდველების წილი (ASEDAS, 2025)", en: "share of grocery spending by digital shoppers (ASEDAS, 2025)" } },
    { value: "~50%", text: { ka: "გაყიდვების დაახლოებით ნახევარი ხუთ ქსელზე მოდის (Mercadona ~27–30%; წყაროები ერთმანეთისგან განსხვავდება)", en: "of sales go through five chains (Mercadona ~27–30%; sources differ)" } },
  ],
  caveat: {
    ka: "ონლაინ სურსათის ბაზრის ზომა ვერ დავადასტურეთ: ორი წყაროს ციფრი დაახლოებით 4-ჯერ განსხვავდება. ამიტომ ბაზრის მოცულობას არ ვასახელებთ.",
    en: "We could not verify the size of the online grocery market: two sources differ by about four times. So we do not quote a market size.",
  } as L,
}

export const STATUS_ROWS: { module: L; state: "ok" | "built" | "demo" | "plan"; note: L }[] = [
  { module: { ka: "სიები, ანგარიშები, მაღაზიის ფასების მართვა, აწყობა და ავტომატური შემოწმება", en: "Lists, accounts, store price management, build and automatic checks" }, state: "ok", note: { ka: "შემოწმებულია", en: "Verified" } },
  { module: { ka: "ფასების შედარება, რეცეპტები, აქციები და რეკლამა, მაღაზიის გვერდი, ადმინ-პანელი, ბაზა", en: "Price comparison, recipes, sales and ads, store page, admin panel, database" }, state: "built", note: { ka: "აგებულია. სრული შემოწმება ჯერ არ ჩატარებულა. ფასი მხოლოდ ~15 პროდუქტს აქვს", en: "Built. Not fully tested yet. Only ~15 products have prices" } },
  { module: { ka: "ვიზიტორების რაოდენობა, სტატისტიკა, შემოსავლის გამოთვლა, მაღაზიის ნიმუში", en: "Visitor numbers, statistics, revenue calculation, sample store content" }, state: "demo", note: { ka: "სადემონსტრაციო მონაცემებია. რეალური ვიზიტორები ჯერ არ გვყავს", en: "Demo data. We have no real visitors yet" } },
  { module: { ka: "გადახდა, რეალური ფასების წყარო, ფაილების ატვირთვა, ქართული და ესპანური ენა, ავტომატური ტესტები", en: "Payment, a real price source, file uploads, Georgian and Spanish, automated tests" }, state: "plan", note: { ka: "დაგეგმილია. სერვისებს დამფუძნებელი ირჩევს", en: "Planned. The founder chooses the providers" } },
]

export const RISKS: L[] = [
  { ka: "ფასების მონაცემები: საკმარისი და კანონიერი წყარო ჯერ არ გვაქვს", en: "Price data: we do not yet have a sufficient and lawful source" },
  { ka: "შემოსავალი: ფასები და კლიკების წილი მაგალითია. ჯერ არავის უყიდია", en: "Income: prices and click rates are examples. Nobody has bought anything yet" },
  { ka: "ორი მხარე ერთად: მყიდველებიც უნდა მოვიდნენ და მაღაზიებიც. მაღაზიები ჯერ არ შემოსულან", en: "Two sides at once: both shoppers and stores must join. No stores have joined yet" },
  { ka: "კანონი: პირადი მონაცემების დაცვა (GDPR), რეკლამის მონიშვნა, მონაცემების შეგროვების წესები", en: "Law: personal-data protection (GDPR), ad labelling, rules on collecting data" },
]

export const PILOT: L[] = [
  { ka: "3–5 პატარა ან რეგიონული მაღაზია ესპანეთში", en: "3–5 small or regional stores in Spain" },
  { ka: "ფასებს მაღაზიისგან ვიღებთ წერილობითი თანხმობით და იურისტის დასკვნას ვიღებთ", en: "We take prices from the store with its written consent, and we obtain a lawyer's opinion" },
  { ka: "ვზომავთ: ფასების სიზუსტეს, რეალურ ვიზიტორებს, რამდენი ნახვა გადადის კლიკში, ხალისით იხდის თუ არა მაღაზია და რა სჯობს, ნახვაზე გადახდა თუ კლიკზე", en: "We measure: price accuracy, real visitors, how many views turn into clicks, whether stores are willing to pay, and which is better, paying per view or per click" },
  { ka: "გადახდას მხოლოდ ამის შემდეგ ვრთავთ", en: "We switch payment on only after that" },
]

export const GALLERY: { image: string; title: L; href: string; login?: boolean }[] = [
  { image: "/platform/home.jpg", title: { ka: "მთავარი გვერდი", en: "Home" }, href: "/" },
  { image: "/platform/search.jpg", title: { ka: "ძიება და რეკლამის ბლოკი", en: "Search and the ad block" }, href: "/search?q=leche" },
  { image: "/platform/product.jpg", title: { ka: "პროდუქტი და ფასები მაღაზიებში", en: "Product and store prices" }, href: "/product/off-8480000824776" },
  { image: "/platform/recipes.jpg", title: { ka: "რეცეპტები და My Fridge", en: "Recipes and My Fridge" }, href: "/blog" },
  { image: "/platform/store.jpg", title: { ka: "მაღაზიის საჯარო გვერდი", en: "The store's public page" }, href: "/supermarket/mercadona-1" },
  { image: "/platform/store-editor.jpg", title: { ka: "მაღაზიის გვერდის რედაქტორი", en: "Store page editor" }, href: "/partner/store-page", login: true },
  { image: "/platform/prices.jpg", title: { ka: "მაღაზიის ფასების მართვა", en: "Store price management" }, href: "/partner/dashboard", login: true },
  { image: "/platform/promote-plans.jpg", title: { ka: "გეგმები", en: "Plans" }, href: "/partner/promote", login: true },
  { image: "/platform/promote-campaign.jpg", title: { ka: "რეკლამის შექმნა და შედეგის პროგნოზი", en: "Creating an ad and forecasting results" }, href: "/partner/promote", login: true },
  { image: "/platform/promote-sale.jpg", title: { ka: "აქცია და სატესტო ვიზიტორები", en: "Sales and test visitors" }, href: "/partner/promote", login: true },
  { image: "/platform/stats.jpg", title: { ka: "მაღაზიის სტატისტიკა (დემო)", en: "Store statistics (demo)" }, href: "/partner/stats", login: true },
  { image: "/platform/admin-overview.jpg", title: { ka: "მთავარი ადმინისტრატორი: მიმოხილვა", en: "Main administrator: overview" }, href: "/admin?tab=overview", login: true },
  { image: "/platform/admin-revenue.jpg", title: { ka: "მთავარი ადმინისტრატორი: მაღაზიები და შემოსავალი (დემო)", en: "Main administrator: stores and income (demo)" }, href: "/admin?tab=revenue", login: true },
]

export const SOURCES: { label: string; url: string }[] = [
  { label: "Ipsos via Vozpópuli (2026)", url: "https://www.vozpopuli.com/economia/la-cesta-de-la-compra-se-convierte-en-un-sudoku-nueve-de-cada-diez-espanoles-cotejan-precios-para-rascar-hasta-un-10-de-ahorro.html" },
  { label: "OCU (2026)", url: "https://www.ocu.org/organizacion/prensa/notas-de-prensa/2026/supermercados250926" },
  { label: "ASEDAS / ESM Magazine (2025)", url: "https://www.esmmagazine.com/retail/nearly-a-third-of-spanish-consumers-prefer-hybrid-grocery-shopping-asedas-315843" },
  { label: "Supermarket shares: RetailDetail / Olive Press (2026)", url: "https://www.theolivepress.es/spain-news/2026/01/27/mercadona-remains-the-shoppers-favourite-in-spain-with-almost-a-third-of-all-supermarket-sales" },
]
