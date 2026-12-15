import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Check,
  ChevronDown,
  Clock3,
  Heart,
  Leaf,
  MapPin,
  Menu as MenuIcon,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';

const menuItems = [
  {
    id: 'classic',
    name: 'Classic chicken',
    description: 'Juicy chicken, ginger, spring onion & our house spice.',
    price: 189,
    category: 'Bestsellers',
    vegetarian: false,
    tag: 'THE CLASSIC',
    image:
      'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=85',
  },
  {
    id: 'sunshine',
    name: 'Sunshine corn',
    description: 'Sweet corn, smoked cheese & a little chilli magic.',
    price: 169,
    category: 'Veggie love',
    vegetarian: true,
    tag: 'VEGGIE FAVE',
    image:
      'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?auto=format&fit=crop&w=800&q=85',
  },
  {
    id: 'firecracker',
    name: 'Firecracker paneer',
    description: 'Tandoori paneer, crunchy capsicum & a fiery finish.',
    price: 199,
    category: 'Bestsellers',
    vegetarian: true,
    tag: 'A LITTLE HEAT',
    image:
      'https://images.unsplash.com/photo-1562802378-063ec186a863?auto=format&fit=crop&w=800&q=85',
  },
  {
    id: 'mushroom',
    name: 'Garlic mushroom',
    description: 'Earthy mushrooms, roasted garlic & a creamy centre.',
    price: 179,
    category: 'Veggie love',
    vegetarian: true,
    tag: 'PLANT POWER',
    image:
      'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=85',
  },
  {
    id: 'crispy',
    name: 'Crispy chilli chicken',
    description: 'Golden fried pockets tossed in our sticky chilli glaze.',
    price: 219,
    category: 'Bestsellers',
    vegetarian: false,
    tag: 'EXTRA CRUNCH',
    image:
      'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=800&q=85',
  },
  {
    id: 'chocolate',
    name: 'Choco-lava momo',
    description: 'Warm chocolate tucked inside a soft, sweet little fold.',
    price: 159,
    category: 'Something sweet',
    vegetarian: true,
    tag: 'SWEET ENDING',
    image:
      'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=800&q=85',
  },
];

const categories = ['All the good stuff', 'Bestsellers', 'Veggie love', 'Something sweet'];
const money = (amount) => `₹${amount}`;

