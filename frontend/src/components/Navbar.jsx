import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount, wishlist } = useStore();
  const nav = useNavigate();
  return (
    <header className="nav">
      <Link to="/" className="logo">ShopHub</Link>
      <nav>
        <Link to="/">Products</Link>
        {user?.role === 'user' && (<>
          <Link to="/wishlist">Wishlist ({wishlist.length})</Link>
          <Link to="/cart">🛒 Cart ({cartCount})</Link>
        </>)}
        {user && <Link to="/orders">Orders</Link>}
        {(user?.role === 'admin' || user?.role === 'sales') && (<>
          <Link to="/manage">My Products</Link>
          <Link to="/product/new">Add Product</Link>
        </>)}
        {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
        {user ? (
          <button onClick={() => { logout(); nav('/'); }}>Logout ({user.name} · {user.role})</button>
        ) : (<><Link to="/login">Login</Link><Link to="/register">Register</Link></>)}
      </nav>
    </header>
  );
}