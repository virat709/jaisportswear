'use client';

import { ArrowRightIcon } from './Icons';

export default function Hero({ onShopClick }) {
  return (
    <section className="hero">
      {/* .hero-photo is anchored to the right in globals.css; the heading block sits on the left. */}
      <div className="hero-image" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/hero-athlete.webp" alt="" className="hero-photo" />
      </div>
      <div className="hero-content">
        <span className="hero-kicker">The New Season Edit</span>
        <h1>Built to<br /><em>Dominate.</em></h1>
        <p>
          Precision-engineered apparel and footwear for those who refuse to settle.
          Where performance meets an uncompromising edge.
        </p>
        <div className="hero-buttons">
          <button className="btn btn-primary" onClick={onShopClick}>
            Shop the collection <ArrowRightIcon width={18} height={18} />
          </button>
          <span className="hero-note">Exclusive drops · Members first</span>
        </div>
      </div>
    </section>
  );
}
