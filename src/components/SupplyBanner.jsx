import { ArrowDown, ArrowRight, Check } from 'lucide-react';
import { siteConfig } from '../siteConfig.js';

const supplyFeatures = [
  'Fresh daily supply with chutney and sauce',
  'Superb taste, juicy momos and a thin layer',
  'Handmade with consistent quality',
  'Bulk orders for restaurants and cafés',
  'Doorstep delivery; veg, paneer, chicken and more',
];

export default function SupplyBanner() {
  return (
    <section className="supply-hero" id="home" aria-labelledby="supply-heading">
      <div className="supply-copy">
        <p className="supply-eyebrow">MOMOYAAN · WHOLESALE SUPPLY</p>
        <h1 id="supply-heading">Get fresh handmade<br /><em>momo supply</em><br />everyday in Kolkata.</h1>
        <ul className="supply-features">
          {supplyFeatures.map((feature) => (
            <li key={feature}><span><Check size={15} /></span>{feature}</li>
          ))}
        </ul>
        <div className="supply-actions">
          <a className="button button-light" href={`tel:${siteConfig.phoneHref}`}>
            Call {siteConfig.phone} <ArrowRight size={16} />
          </a>
          <a className="supply-whatsapp" href={siteConfig.whatsappUrl} target="_blank" rel="noreferrer">
            WhatsApp to order
          </a>
          <a className="supply-flyer-link" href={siteConfig.supplyFlyer} target="_blank" rel="noreferrer">
            View supply flyer <ArrowDown size={14} />
          </a>
        </div>
      </div>
      <div className="supply-visual">
        <img
          src="https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=1200&q=90"
          alt="Freshly steamed handmade momos ready for supply"
        />
        <span className="supply-visual-label">FRESH DAILY · HAND-FOLDED</span>
        <p>Increase your profits.<br /><strong>We handle the preparation.</strong></p>
      </div>
    </section>
  );
}