function App() {
  const [activeCategory, setActiveCategory] = useState(categories[0]);
  const [cart, setCart] = useState({});
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [orderSent, setOrderSent] = useState(false);
  const [reservationSent, setReservationSent] = useState(false);

  const visibleItems = useMemo(
    () =>
      activeCategory === categories[0]
        ? menuItems
        : menuItems.filter((item) => item.category === activeCategory),
    [activeCategory],
  );
  const cartCount = Object.values(cart).reduce((total, count) => total + count, 0);
  const cartTotal = menuItems.reduce(
    (total, item) => total + item.price * (cart[item.id] || 0),
    0,
  );

  function updateCart(itemId, change) {
    setCart((current) => {
      const nextCount = (current[itemId] || 0) + change;
      if (nextCount <= 0) {
        const next = { ...current };
        delete next[itemId];
        return next;
      }
      return { ...current, [itemId]: nextCount };
    });
    setOrderSent(false);
  }

  function closeMobileNav() {
    setMobileNavOpen(false);
  }

  function submitReservation(event) {
    event.preventDefault();
    setReservationSent(true);
    event.currentTarget.reset();
  }

  function submitOrder(event) {
    event.preventDefault();
    setOrderSent(true);
  }

  return (
    <>
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Momoyaan home" onClick={closeMobileNav}>
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className="brand-name">momoyaan</span>
        </a>
        <button
          className="mobile-menu-toggle"
          type="button"
          aria-label={mobileNavOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={mobileNavOpen}
          onClick={() => setMobileNavOpen((open) => !open)}
        >
          {mobileNavOpen ? <X size={21} /> : <MenuIcon size={21} />}
        </button>
        <nav className={`main-nav${mobileNavOpen ? ' is-open' : ''}`} aria-label="Main navigation">
          <a href="#menu" onClick={closeMobileNav}>The menu</a>
          <a href="#our-story" onClick={closeMobileNav}>Our little story</a>
          <a href="#visit" onClick={closeMobileNav}>Come say hi</a>
          <button
            className="cart-button"
            type="button"
            onClick={() => {
              closeMobileNav();
              setCartOpen(true);
            }}
            aria-label={`Open bag, ${cartCount} items`}
          >
            <ShoppingBag size={17} strokeWidth={1.8} />
            <span>Your bag</span>
            <span className="cart-count">{cartCount}</span>
          </button>
        </nav>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> FOLDED FRESH. ALWAYS.</div>
            <h1>Little pockets<br />of <em>big</em> joy.</h1>
            <p className="hero-description">
              Hand-folded momos, happy little moments. Made fresh, served warm, and always worth
              the extra chutney.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#menu">
                Find your momo <ArrowRight size={17} />
              </a>
              <a className="text-link" href="#our-story">Our story <ArrowDown size={15} /></a>
            </div>
            <div className="hero-note">
              <div className="avatar-stack" aria-hidden="true">
                <span>R</span><span>A</span><span>M</span>
              </div>
              <span><strong>4.9/5</strong> from people with excellent taste</span>
            </div>
            <span className="hero-scribble" aria-hidden="true">made with a little more love ↗</span>
          </div>
          <div className="hero-visual">
            <div className="hero-photo">
              <img
                src="https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=1200&q=90"
                alt="Freshly steamed dumplings ready to share"
              />
            </div>
            <div className="photo-sticker"><span>STEAMED</span><span>WITH LOVE</span><Heart size={16} fill="currentColor" /></div>
            <div className="hero-caption"><span className="caption-line" /> your new happy place</div>
            <div className="floating-badge"><Sparkles size={16} /><span>100%<br />hand-folded</span></div>
          </div>
          <div className="hero-bottom">
            <span>GOOD FOOD. GOOD MOOD. GOOD FOLDS.</span>
            <span>SCROLL FOR THE GOOD STUFF <ArrowDown size={14} /></span>
          </div>
        </section>

        <section className="ticker" aria-label="Our promise">
          <div className="ticker-track">
            {Array.from({ length: 3 }, (_, index) => (
              <span className="ticker-group" key={index}>
                STEAMED WITH LOVE <span>✳</span> FOLDED BY HAND <span>✳</span> ALWAYS FRESH
                <span>✳</span> EXTRA CHUTNEY, PLEASE <span>✳</span>
              </span>
            ))}
          </div>
        </section>

        <section className="menu-section section-wrap" id="menu">
          <div className="section-heading">
            <div>
              <p className="section-kicker">THE GOOD STUFF</p>
              <h2>Meet your <em>new</em><br className="mobile-break" /> favourites.</h2>
            </div>
            <p className="section-intro">Every momo is a little love letter. Pick your favourite, we’ll fold it fresh.</p>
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
            <span className="menu-count">{visibleItems.length} LITTLE TREATS</span>
          </div>
          <div className="menu-grid">
            {visibleItems.map((item, index) => (
              <article className="menu-card" key={item.id} style={{ '--card-index': index }}>
                <div className="menu-image">
                  <img src={item.image} alt={`${item.name} momos`} loading="lazy" />
                  <span className="menu-tag">{item.tag}</span>
                  {item.vegetarian && (
                    <span className="menu-veg" aria-label="Vegetarian">
                      <Leaf size={12} />
                    </span>
                  )}
                </div>
                <div className="menu-card-info">
                  <div className="menu-card-title">
                    <h3>{item.name}</h3>
                    <span className="menu-price">{money(item.price)}</span>
                  </div>
                  <p>{item.description}</p>
                  <div className="menu-card-bottom">
                    <span className="portion"><span /> 6 pieces</span>
                    <button className="add-button" type="button" onClick={() => updateCart(item.id, 1)}>
                      <Plus size={15} /> Add to bag
                    </button>
                  </div>
                  {cart[item.id] > 0 && (
                    <div className="added-state" aria-live="polite">
                      <Check size={13} /> {cart[item.id]} in your bag
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
          <div className="menu-footnote">
            <span>All our momos come with two house chutneys, because one is never enough.</span>
            <span>Prices in INR · taxes extra</span>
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
              It started with a borrowed kitchen, a very enthusiastic family recipe, and the belief
              that food tastes better when it brings people together.
            </p>
            <p className="story-paragraph">
              Today, every momo is still folded by hand, steamed to order, and sent out with an
              unreasonable amount of love (and chutney).
            </p>
            <a className="text-link story-link" href="#visit">A little more about us <ArrowRight size={16} /></a>
            <div className="story-signoff">come hungry, leave happy <span>♡</span></div>
          </div>
        </section>

        <section className="promise-strip" aria-label="Our values">
          <div className="promise-item"><span className="promise-icon"><Heart size={21} /></span><div><strong>Folded by hand</strong><small>Little imperfections, lots of love.</small></div></div>
          <div className="promise-item"><span className="promise-icon"><Sparkles size={20} /></span><div><strong>Made fresh daily</strong><small>Good things take a little time.</small></div></div>
          <div className="promise-item"><span className="promise-icon"><Leaf size={20} /></span><div><strong>Real ingredients</strong><small>No shortcuts. Just the good stuff.</small></div></div>
        </section>

        <section className="visit-section section-wrap" id="visit">
          <div className="visit-copy">
            <p className="section-kicker">YOUR TABLE'S WAITING</p>
            <h2>Come as you are.<br /><em>Leave a little happier.</em></h2>
            <p className="visit-intro">Bring your people, bring your appetite. We’ll take care of the rest.</p>
            <div className="visit-details">
              <div><span className="detail-icon"><MapPin size={18} /></span><p><strong>Find our little spot</strong><span>12, Little Market Lane<br />Bandra West, Mumbai 400050</span></p></div>
              <div><span className="detail-icon"><Clock3 size={18} /></span><p><strong>We’re here for you</strong><span>Every day, 12 noon – 10:30 pm</span></p></div>
            </div>
            <a className="button button-outline" href="https://maps.google.com/?q=Bandra+West+Mumbai" target="_blank" rel="noreferrer">
              Get directions <ArrowRight size={16} />
            </a>
          </div>
          <form className="reservation-card" onSubmit={submitReservation}>
            <span className="reservation-sparkle">✳</span>
            <p className="section-kicker">SAVE A LITTLE SPACE</p>
            <h3>Let’s make it<br />a <em>momo</em>ment.</h3>
            <p className="reservation-intro">Planning a visit? We’d love to save you a seat.</p>
            <label>
              Your name
              <input name="name" placeholder="What should we call you?" required />
            </label>
            <label>
              Your phone number
              <input name="phone" type="tel" placeholder="+91 98765 43210" minLength={8} maxLength={18} required />
            </label>
            <div className="reservation-row">
              <label>
                Date
                <input name="date" type="date" min={new Date().toISOString().slice(0, 10)} required />
              </label>
              <label>
                Party size
                <span className="select-wrap">
                  <select name="guests" defaultValue="2">
                    <option value="1">1 person</option><option value="2">2 people</option>
                    <option value="3">3 people</option><option value="4">4 people</option>
                    <option value="5">5 people</option><option value="6">6 people</option>
                  </select>
                  <ChevronDown size={14} />
                </span>
              </label>
            </div>
            <button className="button button-primary reservation-submit" type="submit">
              Save me a seat <ArrowRight size={16} />
            </button>
            {reservationSent && (
              <p className="form-success" role="status"><Check size={15} /> Thanks! Give us a call to confirm your table.</p>
            )}
            <p className="reservation-note">For same-day bookings, please call us on +91 98765 43210.</p>
          </form>
        </section>

        <section className="closing-banner">
          <span className="closing-sparkle closing-sparkle-left">✳</span>
          <p>GOOD FOOD IS MEANT TO BE SHARED</p>
          <h2>One more <em>momo?</em></h2>
          <a className="button button-light" href="#menu">You know you want to <ArrowRight size={16} /></a>
          <span className="closing-sparkle closing-sparkle-right">✳</span>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#home">
          <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
          <span className="brand-name">momoyaan</span>
        </a>
        <span className="footer-made">Made with <Heart size={13} fill="currentColor" /> in Mumbai.</span>
        <div className="footer-links"><a href="#menu">Menu</a><a href="#our-story">Our story</a><a href="#visit">Find us</a></div>
        <span className="footer-copy">© {new Date().getFullYear()} Momoyaan. All folds reserved.</span>
      </footer>

      {cartOpen && (
        <div className="drawer-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setCartOpen(false);
        }}>
          <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-heading">
            <div className="drawer-header">
              <div><p className="section-kicker">THE GOOD STUFF</p><h2 id="cart-heading">Your little bag <span>♡</span></h2></div>
              <button className="icon-button" type="button" aria-label="Close bag" onClick={() => setCartOpen(false)}><X size={20} /></button>
            </div>
            {cartCount === 0 ? (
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
                  {menuItems.filter((item) => cart[item.id]).map((item) => (
                    <div className="cart-item" key={item.id}>
                      <img src={item.image} alt="" />
                      <div className="cart-item-details"><strong>{item.name}</strong><span>{money(item.price)} · 6 pieces</span></div>
                      <div className="quantity-control">
                        <button type="button" aria-label={`Remove one ${item.name}`} onClick={() => updateCart(item.id, -1)}><Minus size={13} /></button>
                        <span>{cart[item.id]}</span>
                        <button type="button" aria-label={`Add one ${item.name}`} onClick={() => updateCart(item.id, 1)}><Plus size={13} /></button>
                      </div>
                    </div>
                  ))}
                </div>
                <form className="checkout" onSubmit={submitOrder}>
                  <label>Your name<input name="customer" placeholder="First name" required /></label>
                  <label>Delivery address<textarea name="address" placeholder="Where should we bring the good stuff?" rows="2" required /></label>
                  <div className="cart-total"><span>Your total</span><strong>{money(cartTotal)}</strong></div>
                  <button className="button button-primary checkout-button" type="submit">Place order <ArrowRight size={16} /></button>
                  {orderSent && <p className="form-success" role="status"><Check size={15} /> Order noted! Call us at +91 98765 43210 to confirm.</p>}
                  <p className="checkout-note">Ordering is a demo for now. We’ll confirm your order by phone.</p>
                </form>
              </>
            )}
            <div className="drawer-footer"><span>Need a hand?</span><a href="tel:+919876543210">Call +91 98765 43210</a></div>
          </aside>
        </div>
      )}
    </>
  );
}

export default App;
import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Check,
  ChevronDown,
  Clock3,
  Heart,
  Leaf,
  MapPin,
  Menu as MenuIcon,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';

const menuItems = [
  {
    id: 'classic',
    name: 'Classic chicken',
    description: 'Juicy chicken, ginger, spring onion & our house spice.',
    price: 189,
    category: 'Bestsellers',
    vegetarian: false,
    tag: 'THE CLASSIC',
    image:
      'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=85',
  },
  {
    id: 'sunshine',
    name: 'Sunshine corn',
    description: 'Sweet corn, smoked cheese & a little chilli magic.',
    price: 169,
    category: 'Veggie love',
    vegetarian: true,
    tag: 'VEGGIE FAVE',
    image:
      'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?auto=format&fit=crop&w=800&q=85',
  },
  {
    id: 'firecracker',
    name: 'Firecracker paneer',
    description: 'Tandoori paneer, crunchy capsicum & a fiery finish.',
    price: 199,
    category: 'Bestsellers',
    vegetarian: true,
    tag: 'A LITTLE HEAT',
    image:
      'https://images.unsplash.com/photo-1562802378-063ec186a863?auto=format&fit=crop&w=800&q=85',
  },
  {
    id: 'mushroom',
    name: 'Garlic mushroom',
    description: 'Earthy mushrooms, roasted garlic & a creamy centre.',
    price: 179,
    category: 'Veggie love',
    vegetarian: true,
    tag: 'PLANT POWER',
    image:
      'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=85',
  },
  {
    id: 'crispy',
    name: 'Crispy chilli chicken',
    description: 'Golden fried pockets tossed in our sticky chilli glaze.',
    price: 219,
    category: 'Bestsellers',
    vegetarian: false,
    tag: 'EXTRA CRUNCH',
    image:
      'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=800&q=85',
  },
  {
    id: 'chocolate',
    name: 'Choco-lava momo',
    description: 'Warm chocolate tucked inside a soft, sweet little fold.',
    price: 159,
    category: 'Something sweet',
    vegetarian: true,
    tag: 'SWEET ENDING',
    image:
      'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=800&q=85',
  },
];

const categories = ['All the good stuff', 'Bestsellers', 'Veggie love', 'Something sweet'];
const money = (amount) => `₹${amount}`;

function App() {
  const [activeCategory, setActiveCategory] = useState(categories[0]);
  const [cart, setCart] = useState({});
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [orderSent, setOrderSent] = useState(false);
  const [reservationSent, setReservationSent] = useState(false);

  const visibleItems = useMemo(
    () =>
      activeCategory === categories[0]
        ? menuItems
        : menuItems.filter((item) => item.category === activeCategory),
    [activeCategory],
  );
  const cartCount = Object.values(cart).reduce((total, count) => total + count, 0);
  const cartTotal = menuItems.reduce(
    (total, item) => total + item.price * (cart[item.id] || 0),
    0,
  );

  function updateCart(itemId, change) {
    setCart((current) => {
      const nextCount = (current[itemId] || 0) + change;
      if (nextCount <= 0) {
        const next = { ...current };
        delete next[itemId];
        return next;
      }
      return { ...current, [itemId]: nextCount };
    });
    setOrderSent(false);
  }

  function closeMobileNav() {
    setMobileNavOpen(false);
  }

  function submitReservation(event) {
    event.preventDefault();
    setReservationSent(true);
    event.currentTarget.reset();
  }

  function submitOrder(event) {
    event.preventDefault();
    setOrderSent(true);
  }

  return (
    <>
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Steam and Fold home" onClick={closeMobileNav}>
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className="brand-name">steam<span>&</span>fold</span>
        </a>
        <button
          className="mobile-menu-toggle"
          type="button"
          aria-label={mobileNavOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={mobileNavOpen}
          onClick={() => setMobileNavOpen((open) => !open)}
        >
          {mobileNavOpen ? <X size={21} /> : <MenuIcon size={21} />}
        </button>
        <nav className={`main-nav${mobileNavOpen ? ' is-open' : ''}`} aria-label="Main navigation">
          <a href="#menu" onClick={closeMobileNav}>The menu</a>
          <a href="#our-story" onClick={closeMobileNav}>Our little story</a>
          <a href="#visit" onClick={closeMobileNav}>Come say hi</a>
          <button
            className="cart-button"
            type="button"
            onClick={() => {
              closeMobileNav();
              setCartOpen(true);
            }}
            aria-label={`Open bag, ${cartCount} items`}
          >
            <ShoppingBag size={17} strokeWidth={1.8} />
            <span>Your bag</span>
            <span className="cart-count">{cartCount}</span>
          </button>
        </nav>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> FOLDED FRESH. ALWAYS.</div>
            <h1>Little pockets<br />of <em>big</em> joy.</h1>
            <p className="hero-description">
              Hand-folded momos, happy little moments. Made fresh, served warm, and always worth
              the extra chutney.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#menu">
                Find your momo <ArrowRight size={17} />
              </a>
              <a className="text-link" href="#our-story">Our story <ArrowDown size={15} /></a>
            </div>
            <div className="hero-note">
              <div className="avatar-stack" aria-hidden="true">
                <span>R</span><span>A</span><span>M</span>
              </div>
              <span><strong>4.9/5</strong> from people with excellent taste</span>
            </div>
            <span className="hero-scribble" aria-hidden="true">made with a little more love ↗</span>
          </div>
          <div className="hero-visual">
            <div className="hero-photo">
              <img
                src="https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=1200&q=90"
                alt="Freshly steamed dumplings ready to share"
              />
            </div>
            <div className="photo-sticker"><span>STEAMED</span><span>WITH LOVE</span><Heart size={16} fill="currentColor" /></div>
            <div className="hero-caption"><span className="caption-line" /> your new happy place</div>
            <div className="floating-badge"><Sparkles size={16} /><span>100%<br />hand-folded</span></div>
          </div>
          <div className="hero-bottom">
            <span>GOOD FOOD. GOOD MOOD. GOOD FOLDS.</span>
            <span>SCROLL FOR THE GOOD STUFF <ArrowDown size={14} /></span>
          </div>
        </section>

        <section className="ticker" aria-label="Our promise">
          <div className="ticker-track">
            {Array.from({ length: 3 }, (_, index) => (
              <span className="ticker-group" key={index}>
                STEAMED WITH LOVE <span>✳</span> FOLDED BY HAND <span>✳</span> ALWAYS FRESH
                <span>✳</span> EXTRA CHUTNEY, PLEASE <span>✳</span>
              </span>
            ))}
          </div>
        </section>

        <section className="menu-section section-wrap" id="menu">
          <div className="section-heading">
            <div>
              <p className="section-kicker">THE GOOD STUFF</p>
              <h2>Meet your <em>new</em><br className="mobile-break" /> favourites.</h2>
            </div>
            <p className="section-intro">Every momo is a little love letter. Pick your favourite, we’ll fold it fresh.</p>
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
            <span className="menu-count">{visibleItems.length} LITTLE TREATS</span>
          </div>
          <div className="menu-grid">
            {visibleItems.map((item, index) => (
              <article className="menu-card" key={item.id} style={{ '--card-index': index }}>
                <div className="menu-image">
                  <img src={item.image} alt={`${item.name} momos`} loading="lazy" />
                  <span className="menu-tag">{item.tag}</span>
                  {item.vegetarian && (
                    <span className="menu-veg" aria-label="Vegetarian">
                      <Leaf size={12} />
                    </span>
                  )}
                </div>
                <div className="menu-card-info">
                  <div className="menu-card-title">
                    <h3>{item.name}</h3>
                    <span className="menu-price">{money(item.price)}</span>
                  </div>
                  <p>{item.description}</p>
                  <div className="menu-card-bottom">
                    <span className="portion"><span /> 6 pieces</span>
                    <button className="add-button" type="button" onClick={() => updateCart(item.id, 1)}>
                      <Plus size={15} /> Add to bag
                    </button>
                  </div>
                  {cart[item.id] > 0 && (
                    <div className="added-state" aria-live="polite">
                      <Check size={13} /> {cart[item.id]} in your bag
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
          <div className="menu-footnote">
            <span>All our momos come with two house chutneys, because one is never enough.</span>
            <span>Prices in INR · taxes extra</span>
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
              It started with a borrowed kitchen, a very enthusiastic family recipe, and the belief
              that food tastes better when it brings people together.
            </p>
            <p className="story-paragraph">
              Today, every momo is still folded by hand, steamed to order, and sent out with an
              unreasonable amount of love (and chutney).
            </p>
            <a className="text-link story-link" href="#visit">A little more about us <ArrowRight size={16} /></a>
            <div className="story-signoff">come hungry, leave happy <span>♡</span></div>
          </div>
        </section>

        <section className="promise-strip" aria-label="Our values">
          <div className="promise-item"><span className="promise-icon"><Heart size={21} /></span><div><strong>Folded by hand</strong><small>Little imperfections, lots of love.</small></div></div>
          <div className="promise-item"><span className="promise-icon"><Sparkles size={20} /></span><div><strong>Made fresh daily</strong><small>Good things take a little time.</small></div></div>
          <div className="promise-item"><span className="promise-icon"><Leaf size={20} /></span><div><strong>Real ingredients</strong><small>No shortcuts. Just the good stuff.</small></div></div>
        </section>

        <section className="visit-section section-wrap" id="visit">
          <div className="visit-copy">
            <p className="section-kicker">YOUR TABLE'S WAITING</p>
            <h2>Come as you are.<br /><em>Leave a little happier.</em></h2>
            <p className="visit-intro">Bring your people, bring your appetite. We’ll take care of the rest.</p>
            <div className="visit-details">
              <div><span className="detail-icon"><MapPin size={18} /></span><p><strong>Find our little spot</strong><span>12, Little Market Lane<br />Bandra West, Mumbai 400050</span></p></div>
              <div><span className="detail-icon"><Clock3 size={18} /></span><p><strong>We’re here for you</strong><span>Every day, 12 noon – 10:30 pm</span></p></div>
            </div>
            <a className="button button-outline" href="https://maps.google.com/?q=Bandra+West+Mumbai" target="_blank" rel="noreferrer">
              Get directions <ArrowRight size={16} />
            </a>
          </div>
          <form className="reservation-card" onSubmit={submitReservation}>
            <span className="reservation-sparkle">✳</span>
            <p className="section-kicker">SAVE A LITTLE SPACE</p>
            <h3>Let’s make it<br />a <em>momo</em>ment.</h3>
            <p className="reservation-intro">Planning a visit? We’d love to save you a seat.</p>
            <label>
              Your name
              <input name="name" placeholder="What should we call you?" required />
            </label>
            <label>
              Your phone number
              <input name="phone" type="tel" placeholder="+91 98765 43210" minLength={8} maxLength={18} required />
            </label>
            <div className="reservation-row">
              <label>
                Date
                <input name="date" type="date" min={new Date().toISOString().slice(0, 10)} required />
              </label>
              <label>
                Party size
                <span className="select-wrap">
                  <select name="guests" defaultValue="2">
                    <option value="1">1 person</option><option value="2">2 people</option>
                    <option value="3">3 people</option><option value="4">4 people</option>
                    <option value="5">5 people</option><option value="6">6 people</option>
                  </select>
                  <ChevronDown size={14} />
                </span>
              </label>
            </div>
            <button className="button button-primary reservation-submit" type="submit">
              Save me a seat <ArrowRight size={16} />
            </button>
            {reservationSent && (
              <p className="form-success" role="status"><Check size={15} /> Thanks! Give us a call to confirm your table.</p>
            )}
            <p className="reservation-note">For same-day bookings, please call us on +91 98765 43210.</p>
          </form>
        </section>

        <section className="closing-banner">
          <span className="closing-sparkle closing-sparkle-left">✳</span>
          <p>GOOD FOOD IS MEANT TO BE SHARED</p>
          <h2>One more <em>momo?</em></h2>
          <a className="button button-light" href="#menu">You know you want to <ArrowRight size={16} /></a>
          <span className="closing-sparkle closing-sparkle-right">✳</span>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#home">
          <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
          <span className="brand-name">steam<span>&</span>fold</span>
        </a>
        <span className="footer-made">Made with <Heart size={13} fill="currentColor" /> in Mumbai.</span>
        <div className="footer-links"><a href="#menu">Menu</a><a href="#our-story">Our story</a><a href="#visit">Find us</a></div>
        <span className="footer-copy">© {new Date().getFullYear()} Steam & Fold. All folds reserved.</span>
      </footer>

      {cartOpen && (
        <div className="drawer-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setCartOpen(false);
        }}>
          <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-heading">
            <div className="drawer-header">
              <div><p className="section-kicker">THE GOOD STUFF</p><h2 id="cart-heading">Your little bag <span>♡</span></h2></div>
              <button className="icon-button" type="button" aria-label="Close bag" onClick={() => setCartOpen(false)}><X size={20} /></button>
            </div>
            {cartCount === 0 ? (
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
                  {menuItems.filter((item) => cart[item.id]).map((item) => (
                    <div className="cart-item" key={item.id}>
                      <img src={item.image} alt="" />
                      <div className="cart-item-details"><strong>{item.name}</strong><span>{money(item.price)} · 6 pieces</span></div>
                      <div className="quantity-control">
                        <button type="button" aria-label={`Remove one ${item.name}`} onClick={() => updateCart(item.id, -1)}><Minus size={13} /></button>
                        <span>{cart[item.id]}</span>
                        <button type="button" aria-label={`Add one ${item.name}`} onClick={() => updateCart(item.id, 1)}><Plus size={13} /></button>
                      </div>
                    </div>
                  ))}
                </div>
                <form className="checkout" onSubmit={submitOrder}>
                  <label>Your name<input name="customer" placeholder="First name" required /></label>
                  <label>Delivery address<textarea name="address" placeholder="Where should we bring the good stuff?" rows="2" required /></label>
                  <div className="cart-total"><span>Your total</span><strong>{money(cartTotal)}</strong></div>
                  <button className="button button-primary checkout-button" type="submit">Place order <ArrowRight size={16} /></button>
                  {orderSent && <p className="form-success" role="status"><Check size={15} /> Order noted! Call us at +91 98765 43210 to confirm.</p>}
                  <p className="checkout-note">Ordering is a demo for now. We’ll confirm your order by phone.</p>
                </form>
              </>
            )}
            <div className="drawer-footer"><span>Need a hand?</span><a href="tel:+919876543210">Call +91 98765 43210</a></div>
          </aside>
        </div>
      )}
    </>
  );
}

export default App;
