# Pending inks

Bottles that are bought but not yet fully on the website. When a bottle arrives,
add it to the shop (`inks.js`, `catalog.json`, `stock-seed.json`, plus an image)
and move it off this list.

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
