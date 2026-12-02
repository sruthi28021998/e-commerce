import { useEffect, useState } from 'react';
import api from '../api';
import ProductCard from '../components/ProductCard';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [cats, setCats] = useState([]);
  const [f, setF] = useState({ q: '', category: '', minPrice: '', maxPrice: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => { api.get('/products/categories').then((r) => setCats(r.data)); }, []);
  useEffect(() => {
    const t = setTimeout(() => {
      const params = Object.fromEntries(Object.entries(f).filter(([, v]) => v !== ''));
      api.get('/products', { params }).then((r) => setProducts(r.data));
    }, 300);
    return () => clearTimeout(t);
  }, [f]);

  return (
    <>
      <div className="filters">
        <input placeholder="Search products..." value={f.q} onChange={set('q')} />
        <select value={f.category} onChange={set('category')}>
          <option value="">All categories</option>
          {cats.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input type="number" placeholder="Min ₹" value={f.minPrice} onChange={set('minPrice')} />
        <input type="number" placeholder="Max ₹" value={f.maxPrice} onChange={set('maxPrice')} />
      </div>
      {products.length === 0 && <p className="center muted">No products found.</p>}
      <div className="grid">{products.map((p) => <ProductCard key={p._id} p={p} />)}</div>
    </>
  );
}