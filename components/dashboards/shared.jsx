'use client';

import { useRef } from 'react';
import Link from 'next/link';

/** Sticky section tabs for the long dashboards. switches the visible section
 *  (sections are shown/hidden via the data-tab attribute on the dashboard root). */
export function DashTabs({ tabs, active, onChange, ariaLabel = 'Dashboard sections' }) {
  const navRef = useRef(null);

  const select = (id) => {
    onChange(id);
    const el = navRef.current;
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 20;
      window.scrollTo({ top: Math.max(y, 0), behavior: 'smooth' });
    }
  };

  return (
    <nav className="dash-tabs" ref={navRef} aria-label={ariaLabel}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          className={`dash-tab-btn ${active === tab.id ? 'active' : ''}`}
          aria-pressed={active === tab.id}
          onClick={() => select(tab.id)}
        >
          {tab.label}
          {tab.count > 0 && <span className="dash-tab-count">{tab.count}</span>}
        </button>
      ))}
    </nav>
  );
}

/** WhatsApp deep link: wa.me/<countrycode+number> with a prefilled greeting. */
export function whatsappLink(phone, name) {
  let digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  if (digits.length === 10) digits = `91${digits}`;
  if (digits.length < 10) return null;
  const text = encodeURIComponent(
    `Hello ${name || 'there'}, this is Jai Sportswear. Thank you for shopping with us!`
  );
  return `https://wa.me/${digits}?text=${text}`;
}

export function formatDate(value) {
  let date = null;
  if (value?.toDate) date = value.toDate();
  else if (value instanceof Date) date = value;
  else if (typeof value === 'string') {
    const m = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
    // Date-only strings are business dates: parse as a local calendar date.
    date = m && value.length === 10 ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(value);
  }
  if (!date || Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

export function StatusBadge({ status }) {
  const safe = (status || 'placed').toLowerCase();
  return <span className={`status-badge status-${safe}`}>{status || 'placed'}</span>;
}

export function DashHeader({ title, subtitle }) {
  return (
    <div className="dash-head">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      <Link className="btn btn-ghost" href="/">← Back to store</Link>
    </div>
  );
}

export function EmptyState({ children }) {
  return <div className="dash-empty">{children}</div>;
}

export function OrderItems({ items }) {
  if (!items || items.length === 0) return <span>—</span>;
  return (
    <ul className="order-items">
      {items.map((item, i) => (
        <li key={`${item.id}-${item.size || ''}-${i}`}>
          {item.name}{item.size ? ` (size ${item.size})` : ''} × {item.qty}
        </li>
      ))}
    </ul>
  );
}
