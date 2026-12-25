'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CartIcon, CloseIcon, MenuIcon, SearchIcon, UserIcon } from './Icons';
import { formatPrice, FREE_SHIPPING_THRESHOLD } from '../utils/formatPrice';
import { dashboardPathForRole, useAuth } from '../context/AuthContext';

export default function Header({
  search,
  onSearch,
  cartCount,
  onCartClick,
  categories,
  activeCategory,
  onCategoryClick,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, profile, role, logout } = useAuth();
  const router = useRouter();
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);

  useEffect(() => {
    if (!accountOpen) return undefined;
    const onClickOutside = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) setAccountOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [accountOpen]);

  const goAccount = () => {
    setAccountOpen(false);
    router.push(user ? dashboardPathForRole(role) : '/login');
  };

  const handleCategory = (category) => {
    onCategoryClick(category);
    setMenuOpen(false);
  };

  return (
    <header className="site-header">
      <div className="announcement">
        <div className="announcement-track">
          <span>
            Free shipping over {formatPrice(FREE_SHIPPING_THRESHOLD)} &nbsp;·&nbsp; New season drops &nbsp;·&nbsp;
            Easy 30-day returns &nbsp;·&nbsp; Members get first access &nbsp;·&nbsp; Built for the relentless
          </span>
          <span aria-hidden="true">
            Free shipping over {formatPrice(FREE_SHIPPING_THRESHOLD)} &nbsp;·&nbsp; New season drops &nbsp;·&nbsp;
            Easy 30-day returns &nbsp;·&nbsp; Members get first access &nbsp;·&nbsp; Built for the relentless
          </span>
        </div>
      </div>
      <div className="header-main">
        <div className="header-inner">
          <button
            className="icon-button mobile-menu-button"
            aria-label="Toggle menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>

          <button className="logo" onClick={() => handleCategory('All')} aria-label="JAI Sportswear — home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo/logo.jpg" alt="JAI Sportswear" className="logo-image" />
          </button>

          <nav className={`main-nav ${menuOpen ? 'open' : ''}`}>
            <button
              className={activeCategory === 'All' ? 'active' : ''}
              onClick={() => handleCategory('All')}
            >
              All Products
            </button>
            {categories.map((category) => (
              <button
                key={category}
                className={activeCategory === category ? 'active' : ''}
                onClick={() => handleCategory(category)}
              >
                {category}
              </button>
            ))}
            <button className={activeCategory === 'New' ? 'active' : ''} onClick={() => handleCategory('New')}>New Arrivals</button>
          </nav>

          <div className="header-actions">
            <div className="search-box">
              <SearchIcon width={18} height={18} />
              <input
                type="search"
                placeholder="Search products..."
                value={search}
                onChange={(e) => onSearch(e.target.value)}
                aria-label="Search products"
              />
              {search && (
                <button className="clear-search" onClick={() => onSearch('')} aria-label="Clear search">
                  <CloseIcon width={15} height={15} />
                </button>
              )}
            </div>
            <div className="account-menu-wrap" ref={accountRef}>
              <button
                className="icon-button account-button"
                aria-label={user ? `Account (${role})` : 'Sign in'}
                aria-haspopup="menu"
                aria-expanded={accountOpen}
                onClick={() => (user ? setAccountOpen((v) => !v) : goAccount())}
              >
                <UserIcon />
              </button>
              {user && accountOpen && (
                <div className="account-dropdown" role="menu">
                  <p className="account-email">{user.email || profile?.displayName || user.phoneNumber || ''}<span>{role}</span></p>
                  <button type="button" role="menuitem" onClick={goAccount}>
                    {role === 'owner' ? 'Owner dashboard' : role === 'manager' ? 'Manager dashboard' : 'My account & orders'}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={async () => { setAccountOpen(false); await logout(); router.push('/'); }}
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
            <button className="cart-button" onClick={onCartClick} aria-label="Open cart">
              <CartIcon />
              <span className="cart-label">Cart</span>
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
