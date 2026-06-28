import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../utils/api';
import { menuItems as fallbackItems } from '../data/menuData';

const MenuContext = createContext(null);

export function MenuProvider({ children }) {
  const [products, setProducts] = useState(fallbackItems);
  const [loading, setLoading] = useState(true);

  const refreshProducts = useCallback(async () => {
    const result = await api.getProducts();
    if (result.success && Array.isArray(result.products)) {
      setProducts(result.products);
    }
    setLoading(false);
    return result;
  }, []);

  useEffect(() => {
    refreshProducts();
  }, [refreshProducts]);

  const addProduct = async (product) => {
    const result = await api.addProduct(product);
    if (result.success && result.product) {
      setProducts((prev) => [...prev, result.product]);
    }
    return result;
  };

  return (
    <MenuContext.Provider value={{ products, loading, refreshProducts, addProduct }}>
      {children}
    </MenuContext.Provider>
  );
}

export function useMenu() {
  const context = useContext(MenuContext);
  if (!context) throw new Error('useMenu must be used within MenuProvider');
  return context;
}
