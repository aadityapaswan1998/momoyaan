import { ArrowRight, Download, MessageCircle, Phone } from 'lucide-react';
import { siteConfig } from '../siteConfig.js';

export default function WholesaleContactCard() {
  return (
    <aside className="wholesale-contact-card">
      <span className="wholesale-card-kicker">LET’S WORK TOGETHER</span>
      <h3>Ready to stock<br />something <em>delicious?</em></h3>
      <p>Call or WhatsApp us for bulk orders, delivery details and today’s wholesale rates.</p>
      <a className="button button-primary" href={`tel:${siteConfig.phoneHref}`}>
        <Phone size={15} /> Call {siteConfig.phone}
      </a>
      <a className="contact-whatsapp" href={siteConfig.whatsappUrl} target="_blank" rel="noreferrer">
        <MessageCircle size={16} /> Message us on WhatsApp <ArrowRight size={15} />
      </a>
      <a className="price-list-download" href={siteConfig.priceListPdf} target="_blank" rel="noreferrer">
        <Download size={15} /> View veg wholesale price list
      </a>
    </aside>
  );
}
