import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from './AuthContext';

const Ctx = createContext();
export const useStore = () => useContext(Ctx);

export function StoreProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [] });
  const [wishlist, setWishlist] = useState([]);

  const load = async () => {
    if (user?.role !== 'user') { setCart({ items: [] }); setWishlist([]); return; }
    const [c, w] = await Promise.all([api.get('/cart'), api.get('/wishlist')]);
    setCart(c.data); setWishlist(w.data.products);
  };
  useEffect(() => { load(); }, [user]);

  const addToCart = async (productId, quantity = 1) =>
    setCart((await api.post('/cart', { productId, quantity })).data);
  const updateQty = async (id, quantity) =>
    setCart((await api.put(`/cart/${id}`, { quantity })).data);
  const removeFromCart = async (id) => setCart((await api.delete(`/cart/${id}`)).data);
  const toggleWishlist = async (p) => {
    const has = wishlist.some((x) => x._id === p._id);
    const { data } = has ? await api.delete(`/wishlist/${p._id}`) : await api.post(`/wishlist/${p._id}`);
    setWishlist(data.products);
  };
  const cartCount = cart.items.reduce((s, i) => s + i.quantity, 0);

  return (
    <Ctx.Provider value={{ cart, wishlist, cartCount, addToCart, updateQty, removeFromCart, toggleWishlist, reload: load }}>
      {children}
    </Ctx.Provider>
  );
}