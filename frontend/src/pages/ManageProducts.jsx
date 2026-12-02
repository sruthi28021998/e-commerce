import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';

export default function ManageProducts() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const load = () => api.get('/products/manage').then((r) => setList(r.data));
  useEffect(() => { load(); }, []);

  const del = async (id) => {
    if (!confirm('Delete this product?')) return;
    try { await api.delete(`/products/${id}`); load(); } catch (e) { alert(errMsg(e)); }
  };

  return (
    <>
      <h2>{user.role === 'admin' ? 'All Products' : 'My Products'}</h2>
      <table>
        <thead><tr><th>Image</th><th>Name</th><th>Price</th><th>Stock</th>{user.role === 'admin' && <th>Seller</th>}<th></th></tr></thead>
        <tbody>
          {list.map((p) => (
            <tr key={p._id}>
              <td><img src={p.image} width="50" /></td>
              <td>{p.name}</td><td>₹{p.price}</td><td>{p.stock}</td>
              {user.role === 'admin' && <td>{p.seller?.name}</td>}
              <td className="row">
                <Link to={`/product/${p._id}/edit`}>Edit</Link>
                <button className="danger" onClick={() => del(p._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}