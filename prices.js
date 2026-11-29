// Ink Vial - Price lookup
// Brands that are widely sold as samples elsewhere are priced to compete, with a
// ~50% gross margin after ink (Cult Pens price less 15%), vial & label;
// Diamine, Pelikan 4001 and Rohrer & Klingner sit at 50p as the headline price.
// Boutique brands match The Ink Library's per-ml price where that keeps ≥50%.

function getInkPrice(ink) {
  const id    = (ink.id    || '').toLowerCase();
  const brand = (ink.brand || '').toLowerCase();

  // ── Nagasawa Kobe £3.25 ────────────────────────────────
  if (brand.includes('kobe') || brand.includes('nagasawa')) return 3.25;

  // ── Kitty Inkpot £3.00 ────────────────────────────────
  if (brand.includes('kitty inkpot')) return 3.00;

  // ── Esterbrook x Sakura Dragon £4.00 ──────────────────
  if (brand.includes('esterbrook')) return 4.00;

  // ── Journalize £3.75 (provisional) ────────────────────
  if (brand.includes('journalize')) return 3.75;

  // ── Kolour Cafe (Arcus Artisan Inks) £3.25 ────────────
  if (brand.includes('kolour cafe')) return 3.25;

  // ── Shanghai Stationary £2.50 ─────────────────────────
  if (brand.includes('shanghai stationary')) return 2.50;

  // ── Teranishi Taisho Roman Haikara £2.25 ──────────────
  if (brand.includes('teranishi')) return 2.25;

  // ── Platinum Carbon Black £2.00 ───────────────────────
  if (brand.includes('platinum')) return 2.00;

  // ── Diamine Forever pigment inks (£14.50 per 50ml) £1.25 ──
  if (id.startsWith('diamine-forever-') || id.startsWith('cult-pens-diamine-forever-')) return 1.25;

  // ── Diamine Shimmering (£11.50 per 50ml) and Deadly Nightshade (Cult Pens shimmer, £13 per 50ml) £1.00 ──
  if (['diamine-caramel-sparkle', 'diamine-cocoa-shimmer', 'diamine-spearmint-diva',
       'diamine-peacock-flare', 'diamine-pink-champagne', 'diamine-deadly-nightshade',
       'cult-pens-diamine-deadly-nightshade'].indexOf(id) !== -1) return 1.00;

  // ── Cult Pens x Diamine exclusives: Autumn Tones shimmer (50ml) £1.00, others 75p ──
  if (brand.includes('cult pens')) return ink.shimmer === true ? 1.00 : 0.75;

  // ── Diamine 7 Deadly Sins (Cult Pens exclusive, £10 per 50ml) £1.00 ──
  if (id.startsWith('diamine-7-sinners')) return 1.00;

  // ── Diamine special editions: priced for at least 45% on their dearer bottles ──
  // 160th Anniversary (£10.50 per 75ml) 60p; Inkvent 50ml: Cashmere Rose (£9.50) 75p,
  // Lavender Frost (£13) £1.00, Raise a Glass (£14.50) £1.10
  if (['diamine-tariff-teal', 'diamine-canalside', 'diamine-rosewood'].indexOf(id) !== -1) return 0.60;
  if (id === 'diamine-cashmere-rose') return 0.75;
  if (id === 'diamine-lavender-frost') return 1.00;
  if (id === 'diamine-raise-a-glass') return 1.10;
  // Oh Betty (Art From The Heart's "Ooh Bet-Tea", £10.99 per 80ml) 65p; Blue Monday (£10 per 50ml) 90p
  if (id === 'diamine-oh-betty') return 0.65;
  if (id === 'diamine-blue-monday') return 0.90;

  // ── Diamine: shimmer 60p, everything else 50p ─────────
  if (brand === 'diamine') return ink.shimmer === true ? 0.60 : 0.50;

  // ── TAG Kyo-No-Oto £3.50 (Cult Pens £24 per 40ml) ─────
  if (brand.includes('tag') && brand.includes('kyo')) return 3.50;

  // ── Kitty Inkpot £3.00 (rare, small-batch) ───────────
  if (brand.includes('kitty inkpot') || id.startsWith('kitty-inkpot')) return 3.00;

  // ── Tono & Lims £2.50 (AFTH £18.99 per 30ml) ──────────
  if (brand.includes('tono & lims') || brand.includes('lims') ||
      id.startsWith('tono-lims') || id.startsWith('tono-and-lims')) return 2.50;

  // ── J.Herbin 1670 / 350 Anniversary (shimmer) £4.00 ───
  if ((id.includes('jherbin') || brand.includes('j.herbin') || brand.includes('jherbin')) &&
      (ink.shimmer === true || id.includes('1670') || id.includes('emerald-of-chivor') || id.includes('stormy-grey') || id.includes('hematite-red'))) return 4.00;

  // ── Pilot Iroshizuku £2.25 ────────────────────────────
  if (brand.includes('pilot iroshizuku') || id.startsWith('pilot-iroshizuku')) return 2.25;

  // ── Esterbrook x Sakura Dragon £4.00 ──────────────────
  if (brand.includes('sakura dragon') || id.startsWith('esterbrook-sakura-dragon')) return 4.00;

  // ── Ferris Wheel Press £2.50 ──────────────────────────
  if (brand.includes('ferris wheel press')) return 2.50;

  // ── Wearingeul (standard & special) £3.00 ─────────────
  if (brand.includes('wearingeul')) return 3.00;

  // ── Sailor Manyo £2.25 ────────────────────────────────
  if (id.includes('sailor-manyo')) return 2.25;

  // ── Robert Oster x The Coffee Monster Co. collab £4.00 ──
  if (id.includes('coffee-monster') || id.includes('murky-pond-water') || id.includes('day-to-night')) return 4.00;

  // ── Taccia Ukiyoe £2.50 (some carry legacy 'sunaoiro' ids) ──
  if (id.includes('taccia') && id.includes('ukiyoe')) return 2.50;
  if (['taccia-sunaoiro-fukakihanada', 'taccia-sunaoiro-sabimidori', 'taccia-sunaoiro-koiai',
       'taccia-sunaoiro-akasakura', 'taccia-sunaoiro-nakamurasaki'].indexOf(id) !== -1) return 2.50;

  // ── Sailor Mizutama £3.75 ─────────────────────────────
  if (id.includes('sailor-mizutama')) return 3.75;

  // ── Sailor Ink Studio £2.75 ───────────────────────────
  if (id.includes('sailor-studio')) return 2.75;

  // ── Sailor Shikiori £2.50 (ids keep the legacy 'shikori' spelling) ─────────────────────────────
  if (id.includes('sailor-shikori')) return 2.50;

  // ── Sailor (standard & Dategokoro) £3.50 ──────────────
  if (brand.includes('sailor')) return 3.50;

  // ── Lennon Tool Bar £3.00 ─────────────────────────────
  if (brand.includes('lennon tool bar') || id.startsWith('lennon-tool-bar')) return 3.00;

  // ── Dominant Industry: Pearl/shimmer £2.25, standard £2.00 ──
  if (brand.includes('dominant industry')) return ink.shimmer === true ? 2.25 : 2.00;

  // ── Vinta £3.00 ───────────────────────────────────────
  if (brand.includes('vinta')) return 3.00;

  // ── Octopus Fluids £2.00 ──────────────────────────────
  if (brand.includes('octopus')) return 2.00;

  // ── Birmingham Pen Company £3.00 ──────────────────────
  if (brand.includes('birmingham')) return 3.00;

  // ── Robert Oster £2.75 ────────────────────────────────
  if (brand.includes('robert oster')) return 2.75;

  // ── J.Herbin (standard) £2.50 ─────────────────────────
  if (brand.includes('j.herbin') || brand.includes('jherbin') ||
      id.startsWith('jherbin')) return 2.50;

  // ── Taccia Sunaoiro £2.25 ─────────────────────────────
  if (brand.includes('taccia')) return 2.25;

  // ── Pentonote £2.50 ───────────────────────────────────
  if (brand.includes('pentonote')) return 2.50;

  // ── Pelikan Edelstein £2.50 ───────────────────────────
  if (id.includes('pelikan') && id.includes('edelstein')) return 2.50;

  // ── Troublemaker: shimmer £1.25, standard £1.00 ───────
  if (brand.includes('troublemaker')) return ink.shimmer === true ? 1.25 : 1.00;

  // ── De Atramentis £2.25 ───────────────────────────────
  if (brand.includes('de atramentis') || id.startsWith('de-atramentis') || id.startsWith('deatramentis')) return 2.25;

  // ── Laban £2.00 ───────────────────────────────────────
  if (brand.includes('laban')) return 2.00;

  // ── Cult Pens x Diamine Deep Dark 75p ─────────────────
  if (brand.includes('cult pens') || id.startsWith('cult-pens-diamine')) return 0.75;

  // ── Colorverse £1.00 ──────────────────────────────────
  if (brand.includes('colorverse')) return 1.00;

  // ── KWZ Ink £1.00 ─────────────────────────────────────
  if (brand.includes('kwz')) return 1.00;

  // ── Monteverde £1.50 ──────────────────────────────────
  if (brand.includes('monteverde')) return 1.50;

  // ── Kaweco £2.00 ──────────────────────────────────────
  if (brand.includes('kaweco')) return 2.00;

  // ── Inkebara £2.00 ────────────────────────────────────
  if (brand.includes('inkebara')) return 2.00;

  // ── Pelikan 4001 and Rohrer & Klingner 50p ────────────
  if (brand === 'pelikan' || brand.includes('rohrer')) return 0.50;

  // ── Van Dieman's: Encore £4.00 (Pure Pens £20 per 30ml), everything else £2.25 (£10 per 30ml) ──
  if ((brand.includes('van dieman') || id.startsWith('van-diemans')) && id.includes('encore')) return 4.00;
  if (brand.includes('van dieman') || id.startsWith('van-diemans')) return 2.25;

  // ── Anything else £1.75 ───────────────────────────────
  return 1.75;
}

