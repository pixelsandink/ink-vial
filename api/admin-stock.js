// Private stock admin - seed, view and restock without editing files.
// Protected by the ADMIN_KEY env var. Use from your browser or a bookmark.
//
//   Seed everything from defaults (run once after creating the store):
//     /api/admin-stock?key=YOUR_KEY&action=seed
//   See all current counts:
//     /api/admin-stock?key=YOUR_KEY&action=list
//   Restock one ink to an exact number (e.g. fresh 50ml bottle = 20 vials):
//     /api/admin-stock?key=YOUR_KEY&action=set&id=diamine-lady-grey&count=20
//   Add to an ink (e.g. opened another bottle):
//     /api/admin-stock?key=YOUR_KEY&action=add&id=diamine-lady-grey&count=20
//   Give a newly listed batch of inks (api/_new-inks.json) their opening stock:
//     /api/admin-stock?key=YOUR_KEY&action=add-new
//   Add a batch of restocks (api/_restock.json) on top of current counts, once only:
//     /api/admin-stock?key=YOUR_KEY&action=restock

const redis = require('./_redis');
const seed = require('../stock-seed.json');

const LOW_AT = 4;
const statusOf = n => (n <= 0 ? 'out' : (n <= LOW_AT ? 'low' : 'in'));

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const q = req.query || {};
  if (!process.env.ADMIN_KEY || q.key !== process.env.ADMIN_KEY) {
    return res.status(401).json({ error: 'Unauthorised' });
  }
  if (!redis.isConfigured()) {
    return res.status(500).json({ error: 'Stock database not connected yet (create & connect the Upstash/KV store in Vercel).' });
  }

  try {
    const action = q.action || 'list';

    if (action === 'seed') {
      await redis.del('inkvial:stock');
      await redis.hset('inkvial:stock', seed);
      return res.status(200).json({ ok: true, seeded: Object.keys(seed).length });
    }

    if (action === 'add-new') {
      // One-off after adding a batch of new inks: gives each new ink its opening
      // stock from stock-seed.json, without touching any other ink's count.
      // Inks already in the database with stock above zero are left alone.
      const newIds = require('./_new-inks.json');
      const counts = (await redis.hgetall('inkvial:stock')) || {};
      const toSet = {};
      for (const id of newIds) {
        const cur = counts[id] !== undefined ? parseInt(counts[id]) : undefined;
        if ((cur === undefined || !(cur > 0)) && seed[id] > 0) toSet[id] = seed[id];
      }
      if (Object.keys(toSet).length) await redis.hset('inkvial:stock', toSet);
      return res.status(200).json({ ok: true, added: Object.keys(toSet).length, alreadyStocked: newIds.length - Object.keys(toSet).length });
    }

    if (action === 'restock') {
      // One-off: adds each count in api/_restock.json on top of the ink's
      // current stock. Each batch can only be applied once, so opening the
      // link again (or refreshing) won't add the bottles twice.
      const { batch, counts: adds } = require('./_restock.json');
      const doneKey = 'inkvial:restock-done:' + batch;
      const first = await redis.cmd(['SET', doneKey, new Date().toISOString(), 'NX']);
      if (first !== 'OK') {
        const when = await redis.get(doneKey);
        return res.status(200).json({ ok: true, alreadyApplied: true, batch, appliedAt: when,
          note: 'This restock was already added, so nothing was changed.' });
      }
      const counts = (await redis.hgetall('inkvial:stock')) || {};
      const result = {};
      for (const id of Object.keys(adds)) {
        if (!seed.hasOwnProperty(id)) { result[id] = 'unknown ink, skipped'; continue; }
        const n = parseInt(adds[id]);
        if (counts[id] !== undefined) result[id] = await redis.hincrby('inkvial:stock', id, n);
        else { const v = (seed[id] || 0) + n; await redis.hset('inkvial:stock', { [id]: v }); result[id] = v; }
      }
      return res.status(200).json({ ok: true, batch, restocked: Object.keys(result).length, stockNow: result });
    }

    if (action === 'set' || action === 'add') {
      const id = q.id;
      const count = parseInt(q.count);
      if (!id || !seed.hasOwnProperty(id)) return res.status(400).json({ error: 'Unknown ink id: ' + id });
      if (!Number.isFinite(count)) return res.status(400).json({ error: 'count must be a number' });
      let newVal;
      if (action === 'add') newVal = await redis.hincrby('inkvial:stock', id, count);
      else { await redis.hset('inkvial:stock', { [id]: count }); newVal = count; }
      return res.status(200).json({ ok: true, id, stock: newVal, status: statusOf(newVal) });
    }

    // action === 'list' (default)
    let counts = await redis.hgetall('inkvial:stock');
    if (!counts || !Object.keys(counts).length) counts = seed;
    const rows = Object.keys(seed).map(id => {
      const n = parseInt(counts[id] !== undefined ? counts[id] : seed[id]);
      return { id, stock: n, status: statusOf(n) };
    });
    const summary = rows.reduce((a, r) => { a[r.status] = (a[r.status] || 0) + 1; return a; }, {});
    rows.sort((a, b) => a.stock - b.stock);   // low/out first
    return res.status(200).json({ summary, lowAndOut: rows.filter(r => r.status !== 'in'), all: rows });
  } catch (err) {
    console.error('admin-stock error:', err);
    return res.status(500).json({ error: 'Stock database error: ' + err.message });
  }
};
