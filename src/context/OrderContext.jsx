import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { api } from '../utils/api';
import { ORDER_STATUS } from '../data/orderStatus';

const OrderContext = createContext(null);

export function OrderProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchOrders = useCallback(async () => {
    if (!user) {
      setOrders([]);
      return;
    }

    setLoading(true);

    if (user.role === 'admin') {
      const result = await api.getAllOrders();
      if (result.success) setOrders(result.orders);
    } else {
      const result = await api.getMyOrders();
      if (result.success) setOrders(result.orders);
    }

    setLoading(false);
  }, [user]);

  const fetchCustomers = useCallback(async () => {
    if (user?.role !== 'admin') {
      setCustomers([]);
      return;
    }

    const result = await api.getCustomers();
    if (result.success) setCustomers(result.customers);
  }, [user]);

  useEffect(() => {
    if (authLoading) return;
    fetchOrders();
    fetchCustomers();
  }, [authLoading, fetchOrders, fetchCustomers]);

  const placeOrder = async ({ items, notes, total }) => {
    const result = await api.placeOrder(items, notes, total);

    if (result.success) {
      setOrders((prev) => [result.order, ...prev]);
      return { success: true, order: result.order };
    }

    return { ...result, unauthorized: result.unauthorized };
  };

  const updateOrderStatus = async (orderId, status) => {
    const result = await api.updateOrderStatus(orderId, status);

    if (result.success) {
      setOrders((prev) =>
        prev.map((order) => (order.id === orderId ? result.order : order))
      );
      return { success: true };
    }

    return result;
  };

  const rateOrder = async (orderId, rating) => {
    const result = await api.rateOrder(orderId, rating);

    if (result.success) {
      setOrders((prev) =>
        prev.map((order) => (order.id === orderId ? result.order : order))
      );
      return { success: true, order: result.order };
    }

    return result;
  };

  const getCustomerOrders = (customerId) =>
    orders.filter((o) => o.customerId === customerId);

  const getActiveOrders = () =>
    orders.filter(
      (o) => o.status !== ORDER_STATUS.COMPLETED && o.status !== ORDER_STATUS.CANCELLED
    );

  return (
    <OrderContext.Provider
      value={{
        orders,
        customers,
        loading,
        placeOrder,
        updateOrderStatus,
        rateOrder,
        getCustomerOrders,
        getActiveOrders,
        refreshOrders: fetchOrders,
        refreshCustomers: fetchCustomers,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrderContext);
  if (!context) throw new Error('useOrders must be used within OrderProvider');
  return context;
}
