'use client';

import { formatPrice } from '../../utils/formatPrice';
import { bogoFreeUnits } from '../../utils/pricing';

/**
 * Per-product buying price / selling price / profit view.
 * - Buying price = latest cost price recorded via an approved buy entry.
 * - Sold quantities/amounts come from non-cancelled orders.
 * - Bought amounts come from buy entries in the stock ledger.
 * Products without a cost price show profit as the full sale amount (estimate).
 */
export default function ProfitTable({ products = [], orders = [], movements = [], dailySales = [] }) {
  const soldById = new Map();
  for (const order of orders) {
    if (order.status === 'cancelled') continue;
    for (const item of order.items || []) {
      const key = String(item.id);
      const row = soldById.get(key) || { qty: 0, amount: 0, free: 0 };
      row.qty += item.qty || 0;
      row.free += bogoFreeUnits(item, item.qty || 0);
      row.amount += (item.price || 0) * (item.qty || 0);
      soldById.set(key, row);
    }
  }
  // Manual sale entries (saved immediately, recorded as SALE- sell movements):
  // online orders also write sell movements, so only SALE- ones are added here
  // to avoid double-counting the orders counted above.
  for (const move of movements) {
    if (move.type !== 'sell' || !String(move.orderNumber || '').startsWith('SALE-')) continue;
    const key = String(move.productId);
    const row = soldById.get(key) || { qty: 0, amount: 0 };
    row.qty += move.qty || 0;
    row.amount += move.amount || 0;
    soldById.set(key, row);
  }
  // Approved legacy daily reports: only the manual (offline) quantities are added —
  // their online quantities are already counted above from the orders themselves.
  // Reports carrying saleIds already wrote SALE- movements (counted above), so their
  // aggregated entries must be skipped or every batch sale would count twice.
  for (const report of dailySales) {
    if (report.status !== 'approved') continue;
    if (Array.isArray(report.saleIds) && report.saleIds.length > 0) continue;
    for (const entry of report.entries || []) {
      if (!(entry.qtyManual > 0)) continue;
      const key = String(entry.productId);
      const row = soldById.get(key) || { qty: 0, amount: 0 };
      row.qty += entry.qtyManual;
      row.amount += entry.amountManual ?? entry.qtyManual * (entry.rateManual ?? entry.price ?? 0);
      soldById.set(key, row);
    }
  }

  const boughtById = new Map();
  for (const move of movements) {
    if (move.type !== 'buy') continue;
    const key = String(move.productId);
    const row = boughtById.get(key) || { qty: 0, amount: 0 };
    row.qty += move.qty || 0;
    row.amount += move.amount || 0;
    boughtById.set(key, row);
  }

  let totalBought = 0;
  let totalSold = 0;
  let totalProfit = 0;

  const productById = new Map(products.map((p) => [String(p.id), p]));
  const rows = products.map((p) => {
    // Standalone combos: unit cost is the sum of component costs, not the
    // combo row's own (usually unset) cost price.
    const comboCost =
      Array.isArray(p.comboItems) && p.comboItems.length > 0
        ? p.comboItems.reduce(
            (s, c) => s + (productById.get(String(c.productId))?.costPrice || 0) * (c.qty || 0),
            0
          )
        : 0;
    const cost = comboCost > 0 ? comboCost : p.costPrice || 0;
    const sold = soldById.get(String(p.id)) || { qty: 0, amount: 0, free: 0 };
    const bought = boughtById.get(String(p.id)) || { qty: 0, amount: 0 };
    const profitUnit = cost > 0 ? p.price - cost : null;
    const margin = cost > 0 && p.price > 0 ? Math.round(((p.price - cost) / p.price) * 1000) / 10 : null;
    // BOGO free units ship and consume cost but bring no revenue.
    const profitTotal = sold.amount - (sold.qty + (sold.free || 0)) * cost;
    totalBought += bought.amount;
    totalSold += sold.amount;
    totalProfit += profitTotal;
    return { p, cost, sold, bought, profitUnit, margin, profitTotal };
  });

  return (
    <>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Product</th><th>Buy price</th><th>Sell price</th><th>Profit/unit</th>
              <th>Margin</th><th>Sold qty</th><th>Bought amount</th><th>Sold amount</th><th>Profit</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ p, cost, sold, bought, profitUnit, margin, profitTotal }) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{cost > 0 ? formatPrice(cost) : '—'}</td>
                <td>{formatPrice(p.price)}</td>
                <td className={profitUnit === null ? '' : profitUnit >= 0 ? 'profit-pos' : 'profit-neg'}>
                  {profitUnit === null ? '—' : formatPrice(profitUnit)}
                </td>
                <td>{margin === null ? '—' : `${margin}%`}</td>
                <td>{sold.qty}</td>
                <td>{formatPrice(bought.amount)}</td>
                <td>{formatPrice(sold.amount)}</td>
                <td className={profitTotal >= 0 ? 'profit-pos' : 'profit-neg'}>{formatPrice(profitTotal)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan="6"><strong>Totals</strong></td>
              <td><strong>{formatPrice(totalBought)}</strong></td>
              <td><strong>{formatPrice(totalSold)}</strong></td>
              <td className={totalProfit >= 0 ? 'profit-pos' : 'profit-neg'}><strong>{formatPrice(totalProfit)}</strong></td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="dash-hint">
        Buy price is the latest approved buy cost. Products with no cost recorded show profit
        as the full sale amount. Cancelled orders are excluded.
      </p>
    </>
  );
}
