# Pending inks

Bottles that are bought but not yet fully on the website. When a bottle arrives,
add it to the shop (`inks.js`, `catalog.json`, `stock-seed.json`, plus an image)
and move it off this list.

## Waiting for swatches

Nothing right now. The 62 inks from the November orders (Cult Pens, Art From The
Heart, Pure Pens and Nagasawa Kobe) were swatched and added to the shop on
30 November 2026. They're listed in `api/_new-inks.json` so they can be given
their opening stock in one go:

`/api/admin-stock?key=YOUR_KEY&action=add-new`

## Restocks of inks already on the shop (38)

Easiest: open `/api/admin-stock?key=YOUR_KEY&action=restock` once. It adds every
count below on top of the current stock (the list is in `api/_restock.json`) and
only works once, so refreshing it won't add the bottles twice. Don't use it for any
ink you've already topped up by hand on `/stock`.
Vials per bottle use the usual rule of about 0.4 vials per ml.

| Ink | Bottle | Add |
|---|---|---|
| Diamine Petra, Great Wall of China, Colosseum, Chichen Itza | 80ml | +32 each |
| Diamine Writer's Blood, Earl Grey | 80ml | +32 each |
| Diamine Tyrian Purple, Oxblood, Autumn Oak | 80ml | +32 each |
| Diamine Summer Sunset, A Jug of Sangria, A Toe in the Ocean | 30ml | +12 each |
| Diamine 7 Deadly Sins: Wrath, Sloth, Pride, Envy, Lust, Greed, Gluttony | 50ml | +20 each |
| Robert Oster Cherry Blossom, Australian Opal Pink, Caffè Crema | 50ml | +20 each |
| Wearingeul Purgatorio, White Rabbit | 30ml | +12 each |
| J.Herbin Bouquet d'Antan | 30ml | +12 |
| Dominant Industry Dusk, Dawn | 25ml | +10 each |
| Dominant Industry October Leaves, Autumn Forest, Unknown Land, Earl Grey Tea | 25ml | +10 each |
| Sailor Shikiori Yozakura | 20ml | +8 |
| Kaweco Midnight Blue, Smokey Grey | 50ml | +20 each |
| Laban Athena Grey, Aphrodite Pink | 50ml | +20 each |
| Nagasawa Kobe Milk Chocolate, Strawberry Chocolate | 50ml (first of 2 bottles each) | +22 each now, +22 more when the second bottle is opened |
