import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  X,
} from 'lucide-react';
import { SiteFooter, SiteHeader } from './components/SiteChrome.jsx';
import MenuItemCard from './components/MenuItemCard.jsx';
import SupplyBanner from './components/SupplyBanner.jsx';
import WholesaleContactCard from './components/WholesaleContactCard.jsx';
import WholesaleTerms from './components/WholesaleTerms.jsx';
import { menuItems as sampleMenuItems } from './data/menuItems.js';
import { orderPolicy, siteConfig } from './siteConfig.js';
import { supabase } from './supabaseClient.js';

const money = (amount) => `₹${amount}`;

function App() {
  const [products, setProducts] = useState(sampleMenuItems);
  const [activeCategory, setActiveCategory] = useState('All momos');
  const [cart, setCart] = useState({});
  const [cartOpen, setCartOpen] = useState(false);
  const [orderReceipt, setOrderReceipt] = useState('');
  const [catalogLoading, setCatalogLoading] = useState(Boolean(supabase));
  const [catalogError, setCatalogError] = useState('');
  const [orderError, setOrderError] = useState('');
  const [orderLoading, setOrderLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cod');

  const categories = useMemo(
    () => ['All momos', ...new Set(products.map((item) => item.category))],
    [products],
  );
  const visibleItems = useMemo(
    () =>
      (activeCategory === 'All momos'
        ? products
        : products.filter((item) => item.category === activeCategory)
      ),
    [activeCategory, products],
  );
  const cartPieces = Object.values(cart).reduce((total, count) => total + count, 0);
  const cartBoxes = cartPieces / orderPolicy.piecesPerBox;
  const piecesUntilMinimum = Math.max(0, orderPolicy.minimumCombinedPieces - cartPieces);
  const cartTotal = products.reduce(
    (total, item) => total + item.price * (cart[item.id] || 0),
    0,
  );

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    async function loadCatalog() {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('id,name,description,price,category,vegetarian,tag,image_url,stock_pieces,in_stock')
          .eq('active', true)
          .order('name');
        if (!active) return;
        if (error) {
          setCatalogError(`We couldn't load the live menu: ${error.message}`);
        } else {
          setProducts(data.map((product) => ({
            ...product,
            image: product.image_url || sampleMenuItems[0].image,
            stockPieces: product.stock_pieces,
            inStock: product.in_stock !== false,
          })));
        }
      } catch (error) {
        if (active) setCatalogError(`We couldn't reach the live menu: ${error.message}`);
      } finally {
        if (active) setCatalogLoading(false);
      }
    }
    loadCatalog();
    return () => {
      active = false;
    };
  }, []);

  function updateCart(itemId, change) {
    setCart((current) => {
      const nextCount = (current[itemId] || 0) + change;
      if (nextCount <= 0) {
        const next = { ...current };
        delete next[itemId];
        return next;
      }
      const product = products.find((item) => item.id === itemId);
      if (!product || product.inStock === false) return current;
      return { ...current, [itemId]: nextCount };
    });
    setOrderReceipt('');
    setOrderError('');
  }

  async function submitOrder(event) {
    event.preventDefault();
    if (!supabase || catalogLoading || catalogError || cartPieces < orderPolicy.minimumCombinedPieces) return;
    setOrderLoading(true);
    setOrderError('');
    const formData = new FormData(event.currentTarget);
    try {
      const { data, error } = await supabase.rpc('place_order', {
        p_customer_name: formData.get('customer'),
        p_customer_phone: formData.get('phone'),
        p_delivery_address: formData.get('address'),
        p_payment_method: paymentMethod,
        p_items: Object.entries(cart).map(([product_id, quantity]) => ({ product_id, quantity })),
      });
      if (error) {
        setOrderError(`We couldn't place this order: ${error.message}`);
      } else {
        setProducts((current) => current.map((product) => ({
          ...product,
          stockPieces: product.stockPieces - (cart[product.id] || 0),
        })));
        setOrderReceipt(data);
      }
    } catch (error) {
      setOrderError(`We couldn't reach the order service: ${error.message}`);
    } finally {
      setOrderLoading(false);
    }
  }

  return (
    <>
      <SiteHeader cartCount={cartBoxes} onOpenCart={() => setCartOpen(true)} />

      <main>
        <SupplyBanner />

        <section className="ticker" aria-label="Our promise">
          <div className="ticker-track">
            {Array.from({ length: 3 }, (_, index) => (
              <span className="ticker-group" key={index}>
                FRESH DAILY SUPPLY <span>✳</span> HANDMADE & CONSISTENT QUALITY <span>✳</span> MOMOS FOR RESTAURANTS & CAFÉS
                <span>✳</span> CHUTNEY AND SAUCE INCLUDED <span>✳</span>
              </span>
            ))}
          </div>
        </section>

        <section className="menu-section section-wrap" id="menu">
          <div className="section-heading">
            <div>
              <p className="section-kicker">WHOLESALE · PER PIECE</p>
              <h2>Wholesale momo<br />price <em>list.</em></h2>
            </div>
            <p className="section-intro">Handmade vegetarian momos, prepared fresh for your business. 50 pieces minimum per product; 200 pieces minimum per combined order.</p>
          </div>
          <div className="menu-controls">
            <div className="category-list" role="tablist" aria-label="Filter menu">
              {categories.map((category) => (
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === category}
                  className={activeCategory === category ? 'category-pill active' : 'category-pill'}
                  key={category}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
            <span className="menu-count">{visibleItems.length} WHOLESALE OPTIONS</span>
          </div>
          {catalogLoading && <p className="catalog-notice" role="status">Loading today’s live menu and stock…</p>}
          {catalogError && <p className="catalog-notice catalog-error" role="alert">{catalogError}</p>}
          {!supabase && <p className="catalog-notice">Online ordering is being set up. Please call or WhatsApp us to place an order.</p>}
          {supabase && !catalogLoading && !catalogError && products.length === 0 && (
            <p className="catalog-notice" role="status">No products are currently available. Please contact us for today’s supply.</p>
          )}
          <div className="menu-grid">
            {visibleItems.map((item, index) => (
              <MenuItemCard
                key={item.id}
                item={item}
                index={index}
                count={cart[item.id] || 0}
                onAdd={() => {
                  updateCart(item.id, orderPolicy.piecesPerBox);
                  setCartOpen(true);
                }}
                piecesPerBox={orderPolicy.piecesPerBox}
                money={money}
                configured={Boolean(supabase) && !catalogLoading && !catalogError}
              />
            ))}
          </div>
          <div className="menu-footnote">
            <span>Fresh daily supply includes chutney and sauce.</span>
            <a href={siteConfig.priceListPdf} target="_blank" rel="noreferrer">Open the price list PDF <ArrowRight size={13} /></a>
          </div>
        </section>

        <section className="story-section" id="our-story">
          <div className="story-image-wrap">
            <img
              src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1100&q=85"
              alt="A table filled with colourful, freshly prepared food"
              loading="lazy"
            />
            <div className="story-stamp"><span>THE SECRET</span><span>IS ALWAYS</span><span>IN THE FOLD</span></div>
          </div>
          <div className="story-copy">
            <p className="section-kicker">A LITTLE ABOUT US</p>
            <h2>Some things<br />just taste like <em>home.</em></h2>
            <p className="story-paragraph">
              We make fresh handmade momos for restaurants and cafés across Kolkata, with care
              that shows in every fold.
            </p>
            <p className="story-paragraph">
              Our daily supply comes with chutney and sauce, consistent quality, and doorstep
              delivery available for bulk orders.
            </p>
            <a className="text-link story-link" href="#visit">Talk wholesale with us <ArrowRight size={16} /></a>
            <div className="story-signoff">your momo supply, sorted <span>♡</span></div>
          </div>
        </section>

        <WholesaleTerms />

        <section className="visit-section section-wrap" id="visit">
          <div className="visit-copy">
            <p className="section-kicker">FRESH MOMO SUPPLY IN KOLKATA</p>
            <h2>Good momos.<br /><em>Better business.</em></h2>
            <p className="visit-intro">We handle the preparation. You grow your menu and your margins with fresh, handmade momos.</p>
            <div className="visit-details">
              <div><span className="detail-icon"><MapPin size={18} /></span><p><strong>Find our little spot</strong><span>{siteConfig.address}</span></p></div>
            </div>
            <a className="button button-outline" href={siteConfig.mapUrl} target="_blank" rel="noreferrer">
              Get directions <ArrowRight size={16} />
            </a>
          </div>
          <WholesaleContactCard />
        </section>

        <section className="closing-banner">
          <span className="closing-sparkle closing-sparkle-left">✳</span>
          <p>FRESH DAILY SUPPLY · KOLKATA</p>
          <h2>Make room for <em>momos.</em></h2>
          <a className="button button-light" href="#menu">See wholesale prices <ArrowRight size={16} /></a>
          <span className="closing-sparkle closing-sparkle-right">✳</span>
        </section>
      </main>

      <SiteFooter year={new Date().getFullYear()} />

      {cartOpen && (
        <div className="drawer-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setCartOpen(false);
        }}>
          <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-heading">
            <div className="drawer-header">
              <div><p className="section-kicker">THE GOOD STUFF</p><h2 id="cart-heading">Your little bag <span>♡</span></h2></div>
              <button className="icon-button" type="button" aria-label="Close bag" onClick={() => setCartOpen(false)}><X size={20} /></button>
            </div>
            {cartPieces === 0 ? (
              <div className="empty-cart">
                <span className="empty-cart-icon"><ShoppingBag size={26} /></span>
                <h3>It’s a little empty in here.</h3>
                <p>Good things are only a fold away.</p>
                <button className="button button-primary" type="button" onClick={() => {
                  setCartOpen(false);
                  document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
                }}>Find your momo <ArrowRight size={16} /></button>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {products.filter((item) => cart[item.id]).map((item) => (
                    <div className="cart-item" key={item.id}>
                      <img src={item.image} alt="" />
                      <div className="cart-item-details">
                        <strong>{item.name}</strong>
                        <span>{cart[item.id] / orderPolicy.piecesPerBox} {cart[item.id] / orderPolicy.piecesPerBox === 1 ? 'box' : 'boxes'} · {cart[item.id]} pcs · {money(item.price * cart[item.id])}</span>
                      </div>
                      <div className="quantity-control">
                        <button type="button" aria-label={`Remove one ${orderPolicy.piecesPerBox}-piece box of ${item.name}`} onClick={() => updateCart(item.id, -orderPolicy.piecesPerBox)}><Minus size={13} /></button>
                        <span>{cart[item.id]} pcs</span>
                        <button type="button" aria-label={`Add one ${orderPolicy.piecesPerBox}-piece box of ${item.name}`} disabled={!supabase || item.inStock === false} onClick={() => updateCart(item.id, orderPolicy.piecesPerBox)}><Plus size={13} /></button>
                      </div>
                    </div>
                  ))}
                </div>
                <form className="checkout" onSubmit={submitOrder}>
                  <label>Your name<input name="customer" placeholder="First name" required /></label>
                  <label>Contact number<input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="Your phone number" required /></label>
                  <label>Delivery address<textarea name="address" placeholder="Where should we bring the good stuff?" rows="2" required /></label>
                  <fieldset className="payment-options">
                    <legend>Payment option</legend>
                    <label>
                      <input type="radio" name="payment" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} />
                      <span><strong>Cash on delivery</strong><small>Pay the delivery partner when the order arrives</small></span>
                    </label>
                    <label>
                      <input type="radio" name="payment" value="online" checked={paymentMethod === 'online'} onChange={() => setPaymentMethod('online')} />
                      <span><strong>Online payment</strong><small>Pay after Momoyaan confirms and sends a payment link</small></span>
                    </label>
                  </fieldset>
                  <div className="cart-total"><span>Product total (delivery extra)</span><strong>{money(cartTotal)}</strong></div>
                  <button className="button button-primary checkout-button" type="submit" disabled={piecesUntilMinimum > 0 || !supabase || catalogLoading || Boolean(catalogError) || orderLoading || Boolean(orderReceipt)}>
                    {orderLoading ? 'Sending order…' : 'Place order'} <ArrowRight size={16} />
                  </button>
                  {orderError && <p className="form-error" role="alert">{orderError}</p>}
                  {orderReceipt && <p className="form-success" role="status"><Check size={15} /> Order received! Reference {orderReceipt.slice(0, 8).toUpperCase()}. We’ll contact you to confirm.</p>}
                  <p className="checkout-note" aria-live="polite">
                    {piecesUntilMinimum > 0
                      ? `Minimum combined order is ${orderPolicy.minimumCombinedPieces} pieces. Add ${piecesUntilMinimum} more pieces to continue.`
                      : !supabase
                        ? 'Online ordering is being set up. Please call or WhatsApp us to order.'
                        : catalogError
                          ? 'Live ordering is temporarily unavailable. Please call or WhatsApp us.'
                          : 'Delivery is charged separately and paid by the customer to the courier partner.'}
                  </p>
                </form>
              </>
            )}
            <div className="drawer-footer"><span>Need a hand?</span><a href={`tel:${siteConfig.phoneHref}`}>Call {siteConfig.phone}</a></div>
          </aside>
        </div>
      )}
    </>
  );
}

export default App;
