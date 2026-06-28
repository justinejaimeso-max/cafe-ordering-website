import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { menuCategories } from '../data/menuData';
import { resolveMediaUrl } from '../utils/config';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useMenu } from '../context/MenuContext';
import { useScrollReveal } from '../hooks/useScrollReveal';

export default function Menu({ shop = false }) {
  const [activeTab, setActiveTab] = useState('coffee');
  const { products, loading } = useMenu();
  const headerRef = useScrollReveal();
  const tabsRef = useScrollReveal();

  const filteredItems = products.filter((item) => item.category === activeTab);

  return (
    <section className={`menu section${shop ? ' menu--shop' : ''}`} id="menu">
      <div className="container">
        {shop ? (
          <div className="shop-page__header">
            <h1>Our Menu</h1>
            <p>Tap a category and add items to your cart</p>
          </div>
        ) : (
          <div className="section__header" ref={headerRef}>
            <span className="section__label">Our Menu</span>
            <h2 className="section__title">Curated for Connoisseurs</h2>
            <p className="section__desc">
              From bold espresso classics to delicate seasonal specials — every item is made to order
              with premium ingredients.
            </p>
          </div>
        )}

        <div className="menu__tabs" ref={tabsRef}>
          {menuCategories.map(({ id, label }) => (
            <button
              key={id}
              className={`menu__tab${activeTab === id ? ' active' : ''}`}
              onClick={() => setActiveTab(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="menu__grid">
          {loading ? (
            <p className="menu__loading">Loading menu...</p>
          ) : filteredItems.length === 0 ? (
            <p className="menu__empty">No items in this category yet.</p>
          ) : (
            filteredItems.map((item) => <MenuItem key={item.id} item={item} />)
          )}
        </div>
      </div>
    </section>
  );
}

function MenuItem({ item }) {
  const itemRef = useScrollReveal();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const handleAddToCart = () => {
    if (user?.role === 'admin') return;

    if (user?.role === 'customer') {
      addToCart(item);
      return;
    }

    navigate('/register', {
      state: {
        pendingItem: item,
        from: '/menu',
        reason: 'add-to-cart',
      },
    });
  };

  return (
    <div className="menu__item" ref={itemRef}>
      <div className="menu__item-img">
        <img src={resolveMediaUrl(item.image)} alt={item.alt} />
      </div>
      <div className="menu__item-info">
        <div className="menu__item-header">
          <h3>{item.name}</h3>
          <span className="menu__price">{item.price}</span>
        </div>
        <p>{item.description}</p>
        {user?.role === 'admin' ? (
          <p className="menu__admin-hint">Admin accounts cannot order</p>
        ) : (
          <button
            type="button"
            className="btn btn--primary btn--sm menu__add-btn"
            onClick={handleAddToCart}
          >
            Add to Cart
          </button>
        )}
      </div>
    </div>
  );
}
