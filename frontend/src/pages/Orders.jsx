import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';

const EP = { user: '/orders/my', sales: '/orders/seller', admin: '/orders' };

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  useEffect(() => { api.get(EP[user.role]).then((r) => setOrders(r.data)); }, []);

  const setStatus = async (id, status) => {
    try {
      const { data } = await api.put(`/orders/${id}/status`, { status });
      setOrders(orders.map((o) => (o._id === id ? { ...o, status: data.status } : o)));
    } catch (e) { alert(errMsg(e)); }
  };

  return (
    <>
      <h2>{user.role === 'user' ? 'My Orders' : user.role === 'sales' ? 'Orders for My Products' : 'All Orders'}</h2>
      {!orders.length && <p className="muted">No orders yet.</p>}
      {orders.map((o) => (
        <div className="order" key={o._id}>
          <div className="row between">
            <span>#{o._id.slice(-6)} · {new Date(o.createdAt).toLocaleString()}</span>
            {user.role === 'admin' ? (
              <select value={o.status} onChange={(e) => setStatus(o._id, e.target.value)}>
                {['paid', 'shipped', 'delivered', 'cancelled'].map((s) => <option key={s}>{s}</option>)}
              </select>
            ) : <b>{o.status}</b>}
          </div>
          {o.user?.name && <p className="muted">Buyer: {o.user.name} ({o.user.email})</p>}
          {o.items.map((i, idx) => (
            <div className="row" key={idx}>
              <img src={i.image} width="40" /> {i.name} × {i.quantity} — ₹{i.price * i.quantity}
            </div>
          ))}
          <b>Total: ₹{o.totalAmount}</b>
        </div>
      ))}
    </>
  );
}