import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { errMsg } from '../api';

export default function ProductCard({ p }) {
  const { user } = useAuth();
  const { wishlist, addToCart, toggleWishlist } = useStore();
  const nav = useNavigate();
  const canShop = !user || user.role === 'user';
  const liked = wishlist.some((x) => x._id === p._id);

  const act = (fn) => async () => {
    if (!user) return nav('/login');
    try { await fn(); } catch (e) { alert(errMsg(e)); }
  };

  return (
    <div className="card">
      <img src={p.image} alt={p.name} />
      <div className="card-body">
        <h3>{p.name}</h3>
        <p className="muted">{p.category}</p>
        <p className="price">₹{p.price}</p>
        {canShop && (
          <div className="row">
            <button onClick={act(() => addToCart(p._id))} disabled={p.stock < 1}>
              {p.stock < 1 ? 'Out of stock' : 'Add to Cart'}
            </button>
            <button className="ghost" onClick={act(() => toggleWishlist(p))}>{liked ? '♥' : '♡'}</button>
          </div>
        )}
      </div>
    </div>
  );
}