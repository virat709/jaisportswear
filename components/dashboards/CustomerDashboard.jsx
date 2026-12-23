'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { fetchOrdersForUser } from '../../lib/shopData';
import { formatPrice } from '../../utils/formatPrice';
import { DashHeader, EmptyState, formatDate, OrderItems, StatusBadge } from './shared';
import ChangePassword from '../ChangePassword';

export default function CustomerDashboard() {
  const { user, logout } = useAuth();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    fetchOrdersForUser(user.uid, user.email)
      .then(setOrders)
      .catch((err) => {
        console.warn('[account] could not load orders:', err);
        setError('Could not load your orders right now. Please try again later.');
        setOrders([]);
      });
  }, [user]);

  return (
    <main className="dash-wrap">
      <DashHeader title="My account" subtitle={user?.email} />

      <section className="dash-card">
        <h2>Profile</h2>
        <p><strong>Email:</strong> {user?.email}</p>
        <p><strong>Role:</strong> customer</p>
        <button className="btn btn-ghost" onClick={logout}>Sign out</button>
        <div style={{ marginTop: 16 }}>
          <ChangePassword />
        </div>
      </section>

      <section className="dash-card">
        <h2>My orders</h2>
        {error && <p className="form-error">{error}</p>}
        {orders === null ? (
          <p className="dash-loading">Loading your orders…</p>
        ) : orders.length === 0 ? (
          <EmptyState>
            No orders yet. Guest checkouts with this email will also appear here.
          </EmptyState>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th></tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>#{order.id}</td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td><OrderItems items={order.items} /></td>
                    <td>{formatPrice(order.total ?? 0)}</td>
                    <td><StatusBadge status={order.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
