import React, { useState } from 'react';
import api from '../utils/api';

export default function ChangePasswordPage() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState('');
  const [globalError, setGlobalError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
    setGlobalError(''); setSuccess('');
  };

  const validate = () => {
    const e = {};
    if (!form.currentPassword) e.currentPassword = 'Current password is required';
    if (form.newPassword !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await api.put('/auth/password', { currentPassword: form.currentPassword, newPassword: form.newPassword });
      setSuccess('Password updated successfully!');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      if (err.response?.data?.errors) {
        const fe = {};
        err.response.data.errors.forEach(({ path, msg }) => { fe[path] = msg; });
        setErrors(fe);
      } else {
        setGlobalError(err.response?.data?.message || 'Failed to update password');
      }
    } finally { setLoading(false); }
  };

  const fields = [
    { name: 'currentPassword', label: 'Current Password', placeholder: 'Enter your current password' },
    { name: 'newPassword', label: 'New Password', placeholder: '8–16 chars, 1 uppercase, 1 special' },
    { name: 'confirmPassword', label: 'Confirm New Password', placeholder: 'Repeat your new password' },
  ];

  return (
    <>
      <div className="page-header">
        <h2>Change Password</h2>
        <p>Update your account security</p>
      </div>
      <div className="page-body">
        <div className="card" style={{ maxWidth: 480 }}>
          {globalError && <div className="alert alert-error">{globalError}</div>}
          {success && <div className="alert alert-success">{success}</div>}
          <form onSubmit={handleSubmit}>
            {fields.map(({ name, label, placeholder }) => (
              <div className="form-group" key={name}>
                <label className="form-label">{label}</label>
                <input
                  type="password" name={name}
                  className={`form-input ${errors[name] ? 'error' : ''}`}
                  placeholder={placeholder}
                  value={form[name]} onChange={handleChange}
                />
                {errors[name] && <div className="form-error">⚠ {errors[name]}</div>}
              </div>
            ))}
            <div className="form-hint" style={{ marginBottom: 16 }}>
              Password must be 8–16 characters, include at least one uppercase letter and one special character.
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Updating…' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
