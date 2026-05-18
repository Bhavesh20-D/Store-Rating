import React, { useEffect, useState, useCallback } from 'react';
import api from '../utils/api';
import {
  RoleBadge, Modal, StarDisplay, Spinner, EmptyState, SortableTh, Alert
} from '../components/common';

const ROLES = ['', 'admin', 'user', 'store_owner'];

function UserDetailModal({ userId, onClose }) {
  const [user, setUser] = useState(null);
  useEffect(() => {
    if (userId) api.get(`/admin/users/${userId}`).then(r => setUser(r.data));
  }, [userId]);

  if (!user) return <div style={{ padding: 20, textAlign: 'center' }}><div className="spinner" style={{ margin: 'auto' }} /></div>;

  return (
    <div>
      <div style={{ display: 'grid', gap: 12 }}>
        {[['Name', user.name], ['Email', user.email], ['Address', user.address || '—'], ['Role', null], ['Member Since', new Date(user.created_at).toLocaleDateString()]].map(([label, val]) => (
          <div key={label} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <span style={{ minWidth: 100, color: 'var(--text-muted)', fontSize: 13 }}>{label}</span>
            {label === 'Role' ? <RoleBadge role={user.role} /> : <span style={{ fontSize: 14 }}>{val}</span>}
          </div>
        ))}
        {user.role === 'store_owner' && (
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <span style={{ minWidth: 100, color: 'var(--text-muted)', fontSize: 13 }}>Store Rating</span>
            {user.store_rating ? <StarDisplay rating={user.store_rating} /> : <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>No ratings yet</span>}
          </div>
        )}
      </div>
      <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
        <button className="btn btn-secondary" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}

function CreateUserModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '', role: 'user' });
  const [errors, setErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => { setForm({ ...form, [e.target.name]: e.target.value }); setErrors({ ...errors, [e.target.name]: '' }); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGlobalError('');
    setLoading(true);
    try {
      await api.post('/admin/users', form);
      onCreated();
      onClose();
    } catch (err) {
      if (err.response?.data?.errors) {
        const fe = {};
        err.response.data.errors.forEach(({ path, msg }) => { fe[path] = msg; });
        setErrors(fe);
      } else {
        setGlobalError(err.response?.data?.message || 'Failed to create user');
      }
    } finally { setLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit}>
      {globalError && <Alert>{globalError}</Alert>}
      {[
        ['name', 'text', 'Full Name (20–60 chars)', 'Name'],
        ['email', 'email', 'email@example.com', 'Email'],
        ['password', 'password', '8–16 chars, 1 uppercase, 1 special', 'Password'],
        ['address', 'text', 'Optional, max 400 chars', 'Address'],
      ].map(([name, type, placeholder, label]) => (
        <div className="form-group" key={name}>
          <label className="form-label">{label}</label>
          <input type={type} name={name} className={`form-input ${errors[name] ? 'error' : ''}`}
            placeholder={placeholder} value={form[name]} onChange={handleChange} />
          {errors[name] && <div className="form-error">⚠ {errors[name]}</div>}
        </div>
      ))}
      <div className="form-group">
        <label className="form-label">Role</label>
        <select name="role" className="form-input" value={form.role} onChange={handleChange}>
          <option value="user">Normal User</option>
          <option value="admin">Administrator</option>
          <option value="store_owner">Store Owner</option>
        </select>
      </div>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Creating…' : 'Create User'}</button>
      </div>
    </form>
  );
}

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('ASC');
  const [viewUserId, setViewUserId] = useState(null);
  const [showCreate, setShowCreate] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters, sortBy, sortOrder };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const res = await api.get('/admin/users', { params });
      setUsers(res.data);
    } finally { setLoading(false); }
  }, [filters, sortBy, sortOrder]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleSort = (field) => {
    if (sortBy === field) setSortOrder(o => o === 'ASC' ? 'DESC' : 'ASC');
    else { setSortBy(field); setSortOrder('ASC'); }
  };

  const handleFilterChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  return (
    <>
      <div className="page-header">
        <h2>Users</h2>
        <p>Manage all platform users</p>
      </div>
      <div className="page-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div className="filters-bar" style={{ margin: 0 }}>
            {[['name', 'Filter by name…'], ['email', 'Filter by email…'], ['address', 'Filter by address…']].map(([name, placeholder]) => (
              <input key={name} name={name} className="form-input" placeholder={placeholder}
                value={filters[name]} onChange={handleFilterChange} />
            ))}
            <select name="role" className="form-input" value={filters.role} onChange={handleFilterChange}>
              {ROLES.map(r => <option key={r} value={r}>{r ? (r === 'store_owner' ? 'Store Owner' : r.charAt(0).toUpperCase() + r.slice(1)) : 'All Roles'}</option>)}
            </select>
          </div>
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>+ Add User</button>
        </div>

        {loading ? <Spinner /> : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <SortableTh label="Name" field="name" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                  <SortableTh label="Email" field="email" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                  <SortableTh label="Address" field="address" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                  <SortableTh label="Role" field="role" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr><td colSpan={5}><EmptyState title="No users found" /></td></tr>
                ) : users.map(u => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 500 }}>{u.name}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{u.email}</td>
                    <td style={{ color: 'var(--text-muted)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.address || '—'}</td>
                    <td><RoleBadge role={u.role} /></td>
                    <td>
                      <button className="btn btn-secondary btn-sm" onClick={() => setViewUserId(u.id)}>View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={!!viewUserId} onClose={() => setViewUserId(null)} title="User Details">
        <UserDetailModal userId={viewUserId} onClose={() => setViewUserId(null)} />
      </Modal>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Add New User">
        <CreateUserModal onClose={() => setShowCreate(false)} onCreated={fetchUsers} />
      </Modal>
    </>
  );
}
