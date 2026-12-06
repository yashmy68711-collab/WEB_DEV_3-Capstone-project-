import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context.jsx';
import { useForm, Empty } from '../components.jsx';

function AuthForm({ mode }) {
  const isRegister = mode === 'register';
  const { login, toast } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, bind] = useForm({ name: '', email: '', password: '', role: 'traveller' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');

    if (isRegister && !form.name.trim()) return setError('Please enter your name.');
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Please enter a valid email address.');
    if (form.password.length < 6) return setError('Your password must be at least 6 characters.');

    setBusy(true);
    try {
      const result = await api('/auth/' + mode, { method: 'POST', body: form });
      login(result);
      toast(isRegister ? 'Your account has been created.' : 'Welcome back.');
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="auth-layout section-shell">
      <div className="auth-story">
        <span className="eyebrow">A PLACE FOR YOUR NEXT JOURNEY</span>
        <h1>{isRegister ? <>Start with a<br /><em>somewhere.</em></> : <>Good to see<br /><em>you again.</em></>}</h1>
        <p>
          {isRegister
            ? 'Keep your plans, bookings and favourite places together. Your next trip can start whenever you are ready.'
            : 'Pick up where you left off. Your saved places and travel plans are right where you left them.'}
        </p>
        <div className="auth-story-note"><span>WAYFARE</span><span>TRAVEL, CONSIDERED</span></div>
      </div>

      <div className="auth-form-side">
        <form className="form auth-form" onSubmit={submit} noValidate>
          <span className="eyebrow">{isRegister ? 'JOIN WAYFARE' : 'MEMBER ACCESS'}</span>
          <h2>{isRegister ? 'Create your account' : 'Log in to Wayfare'}</h2>
          <p className="auth-form-intro">
            {isRegister ? 'A few details and you are ready to explore.' : 'Enter your details to continue.'}
          </p>

          {error && <p className="form-error" role="alert">{error}</p>}

          {isRegister && <>
            <label htmlFor="auth-name">Your name</label>
            <input id="auth-name" autoComplete="name" {...bind('name')} />

            <label htmlFor="auth-role">I am joining as</label>
            <select id="auth-role" {...bind('role')}>
              <option value="traveller">Traveller</option>
              <option value="provider">Travel partner</option>
            </select>
          </>}

          <label htmlFor="auth-email">Email address</label>
          <input id="auth-email" type="email" autoComplete="email" {...bind('email')} />

          <label htmlFor="auth-password">Password</label>
          <input id="auth-password" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} {...bind('password')} />

          <button className="button button-primary auth-submit" disabled={busy}>
            {busy ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}
            <span aria-hidden="true">↗</span>
          </button>

          <p className="auth-switch">
            {isRegister ? <>Already have an account? <Link to="/login">Log in</Link></> : <>New to Wayfare? <Link to="/register">Create an account</Link></>}
          </p>
        </form>
      </div>
    </section>
  );
}

export const Login = () => <AuthForm mode="login" />;
export const Register = () => <AuthForm mode="register" />;

export function Profile() {
  const { user, setUser, toast } = useAuth();
  const [form, bind] = useForm({ name: user.name || '', preferences: user.preferences || '' });
  const [traveller, bindTraveller, setTraveller] = useForm({ name: '', age: '' });
  const [list, setList] = useState(user.savedTravellers || []);

  const save = async (event) => {
    event.preventDefault();
    try {
      setUser(await api('/auth/me', {
        method: 'PUT',
        body: { ...form, savedTravellers: list }
      }));
      toast('Profile saved.');
    } catch (err) {
      toast(err.message, true);
    }
  };

  const addTraveller = () => {
    if (!traveller.name.trim()) return toast('Enter the traveller’s name.', true);
    setList([...list, { name: traveller.name.trim(), age: +traveller.age || undefined }]);
    setTraveller({ name: '', age: '' });
  };

  return (
    <div className="section-shell page-shell profile-page">
      <div className="page-heading">
        <span className="eyebrow">YOUR WAYFARE ACCOUNT</span>
        <h1>Your details<em>.</em></h1>
        <p>Keep your account information and travel preferences up to date.</p>
      </div>

      <div className="profile-layout">
        <form className="form profile-form" onSubmit={save}>
          <span className="eyebrow">ACCOUNT INFORMATION</span>
          <p className="profile-email">{user.email} <span>{user.role}</span></p>
          <label htmlFor="profile-name">Name</label>
          <input id="profile-name" {...bind('name')} />

          {user.role === 'traveller' && <>
            <label htmlFor="profile-preferences">Travel preferences</label>
            <textarea id="profile-preferences" rows="4" {...bind('preferences')} placeholder="Places, pace or experiences you enjoy" />

            <div className="profile-subsection">
              <h3>Travelling companions</h3>
              <p className="muted">Save details for people you often travel with.</p>
              {list.map((item, index) => (
                <div className="item" key={index}>
                  <span>{item.name}{item.age ? ` · ${item.age}` : ''}</span>
                  <button type="button" className="button button-secondary" onClick={() => setList(list.filter((_, i) => i !== index))}>Remove</button>
                </div>
              ))}
              <div className="row profile-add-row">
                <input aria-label="Companion name" placeholder="Name" {...bindTraveller('name')} />
                <input aria-label="Companion age" type="number" min="0" placeholder="Age (optional)" {...bindTraveller('age')} />
              </div>
              <button type="button" className="button button-secondary" onClick={addTraveller}>Add companion</button>
            </div>
          </>}

          <button className="button button-primary profile-save">Save changes <span>↗</span></button>
        </form>

        {user.role === 'traveller' && (
          <aside className="saved-places">
            <span className="eyebrow">KEPT FOR LATER</span>
            <h2>Saved places</h2>
            {user.savedDestinations?.length ? user.savedDestinations.map((place) => (
              <div className="item" key={place._id || place}>
                <Link to={'/destinations/' + (place._id || place)}>{place.name || 'View saved destination'} <span>↗</span></Link>
              </div>
            )) : <Empty text="You have not saved a destination yet." to="/destinations" cta="Find a place" />}
          </aside>
        )}
      </div>
    </div>
  );
}
