import { Boxes, Package, Snowflake, Truck, CircleCheck } from 'lucide-react';
import { orderPolicy } from '../siteConfig.js';

const terms = [
  {
    Icon: Package,
    title: `${orderPolicy.piecesPerBox} pieces per product`,
    description: `Each momo variety has a ${orderPolicy.piecesPerBox}-piece minimum order — one box per product.`,
  },
  {
    Icon: Boxes,
    title: `${orderPolicy.minimumCombinedPieces}-piece combined minimum`,
    description: `Your total order must be at least ${orderPolicy.minimumCombinedPieces} pieces across all selected products.`,
  },
  {
    Icon: Truck,
    title: 'Delivery charged separately',
    description: 'The customer pays delivery charges at any distance. We send with Porter, Rapido or Uber Parcel.',
  },
  {
    Icon: CircleCheck,
    title: 'We’ll make it right',
    description: 'Count and tell us about any broken momos. We’ll replace them with your next order or refund their value.',
  },
  {
    Icon: Snowflake,
    title: 'No preservatives',
    description: '14-day shelf life when kept at −4°C.',
  },
];

export default function WholesaleTerms() {
  return (
    <section className="wholesale-terms" aria-labelledby="wholesale-terms-heading">
      <div className="terms-heading">
        <p className="section-kicker">GOOD TO KNOW</p>
        <h2 id="wholesale-terms-heading">Wholesale <em>order details.</em></h2>
        <p>Simple ordering, clear delivery terms, and fresh momos made for your business.</p>
      </div>
      <div className="terms-grid">
        {terms.map(({ Icon, title, description }) => (
          <article className="term-card" key={title}>
            <span className="term-icon"><Icon size={20} /></span>
            <h3>{title}</h3>
            <p>{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
