import { Check, Leaf, Plus } from 'lucide-react';

export default function MenuItemCard({ item, index, count, onAdd, money, piecesPerBox, configured }) {
  const outOfStock = item.inStock === false;
  const canAdd = configured && !outOfStock;
  const addButtonLabel = !configured ? 'Call to order' : outOfStock ? 'Out of stock' : 'Add box';

  return (
    <article className="menu-card" style={{ '--card-index': index }}>
      <div className="menu-image">
        <img src={item.image} alt={`${item.name} momos`} loading="lazy" />
        <span className="menu-tag">{item.tag}</span>
        {item.vegetarian && (
          <span className="menu-veg" aria-label="Vegetarian">
            <Leaf size={12} />
          </span>
        )}
      </div>
      {outOfStock && <span className="menu-out-of-stock">Out of stock</span>}
      <div className="menu-card-info">
        <div className="menu-card-title">
          <h3>{item.name}</h3>
          <span className="menu-price">{money(item.price)}</span>
        </div>
        <p>{item.description}</p>
        <div className="menu-card-bottom">
          <span className="portion"><span /> Box of {piecesPerBox} pcs</span>
          <button
            className="add-button"
            type="button"
            onClick={onAdd}
            disabled={!canAdd}
          >
            <Plus size={15} /> {addButtonLabel}
          </button>
        </div>
        {count > 0 && (
          <div className="added-state" aria-live="polite">
            <Check size={13} /> {count} pcs in your bag
          </div>
        )}
      </div>
    </article>
  );
}
