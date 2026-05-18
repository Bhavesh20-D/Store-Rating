import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '' });
  const [errors, setErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGlobalError('');
    setLoading(true);
    try {
      await api.post('/auth/register', form);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      if (err.response?.data?.errors) {
        const fieldErrors = {};
        err.response.data.errors.forEach(({ path, msg }) => {
          fieldErrors[path] = msg;
        });
        setErrors(fieldErrors);
      } else {
        setGlobalError(err.response?.data?.message || 'Registration failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="auth-layout">
        <div className="auth-panel">
          <div className="auth-card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>✅</div>
            <h2 className="auth-form-title">Account Created!</h2>
            <p className="auth-form-sub">Redirecting you to login…</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-layout">
      <div className="auth-panel">
        <div className="auth-card">
          <div className="auth-logo">
            <h1>StoreRate</h1>
            <p>Community Ratings Platform</p>
          </div>
          <h2 className="auth-form-title">Create an account</h2>
          <p className="auth-form-sub">Join thousands of community reviewers</p>

          {globalError && <div className="alert alert-error">{globalError}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text" name="name" className={`form-input ${errors.name ? 'error' : ''}`}
                placeholder="Min 20, max 60 characters"
                value={form.name} onChange={handleChange} required
              />
              {errors.name && <div className="form-error">⚠ {errors.name}</div>}
              <div className="form-hint">{form.name.length}/60 characters (min 20)</div>
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email" name="email" className={`form-input ${errors.email ? 'error' : ''}`}
                placeholder="you@example.com"
                value={form.email} onChange={handleChange} required
              />
              {errors.email && <div className="form-error">⚠ {errors.email}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password" name="password" className={`form-input ${errors.password ? 'error' : ''}`}
                placeholder="8–16 chars, 1 uppercase, 1 special"
                value={form.password} onChange={handleChange} required
              />
              {errors.password && <div className="form-error">⚠ {errors.password}</div>}
              <div className="form-hint">8–16 characters · at least one uppercase letter · one special character</div>
            </div>

            <div className="form-group">
              <label className="form-label">Address</label>
              <textarea
                name="address" className={`form-input ${errors.address ? 'error' : ''}`}
                placeholder="Your address (optional, max 400 characters)"
                rows={2}
                value={form.address} onChange={handleChange}
                style={{ resize: 'vertical' }}
              />
              {errors.address && <div className="form-error">⚠ {errors.address}</div>}
              <div className="form-hint">{form.address.length}/400 characters</div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

          <div className="divider" />
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>

      <div className="auth-deco">
        <div className="auth-deco-circles">
          {[300, 500, 700].map((s, i) => (
            <span key={i} style={{ width: s, height: s, top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }} />
          ))}
        </div>
        <div className="auth-deco-inner">
          <h2>Your voice<br />matters</h2>
          <p>Help shape the community by sharing<br />honest ratings and reviews.</p>
        </div>
      </div>
    </div>
  );
}
