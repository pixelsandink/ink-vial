/* ──────────────────────────────────────────────────────────────
   Ink Vial - self-contained basket
   Works with the existing .snipcart-add-item buttons and
   .snipcart-checkout / .snipcart-items-count elements.
   Stores the basket in localStorage so it survives page loads.
   No external service required. Swap checkout() for Snipcart/Stripe
   when you're ready to take live payments.
   ────────────────────────────────────────────────────────────── */
(function () {
  const STORAGE_KEY = 'inkvial_cart_v1';
  // Royal Mail Tracked 48: £2.90 for up to 20 vials, £3.50 above that
  const SHIPPING = 2.90;
  const SHIPPING_LARGE = 3.50;
  const SMALL_ORDER_VIALS = 20;
  const FREE_SHIP_OVER = 40;   // free UK shipping once subtotal reaches this
  const EMAIL = 'hello@inkvial.co.uk';

  const inks = (typeof INKS !== 'undefined') ? INKS : [];
  const inkById = {};
  inks.forEach(i => { inkById[i.id] = i; });

  let cart = load();
  let giftCode = '';   // typed into the basket, kept across re-renders

  function load() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch (e) { return []; }
  }
  function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); }

  const money = n => '£' + n.toFixed(2);
  const itemCount = () => cart.reduce((s, i) => s + i.qty, 0);
  const subtotal = () => cart.reduce((s, i) => s + i.price * i.qty, 0);

  // Packs count as the vials inside them and accessories don't count, so look
  // both up from the catalogue (checkout uses the same file to charge postage).
  const packVials = {};
  const accessories = {};
  const catPrice = {};   // catalogue price of every product
  const packs = {};      // pack id -> { id, name, price, components }
  fetch('/catalog.json').then(r => r.json()).then(cat => {
    Object.keys(cat).forEach(id => {
      catPrice[id] = cat[id].price;
      if (cat[id].components) {
        packVials[id] = cat[id].components.length;
        packs[id] = { id, name: cat[id].name, price: cat[id].price, components: cat[id].components };
      }
      if (cat[id].type === 'accessory') accessories[id] = true;
    });
    if (drawer.classList.contains('open')) render();
  }).catch(() => {});
  const vialCount = () => cart.reduce((s, i) => {
    if (accessories[i.id] || (!inkById[i.id] && i.image)) return s;
    return s + i.qty * (packVials[i.id] || 1);
  }, 0);
  let stockStatus = null, stockAt = 0;
  function loadStock() {
    if (stockStatus && Date.now() - stockAt < 60000) return;
    fetch('/api/stock').then(r => r.json()).then(d => {
      stockStatus = (d && d.statuses) || {}; stockAt = Date.now();
      if (drawer.classList.contains('open')) render();
    }).catch(() => {});
  }
  const available = id => !!stockStatus && stockStatus[id] !== undefined && stockStatus[id] !== 'out';
  const inCart = id => cart.find(c => c.id === id);

  // Packs the customer has mostly (or entirely) put together from singles,
  // where the pack works out cheaper than buying every ink in it singly.
  function packSuggestions() {
    const out = [];
    Object.values(packs).forEach(p => {
      if (inCart(p.id) || !available(p.id)) return;
      const n = p.components.length;
      const present = p.components.filter(inCart);
      if (present.length < 3 || present.length * 2 < n) return;
      const allSingles = p.components.reduce((s, id) => s + (catPrice[id] || 0), 0);
      if (!(allSingles > p.price + 0.001)) return;
      const presentSum = present.reduce((s, id) => s + (catPrice[id] || 0), 0);
      const missing = p.components.filter(id => !inCart(id));
      out.push({ p, n, present, missing, extra: p.price - presentSum,
                 missingSum: allSingles - presentSum, save: allSingles - p.price });
    });
    return out;
  }
  function swapForPack(pid) {
    const p = packs[pid]; if (!p) return;
    p.components.forEach(id => {
      const line = inCart(id); if (!line) return;
      line.qty--; if (line.qty < 1) cart.splice(cart.indexOf(line), 1);
    });
    cart.push({ id: p.id, name: 'Ink Vial ' + p.name, brand: '', price: p.price, qty: 1 });
    save(); render(); updateBadges();
  }

  // A couple of in-stock inks from brands already in the basket, priced to
  // close the gap to free postage.
  function postageSuggestions(remaining) {
    if (!stockStatus) return [];
    const brands = new Set(cart.map(c => inkById[c.id] && inkById[c.id].brand).filter(Boolean));
    const pick = pool => pool
      .filter(i => !inCart(i.id) && available(i.id) && catPrice[i.id])
      .sort((a, b) => {
        const pa = catPrice[a.id], pb = catPrice[b.id];
        const ra = pa >= remaining - 0.001 ? 0 : 1, rb = pb >= remaining - 0.001 ? 0 : 1;
        return ra - rb || Math.abs(pa - remaining) - Math.abs(pb - remaining);
      }).filter((i, k, arr) => arr.findIndex(x => x.brand === i.brand) === k).slice(0, 2);
    let picks = pick(inks.filter(i => brands.has(i.brand)));
    if (picks.length < 2) picks = picks.concat(pick(inks.filter(i => !brands.has(i.brand)))).slice(0, 2);
    return picks;
  }

  const shippingCost = () => subtotal() >= FREE_SHIP_OVER ? 0
    : (vialCount() <= SMALL_ORDER_VIALS ? SHIPPING : SHIPPING_LARGE);

  // ── Inject styles ──────────────────────────────────────────
  const style = document.createElement('style');
  style.textContent = `
    .iv-cart-overlay{position:fixed;inset:0;background:rgba(42,24,64,0.45);backdrop-filter:blur(3px);opacity:0;visibility:hidden;transition:opacity .25s;z-index:9998;}
    .iv-cart-overlay.open{opacity:1;visibility:visible;}
    .iv-cart{position:fixed;top:0;right:0;height:100%;width:400px;max-width:90vw;background:#faf3e8;box-shadow:-8px 0 40px rgba(42,24,64,0.25);transform:translateX(100%);transition:transform .3s cubic-bezier(.4,0,.2,1);z-index:9999;display:flex;flex-direction:column;font-family:'Nunito',sans-serif;}
    .iv-cart.open{transform:translateX(0);}
    .iv-cart-head{display:flex;align-items:center;justify-content:space-between;padding:22px 24px;border-bottom:1px solid rgba(176,154,216,0.3);}
    .iv-cart-head h2{font-family:'Pacifico', cursive;font-size:1.35rem;font-weight:400;color:#3d2458;}
    .iv-cart-close{background:none;border:none;cursor:pointer;font-size:1.5rem;line-height:1;color:#8b68cc;padding:4px;}
    .iv-cart-close:hover{color:#3d2458;}
    .iv-cart-body{flex:1;overflow-y:auto;padding:8px 24px;}
    .iv-empty{text-align:center;padding:60px 20px;color:rgba(61,36,88,0.5);}
    .iv-empty svg{width:48px;height:48px;stroke:#d4c4ee;fill:none;stroke-width:1.5;margin-bottom:14px;}
    .iv-empty p{font-size:.95rem;margin-bottom:18px;}
    .iv-line{display:flex;gap:12px;padding:16px 0;border-bottom:1px solid rgba(176,154,216,0.2);}
    .iv-thumb{width:56px;height:56px;border-radius:10px;flex-shrink:0;overflow:hidden;box-shadow:0 2px 6px rgba(0,0,0,.12);}
    .iv-thumb img{width:100%;height:100%;object-fit:cover;display:block;}
    .iv-line-info{flex:1;min-width:0;}
    .iv-line-brand{font-size:.6rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:rgba(61,36,88,0.45);}
    .iv-line-name{font-family:'Pacifico', cursive;font-size:.95rem;font-weight:400;color:#3d2458;margin-bottom:6px;line-height:1.35;}
    .iv-line-bottom{display:flex;align-items:center;justify-content:space-between;gap:8px;}
    .iv-qty{display:flex;align-items:center;border:1.5px solid rgba(176,154,216,0.4);border-radius:7px;overflow:hidden;background:#fff;}
    .iv-qty button{width:26px;height:26px;border:none;background:none;cursor:pointer;color:#5c3a9a;font-weight:700;font-size:1rem;display:flex;align-items:center;justify-content:center;}
    .iv-qty button:hover{background:#ede6f8;}
    .iv-qty span{width:26px;text-align:center;font-size:.85rem;font-weight:700;color:#3d2458;}
    .iv-line-price{font-size:.9rem;font-weight:800;color:#5c3a9a;}
    .iv-remove{background:none;border:none;cursor:pointer;font-size:.72rem;font-weight:700;color:rgba(61,36,88,0.4);text-transform:uppercase;letter-spacing:.06em;margin-top:4px;}
    .iv-remove:hover{color:#c0405a;}
    .iv-cart-foot{padding:20px 24px 24px;border-top:1px solid rgba(176,154,216,0.3);background:#fff;}
    .iv-row{display:flex;justify-content:space-between;font-size:.9rem;color:rgba(61,36,88,0.65);margin-bottom:8px;}
    .iv-row.total{font-size:1.15rem;font-weight:800;color:#3d2458;margin:12px 0 4px;}
    .iv-ship-note{font-size:.72rem;color:rgba(61,36,88,0.5);margin-bottom:14px;}
    .iv-ship-note strong{color:#5c3a9a;}
    .iv-ship-note.iv-ship-win{color:#2d7a3a;font-weight:700;}
    .iv-ship-bar{height:6px;border-radius:3px;background:#ede6f8;overflow:hidden;margin-bottom:8px;}
    .iv-ship-fill{height:100%;background:linear-gradient(90deg,#b09ad8,#8b68cc);border-radius:3px;transition:width .35s ease;}
    .iv-cart-top{padding:14px 24px 4px;border-bottom:1px solid rgba(176,154,216,0.2);}
    .iv-cart-top:empty{display:none;}
    .iv-cart-top .iv-ship-note{margin-bottom:8px;}
    .iv-sugg{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px dashed rgba(176,154,216,0.35);}
    .iv-sugg img{width:38px;height:38px;border-radius:8px;object-fit:cover;flex-shrink:0;}
    .iv-sugg-info{flex:1;min-width:0;font-size:.78rem;line-height:1.25;color:#3d2458;}
    .iv-sugg-info small{display:block;font-size:.6rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:rgba(61,36,88,0.45);}
    .iv-sugg-add{flex-shrink:0;background:#ede6f8;color:#5c3a9a;border:none;border-radius:7px;padding:6px 10px;font-family:'Nunito',sans-serif;font-size:.72rem;font-weight:800;cursor:pointer;}
    .iv-sugg-add:hover{background:#d4c4ee;}
    .iv-pack{margin:14px 0 4px;padding:14px 14px 12px;border-radius:12px;background:#fff;border:1.5px solid #d4c4ee;box-shadow:0 2px 10px rgba(92,58,154,0.08);font-size:.82rem;line-height:1.45;color:#3d2458;}
    .iv-pack b{color:#5c3a9a;}
    .iv-pack-btn{display:block;width:100%;margin-top:10px;padding:10px;background:#5c3a9a;color:#fff;border:none;border-radius:8px;font-family:'Nunito',sans-serif;font-size:.78rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase;cursor:pointer;}
    .iv-pack-btn:hover{background:#8b68cc;}
    .iv-empty-btn{width:100%;margin-top:10px;padding:8px;background:none;border:none;cursor:pointer;font-family:'Nunito',sans-serif;font-size:.72rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:rgba(61,36,88,0.4);}
    .iv-empty-btn:hover{color:#c0405a;}
    .iv-gift{width:100%;margin:4px 0 10px;padding:10px 12px;border:1.5px solid #e2d8f2;border-radius:9px;font-family:'Nunito',sans-serif;font-size:.85rem;color:#3d2458;background:#fff;outline:none;}
    .iv-gift:focus{border-color:#8b68cc;}
    .iv-checkout{width:100%;padding:15px;background:#5c3a9a;color:#fff;border:none;border-radius:9px;font-family:'Nunito',sans-serif;font-size:.92rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;cursor:pointer;transition:background .2s,transform .1s;}
    .iv-checkout:hover{background:#8b68cc;transform:translateY(-1px);}
    .iv-checkout:disabled{background:#c4b0e4;cursor:not-allowed;transform:none;}
    .iv-cart-btn{display:inline-flex;align-items:center;gap:6px;}
    .iv-badge{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 5px;background:#f5a0b0;color:#fff;border-radius:9px;font-size:.7rem;font-weight:800;}
    @keyframes iv-pop{0%{transform:scale(1);}40%{transform:scale(1.25);}100%{transform:scale(1);}}
    .iv-pop{animation:iv-pop .35s ease;}
  `;
  document.head.appendChild(style);

  // ── Build drawer ───────────────────────────────────────────
  const overlay = document.createElement('div');
  overlay.className = 'iv-cart-overlay';
  const drawer = document.createElement('aside');
  drawer.className = 'iv-cart';
  drawer.setAttribute('aria-label', 'Shopping basket');
  drawer.innerHTML = `
    <div class="iv-cart-head">
      <h2>Your Basket</h2>
      <button class="iv-cart-close" aria-label="Close basket">&times;</button>
    </div>
    <div class="iv-cart-top" id="iv-top"></div>
    <div class="iv-cart-body" id="iv-body"></div>
    <div class="iv-cart-foot" id="iv-foot"></div>
  `;
  document.body.appendChild(overlay);
  document.body.appendChild(drawer);

  const body = drawer.querySelector('#iv-body');
  const foot = drawer.querySelector('#iv-foot');
  const top = drawer.querySelector('#iv-top');
  drawer.querySelector('.iv-cart-close').addEventListener('click', closeCart);
  overlay.addEventListener('click', closeCart);

  function openCart() { loadStock(); render(); overlay.classList.add('open'); drawer.classList.add('open'); }
  function closeCart() { overlay.classList.remove('open'); drawer.classList.remove('open'); }

  // Christmas closure. Last orders 12pm Friday 18 December; checkout is switched off
  // from then until the new year (the server blocks it too). The shop stays
  // open to browse and fill a basket.
  const CLOSED_FROM = new Date('2026-12-18T12:00:00Z');
  const REOPENS = new Date('2027-01-01T00:00:00Z');
  function shopClosed() { const n = new Date(); return n >= CLOSED_FROM && n < REOPENS; }
  function holidayNote() {
    const now = new Date();
    if (now >= REOPENS) return '';
    const msg = now < CLOSED_FROM
      ? "🎄 <b>Last orders 12pm Friday 18 December.</b> After that we're closed until the new year, but you can still browse and fill your basket."
      : "🎄 <b>We're closed for Christmas.</b> Keep adding to your basket. It'll be saved here, ready to check out when we reopen in the new year.";
    return `<div style="margin:4px 0 10px;padding:10px 12px;border-radius:9px;background:#f3eefb;border:1.5px solid #d4c4ee;font-size:.8rem;line-height:1.45;color:#3d2458;">${msg}</div>`;
  }

  // ── Render ─────────────────────────────────────────────────
  function render() {
    if (!cart.length) {
      body.innerHTML = `
        <div class="iv-empty">
          <svg viewBox="0 0 24 24"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/></svg>
          <p>Your basket is empty.</p>
        </div>`;
      foot.innerHTML = `<button class="iv-checkout" disabled>Checkout</button>`;
      top.innerHTML = '';
      return;
    }
    const shortName = id => (inkById[id] && inkById[id].name) || id;
    const listNames = ids => ids.length <= 2 ? ids.map(shortName).join(' and ')
      : ids.slice(0, -1).map(shortName).join(', ') + ' and ' + shortName(ids[ids.length - 1]);
    const packCards = packSuggestions().map(s => s.missing.length === 0
      ? `<div class="iv-pack">🎁 You've got all ${s.n} inks in the <b>${s.p.name}</b> set. Swap them for the set and <b>save ${money(s.save)}</b>.
           <button class="iv-pack-btn" data-act="swap" data-pack="${s.p.id}">Swap for the set - ${money(s.p.price)}</button></div>`
      : `<div class="iv-pack">🎁 You've got ${s.present.length} of the ${s.n} inks in the <b>${s.p.name}</b> set. Switch to the set and you'll also get ${listNames(s.missing)}
           for <b>${s.extra > 0.004 ? money(s.extra) + ' more' : 'no extra cost'}</b>${s.extra > 0.004 ? ` (instead of ${money(s.missingSum)} on ${s.missing.length === 1 ? 'its' : 'their'} own)` : ''}.
           <button class="iv-pack-btn" data-act="swap" data-pack="${s.p.id}">Switch to the set - save ${money(s.save)}</button></div>`).join('');
    body.innerHTML = packCards + cart.map((it, idx) => {
      const ink = inkById[it.id];
      const img = (ink && ink.image) || it.image;
      const thumb = img
        ? `<img src="${img}" alt="${it.name}" />`
        : `<div style="width:100%;height:100%;background:linear-gradient(160deg,${(ink&&ink.colorPrimary)||'#8b68cc'},${(ink&&ink.colorDark)||'#5c3a9a'})"></div>`;
      return `
        <div class="iv-line">
          <div class="iv-thumb">${thumb}</div>
          <div class="iv-line-info">
            <div class="iv-line-brand">${it.brand||''}</div>
            <div class="iv-line-name">${it.name}</div>
            <div class="iv-line-bottom">
              <div class="iv-qty">
                <button data-act="dec" data-i="${idx}" aria-label="Decrease">−</button>
                <span>${it.qty}</span>
                <button data-act="inc" data-i="${idx}" aria-label="Increase">+</button>
              </div>
              <div class="iv-line-price">${money(it.price * it.qty)}</div>
            </div>
            <button class="iv-remove" data-act="rm" data-i="${idx}">Remove</button>
          </div>
        </div>`;
    }).join('');

    const sub = subtotal();
    const freeShip = sub >= FREE_SHIP_OVER;
    const ship = shippingCost();
    const total = sub + ship;

    let nudge;
    if (freeShip) {
      nudge = `<div class="iv-ship-bar"><div class="iv-ship-fill" style="width:100%"></div></div>
               <div class="iv-ship-note iv-ship-win">🎉 You've unlocked free UK shipping!</div>`;
    } else {
      const remaining = FREE_SHIP_OVER - sub;
      const pct = Math.min(100, (sub / FREE_SHIP_OVER) * 100);
      nudge = `<div class="iv-ship-bar"><div class="iv-ship-fill" style="width:${pct}%"></div></div>
               <div class="iv-ship-note">Spend <strong>${money(remaining)}</strong> more for free UK shipping</div>`;
      if (remaining <= 10) {
        nudge += postageSuggestions(remaining).map(i => `
          <div class="iv-sugg">${i.image ? `<img src="${i.image}" alt="" />` : ''}
            <div class="iv-sugg-info"><small>${i.brand}</small>${i.name} · ${money(catPrice[i.id])}</div>
            <button class="iv-sugg-add" data-act="add" data-id="${i.id}">+ Add</button></div>`).join('');
      }
    }
    top.innerHTML = nudge;

    foot.innerHTML = `
      <div class="iv-row"><span>Subtotal (${itemCount()} item${itemCount()!==1?'s':''})</span><span>${money(sub)}</span></div>
      <div class="iv-row"><span>Royal Mail Tracked 48</span><span>${freeShip ? '<strong style="color:#2d7a3a">FREE</strong>' : money(ship)}</span></div>
      <div class="iv-row total"><span>Total</span><span>${money(total)}</span></div>
      <input class="iv-gift" id="iv-gift" type="text" placeholder="Gift certificate or promo code" autocomplete="off" />
      ${holidayNote()}
      ${shopClosed()
        ? '<button class="iv-checkout" id="iv-checkout" disabled>Closed until the new year</button>'
        : `<button class="iv-checkout" id="iv-checkout">Checkout - ${money(total)}</button>`}
      <button class="iv-empty-btn" id="iv-empty">Empty basket</button>
    `;
    const gift = foot.querySelector('#iv-gift');
    gift.value = giftCode;
    gift.addEventListener('input', () => { giftCode = gift.value; });
    foot.querySelector('#iv-checkout').addEventListener('click', checkout);
    foot.querySelector('#iv-empty').addEventListener('click', () => {
      cart = []; save(); render(); updateBadges();
    });
  }

  // delegated qty / remove inside drawer
  function suggestionClick(e) {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return false;
    if (btn.dataset.act === 'swap') { swapForPack(btn.dataset.pack); return true; }
    if (btn.dataset.act === 'add') {
      const ink = inkById[btn.dataset.id]; if (!ink) return true;
      addItem({ id: ink.id, name: ink.name, brand: ink.brand, price: catPrice[ink.id], qty: 1 });
      return true;
    }
    return false;
  }
  top.addEventListener('click', suggestionClick);
  body.addEventListener('click', (e) => {
    if (suggestionClick(e)) return;
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const i = +btn.dataset.i;
    const act = btn.dataset.act;
    if (act === 'inc') cart[i].qty++;
    else if (act === 'dec') { cart[i].qty--; if (cart[i].qty < 1) cart.splice(i, 1); }
    else if (act === 'rm') cart.splice(i, 1);
    save(); render(); updateBadges();
  });

  // ── Add to cart (capture phase so card-nav stopPropagation can't block us) ──
  document.addEventListener('click', (e) => {
    const add = e.target.closest('.snipcart-add-item');
    if (add) {
      e.preventDefault(); e.stopPropagation();
      const id = add.getAttribute('data-item-id');
      const price = parseFloat(add.getAttribute('data-item-price')) || 0;
      const name = add.getAttribute('data-item-name') || (inkById[id] && (inkById[id].brand+' '+inkById[id].name)) || 'Ink';
      const qty = parseInt(add.getAttribute('data-item-quantity')) || 1;
      const ink = inkById[id] || {};
      // Defensive: never add a sold-out ink
      if (typeof getStockStatus === 'function' && getStockStatus(ink) === 'out') return;
      const item = { id, name: ink.name || name, brand: ink.brand || add.getAttribute('data-item-brand') || '', price, qty };
      if (!ink.image && add.getAttribute('data-item-image')) item.image = add.getAttribute('data-item-image');   // accessories
      addItem(item);
      return;
    }
    const checkoutBtn = e.target.closest('.snipcart-checkout');
    if (checkoutBtn) { e.preventDefault(); e.stopPropagation(); openCart(); }
  }, true);

  function addItem(item) {
    const existing = cart.find(c => c.id === item.id);
    if (existing) existing.qty += item.qty;
    else cart.push(item);
    save(); updateBadges(); openCart();
  }

  // ── Badges in nav ──────────────────────────────────────────
  function updateBadges() {
    const n = itemCount();
    document.querySelectorAll('.snipcart-items-count').forEach(el => {
      el.textContent = n;
      el.classList.remove('iv-pop'); void el.offsetWidth; el.classList.add('iv-pop');
    });
  }

  // ── Checkout - Stripe in production, email fallback locally ──
  async function checkout() {
    if (!cart.length || shopClosed()) return;
    const btn = document.getElementById('iv-checkout');
    if (btn) { btn.disabled = true; btn.textContent = 'Taking you to checkout…'; }
    try {
      let res;
      try {
        res = await fetch('/api/create-checkout-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: cart.map(i => ({ id: i.id, qty: i.qty })), code: giftCode.trim() })
        });
      } catch (netErr) {
        // No endpoint reachable at all (e.g. running locally): email the order
        emailOrder();
        if (btn) { btn.disabled = false; render(); }
        return;
      }
      // The endpoint exists but rejected the order - show its reason, do not
      // silently switch to email.
      const FAIL = 'Sorry, we could not start checkout just now. Please try again, or email ' + EMAIL + '.';
      // The endpoint exists but rejected the order - show its reason, do not
      // silently switch to email.
      if (!res.ok) {
        let msg = FAIL;
        try { const err = await res.json(); if (err && err.error) msg = err.error; } catch (e) {}
        render();                 // resets the button; rebuilds the footer
        showCheckoutError(msg);   // ...so the banner must go in afterwards
        return;
      }
      const data = await res.json();
      if (data && data.url) { window.location.href = data.url; return; }
      render();
      showCheckoutError(FAIL);
    } catch (e) {
      render();
      showCheckoutError('Sorry, we could not start checkout just now. Please try again, or email ' + EMAIL + '.');
    }
  }

  function showCheckoutError(msg) {
    const el = document.createElement('div');
    el.id = 'iv-checkout-error';
    el.style.cssText = 'margin:0 0 10px;padding:10px 14px;border-radius:10px;background:#fbe6e6;color:#7a1f1f;font-size:14px;line-height:1.4;';
    el.textContent = msg;
    if (foot) foot.insertBefore(el, foot.firstChild);
  }

  function emailOrder() {
    const sub = subtotal();
    const ship = shippingCost();
    const lines = cart.map(i => `${i.qty} x ${i.brand} ${i.name} (${money(i.price)} each) = ${money(i.price*i.qty)}`);
    lines.push('');
    lines.push(`Subtotal: ${money(sub)}`);
    lines.push(`Royal Mail Tracked 48: ${ship === 0 ? 'FREE' : money(ship)}`);
    lines.push(`Total: ${money(sub + ship)}`);
    const body = encodeURIComponent(
      "Hi Ink Vial,\n\nI'd like to order the following:\n\n" + lines.join('\n') +
      "\n\nMy delivery address:\n\n\nThank you!"
    );
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Ink Vial order')}&body=${body}`;
  }

  // Let the success page clear the basket after payment
  window.IVCartClear = function () { cart = []; save(); updateBadges(); };

  // init
  updateBadges();
  window.IVCart = { open: openCart, close: closeCart, get: () => cart };
})();
