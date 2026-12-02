import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Auth from './pages/Auth';
import Products from './pages/Products';
import ProductForm from './pages/ProductForm';
import ManageProducts from './pages/ManageProducts';
import Cart from './pages/Cart';
import Wishlist from './pages/Wishlist';
import Orders from './pages/Orders';
import Admin from './pages/Admin';

function Guard({ roles, children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="center">Loading...</p>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
}

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Products />} />
          <Route path="/login" element={<Auth mode="login" />} />
          <Route path="/register" element={<Auth mode="register" />} />
          <Route path="/cart" element={<Guard roles={['user']}><Cart /></Guard>} />
          <Route path="/wishlist" element={<Guard roles={['user']}><Wishlist /></Guard>} />
          <Route path="/orders" element={<Guard><Orders /></Guard>} />
          <Route path="/manage" element={<Guard roles={['admin', 'sales']}><ManageProducts /></Guard>} />
          <Route path="/product/new" element={<Guard roles={['admin', 'sales']}><ProductForm /></Guard>} />
          <Route path="/product/:id/edit" element={<Guard roles={['admin', 'sales']}><ProductForm /></Guard>} />
          <Route path="/admin" element={<Guard roles={['admin']}><Admin /></Guard>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </>
  );
}