// Stock status - customers see a label only, never the number.
// 'in' = Available · 'low' = Low stock · 'out' = Sold out
var LOW_STOCK_AT = 4;
function getStockStatus(ink) {
  if (!ink) return 'in';
  // Prefer live status from the server (set by the stock API) when available
  if (typeof window !== 'undefined' && window.LIVE_STOCK && window.LIVE_STOCK[ink.id]) {
    return window.LIVE_STOCK[ink.id];
  }
  var s = (typeof ink.stock === 'number') ? ink.stock : 99;
  if (s <= 0) return 'out';
  if (s <= LOW_STOCK_AT) return 'low';
  return 'in';
}

function getColourFamily(hex) {
  if (!hex || hex.length < 7) return 'Other';
  const r = parseInt(hex.slice(1,3),16)/255;
  const g = parseInt(hex.slice(3,5),16)/255;
  const b = parseInt(hex.slice(5,7),16)/255;
  const max = Math.max(r,g,b), min = Math.min(r,g,b);
  const l = (max+min)/2;
  if (max === min) return l < 0.2 ? 'Black' : 'Grey';
  const d = max - min;
  const s = l > 0.5 ? d/(2-max-min) : d/(max+min);
  if (s < 0.18) return l < 0.35 ? 'Brown' : 'Grey';
  let h = 0;
  if (max === r)      h = ((g-b)/d + (g<b?6:0))/6;
  else if (max === g) h = ((b-r)/d + 2)/6;
  else                h = ((r-g)/d + 4)/6;
  h *= 360;
  if (h < 15  || h >= 345) return 'Red';
  if (h < 45)  return 'Orange';
  if (h < 70)  return 'Yellow';
  if (h < 160) return 'Green';
  if (h < 200) return 'Teal';
  if (h < 265) return 'Blue';
  if (h < 310) return 'Purple';
  return 'Pink';
}
