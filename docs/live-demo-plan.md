# Vela — „ცოცხალი დემო“: ყველა გვერდი სერვერულ მონაცემებზე

თარიღი: 2026-12-03 · მიზანი: **ყველა არსებული გვერდი და ბარათი რჩება**, მაგრამ მუშაობს ბაზაში შენახულ (სადემონსტრაციო, მაგრამ ცოცხალ) მონაცემებზე, და გვერდები ერთმანეთს უკავშირდება.

## პრინციპი
- არაფერი იშლება. მოკ-მასივები კოდიდან გადადის **ბაზაში** (Neon), საიდანაც გვერდები კითხულობს და სადაც წერს.
- სადემონსტრაციო მონაცემები ჩაიწერება **seed** სკრიპტით (რეალისტური, ესპანური კონტექსტი), შემდეგ კი მომხმარებლების მოქმედებით იცვლება.
- ერთი მოქმედება ყველგან აისახება, მაგ.: მყიდველი პროდუქტს ნახულობს → პარტნიორის ანალიტიკაში ჩანს; შეკვეთა → Orders, Statistics (დანაზოგი), ადმინის შემოსავალი; ქვითარი → ადმინის დამტკიცება → ქეშბექი → Rewards ქულები.

## კავშირების რუკა
```
მყიდველი ── ძიება/ნახვა/სიაში დამატება ──► events ──► პარტნიორის Dashboard/Analytics, ადმინის Analytics
   │                                                         ▲
   ├─ სია ► Checkout ► orders ──► Orders, Statistics (დანაზოგი), ადმინის Monetization
   ├─ ქვითარი ► receipts ► ადმინის დამტკიცება ► cashback ► Rewards (ქულები) ► Loyalty
   ├─ Favorites / Saved lists / Saved recipes / Loyalty cards ► ანგარიშზე, ყველა მოწყობილობაზე
   └─ Pricing ► subscriptions (free/plus/pro) ► ლიმიტები (სიების რაოდენობა, ფასის შეტყობინებები)
პარტნიორი ── ფასები, აქციები, რეკლამა ──► products/prices/offers ──► ძიება, Deals, პროდუქტი, Markets
ადმინი ── დამტკიცება (აქციები, რეკლამა, ქვითრები), მომხმარებლები ──► activity_log
```

## ეტაპები (თითო = ცალკე PR, preview-ზე შემოწმებით)
| # | ეტაპი | გვერდები | ბაზაში |
|---|---|---|---|
| **1** | **ერთიანი ანგარიშები + პირადი მონაცემები** | login, register, settings, favorites, saved-lists, list, list/share, saved-recipes, loyalty-cards, test-users | `users` (+ მყიდველები: free/plus/pro, blogger), `lists`, `list_items`, `favorites`, `saved_recipes`, `loyalty_cards`. დემო მომხმარებლები იგივე ელ-ფოსტებით, პაროლები ჰეშით; სტუმარი — როგორც ახლა (ბრაუზერში), შესვლისას სინქრონიზაცია |
| **2** | **ქცევის მოვლენები და ანალიტიკა** | partner/dashboard, partner/analytics, admin/analytics, statistics | `events` (product_view, search, add_to_list, recipe_view, checkout); გრაფიკები რეალური აგრეგაციებიდან; seed — 60 დღის სადემონსტრაციო ისტორია |
| **3** | **შეკვეთები** | list/checkout, list/payment, orders, orders/[id] | `orders`, `order_items`; დემო გადახდა (რეალური ბარათის გარეშე); სტატუსები |
| **4** | **აქციები, რეკლამა, ქეშბექი, ჯილდოები** | deals, deals/all, partner/ads/create, admin/deals, admin/monetization, admin/marketplace (Promotions/Ads), rewards, cashback | `offers`, `ads`, `receipts`, `points_ledger`; ქვითრის ფოტო — **Vercel Blob** (საჭიროა Storage-ში Blob-ის შექმნა) |
| **5** | **მაღაზიები და რუკა** | markets, supermarket/[id], Nearby Markets, admin/marketplace (Store) | `store_locations` (OpenStreetMap-ის რეალური მისამართები: მადრიდი, ბარსელონა, ვალენსია…), პარტნიორის პროფილი |
| **6** | **ბლოგი და რეცეპტები** | blog, blog/recipes/[id], blog/new, saved-recipes, profile/contributions | `recipes` (TheMealDB-დან რეალური + მომხმარებლის დაწერილი), `recipe_reviews`, likes; Featured/Promoted |
| **7** | **გამოწერები** | pricing, settings, admin/monetization | `subscriptions`; plus/pro ლიმიტები რეალურად მოქმედებს |
| **8** | **ადმინის მართვა** | admin/marketplace, admin (მომხმარებლები) | პროდუქტის რედაქტირება/წაშლა, ანგარიშების მართვა ბრაუზერიდან, პაროლის აღდგენა |

## თითო ეტაპის „მზადაა“
- გვერდზე არც ერთი `const mock…` მასივი აღარ არის; ყველა ციფრი ბაზიდან.
- ყველა ძველი ბარათი/ველი ადგილზეა (ვიზუალური შედარება წინა ვერსიასთან).
- მოქმედება ერთ გვერდზე ჩანს დაკავშირებულ გვერდებზე (ტესტი სცენარით).
- უფლებები სერვერზე: მყიდველი ხედავს მხოლოდ თავისას, პარტნიორი — თავისი მაღაზიისას, Super Admin — ყველაფერს.
- typecheck 0, build ✅, ბრაუზერის ტესტი desktop + mobile.

## თქვენგან საჭირო (დროულად)
- ეტაპი 4-მდე: Vercel → Storage → **Create → Blob** (ქვითრების/სურათების ასატვირთად), უფასო გეგმა.
