import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api';

export default function Auth({ mode }) {
  const isReg = mode === 'register';
  const { login, register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '', role: 'user' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try { await (isReg ? register(f) : login(f)); nav('/'); } catch (x) { setErr(errMsg(x)); }
  };

  return (
    <form className="form" onSubmit={submit}>
      <h2>{isReg ? 'Create account' : 'Login'}</h2>
      {err && <p className="error">{err}</p>}
      {isReg && <input placeholder="Name" value={f.name} onChange={set('name')} required />}
      <input type="email" placeholder="Email" value={f.email} onChange={set('email')} required />
      <input type="password" placeholder="Password" value={f.password} onChange={set('password')} required />
      {isReg && (
        <select value={f.role} onChange={set('role')}>
          <option value="user">User</option>
          <option value="sales">Sales Person</option>
        </select>
      )}
      <button>{isReg ? 'Register' : 'Login'}</button>
      <p className="muted">
        {isReg ? <Link to="/login">Have an account? Login</Link> : <Link to="/register">New here? Register</Link>}
      </p>
    </form>
  );
}