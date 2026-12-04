import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context.jsx';
import { useForm, Loader, Empty } from '../components.jsx';

function AuthForm({ mode }) {
  const reg = mode === 'register', { login, toast } = useAuth(), nav = useNavigate(), loc = useLocation();
  const [f, b] = useForm({ name: '', email: '', password: '', role: 'traveller' }), [err, setErr] = useState('');
  const submit = async e => {
    e.preventDefault(); setErr('');
    if (reg && !f.name.trim()) return setErr('Enter your name');
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setErr('Enter a valid email');
    if (f.password.length < 6) return setErr('Password must be at least 6 characters');
    try { login(await api('/auth/' + mode, { method: 'POST', body: f })); toast(reg ? 'Account created' : 'Welcome back'); nav(loc.state?.from || '/dashboard'); }
    catch (er) { setErr(er.message); }
  };
  return <div className="wrap"><form className="form" onSubmit={submit} noValidate><h1 style={{ fontSize: '2rem' }}>{reg ? 'Create your account' : 'Log in'}</h1>
    {err && <p role="alert" style={{ color: 'var(--bad)' }}>{err}</p>}
    {reg && <><label>Name<input {...b('name')} /></label><label>I am a<select {...b('role')}><option value="traveller">Traveller</option><option value="provider">Travel partner</option></select></label></>}
    <label>Email<input type="email" {...b('email')} /></label><label>Password<input type="password" {...b('password')} /></label>
    <p><button className="btn">{reg ? 'Register' : 'Log in'}</button></p>
    <p className="muted">{reg ? <>Have an account? <Link to="/login">Log in</Link></> : <>New here? <Link to="/register">Register</Link></>}</p></form></div>;
}
export const Login = () => <AuthForm mode="login" />;
export const Register = () => <AuthForm mode="register" />;

export function Profile() {
  const { user, setUser, toast } = useAuth(), [f, b] = useForm({ name: user.name, preferences: user.preferences }), [t, tb, setT] = useForm({ name: '', age: '' });
  const [list, setList] = useState(user.savedTravellers || []);
  const save = async e => { e.preventDefault(); try { setUser(await api('/auth/me', { method: 'PUT', body: { ...f, savedTravellers: list } })); toast('Profile saved'); } catch (er) { toast(er.message, true); } };
  const add = () => { if (!t.name.trim()) return toast('Enter the traveller\'s name', true); setList([...list, { name: t.name, age: +t.age || undefined }]); setT({ name: '', age: '' }); };
  return <div className="wrap"><h1>Profile and settings</h1><div className="split"><form className="form" onSubmit={save}>
    <p className="muted">{user.email}, {user.role}</p><label>Name<input {...b('name')} /></label>
    {user.role === 'traveller' && <><label>Travel preferences<textarea rows="3" {...b('preferences')} placeholder="Beaches, slow mornings, vegetarian food" /></label>
      <h3 style={{ marginTop: 18 }}>Saved travellers</h3>{list.map((s, i) => <div className="item" key={i}><span>{s.name}{s.age ? `, ${s.age}` : ''}</span><button type="button" className="btn ghost" onClick={() => setList(list.filter((_, j) => j !== i))}>Remove</button></div>)}
      <div className="row"><input placeholder="Name" {...tb('name')} /><input type="number" placeholder="Age" {...tb('age')} /></div><p><button type="button" className="btn ghost" style={{ color: 'var(--ink)' }} onClick={add}>Add traveller</button></p></>}
    <button className="btn">Save changes</button></form>
    {user.role === 'traveller' && <div><h3>Saved destinations</h3>{user.savedDestinations?.length ? user.savedDestinations.map(s => <div className="item" key={s._id || s}><Link to={'/destinations/' + (s._id || s)}>{s.name || 'Destination'}</Link></div>) : <Empty text="Nothing saved yet." to="/destinations" cta="Explore destinations" />}</div>}</div></div>;
}
