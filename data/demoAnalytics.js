/**
 * TEMPORARY DEMO DATA for the analytics preview.
 * Generates 30 days of realistic-looking orders, manual sales and buy entries
 * (deterministic — same numbers on every load) so the analytics screens can be
 * evaluated before real sales data exists.
 *
 * TO REMOVE LATER: delete this file and set the default demo toggle off in
 * AnalyticsPanel. The analytics themselves read real data when demo is off.
 */

function mulberry32(seed) {
  return function rand() {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BUYER_NAMES = [
  'Rahul Sharma', 'Priya Patel', 'Amit Kumar', 'Sneha Reddy', 'Vikram Singh',
  'Ananya Iyer', 'Rohan Mehta', 'Kavya Nair', 'Arjun Malhotra', 'Divya Gupta',
  'Kiran Rao', 'Neha Verma', 'Suresh Yadav', 'Pooja Desai', 'Manish Tiwari',
  'Ritu Kapoor', 'Aditya Joshi', 'Shreya Bose', 'Nikhil Agarwal', 'Tanvi Shah',
];

const SUPPLIERS = ['Sharma Sports Wholesale', 'Delhi Sports Mart', 'Aggarwal Traders', 'National Sports Supply'];

function pick(rand, arr) {
  return arr[Math.floor(rand() * arr.length)];
}

function pickItems(rand, products, maxItems = 3) {
  const shuffled = [...products].sort(() => rand() - 0.5);
  const count = 1 + Math.floor(rand() * maxItems);
  return shuffled.slice(0, count).map((p) => ({
    id: p.id,
    name: p.name,
    qty: rand() < 0.12 ? 3 : rand() < 0.55 ? 1 : 2,
    price: p.price,
    size: p.category === 'Footwear' ? pick(rand, ['7', '8', '9', '10', '11']) : pick(rand, ['S', 'M', 'L', 'XL']),
  }));
}

export function generateDemoData(products) {
  const rand = mulberry32(20261222);
  const catalog = products && products.length > 0 ? products : [];

  // Demo cost price per product (52%–65% of selling price).
  const costById = {};
  catalog.forEach((p) => {
    costById[p.id] = Math.round(p.price * (0.52 + rand() * 0.13));
  });

  const orders = [];
  const manualSales = [];
  const movements = [];

  const today = new Date();
  today.setHours(12, 0, 0, 0);

  for (let daysAgo = 29; daysAgo >= 0; daysAgo -= 1) {
    const day = new Date(today);
    day.setDate(today.getDate() - daysAgo);
    const dow = day.getDay();
    const weekend = dow === 0 || dow === 6;

    // --- Website orders ---
    const orderCount = Math.round(weekend ? 2 + rand() * 4 : rand() * 3);
    for (let i = 0; i < orderCount; i += 1) {
      const items = pickItems(rand, catalog);
      const subtotal = items.reduce((s, it) => s + it.qty * it.price, 0);
      const buyer = pick(rand, BUYER_NAMES);
      const at = new Date(day);
      at.setHours(9 + Math.floor(rand() * 12), Math.floor(rand() * 60), 0, 0);

      let status;
      const roll = rand();
      if (daysAgo >= 7) status = roll < 0.85 ? 'delivered' : roll < 0.9 ? 'cancelled' : 'shipped';
      else if (daysAgo >= 3) status = roll < 0.4 ? 'shipped' : roll < 0.75 ? 'delivered' : roll < 0.9 ? 'confirmed' : roll < 0.95 ? 'cancelled' : 'placed';
      else status = roll < 0.4 ? 'placed' : roll < 0.75 ? 'confirmed' : roll < 0.95 ? 'shipped' : 'cancelled';

      orders.push({
        id: `DEMO-${day.toISOString().slice(0, 10)}-${i + 1}`,
        email: `${buyer.toLowerCase().replace(/[^a-z]/g, '.')}@example.com`,
        firstName: buyer.split(' ')[0],
        lastName: buyer.split(' ').slice(1).join(' '),
        items,
        subtotal,
        shipping: subtotal >= 1000 ? 0 : 99,
        total: subtotal + (subtotal >= 1000 ? 0 : 99),
        status,
        createdAt: at,
        demo: true,
      });
    }

    // --- Manual (offline) sales ---
    const manualCount = rand() < 0.55 ? 0 : rand() < 0.7 ? 1 : 2;
    for (let i = 0; i < manualCount; i += 1) {
      const items = pickItems(rand, catalog, 2).map((it) => ({
        productId: it.id, name: it.name, qty: it.qty, price: it.price,
      }));
      const at = new Date(day);
      at.setHours(10 + Math.floor(rand() * 10), Math.floor(rand() * 60), 0, 0);
      manualSales.push({
        docId: `demo-sale-${daysAgo}-${i}`,
        date: day.toISOString().slice(0, 10),
        buyerName: pick(rand, BUYER_NAMES),
        phone: `98${String(10000000 + Math.floor(rand() * 89999999))}`,
        email: '',
        items,
        total: items.reduce((s, it) => s + it.qty * it.price, 0),
        note: '',
        createdAt: at,
        demo: true,
      });
    }

    // --- Stock buys (every few days, a few products) ---
    if (daysAgo % 6 === 0) {
      const buyers = [...catalog].sort(() => rand() - 0.5).slice(0, 2);
      buyers.forEach((p) => {
        const qty = 15 + Math.floor(rand() * 30);
        const rate = costById[p.id];
        const at = new Date(day);
        at.setHours(11, 0, 0, 0);
        movements.push({
          id: `demo-buy-${daysAgo}-${p.id}`,
          type: 'buy',
          productId: p.id,
          productName: p.name,
          qty,
          rate,
          amount: qty * rate,
          supplier: pick(rand, SUPPLIERS),
          date: day.toISOString().slice(0, 10),
          createdAt: at,
          demo: true,
        });
      });
    }
  }

  return { orders, manualSales, movements, costById };
}
