'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { products as localProducts } from '../../data/products';
import {
  applyRequest,
  fetchAllOrders,
  fetchDailySales,
  fetchManualSales,
  fetchProducts,
  fetchRequests,
  fetchStockMovements,
  fetchUsers,
  provisionUser,
  rejectRequest,
  reviewDailySale,
  setUserRole,
  todayKey,
} from '../../lib/shopData';
import { formatPrice } from '../../utils/formatPrice';
import { isStockTracked } from '../../utils/pricing';
import ProfitTable from './ProfitTable';
import AnalyticsPanel from './AnalyticsPanel';
import { DashHeader, DashTabs, EmptyState, formatDate, OrderItems, StatusBadge } from './shared';
import ChangePassword from '../ChangePassword';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../../lib/firebase';

function fmtDiffVal(key, v) {
  if (v === null || v === undefined || v === '') return '—';
  if (key === 'comboItems' && Array.isArray(v)) {
    return v.length > 0 ? v.map((c) => `${c.name} × ${c.qty}`).join(' + ') : '—';
  }
  if (key === 'images' && Array.isArray(v)) return `${v.length} image${v.length === 1 ? '' : 's'}`;
  return String(v);
}

function FieldDiff({ before, after }) {
  if (!after) return null;
  const keys = Object.keys(after).filter((k) => k !== 'id');
  return (
    <div className="table-scroll">
      <table className="data-table diff-table">
        <tbody>
          {keys.map((key) => (
            <tr key={key}>
              <td className="diff-key">{key}</td>
              <td>{before ? fmtDiffVal(key, before[key]) : '—'}</td>
              <td>→</td>
              <td>{fmtDiffVal(key, after[key])}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function OwnerDashboard() {
  const { user, logout } = useAuth();
  const [products, setProducts] = useState(localProducts);
  const [orders, setOrders] = useState([]);
  const [movements, setMovements] = useState([]);
  const [manualSales, setManualSales] = useState([]);
  const [requests, setRequests] = useState([]);
  const [dailySales, setDailySales] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('approvals');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [provisionForm, setProvisionForm] = useState({ email: '', password: '', role: 'manager' });

  const reload = useCallback(async () => {
    try {
      const [fetchedProducts, fetchedOrders, fetchedMovements, fetchedRequests, fetchedDaily, fetchedUsers, fetchedManual] =
        await Promise.all([
          fetchProducts({ includePrivate: true }).catch(() => null),
          fetchAllOrders().catch(() => []),
          fetchStockMovements().catch(() => []),
          fetchRequests().catch(() => []),
          fetchDailySales().catch(() => []),
          fetchUsers().catch(() => []),
          fetchManualSales().catch(() => []),
        ]);
      if (fetchedProducts && fetchedProducts.length > 0) setProducts(fetchedProducts);
      setOrders(fetchedOrders);
      setMovements(fetchedMovements);
      setRequests(fetchedRequests);
      setDailySales(fetchedDaily);
      setUsers(fetchedUsers);
      setManualSales(fetchedManual);
    } catch (err) {
      setError('Could not load owner data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const pendingDaily = useMemo(
    () => dailySales.filter((d) => d.status === 'pending'),
    [dailySales]
  );
  const todaysApprovedSale = useMemo(() => {
    const todays = dailySales
      .filter((d) => d.status === 'approved' && d.date === todayKey())
      .sort((a, b) => (a.reviewedAt?.getTime?.() || 0) - (b.reviewedAt?.getTime?.() || 0));
    if (todays.length === 0) return 0;
    // Online total counts once per day (from the earliest approved report);
    // manual totals from every approved report count in full.
    const manualSum = todays.reduce((s, d) => s + (d.manualTotal ?? Math.max(0, (d.totalSale || 0) - (d.systemTotal || 0))), 0);
    return manualSum + (todays[0].systemTotal || 0);
  }, [dailySales]);

  const reviewDaily = async (report, approve) => {
    setBusyId(report.docId);
    setError('');
    setMessage('');
    try {
      await reviewDailySale(report, approve ? 'approved' : 'rejected', user.email);
      setMessage(`${approve ? 'Approved' : 'Rejected'} daily sales for ${report.date}: ${formatPrice(report.totalSale || 0)}`);
      await reload();
    } catch (err) {
      setError(err.message || 'Could not update the daily sales report. Please try again.');
    } finally {
      setBusyId('');
    }
  };

  const pending = useMemo(() => requests.filter((r) => r.status === 'pending'), [requests]);
  const reviewed = useMemo(() => requests.filter((r) => r.status !== 'pending'), [requests]);

  const report = useMemo(() => {
    const byId = new Map(products.map((p) => [String(p.id), p]));
    const boughtAmount = movements.filter((m) => m.type === 'buy').reduce((s, m) => s + (m.amount || 0), 0);
    const soldAmount = orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((s, o) => s + (o.total || 0), 0);
    let estimatedProfit = 0;
    for (const order of orders) {
      if (order.status === 'cancelled') continue;
      for (const item of order.items || []) {
        const cost = byId.get(String(item.id))?.costPrice || 0;
        estimatedProfit += (item.price - cost) * item.qty;
      }
    }
    const stockValue = products.reduce((s, p) => s + (typeof p.stock === 'number' ? p.stock * (p.costPrice || 0) : 0), 0);
    const unitsInStock = products.reduce((s, p) => s + (typeof p.stock === 'number' ? p.stock : 0), 0);
    return { boughtAmount, soldAmount, estimatedProfit, stockValue, unitsInStock };
  }, [products, orders, movements]);

  const review = async (request, approve) => {
    setBusyId(request.docId);
    setError('');
    setMessage('');
    try {
      if (approve) {
        await applyRequest(request, user.email);
        setMessage(`Approved: ${request.summary}`);
      } else {
        await rejectRequest(request, user.email);
        setMessage(`Rejected: ${request.summary}`);
      }
      await reload();
    } catch (err) {
      console.warn('[owner] review failed:', err);
      setError(err.message || 'Could not update the request. Please try again.');
    } finally {
      setBusyId('');
    }
  };

  const sendResetEmail = async (email) => {
    setError('');
    setMessage('');
    try {
      await sendPasswordResetEmail(auth, email);
      setMessage(`Password reset email sent to ${email}.`);
    } catch (err) {
      setError('Could not send the reset email. Please try again.');
    }
  };

  const submitProvision = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    const email = provisionForm.email.trim().toLowerCase();
    if (!email.includes('@') || provisionForm.password.length < 6) {
      setError('Enter a valid email and a password of at least 6 characters.');
      return;
    }
    setBusyId('provision');
    try {
      const result = await provisionUser(email, provisionForm.password, provisionForm.role);
      setMessage(
        result.created
          ? `Account created for ${email} as ${provisionForm.role}. Share the password you set — they sign in at /login with it.`
          : `${email} already had an account — role set to ${provisionForm.role}. Ask them to sign out/in with their existing password.`
      );
      setProvisionForm({ email: '', password: '', role: 'manager' });
      await reload();
    } catch (err) {
      setError(err.message || 'Could not create/grant access. Please try again.');
    } finally {
      setBusyId('');
    }
  };

  const changeRole = async (entry, role) => {
    setError('');
    setMessage('');
    try {
      await setUserRole(entry.uid, role);
      setUsers((prev) => prev.map((u) => (u.uid === entry.uid ? { ...u, role } : u)));
      setMessage(`${entry.email} is now ${role}.`);
    } catch (err) {
      setError('Could not change role. Please try again.');
    }
  };

  if (loading) return <main className="dash-wrap"><p className="dash-loading">Loading…</p></main>;

  const ownerTabs = [
    { id: 'approvals', label: 'Approvals', count: pending.length + pendingDaily.length },
    { id: 'users', label: 'Users & roles' },
    { id: 'stock', label: 'Stock & ledger' },
    { id: 'profit', label: 'Profit' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'orders', label: 'Orders' },
  ];

  return (
    <main className="dash-wrap" data-tab={tab}>
      <DashHeader title="Owner dashboard" subtitle={`${user?.email} · role: owner`} />
      <div className="dash-userbar">
        <button className="btn btn-ghost" onClick={logout}>Sign out</button>
      </div>
      <div style={{ marginBottom: 18 }}>
        <ChangePassword />
      </div>

      {message && <p className="dash-success" role="status">{message}</p>}
      {error && <p className="form-error" role="alert">{error}</p>}

      <section className="stat-grid" aria-label="Summary">
        <div className="stat-card"><span>Pending requests</span><strong>{pending.length}</strong></div>
        <div className="stat-card"><span>Products</span><strong>{products.length}</strong></div>
        <div className="stat-card"><span>Orders</span><strong>{orders.length}</strong></div>
        <div className="stat-card"><span>Units in stock</span><strong>{report.unitsInStock}</strong></div>
        <div className="stat-card"><span>Stock value (cost)</span><strong>{formatPrice(report.stockValue)}</strong></div>
        <div className="stat-card"><span>Total bought</span><strong>{formatPrice(report.boughtAmount)}</strong></div>
        <div className="stat-card"><span>Total sold (orders)</span><strong>{formatPrice(report.soldAmount)}</strong></div>
        <div className="stat-card"><span>Est. profit</span><strong>{formatPrice(report.estimatedProfit)}</strong></div>
        <div className="stat-card"><span>Today&apos;s approved sales</span><strong>{formatPrice(todaysApprovedSale)}</strong></div>
      </section>
      <p className="dash-hint stat-note">
        Profit estimate uses each product&apos;s latest cost price; products without a recorded
        cost count their full sale amount. Cancelled orders are excluded.
      </p>

      <DashTabs tabs={ownerTabs} active={tab} onChange={setTab} ariaLabel="Owner sections" />

      <section className="dash-card dash-sec-approvals">
        <h2>Pending approvals ({pending.length})</h2>
        {pending.length === 0 ? (
          <EmptyState>Nothing waiting. Manager catalog and stock requests will appear here.</EmptyState>
        ) : (
          pending.map((request) => (
            <article className="request-card" key={request.docId}>
              <div className="request-head">
                <strong>{request.summary}</strong>
                <StatusBadge status={request.status} />
              </div>
              <p className="dash-hint">
                {formatDate(request.createdAt)} · by {request.requestedByEmail || request.requestedBy} · type: {request.type}
              </p>
              {request.type === 'buy' && request.buy && (
                <p>
                  Buy <strong>{request.buy.qty}</strong> × <strong>{request.summaryProductName}</strong> @{' '}
                  {formatPrice(request.buy.costPrice)} = {formatPrice(request.buy.qty * request.buy.costPrice)}
                  {request.buy.supplier ? ` from ${request.buy.supplier}` : ''} · {request.buy.date || '—'}
                </p>
              )}
              {(request.type === 'create' || request.type === 'update') && request.product && (
                <FieldDiff before={request.before} after={request.product} />
              )}
              {request.type === 'delete' && request.before && (
                <p>Delete: {request.before.name} ({formatPrice(request.before.price || 0)})</p>
              )}
              <div className="request-actions">
                <button
                  className="btn btn-primary"
                  disabled={busyId === request.docId}
                  onClick={() => review(request, true)}
                >
                  {busyId === request.docId ? 'Working…' : 'Approve'}
                </button>
                <button
                  className="btn btn-danger"
                  disabled={busyId === request.docId}
                  onClick={() => review(request, false)}
                >
                  Reject
                </button>
              </div>
            </article>
          ))
        )}

        {reviewed.length > 0 && (
          <>
            <h3 className="dash-subhead">Reviewed requests</h3>
            <div className="table-scroll">
              <table className="data-table">
                <thead><tr><th>Date</th><th>Request</th><th>Status</th><th>Reviewed by</th></tr></thead>
                <tbody>
                  {reviewed.map((r) => (
                    <tr key={r.docId}>
                      <td>{formatDate(r.createdAt)}</td>
                      <td>{r.summary}</td>
                      <td><StatusBadge status={r.status} /></td>
                      <td>{r.reviewedBy || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <section className="dash-card dash-sec-approvals">
        <h2>Daily sales approvals ({pendingDaily.length} pending)</h2>
        {pendingDaily.length === 0 ? (
          <EmptyState>No daily sales reports waiting. Manager submissions appear here.</EmptyState>
        ) : (
          pendingDaily.map((report) => (
            <article className="request-card" key={report.docId}>
              <div className="request-head">
                <strong>{report.date} — {formatPrice(report.totalSale || 0)}</strong>
                <StatusBadge status={report.status} />
              </div>
              <p className="dash-hint">
                Online (website) total: {formatPrice(report.systemTotal || 0)}
                {report.manualTotal !== undefined ? <> · Manual total: {formatPrice(report.manualTotal)}</> : null}
                {report.note ? ` · Note: ${report.note}` : ''} · by {report.submittedByEmail}
              </p>
              {Array.isArray(report.entries) && report.entries.length > 0 && (
                <div className="table-scroll">
                  <table className="data-table">
                    <thead><tr><th>Product</th><th>Online qty</th><th>Online amount</th><th>Manual qty</th><th>Manual amount</th><th>Total</th></tr></thead>
                    <tbody>
                      {report.entries.map((entry) => (
                        <tr key={entry.productId}>
                          <td>{entry.name}</td>
                          <td>{entry.qtyOnline || 0}</td>
                          <td>{formatPrice(entry.amountOnline || 0)}</td>
                          <td>{entry.qtyManual || 0}</td>
                          <td>{formatPrice(entry.amountManual || 0)}</td>
                          <td><strong>{formatPrice(entry.amountTotal || 0)}</strong></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <div className="request-actions">
                <button
                  className="btn btn-primary"
                  disabled={busyId === report.docId}
                  onClick={() => reviewDaily(report, true)}
                >
                  {busyId === report.docId ? 'Working…' : 'Approve'}
                </button>
                <button
                  className="btn btn-danger"
                  disabled={busyId === report.docId}
                  onClick={() => reviewDaily(report, false)}
                >
                  Reject
                </button>
              </div>
            </article>
          ))
        )}

        {dailySales.length > 0 && (
          <>
            <h3 className="dash-subhead">Daily sales history</h3>
            <div className="table-scroll">
              <table className="data-table">
                <thead><tr><th>Date</th><th>Online total</th><th>Manual total</th><th>Sale total</th><th>Note</th><th>Submitted by</th><th>Status</th></tr></thead>
                <tbody>
                  {dailySales.map((d) => (
                    <tr key={d.docId}>
                      <td>{d.date}</td>
                      <td>{formatPrice(d.systemTotal || 0)}</td>
                      <td>{d.manualTotal !== undefined ? formatPrice(d.manualTotal) : '—'}</td>
                      <td>{formatPrice(d.totalSale || 0)}</td>
                      <td>{d.note || '—'}</td>
                      <td>{d.submittedByEmail || '—'}</td>
                      <td><StatusBadge status={d.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <section className="dash-card dash-sec-users">
        <h2>Users &amp; roles</h2>
        <form onSubmit={submitProvision} className="dash-form" style={{ marginBottom: 20 }}>
          <div className="field-row">
            <div className="dash-field">
              <label htmlFor="prov-email">Email</label>
              <input
                id="prov-email"
                type="email"
                required
                autoComplete="off"
                value={provisionForm.email}
                onChange={(e) => setProvisionForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="manager@example.com"
              />
            </div>
            <div className="dash-field">
              <label htmlFor="prov-password">Password (for new accounts)</label>
              <input
                id="prov-password"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={provisionForm.password}
                onChange={(e) => setProvisionForm((p) => ({ ...p, password: e.target.value }))}
                placeholder="At least 6 characters"
              />
            </div>
            <div className="dash-field">
              <label htmlFor="prov-role">Role</label>
              <select
                id="prov-role"
                value={provisionForm.role}
                onChange={(e) => setProvisionForm((p) => ({ ...p, role: e.target.value }))}
              >
                <option value="manager">manager</option>
                <option value="customer">customer</option>
              </select>
            </div>
          </div>
          <button type="submit" className="btn btn-primary" disabled={busyId === 'provision'}>
            {busyId === 'provision' ? 'Working…' : 'Create account / grant access'}
          </button>
          <p className="dash-hint">
            New email → creates their login with this password. Existing account with the same email → only the role is
            granted (their password stays unchanged). They must sign out/in once to receive the manager access.
          </p>
        </form>
        {users.length === 0 ? (
          <EmptyState>No user profiles yet. Accounts appear here after their first sign-in.</EmptyState>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead><tr><th>Email</th><th>Role</th><th>Joined</th><th>Change role</th></tr></thead>
              <tbody>
                {users.map((entry) => (
                  <tr key={entry.uid}>
                    <td>{entry.email}</td>
                    <td><StatusBadge status={entry.role || 'customer'} /></td>
                    <td>{formatDate(entry.createdAt)}</td>
                    <td>
                      {entry.role === 'owner' ? (
                        <span className="dash-hint">Fixed owner account</span>
                      ) : (
                        <>
                          <select
                            aria-label={`Role for ${entry.email}`}
                            className="status-select"
                            value={entry.role || 'customer'}
                            onChange={(e) => changeRole(entry, e.target.value)}
                          >
                            <option value="customer">customer</option>
                            <option value="manager">manager</option>
                          </select>
                          <button
                            type="button"
                            className="btn btn-ghost"
                            style={{ marginTop: 8 }}
                            onClick={() => sendResetEmail(entry.email)}
                          >
                            Send password reset email
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="dash-card dash-sec-stock">
        <h2>Stock</h2>
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th>Product</th><th>Stock</th><th>Cost price</th><th>Stock value</th><th>Sell price</th></tr></thead>
            <tbody>
              {products.map((p) => {
                const stock = typeof p.stock === 'number' ? p.stock : 0;
                const tracked = isStockTracked(p);
                return (
                  <tr key={p.id} className={!tracked ? 'row-muted' : stock <= 5 ? 'row-low' : ''}>
                    <td>{p.name}</td>
                    <td>{typeof p.stock === 'number' ? stock : '—'}{tracked && stock <= 5 ? ' (low)' : ''}</td>
                    <td>{p.costPrice ? formatPrice(p.costPrice) : '—'}</td>
                    <td>{formatPrice(stock * (p.costPrice || 0))}</td>
                    <td>{formatPrice(p.price)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="dash-card dash-sec-stock">
        <h2>Buy / sell ledger</h2>
        {movements.length === 0 ? (
          <EmptyState>No buy or sell movements recorded yet. Approved buys and placed orders create entries here.</EmptyState>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead><tr><th>Date</th><th>Type</th><th>Product</th><th>Qty</th><th>Rate</th><th>Amount</th><th>Party</th></tr></thead>
              <tbody>
                {movements.map((m) => (
                  <tr key={m.id}>
                    <td>{formatDate(m.createdAt)}</td>
                    <td><StatusBadge status={m.type} /></td>
                    <td>{m.productName || m.productId}</td>
                    <td>{m.qty}</td>
                    <td>{formatPrice(m.rate || 0)}</td>
                    <td>{formatPrice(m.amount || 0)}</td>
                    <td>{m.type === 'buy' ? (m.supplier || '—') : `#${m.orderNumber || ''}`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="dash-card dash-sec-profit">
        <h2>Buying price, selling price &amp; profit</h2>
        <ProfitTable products={products} orders={orders} movements={movements} dailySales={dailySales} />
      </section>

      <section className="dash-card dash-sec-analytics">
        <h2>Analytics</h2>
        <AnalyticsPanel products={products} orders={orders} movements={movements} manualSales={manualSales} />
      </section>

      <section className="dash-card dash-sec-orders">
        <h2>Orders (read-only — manager manages statuses)</h2>
        {orders.length === 0 ? (
          <EmptyState>No orders yet.</EmptyState>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>#{order.id}<br /><span className="dash-hint">{formatDate(order.createdAt)}</span></td>
                    <td>{order.firstName || ''} {order.lastName || ''}<br /><span className="dash-hint">{order.email}{order.paymentMethod ? ` · ${order.paymentMethod}` : ''}</span></td>
                    <td><OrderItems items={order.items} /></td>
                    <td>{formatPrice(order.total ?? 0)}</td>
                    <td><StatusBadge status={order.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="dash-hint">
          Product add/edit/remove and stock buying are manager work — they arrive above as
          approval requests. Order status changes are made by the manager in the manager portal.
        </p>
      </section>
    </main>
  );
}
