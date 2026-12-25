'use client';

import { useMemo, useState } from 'react';
import { dateKeyOf, normalizePhone, todayKey } from '../../lib/shopData';
import { formatPrice } from '../../utils/formatPrice';
import { bogoFreeUnits } from '../../utils/pricing';

/**
 * Analytics for manager/owner, computed from real orders + approved manual
 * sales + buy ledger passed in as props.
 */

const STATUSES = ['placed', 'confirmed', 'shipped', 'delivered', 'cancelled'];
const STATUS_COLORS = {
  placed: '#9ecbff', confirmed: '#d9b382', shipped: '#c9a7ff', delivered: '#3dd68c', cancelled: '#ff6b7f',
};

function keyDaysAgo(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return dateKeyOf(d);
}

export default function AnalyticsPanel({ products = [], orders = [], movements = [], manualSales = [] }) {
  const [period, setPeriod] = useState('30'); // '7' | '30' | 'all'

  const data = useMemo(
    () => ({ orders, manualSales, movements, products }),
    [products, orders, movements, manualSales]
  );

  const stats = useMemo(() => {
    const cutoff = period === 'all' ? '' : keyDaysAgo(Number(period) - 1);
    const inPeriod = (value) => !cutoff || dateKeyOf(value) >= cutoff;

    const productById = new Map(data.products.map((p) => [String(p.id), p]));
    const activeOrders = data.orders.filter((o) => o.status !== 'cancelled' && inPeriod(o.createdAt));
    // Only approved manual sales count as revenue (legacy/demo sales have no
    // status field and count as already-applied); pending/rejected don't.
    // Attribution uses the sale's business date (falls back to createdAt).
    const saleDateKey = (s) => (s.date ? String(s.date).slice(0, 10) : dateKeyOf(s.createdAt));
    const activeManual = data.manualSales.filter(
      (s) => (!s.status || s.status === 'approved') && (!cutoff || saleDateKey(s) >= cutoff)
    );
    const activeBuys = data.movements.filter((m) => m.type === 'buy' && inPeriod(m.createdAt));

    let revenue = 0;
    let profit = 0;
    let unitsSold = 0;
    const byProduct = new Map();
    const byCategory = new Map();

    const addItem = (item, qty, price) => {
      const id = item.id || item.productId;
      const product = productById.get(String(id));
      const amount = qty * price;
      revenue += amount;

      const comps = Array.isArray(item.comboItems) && item.comboItems.length > 0
        ? item.comboItems
        : Array.isArray(product?.comboItems) && product.comboItems.length > 0
          ? product.comboItems
          : null;
      let cogs = 0;
      let units = qty;
      if (comps) {
        units = 0;
        comps.forEach((comp) => {
          const compCost = productById.get(String(comp.productId))?.costPrice || 0;
          cogs += compCost * (comp.qty || 0) * qty;
          units += (comp.qty || 0) * qty;
        });
      } else {
        const cost = product?.costPrice || 0;
        const free = bogoFreeUnits(item, qty);
        cogs = cost * (qty + free);
        units = qty + free;
      }
      profit += amount - cogs;
      unitsSold += units;

      const row = byProduct.get(String(id)) || { id: String(id), name: item.name || product?.name || String(id), qty: 0, amount: 0 };
      row.qty += qty;
      row.amount += amount;
      byProduct.set(String(id), row);
      const category = product?.category || 'Other';
      byCategory.set(category, (byCategory.get(category) || 0) + amount);
    };

    for (const order of activeOrders) {
      for (const item of order.items || []) addItem(item, item.qty || 0, item.price || 0);
    }
    for (const sale of activeManual) {
      for (const item of sale.items || []) addItem(item, item.qty || 0, item.price || 0);
    }

    const boughtAmount = activeBuys.reduce((s, m) => s + (m.amount || 0), 0);

    // Last 14 days revenue (for the trend chart), always by calendar day.
    const revByDate = new Map();
    for (let i = 13; i >= 0; i -= 1) revByDate.set(keyDaysAgo(i), 0);
    for (const order of data.orders) {
      if (order.status === 'cancelled') continue;
      const key = dateKeyOf(order.createdAt);
      if (!revByDate.has(key)) continue;
      revByDate.set(key, revByDate.get(key) + (order.items || []).reduce((s, it) => s + it.qty * it.price, 0));
    }
    for (const sale of data.manualSales) {
      if (sale.status && sale.status !== 'approved') continue;
      const key = sale.date ? String(sale.date).slice(0, 10) : dateKeyOf(sale.createdAt);
      if (!revByDate.has(key)) continue;
      revByDate.set(key, revByDate.get(key) + (sale.total || 0));
    }

    const statusCounts = {};
    STATUSES.forEach((s) => { statusCounts[s] = 0; });
    for (const order of data.orders) {
      if (!inPeriod(order.createdAt)) continue;
      const s = order.status || 'placed';
      statusCounts[s] = (statusCounts[s] || 0) + 1;
    }

    // Distinct customers: union phone/email identities (a manual sale carries
    // both, an online order may carry both after checkout phone capture).
    const identityLinks = new Map(); // email -> phone
    activeManual.forEach((s) => {
      const phone = normalizePhone(s.phone);
      const email = (s.email || '').trim().toLowerCase();
      if (phone && email) identityLinks.set(email, phone);
    });
    const customerKeys = new Set();
    activeOrders.forEach((o) => {
      const email = (o.email || '').trim().toLowerCase();
      const phone = normalizePhone(o.phone);
      const key = (email && identityLinks.get(email)) || phone || email;
      if (key) customerKeys.add(key);
    });
    activeManual.forEach((s) => {
      const phone = normalizePhone(s.phone);
      const email = (s.email || '').trim().toLowerCase();
      const key = phone || identityLinks.get(email) || email;
      if (key) customerKeys.add(key);
    });

    return {
      revenue,
      profit,
      unitsSold,
      orderCount: activeOrders.length + activeManual.length,
      avgOrderValue: activeOrders.length + activeManual.length > 0
        ? revenue / (activeOrders.length + activeManual.length)
        : 0,
      boughtAmount,
      customers: customerKeys.size,
      revByDate,
      byCategory,
      statusCounts,
      topProducts: [...byProduct.values()].sort((a, b) => b.amount - a.amount).slice(0, 5),
    };
  }, [data, period]);

  const chartEntries = [...stats.revByDate.entries()];
  const chartMax = Math.max(...chartEntries.map(([, v]) => v), 1);
  const categoryEntries = [...stats.byCategory.entries()].sort((a, b) => b[1] - a[1]);
  const categoryMax = Math.max(...categoryEntries.map(([, v]) => v), 1);
  const statusTotal = Object.values(stats.statusCounts).reduce((s, n) => s + n, 0);
  const DONUT_C = 2 * Math.PI * 54;
  let donutOffset = 0;

  return (
    <>
      <div className="analytics-controls">
        <div className="period-toggle" role="group" aria-label="Period">
          {[['7', '7 days'], ['30', '30 days'], ['all', 'All time']].map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={period === value ? 'active' : ''}
              aria-pressed={period === value}
              onClick={() => setPeriod(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="stat-grid" aria-label="Analytics summary">
        <div className="stat-card"><span>Revenue</span><strong>{formatPrice(Math.round(stats.revenue))}</strong></div>
        <div className="stat-card"><span>Estimated profit</span><strong className={stats.profit >= 0 ? 'profit-pos' : 'profit-neg'}>{formatPrice(Math.round(stats.profit))}</strong></div>
        <div className="stat-card"><span>Orders / sales</span><strong>{stats.orderCount}</strong></div>
        <div className="stat-card"><span>Units sold</span><strong>{stats.unitsSold}</strong></div>
        <div className="stat-card"><span>Avg. order value</span><strong>{formatPrice(Math.round(stats.avgOrderValue))}</strong></div>
        <div className="stat-card"><span>Bought (stock cost)</span><strong>{formatPrice(stats.boughtAmount)}</strong></div>
        <div className="stat-card"><span>Customers</span><strong>{stats.customers}</strong></div>
      </div>

      <div className="analytics-grid">
        <section className="dash-card analytics-card">
          <h3>Revenue — last 14 days</h3>
          <div className="rev-chart" aria-label="Daily revenue chart">
            {chartEntries.map(([date, value]) => (
              <div
                key={date}
                className="rev-bar"
                style={{ height: `${Math.max((value / chartMax) * 100, value > 0 ? 3 : 1)}%` }}
                title={`${date}: ${formatPrice(Math.round(value))}`}
              />
            ))}
          </div>
          <div className="rev-labels">
            {chartEntries.map(([date], i) => (
              <span key={date}>{i % 2 === 0 ? date.slice(5) : ''}</span>
            ))}
          </div>
          <p className="dash-hint">Today: <strong>{formatPrice(Math.round(stats.revByDate.get(todayKey()) || 0))}</strong></p>
        </section>

        <section className="dash-card analytics-card">
          <h3>Orders by status</h3>
          {statusTotal === 0 ? (
            <p className="dash-hint">No orders in this period.</p>
          ) : (
            <div className="donut-wrap">
              <svg width="140" height="140" viewBox="0 0 140 140" role="img" aria-label="Orders by status chart">
                <circle cx="70" cy="70" r="54" fill="none" stroke="#262a33" strokeWidth="18" />
                {STATUSES.map((status) => {
                  const count = stats.statusCounts[status] || 0;
                  const len = (count / statusTotal) * DONUT_C;
                  const el = (
                    <circle
                      key={status}
                      cx="70" cy="70" r="54" fill="none"
                      stroke={STATUS_COLORS[status]}
                      strokeWidth="18"
                      strokeDasharray={`${len} ${DONUT_C - len}`}
                      strokeDashoffset={DONUT_C * 0.25 - donutOffset}
                    />
                  );
                  donutOffset += len;
                  return el;
                })}
                <text x="70" y="66" textAnchor="middle" className="donut-num">{statusTotal}</text>
                <text x="70" y="84" textAnchor="middle" className="donut-label">orders</text>
              </svg>
              <ul className="donut-legend">
                {STATUSES.map((status) => (
                  <li key={status}>
                    <span className="legend-dot" style={{ background: STATUS_COLORS[status] }} />
                    {status}: <strong>{stats.statusCounts[status] || 0}</strong>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>

      <div className="analytics-grid">
        <section className="dash-card analytics-card">
          <h3>Revenue by category</h3>
          {categoryEntries.length === 0 ? (
            <p className="dash-hint">No sales in this period.</p>
          ) : (
            categoryEntries.map(([category, value]) => (
              <div className="cat-row" key={category}>
                <span>{category}</span>
                <div className="cat-track"><div className="cat-fill" style={{ width: `${(value / categoryMax) * 100}%` }} /></div>
                <strong>{formatPrice(Math.round(value))}</strong>
              </div>
            ))
          )}
        </section>

        <section className="dash-card analytics-card">
          <h3>Top products by revenue</h3>
          {stats.topProducts.length === 0 ? (
            <p className="dash-hint">No sales in this period.</p>
          ) : (
            <div className="table-scroll">
              <table className="data-table">
                <thead><tr><th>Product</th><th>Qty sold</th><th>Revenue</th></tr></thead>
                <tbody>
                  {stats.topProducts.map((row) => (
                    <tr key={row.id}>
                      <td>{row.name}</td>
                      <td>{row.qty}</td>
                      <td>{formatPrice(Math.round(row.amount))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
