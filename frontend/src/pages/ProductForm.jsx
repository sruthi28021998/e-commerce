import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../api';

export default function ProductForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', description: '', price: '', category: '', stock: 10 });
  const [file, setFile] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    if (id) api.get(`/products/${id}`).then((r) => {
      const { name, description, price, category, stock } = r.data;
      setF({ name, description, price, category, stock });
    });
  }, [id]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const fd = new FormData();
    Object.entries(f).forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append('image', file);
    try {
      await (id ? api.put(`/products/${id}`, fd) : api.post('/products', fd));
      nav('/manage');
    } catch (x) { setErr(errMsg(x)); setBusy(false); }
  };

  return (
    <form className="form" onSubmit={submit}>
      <h2>{id ? 'Edit' : 'Add'} Product</h2>
      {err && <p className="error">{err}</p>}
      <input placeholder="Name" value={f.name} onChange={set('name')} required />
      <textarea placeholder="Description" value={f.description} onChange={set('description')} />
      <input type="number" placeholder="Price" value={f.price} onChange={set('price')} required />
      <input placeholder="Category" value={f.category} onChange={set('category')} required />
      <input type="number" placeholder="Stock" value={f.stock} onChange={set('stock')} />
      <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} required={!id} />
      <button disabled={busy}>{busy ? 'Saving...' : 'Save'}</button>
    </form>
  );
}