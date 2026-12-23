# Pending inks

Bottles that are bought but not yet fully on the website. When a bottle arrives,
add it to the shop (`inks.js`, `catalog.json`, `stock-seed.json`, plus an image)
and move it off this list.

## Swatched, ready to add

- **Kitty Inkpot** (7 inks, swatched 23 December 2026). Add at £3.00 like the other
  Kitty Inkpots. Colours from the swatch card:
  - The Confectioner's Journal Whispers: dark smoky grey-teal
  - The Dew-Gathering Cat Witch: dusty blue-grey with a pink-mauve edge
  - Custard Cheese Soft Sourdough: dusty lilac-grey with gold shimmer and a purple halo
  - Cloud Steam Jar: teal that shades to brown, with shimmer
  - Moonlight Selling Fox Merchant: muted teal-green with a brown halo
  - Lemon Melon Soufflé: fresh light green
  - The Wanderer's Time Letters: dusky raspberry-rose red

## Waiting for swatches

- **Cult Pens x Diamine Deep Dark Red**: vial labels printed (10 December 2026). Once
  swatched, add it to the shop at £1.00 like the other Deep Darks, and add it to the
  Deep Dark Collection pack.

The 62 inks from the November orders (Cult Pens, Art From The Heart, Pure Pens and
Nagasawa Kobe) were swatched and added to the shop on 30 November 2026.

## Restocks

The 38 restocks from the November orders were added on 4 December 2026 with the
one-click restock link (`api/_restock.json`, batch `2026-12-november-orders`).

Still to do: when the **second bottle** of each Kobe chocolate is opened, add 22 more:

- `/api/admin-stock?key=YOUR_KEY&action=add&id=nagasawa-milk-chocolate&count=22`
- `/api/admin-stock?key=YOUR_KEY&action=add&id=nagasawa-strawberry-chocolate&count=22`
