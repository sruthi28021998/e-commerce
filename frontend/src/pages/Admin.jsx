import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';

export default function Admin() {
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const load = () => {
    api.get('/orders/stats').then((r) => setStats(r.data));
    api.get('/users').then((r) => setUsers(r.data));
  };
  useEffect(() => { load(); }, []);

  const role = async (id, role) => {
    try { await api.put(`/users/${id}/role`, { role }); load(); } catch (e) { alert(errMsg(e)); }
  };
  const del = async (id) => {
    if (!confirm('Delete user?')) return;
    try { await api.delete(`/users/${id}`); load(); } catch (e) { alert(errMsg(e)); }
  };

  return (
    <>
      <h2>Admin Dashboard</h2>
      <div className="stats">
        <div><h3>₹{stats.totalSales || 0}</h3><p>Total Sales</p></div>
        <div><h3>{stats.totalOrders || 0}</h3><p>Orders</p></div>
        <div><h3>{stats.totalUsers || 0}</h3><p>Users</p></div>
        <div><h3>{stats.totalProducts || 0}</h3><p>Products</p></div>
      </div>
      <h3>Users</h3>
      <table>
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th></th></tr></thead>
        <tbody>
          {users.map((u) => (
            <tr key={u._id}>
              <td>{u.name}</td><td>{u.email}</td>
              <td>
                <select value={u.role} onChange={(e) => role(u._id, e.target.value)}>
                  <option>admin</option><option>sales</option><option>user</option>
                </select>
              </td>
              <td><button className="danger" onClick={() => del(u._id)}>Delete</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}