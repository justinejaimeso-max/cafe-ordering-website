import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useOrders } from '../context/OrderContext';
import { ORDER_STATUS, ORDER_STATUS_LABELS } from '../data/orderStatus';
import { formatDate, formatPrice } from '../utils/format';
import Header from '../components/Header';
import OrderRating from '../components/OrderRating';

export default function MyOrdersPage() {
  const { user } = useAuth();
  const { orders, loading, rateOrder } = useOrders();
  const myOrders = orders.filter((o) => o.customerId === user?.id);

  return (
    <>
      <Header />
      <main className="orders-page section">
        <div className="container">
          <div className="page-header">
            <div>
              <h1>My Orders</h1>
              <p>Track the status of your orders</p>
            </div>
            <Link to="/menu" className="btn btn--primary">
              Order Again
            </Link>
          </div>

          {loading ? (
            <div className="page-loading">
              <div className="page-loading__spinner"></div>
              <p>Loading orders...</p>
            </div>
          ) : myOrders.length === 0 ? (
            <div className="empty-state">
              <p>You haven&apos;t placed any orders yet.</p>
              <Link to="/menu" className="btn btn--primary">
                Browse Menu
              </Link>
            </div>
          ) : (
            <div className="orders-list">
              {myOrders.map((order) => (
                <article className={`order-card order-card--${order.status}`} key={order.id}>
                  <div className="order-card__header">
                    <div>
                      <h3>{order.id}</h3>
                      <p className="order-card__date">{formatDate(order.createdAt)}</p>
                    </div>
                    <span className={`status-badge status-badge--${order.status}`}>
                      {ORDER_STATUS_LABELS[order.status]}
                    </span>
                  </div>

                  <ul className="order-card__items">
                    {order.items.map((item) => (
                      <li key={`${order.id}-${item.id}`}>
                        <span>
                          {item.quantity}x {item.name}
                        </span>
                        <span>{formatPrice(item.priceNum * item.quantity)}</span>
                      </li>
                    ))}
                  </ul>

                  {order.notes && (
                    <p className="order-card__notes">
                      <strong>Note:</strong> {order.notes}
                    </p>
                  )}

                  <div className="order-card__footer">
                    <strong>Total: {formatPrice(order.total)}</strong>
                  </div>

                  {order.status === ORDER_STATUS.COMPLETED && (
                    <OrderRating order={order} onRate={rateOrder} />
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
