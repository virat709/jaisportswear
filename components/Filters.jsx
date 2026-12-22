'use client';

import { useEffect } from 'react';
import { products as defaultProducts, CATEGORIES } from '../data/products';
import { FilterIcon } from './Icons';
import { formatPrice } from '../utils/formatPrice';

export default function Filters({
  products = defaultProducts,
  selectedCategories,
  onToggleCategory,
  maxPrice,
  onPriceChange,
  sort,
  onSortChange,
  onReset,
  resultCount,
  mobileOpen,
  onCloseMobile,
}) {
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onCloseMobile(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mobileOpen, onCloseMobile]);

  const minPrice = products.reduce((min, p) => Math.min(min, p.price), Infinity);
  const catalogMaxPrice = products.reduce((max, p) => Math.max(max, p.price), 0);

  return (
    <>
      <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-head">
          <h3><FilterIcon width={18} height={18} /> Filters</h3>
          <button className="sidebar-close" onClick={onCloseMobile} aria-label="Close filters">×</button>
        </div>

        <div className="filter-group">
          <h4>Category</h4>
          <div className="checkbox-list">
            {CATEGORIES.map((category) => (
              <label key={category} className="checkbox-row">
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(category)}
                  onChange={() => onToggleCategory(category)}
                />
                <span className="checkbox-box" />
                <span>{category}</span>
                <span className="category-count">
                  {products.filter((p) => p.category === category).length}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="filter-group">
          <h4>Max price</h4>
          <input
            className="price-slider"
            type="range"
            aria-label="Maximum price"
            min={minPrice}
            max={catalogMaxPrice}
            step="50"
            value={maxPrice}
            onChange={(e) => onPriceChange(Number(e.target.value))}
          />
          <div className="price-labels">
            <span>{formatPrice(minPrice)}</span>
            <strong>Up to {formatPrice(maxPrice)}</strong>
          </div>
        </div>

        <div className="filter-group">
          <h4>Sort by</h4>
          <select aria-label="Sort by" value={sort} onChange={(e) => onSortChange(e.target.value)}>
            <option value="featured">Featured</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="rating">Top rated</option>
            <option value="name">Name A–Z</option>
          </select>
        </div>

        <button className="reset-button" onClick={onReset}>Reset all filters</button>
      </aside>
      {mobileOpen && <div className="sidebar-backdrop" onClick={onCloseMobile} />}
      <span className="sr-only">{resultCount} products found</span>
    </>
  );
}
