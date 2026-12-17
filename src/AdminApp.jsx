import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Boxes,
  ClipboardList,
  Download,
  LogOut,
  RefreshCw,
  Users,
  Utensils,
} from 'lucide-react';
import { supabase, supabaseConfigurationError } from './supabaseClient.js';

const orderStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'dispatched', 'delivered', 'cancelled'];
const sections = [
  { id: 'orders', label: 'Orders', icon: ClipboardList },
  { id: 'products', label: 'Products & stock', icon: Boxes },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'reports', label: 'Reports', icon: Download },
];
const money = (amount) => `₹${Number(amount || 0).toFixed(2)}`;
const dateTime = (value) => new Date(value).toLocaleString('en-IN', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

function AdminApp() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [section, setSection] = useState('orders');
  const [authView, setAuthView] = useState('sign-in');
  const [recoveryMode, setRecoveryMode] = useState(() => (
    new URLSearchParams(window.location.search).get('mode') === 'recovery'
  ));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [orderItems, setOrderItems] = useState([]);
  const [productEdits, setProductEdits] = useState({});
  const [loading, setLoading] = useState(false);
  const [busyProduct, setBusyProduct] = useState('');
  const [busyOrder, setBusyOrder] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    if (!supabase || !user) return;
    setLoading(true);
    setError('');
    try {
      const [productResult, orderResult] = await Promise.all([
        supabase.from('products').select('*').order('name'),
        supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(200),
      ]);

      if (productResult.error || orderResult.error) {
        setError(productResult.error?.message || orderResult.error?.message || 'Unable to load admin data.');
        return;
      }

      const orderIds = orderResult.data.map((order) => order.id);
      let items = [];
      if (orderIds.length) {
        const itemResult = await supabase
          .from('order_items')
          .select('*')
          .in('order_id', orderIds)
          .order('id');
        if (itemResult.error) {
          setError(itemResult.error.message);
          return;
        }
        items = itemResult.data;
      }

      setProducts(productResult.data);
      setProductEdits(Object.fromEntries(productResult.data.map((product) => [product.id, { ...product }])));
      setOrders(orderResult.data);
      setOrderItems(items);
    } catch (loadError) {
      setError(`Unable to reach the admin data service: ${loadError.message}`);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      return undefined;
    }

    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (sessionError) setError(sessionError.message);
      setUser(data.session?.user || null);
      setAuthReady(true);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryMode(true);
        setError('');
        setNotice('');
      }
      setUser(session?.user || null);
      if (!session) {
        setProducts([]);
        setOrders([]);
        setOrderItems([]);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user && !recoveryMode) loadData();
  }, [user, recoveryMode, loadData]);

  const itemsByOrder = useMemo(() => orderItems.reduce((grouped, item) => {
    grouped[item.order_id] = [...(grouped[item.order_id] || []), item];
    return grouped;
  }, {}), [orderItems]);

  const customers = useMemo(() => {
    const latestByPhone = new Map();
    for (const order of orders) {
      if (!latestByPhone.has(order.customer_phone)) latestByPhone.set(order.customer_phone, order);
    }
    return [...latestByPhone.values()];
  }, [orders]);

  const reports = useMemo(() => ({
    sales: orders.filter((order) => order.status !== 'cancelled')
      .reduce((sum, order) => sum + Number(order.total_amount), 0),
    pending: orders.filter((order) => order.status === 'pending').length,
    pieces: orders.filter((order) => order.status !== 'cancelled')
      .reduce((sum, order) => sum + order.total_pieces, 0),
    lowStock: products.filter((product) => product.active && product.stock_pieces < 50).length,
  }), [orders, products]);

  async function signIn(event) {
    event.preventDefault();
    if (!supabase) return;
    setError('');
    setNotice('');
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) setError(signInError.message);
    } catch (signInError) {
      setError(`Unable to sign in: ${signInError.message}`);
    }
  }

  async function sendPasswordReset(event) {
    event.preventDefault();
    if (!supabase) return;
    setError('');
    setNotice('');
    try {
      const redirectTo = new URL(window.location.href);
      redirectTo.search = '?mode=recovery';
      redirectTo.hash = '';
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: redirectTo.toString(),
      });
      if (resetError) setError(resetError.message);
      else setNotice('If an administrator account uses that email, a reset link is on its way. Check your inbox and spam folder.');
    } catch (resetError) {
      setError(`Unable to send a password reset email: ${resetError.message}`);
    }
  }

  async function updateRecoveredPassword(event) {
    event.preventDefault();
    if (!supabase) return;
    setError('');
    setNotice('');
    if (newPassword.length < 6) {
      setError('Your new password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
      if (updateError) {
        setError(updateError.message);
        return;
      }
      window.history.replaceState(null, '', window.location.pathname);
      setRecoveryMode(false);
      setNewPassword('');
      setConfirmPassword('');
      setNotice('Your password has been updated successfully.');
    } catch (updateError) {
      setError(`Unable to update your password: ${updateError.message}`);
    }
  }

  async function signOut() {
    if (!supabase) return;
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) setError(signOutError.message);
  }

  async function updateOrderStatus(orderId, status) {
    if (!supabase) return;
    setBusyOrder(orderId);
    setError('');
    setNotice('');
    const { error: updateError } = await supabase.rpc('admin_set_order_status', {
      p_order_id: orderId,
      p_status: status,
    });
    if (updateError) setError(updateError.message);
    else {
      setNotice(status === 'cancelled'
        ? 'Order cancelled and reserved stock returned to inventory.'
        : 'Order status updated.');
      await loadData();
    }
    setBusyOrder('');
  }

  function changeProduct(productId, field, value) {
    setProductEdits((current) => ({
      ...current,
      [productId]: { ...current[productId], [field]: value },
    }));
  }

  async function saveProduct(event, productId) {
    event.preventDefault();
    if (!supabase) return;
    const edit = productEdits[productId];
    const price = Number(edit.price);
    const stock = Number(edit.stock_pieces);
    if (!edit.name.trim() || !Number.isFinite(price) || price < 0 || !Number.isInteger(stock) || stock < 0) {
      setError('Product name, non-negative price, and whole-number stock are required.');
      return;
    }
    setBusyProduct(productId);
    setError('');
    setNotice('');
    const { error: updateError } = await supabase.from('products').update({
      name: edit.name.trim(),
      description: edit.description.trim(),
      price,
      image_url: edit.image_url.trim(),
      stock_pieces: stock,
      active: edit.active,
    }).eq('id', productId);
    if (updateError) setError(updateError.message);
    else {
      setNotice(`${edit.name} saved.`);
      await loadData();
    }
    setBusyProduct('');
  }

  async function addProduct(event) {
    event.preventDefault();
    if (!supabase) return;
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const name = String(form.get('name') || '').trim();
    const price = Number(form.get('price'));
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!id || !Number.isFinite(price) || price < 0) {
      setError('Enter a product name and a valid non-negative price.');
      return;
    }
    setBusyProduct('new');
    setError('');
    setNotice('');
    const { error: insertError } = await supabase.from('products').insert({
      id,
      name,
      description: String(form.get('description') || '').trim(),
      price,
      category: 'Garden favourites',
      vegetarian: true,
      tag: 'FRESH DAILY',
      image_url: String(form.get('image_url') || '').trim(),
      stock_pieces: 0,
    });
    if (insertError) setError(insertError.message);
    else {
      setNotice(`${name} added. Set its stock before accepting orders.`);
      formElement.reset();
      await loadData();
    }
    setBusyProduct('');
  }

  if (!authReady) {
    return <main className="admin-loading" aria-live="polite">Loading Momoyaan Admin…</main>;
  }

  if (!supabase) {
    return (
      <main className="admin-gate">
        <div className="admin-gate-card">
          <div className="admin-brand"><span className="admin-brand-mark">M</span><span>momoyaan <small>ADMIN</small></span></div>
          <h1>Connect your order desk.</h1>
          <p>{supabaseConfigurationError}</p>
          <a className="admin-home-link" href="./">Back to Momoyaan</a>
        </div>
      </main>
    );
  }

  if (recoveryMode) {
    return (
      <main className="admin-gate">
        <form className="admin-gate-card admin-login" onSubmit={updateRecoveredPassword}>
          <div className="admin-brand"><span className="admin-brand-mark">M</span><span>momoyaan <small>ADMIN</small></span></div>
          <h1>Choose a new password.</h1>
          <p>Set a new password for your administrator account.</p>
          {error && <div className="admin-alert error" role="alert">{error}</div>}
          <label>New password<input type="password" autoComplete="new-password" minLength="6" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required /></label>
          <label>Confirm new password<input type="password" autoComplete="new-password" minLength="6" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required /></label>
          <button className="admin-button primary" type="submit">Update password</button>
          <a className="admin-home-link" href="./">Back to Momoyaan</a>
        </form>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="admin-gate">
        <form className="admin-gate-card admin-login" onSubmit={authView === 'reset' ? sendPasswordReset : signIn}>
          <div className="admin-brand"><span className="admin-brand-mark">M</span><span>momoyaan <small>ADMIN</small></span></div>
          <h1>{authView === 'reset' ? 'Reset your password.' : 'Your order desk.'}</h1>
          <p>{authView === 'reset'
            ? 'Enter your administrator email and we’ll send you a secure password reset link.'
            : 'Sign in with the administrator account for this Momoyaan store.'}</p>
          {error && <div className="admin-alert error" role="alert">{error}</div>}
          {notice && <div className="admin-alert success" role="status">{notice}</div>}
          <label>Email address<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          {authView === 'sign-in' && (
            <label>Password<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
          )}
          <button className="admin-button primary" type="submit">
            {authView === 'reset' ? 'Send reset link' : 'Sign in'}
          </button>
          {authView === 'sign-in' ? (
            <button className="admin-forgot-link" type="button" onClick={() => {
              setAuthView('reset');
              setError('');
              setNotice('');
            }}>Forgot password?</button>
          ) : (
            <button className="admin-forgot-link" type="button" onClick={() => {
              setAuthView('sign-in');
              setError('');
              setNotice('');
            }}>Back to sign in</button>
          )}
          <a className="admin-home-link" href="./">Back to Momoyaan</a>
        </form>
      </main>
    );
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="./"><span className="admin-brand-mark">M</span><span>momoyaan <small>ADMIN</small></span></a>
        <nav aria-label="Admin sections">
          {sections.map(({ id, label, icon: Icon }) => (
            <button type="button" className={section === id ? 'selected' : ''} key={id} onClick={() => setSection(id)}>
              <Icon size={18} />{label}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <span>{user.email}</span>
          <button type="button" onClick={signOut}><LogOut size={16} />Sign out</button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <p className="admin-eyebrow">MOM O YAAN · WHOLESALE</p>
            <h1>{sections.find((item) => item.id === section)?.label}</h1>
          </div>
          <button className="admin-button light" type="button" onClick={loadData} disabled={loading}>
            <RefreshCw size={15} className={loading ? 'spinning' : ''} />Refresh
          </button>
        </header>

        {error && <div className="admin-alert error" role="alert">{error}</div>}
        {notice && <div className="admin-alert success" role="status">{notice}</div>}
        {loading && <p className="admin-loading-inline">Refreshing order desk…</p>}

        {section === 'orders' && (
          <section className="admin-panel">
            <div className="panel-heading"><div><h2>Recent orders</h2><p>Customer details, requested boxes and fulfillment status.</p></div><span className="panel-count">{orders.length} shown</span></div>
            {orders.length === 0 ? <p className="admin-empty">No orders yet. New customer orders will appear here.</p> : (
              <div className="admin-order-list">
                {orders.map((order) => (
                  <article className="order-card" key={order.id}>
                    <div className="order-card-head">
                      <div><span className="order-reference">#{order.id.slice(0, 8).toUpperCase()}</span><span className={`status-pill status-${order.status}`}>{order.status}</span></div>
                      <time dateTime={order.created_at}>{dateTime(order.created_at)}</time>
                    </div>
                    <div className="order-card-content">
                      <div className="order-customer"><strong>{order.customer_name}</strong><a href={`tel:${order.customer_phone}`}>{order.customer_phone}</a><span>{order.delivery_address}</span></div>
                      <div className="order-lines">
                        {(itemsByOrder[order.id] || []).map((item) => (
                          <div key={item.id}><span>{item.product_name} · {item.quantity} pcs</span><strong>{money(item.line_total)}</strong></div>
                        ))}
                        <div className="order-total"><span>{order.total_pieces} pieces · delivery charged separately</span><strong>{money(order.total_amount)}</strong></div>
                      </div>
                    </div>
                    <div className="order-card-actions">
                      <label htmlFor={`status-${order.id}`}>Update status</label>
                      <select id={`status-${order.id}`} value={order.status} disabled={busyOrder === order.id || order.status === 'cancelled'} onChange={(event) => updateOrderStatus(order.id, event.target.value)}>
                        {orderStatuses.map((status) => <option value={status} key={status}>{status}</option>)}
                      </select>
                      {busyOrder === order.id && <span>Saving…</span>}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {section === 'products' && (
          <>
            <div className="inventory-summary"><Boxes size={18} /><span>Stock is tracked in pieces. A product needs 50 pieces in stock to fulfill one box.</span></div>
            <section className="admin-panel">
              <div className="panel-heading"><div><h2>Products & inventory</h2><p>Update prices and stock counts; inactive products are hidden from the shop.</p></div><span className="panel-count">{products.length} products</span></div>
              <div className="product-admin-list">
                {products.map((product) => {
                  const edit = productEdits[product.id] || product;
                  return (
                    <form className="product-admin-card" key={product.id} onSubmit={(event) => saveProduct(event, product.id)}>
                      <div className="product-admin-heading"><div><strong>{product.name}</strong><span>Code: {product.id}</span></div><label className="active-toggle"><input type="checkbox" checked={Boolean(edit.active)} onChange={(event) => changeProduct(product.id, 'active', event.target.checked)} />Active</label></div>
                      <label>Product name<input value={edit.name} onChange={(event) => changeProduct(product.id, 'name', event.target.value)} required /></label>
                      <label>Description<textarea value={edit.description} onChange={(event) => changeProduct(product.id, 'description', event.target.value)} rows="2" /></label>
                      <label>Product image URL<input value={edit.image_url} onChange={(event) => changeProduct(product.id, 'image_url', event.target.value)} /></label>
                      <div className="product-admin-fields">
                        <label>Price per piece (₹)<input type="number" min="0" step="0.01" value={edit.price} onChange={(event) => changeProduct(product.id, 'price', event.target.value)} required /></label>
                        <label>Available pieces<input type="number" min="0" step="1" value={edit.stock_pieces} onChange={(event) => changeProduct(product.id, 'stock_pieces', event.target.value)} required /></label>
                      </div>
                      <div className="product-admin-footer"><span>{product.stock_pieces < 50 ? 'Below one box' : `${Math.floor(product.stock_pieces / 50)} box(es) available`}</span><button className="admin-button primary" type="submit" disabled={busyProduct === product.id}>{busyProduct === product.id ? 'Saving…' : 'Save product'}</button></div>
                    </form>
                  );
                })}
              </div>
            </section>
            <section className="admin-panel add-product-panel">
              <div className="panel-heading"><div><h2>Add a product</h2><p>New products start with zero stock and remain unavailable until stock is added.</p></div></div>
              <form className="add-product-form" onSubmit={addProduct}>
                <label>Name<input name="name" required maxLength="100" /></label>
                <label>Description<input name="description" maxLength="300" /></label>
                <label>Image URL<input name="image_url" type="url" /></label>
                <label>Price per piece (₹)<input name="price" type="number" min="0" step="0.01" required /></label>
                <button className="admin-button primary" type="submit" disabled={busyProduct === 'new'}>{busyProduct === 'new' ? 'Adding…' : 'Add product'}</button>
              </form>
            </section>
          </>
        )}

        {section === 'customers' && (
          <section className="admin-panel">
            <div className="panel-heading"><div><h2>Customer list</h2><p>Latest contact and delivery address for each customer phone number.</p></div><span className="panel-count">{customers.length} customers</span></div>
            {customers.length === 0 ? <p className="admin-empty">Customer details will appear after the first order.</p> : (
              <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Name</th><th>Phone</th><th>Latest delivery address</th><th>Last order</th></tr></thead><tbody>
                {customers.map((customer) => <tr key={customer.customer_phone}><td>{customer.customer_name}</td><td><a href={`tel:${customer.customer_phone}`}>{customer.customer_phone}</a></td><td>{customer.delivery_address}</td><td>{dateTime(customer.created_at)}</td></tr>)}
              </tbody></table></div>
            )}
          </section>
        )}

        {section === 'reports' && (
          <>
            <div className="report-grid">
              <article className="report-card"><span>Sales value · loaded orders</span><strong>{money(reports.sales)}</strong></article>
              <article className="report-card"><span>Orders awaiting confirmation</span><strong>{reports.pending}</strong></article>
              <article className="report-card"><span>Pieces ordered · excluding cancellations</span><strong>{reports.pieces.toLocaleString('en-IN')}</strong></article>
              <article className="report-card"><span>Active products below one box</span><strong>{reports.lowStock}</strong></article>
            </div>
            <section className="admin-panel">
              <div className="panel-heading"><div><h2>Order totals</h2><p>Based on the latest 200 orders loaded in the dashboard.</p></div></div>
              <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Placed</th><th>Customer</th><th>Pieces</th><th>Status</th><th>Product total</th></tr></thead><tbody>
                {orders.map((order) => <tr key={order.id}><td>#{order.id.slice(0, 8).toUpperCase()}</td><td>{dateTime(order.created_at)}</td><td>{order.customer_name}</td><td>{order.total_pieces}</td><td><span className={`status-pill status-${order.status}`}>{order.status}</span></td><td>{money(order.total_amount)}</td></tr>)}
              </tbody></table></div>
            </section>
          </>
        )}

        <footer className="admin-footer"><Utensils size={15} />Wholesale rules: 50 pieces per product · 200 pieces combined · delivery paid by customer to the courier.</footer>
      </main>
    </div>
  );
}

export default AdminApp;
