'use client';

import { useEffect, useMemo, useState } from 'react';
import { products as localProducts, CATEGORIES, MAX_PRICE } from '../data/products';
import { fetchProducts } from '../lib/shopData';
import { useCart } from '../context/CartContext';
import Header from './Header';
import Hero from './Hero';
import Filters from './Filters';
import ProductCard from './ProductCard';
import CartDrawer from './CartDrawer';
import CheckoutModal from './CheckoutModal';
import { CheckIcon, FilterIcon, ReturnIcon, ShieldIcon, TruckIcon } from './Icons';
import { formatPrice, FREE_SHIPPING_THRESHOLD } from '../utils/formatPrice';
import { effectivePrice } from '../utils/pricing';

export default function Store() {
  const { addToCart, count, hydrated: cartHydrated, syncWithCatalog } = useCart();

  // Catalog starts from the local data (instant first paint / offline fallback),
  // then swaps to the Firestore `products` collection when it has data.
  const [products, setProducts] = useState(localProducts);
  const [search, setSearch] = useState('');
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE);
  const [sort, setSort] = useState('featured');
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  // Toast carries a unique id so repeating the same message resets the timer
  // (a plain string would be unchanged on a repeat add and the old timer would hide it early).
  const [toast, setToast] = useState(null);
  const showToast = (message) => setToast({ id: `${Date.now()}-${Math.random()}`, message });
  const [activeNav, setActiveNav] = useState('All');
  const [newOnly, setNewOnly] = useState(false);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  const maxProductPrice = useMemo(
    () => products.reduce((max, p) => Math.max(max, p.price), 0),
    [products]
  );

  useEffect(() => {
    let cancelled = false;
    fetchProducts().then((fetched) => {
      if (cancelled || !fetched || fetched.length === 0) return;
      setProducts(fetched);
      const fetchedMax = Math.max(...fetched.map((p) => p.price));
      setMaxPrice((prev) => (prev > fetchedMax ? fetchedMax : prev));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Keep saved-cart prices/stock in sync with the live catalog (offer expiry, edits, deletions).
  useEffect(() => {
    if (cartHydrated) syncWithCatalog(products);
  }, [products, cartHydrated, syncWithCatalog]);

  useEffect(() => {
    const lock = cartOpen || checkoutOpen || mobileFiltersOpen;
    document.body.style.overflow = lock ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [cartOpen, checkoutOpen, mobileFiltersOpen]);

  const handleAdd = (product, size) => {
    addToCart(product, size);
    showToast(`${product.name} added to cart`);
  };

  const toggleCategory = (category) => {
    const next = selectedCategories.includes(category)
      ? selectedCategories.filter((c) => c !== category)
      : [...selectedCategories, category];
    setSelectedCategories(next);
    // Keep nav/chips/heading in sync with the sidebar checkboxes.
    setNewOnly(false);
    setActiveNav(next.length === 1 ? next[0] : 'All');
  };

  const handleNavClick = (nav) => {
    setActiveNav(nav);
    setNewOnly(nav === 'New');
    if (nav === 'All' || nav === 'New') {
      setSelectedCategories([]);
    } else {
      setSelectedCategories([nav]);
    }
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };

  const resetFilters = () => {
    setSearch('');
    setSelectedCategories([]);
    setMaxPrice(maxProductPrice);
    setSort('featured');
    setActiveNav('All');
    setNewOnly(false);
  };

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    let result = products.filter((p) => {
      const matchesSearch =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.sport.toLowerCase().includes(query);
      const matchesCategory =
        selectedCategories.length === 0 || selectedCategories.includes(p.category);
      const matchesPrice = effectivePrice(p) <= maxPrice;
      const matchesNew = !newOnly || p.badge === 'New';
      return matchesSearch && matchesCategory && matchesPrice && matchesNew;
    });

    switch (sort) {
      case 'price-asc': result = [...result].sort((a, b) => effectivePrice(a) - effectivePrice(b)); break;
      case 'price-desc': result = [...result].sort((a, b) => effectivePrice(b) - effectivePrice(a)); break;
      case 'rating': result = [...result].sort((a, b) => b.rating - a.rating); break;
      case 'name': result = [...result].sort((a, b) => a.name.localeCompare(b.name)); break;
      default: break;
    }
    return result;
  }, [products, search, selectedCategories, maxPrice, sort, newOnly]);

  const handleShopClick = () => {
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };

  const comboProducts = products.filter((p) => Array.isArray(p.comboItems) && p.comboItems.length > 0);

  return (
    <>
      <Header
        search={search}
        onSearch={setSearch}
        cartCount={count}
        onCartClick={() => setCartOpen(true)}
        categories={CATEGORIES}
        activeCategory={activeNav}
        onCategoryClick={handleNavClick}
      />

      <div className="category-chips" role="navigation" aria-label="Quick category filters">
        <button className={`chip ${activeNav === 'All' ? 'active' : ''}`} onClick={() => handleNavClick('All')}>All</button>
        {CATEGORIES.map((category) => (
          <button key={category} className={`chip ${activeNav === category ? 'active' : ''}`} onClick={() => handleNavClick(category)}>{category}</button>
        ))}
        <button className={`chip ${activeNav === 'New' ? 'active' : ''}`} onClick={() => handleNavClick('New')}>New arrivals</button>
      </div>

      <main>
        <Hero onShopClick={handleShopClick} />

        <div className="benefits">
          <div><TruckIcon width={22} height={22} /><span><strong>Free shipping</strong> over {formatPrice(FREE_SHIPPING_THRESHOLD)}</span></div>
          <div><ReturnIcon width={22} height={22} /><span><strong>30-day returns</strong> on all orders</span></div>
          <div><ShieldIcon width={22} height={22} /><span><strong>Secure payment</strong> &amp; data protection</span></div>
          <div><CheckIcon width={22} height={22} /><span><strong>Authentic brands</strong> guaranteed</span></div>
        </div>

        {comboProducts.length > 0 && (
          <section className="combo-section" aria-label="Combo offers">
            <div className="container">
              <div className="combo-head">
                <h2>Combo offers</h2>
                <p>Bundle deals put together by our team — one price, every item included.</p>
              </div>
              <div className="product-grid">
                {comboProducts.map((product) => (
                  <ProductCard key={`combo-${product.id}`} product={product} onAdd={handleAdd} />
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="shop-section" id="products">
          <div className="container shop-layout">
            <Filters
              products={products}
              selectedCategories={selectedCategories}
              onToggleCategory={toggleCategory}
              maxPrice={maxPrice}
              onPriceChange={setMaxPrice}
              sort={sort}
              onSortChange={setSort}
              onReset={resetFilters}
              resultCount={filtered.length}
              mobileOpen={mobileFiltersOpen}
              onCloseMobile={() => setMobileFiltersOpen(false)}
            />

            <div className="products-area">
              <div className="products-toolbar">
                <div>
                  <h2>{activeNav === 'All' ? 'All Products' : activeNav === 'New' ? 'New Arrivals' : activeNav}</h2>
                  <p>{filtered.length} {filtered.length === 1 ? 'product' : 'products'} found</p>
                </div>
                <button className="mobile-filter-button" onClick={() => setMobileFiltersOpen(true)}>
                  <FilterIcon width={17} height={17} /> Filters
                  {(selectedCategories.length > 0 || maxPrice < maxProductPrice) && <span className="filter-dot" />}
                </button>
                <div className="toolbar-sort">
                  <label htmlFor="sort">Sort by</label>
                  <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)}>
                    <option value="featured">Featured</option>
                    <option value="price-asc">Price: low to high</option>
                    <option value="price-desc">Price: high to low</option>
                    <option value="rating">Top rated</option>
                    <option value="name">Name A–Z</option>
                  </select>
                </div>
              </div>

              {filtered.length > 0 ? (
                <div className="product-grid">
                  {filtered.map((product) => (
                    <ProductCard key={product.id} product={product} onAdd={handleAdd} />
                  ))}
                </div>
              ) : (
                <div className="no-results">
                  <div className="no-results-icon">🔍</div>
                  <h3>No products found</h3>
                  <p>Try a different search or adjust your filters.</p>
                  <button className="btn btn-primary" onClick={resetFilters}>Clear filters</button>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="newsletter">
          <div className="container newsletter-inner">
            <div>
              <h2>Join the team</h2>
              <p>Get early access to new drops, exclusive deals and training tips.</p>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); showToast('Thanks for subscribing!'); e.currentTarget.reset(); }}>
              <input type="email" placeholder="Enter your email address" required aria-label="Email address" />
              <button className="btn btn-primary">Subscribe</button>
            </form>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <div className="logo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo/logo.jpg" alt="JAI Sportswear" className="logo-image" />
            </div>
            <p>Built for the love of the game. Quality gear that helps athletes at every level perform their best.</p>
          </div>
          <div><h4>Shop</h4>{CATEGORIES.map((category) => <a key={category} href="#products" onClick={(e) => { e.preventDefault(); handleNavClick(category); }}>{category}</a>)}</div>
          <div><h4>Support</h4><a href="#products">Shipping &amp; delivery</a><a href="#products">Returns</a><a href="#products">Size guide</a><a href="#products">Contact us</a></div>
          <div><h4>About</h4><a href="#products">Our story</a><a href="#products">Sustainability</a><a href="#products">Careers</a><a href="#products">Blog</a></div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} Jai Sportswear. All rights reserved.</span>
          <span>Privacy Policy · Terms of Service</span>
        </div>
      </footer>

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => { setCartOpen(false); setCheckoutOpen(true); }}
      />
      <CheckoutModal open={checkoutOpen} onClose={() => setCheckoutOpen(false)} />

      {toast && (
        <div className="toast" role="status" aria-live="polite"><CheckIcon width={18} height={18} /> {toast.message}</div>
      )}
    </>
  );
}
