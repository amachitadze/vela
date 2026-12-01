# Is Agentic — vela.avma.ge (2026-12-01)

ანგარიში: https://is-agentic.com/scan/vela.avma.ge · სკანირება: 2026-12-01T20:25Z · production (v0-ის ვერსია, `main` @ `8a36d23`)

**ქულა: 66 / 100** — „Important blockers remain“
- Essential: 50.7 / 80 (გავიდა 2 / 5)
- Recommended: 14.4 / 20 (გავიდა 6 / 9)
- Bonus: +1.3 (5 დადებითი სიგნალი)

## პრობლემები (პრიორიტეტით)
| # | დონე | შედეგი | შემოწმება | რა ნახა | რა გავაკეთოთ | ვინ |
|---|---|---|---|---|---|---|
| 1 | essential | ❌ | Markdown content negotiation | `Accept: text/markdown`-ზე მთავარი გვერდი HTML-ს აბრუნებს; `Vary: Accept` არ არის | მთავარ გვერდზე Markdown ვერსია `Accept: text/markdown`-ზე, `Content-Type: text/markdown` + `Vary: Accept` (middleware ან route handler) | frontend + seo |
| 2 | essential | ◐ | შიგთავსი JavaScript-ის გარეშე | H1 არის, 1888 სიმბოლო, მაგრამ შიგთავსის წილი 3.6% (<5%); შიდა გვერდები ვერ იპოვა | მთავარი გვერდი Server Component-ად (ახლა `"use client"`), მეტი ტექსტი HTML-ში, შიდა ბმულები | frontend + seo |
| 3 | essential | ◐ | აგენტისთვის გასაგები 404 | 404 სწორია, მაგრამ Markdown სხეული არ აქვს | `app/not-found.tsx` + Markdown პასუხი ბმულით sitemap/llms.txt-ზე | frontend |
| 4 | recommended | ❌ | ბრენდის მოძებნადობა | „VELA price comparison“ / „VELA supermarket“ — დომენი ტოპ-10-ში არ არის | ბრენდი + პროდუქტი title-ში, H1-ში, JSON-LD `keywords`; სწორი `metadataBase` (`vela.avma.ge`) | seo + copywriter |
| 5 | recommended | ❌ | აგენტის ინსტრუქცია | `llms.txt` / „when to use“ არ არის | `public/llms.txt` — რას აკეთებს Vela და როდის გამოიყენოს აგენტმა | seo + copywriter |
| 6 | recommended | ◐ | Organization schema | `contactPoint` და `address` აკლია | JSON-LD-ში საკონტაქტო და მისამართი (საჯარო ბიზნეს-მონაცემები — მომხმარებლის დასტურით) | seo |

შენიშვნა: ხელახალი ქულა ანგარიშის 6 საათზე მეტი ასაკისას ახლდება; შემოწმებისას `scanned_at` გადაამოწმე.
